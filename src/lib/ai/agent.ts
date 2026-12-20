import { google } from "@ai-sdk/google";
import { generateText, tool } from "ai";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { buildBusinessContext } from "./context";
import { buildSystemPrompt } from "./system-prompt";
import { getOperatingMode, detectOperatingMode, type OperatingMode } from "./operating-modes";
import eventBus from "@/lib/events/bus";
import { canAccessFinance, canWriteWorkspace, hasMinRole, type WorkspaceRole } from "@/lib/tenant";

// ============================================================
// Axiora AI — Unified Agent Engine
// Master Prompt Architecture: Single AI with Operating Modes,
// Read/Write tool separation, and business context awareness.
// ============================================================

export interface PendingAction {
  id: string;
  type: "email" | "customer" | "task" | "calendar" | "invoice";
  title: string;
  description: string;
  data: Record<string, any>;
}

export interface ChatResult {
  text: string;
  operatingMode: OperatingMode;
  toolsUsed: string[];
  pendingActions: PendingAction[];
  detectedMode?: string;
}

// ────────────────────────────────────────────────────────
// READ TOOLS — Execute freely, return data to the AI
// ────────────────────────────────────────────────────────

function buildReadTools(orgId: string) {
  const emptySchema = z.object({});

  return {
    getBusinessOverview: tool({
      description: "Get a complete overview of the business — users, revenue, customers, projects, workflows, and key metrics. Use this for broad business health questions.",
      parameters: emptySchema,
      execute: (async () => {
        const [userCount, customers, invoices, projects, workflows, employees] = await Promise.all([
          prisma.user.count({ where: { orgId } }),
          prisma.customer.findMany({ where: { orgId }, select: { name: true, company: true, status: true, ltv: true }, orderBy: { ltv: "desc" }, take: 10 }),
          prisma.invoice.findMany({ where: { orgId }, select: { amount: true, status: true, invoiceNumber: true, dueDate: true } }),
          prisma.project.findMany({ where: { orgId }, select: { name: true, status: true, progress: true, clientName: true, tasks: { select: { status: true } } } }),
          prisma.workflow.findMany({ where: { orgId, status: "ACTIVE" }, select: { name: true, trigger: true, runs: true } }),
          prisma.employee.count({ where: { orgId, status: "ACTIVE" } }),
        ]);

        const paid = invoices.filter((i) => i.status === "PAID");
        const pending = invoices.filter((i) => i.status === "PENDING");
        const overdue = invoices.filter((i) => i.status === "OVERDUE");

        return {
          teamSize: userCount,
          employees,
          customerCount: customers.length,
          topCustomers: customers.slice(0, 5).map((c) => ({ name: c.name, company: c.company, ltv: c.ltv, status: c.status })),
          revenue: {
            collected: paid.reduce((s, i) => s + i.amount, 0),
            pending: pending.reduce((s, i) => s + i.amount, 0),
            overdue: overdue.reduce((s, i) => s + i.amount, 0),
            totalInvoices: invoices.length,
            paidCount: paid.length,
            pendingCount: pending.length,
            overdueCount: overdue.length,
          },
          projects: projects.map((p) => ({
            name: p.name,
            client: p.clientName,
            status: p.status,
            progress: p.progress,
            totalTasks: p.tasks.length,
            completedTasks: p.tasks.filter((t) => t.status === "DONE").length,
          })),
          activeWorkflows: workflows,
        };
      }) as any,
    } as any),

    getRevenueAnalysis: tool({
      description: "Get detailed financial analysis — revenue breakdown, overdue invoices with customer details, payment status trends. Use for any finance or invoice question.",
      parameters: emptySchema,
      execute: (async () => {
        const invoices = await prisma.invoice.findMany({
          where: { orgId },
          include: { customer: { select: { name: true, company: true } } },
          orderBy: { createdAt: "desc" },
        });

        const paid = invoices.filter((i) => i.status === "PAID");
        const pending = invoices.filter((i) => i.status === "PENDING");
        const overdue = invoices.filter((i) => i.status === "OVERDUE");

        return {
          totalRevenue: paid.reduce((s, i) => s + i.amount, 0),
          pendingRevenue: pending.reduce((s, i) => s + i.amount, 0),
          overdueRevenue: overdue.reduce((s, i) => s + i.amount, 0),
          totalInvoices: invoices.length,
          paidCount: paid.length,
          pendingCount: pending.length,
          overdueCount: overdue.length,
          overdueDetails: overdue.map((i) => ({
            number: i.invoiceNumber,
            amount: i.amount,
            customer: i.customer?.name || "Unknown",
            company: i.customer?.company || null,
            dueDate: i.dueDate,
          })),
          recentInvoices: invoices.slice(0, 8).map((i) => ({
            number: i.invoiceNumber,
            amount: i.amount,
            status: i.status,
            customer: i.customer?.name || "Unknown",
          })),
        };
      }) as any,
    } as any),

    getCustomerInsights: tool({
      description: "Get CRM insights — all customers with LTV, status, contact info. Use for any customer, lead, or CRM question.",
      parameters: emptySchema,
      execute: (async () => {
        const customers = await prisma.customer.findMany({
          where: { orgId },
          orderBy: { ltv: "desc" },
          select: { id: true, name: true, company: true, email: true, status: true, ltv: true, phone: true },
        });

        const total = customers.length;
        const active = customers.filter((c) => c.status === "ACTIVE").length;
        const leads = customers.filter((c) => c.status === "LEAD").length;

        return {
          total,
          active,
          leads,
          customers: customers.slice(0, 15).map((c) => ({
            name: c.name,
            company: c.company,
            email: c.email,
            status: c.status,
            ltv: c.ltv,
          })),
        };
      }) as any,
    } as any),

    getProjectStatus: tool({
      description: "Get project and task status — all projects with progress, task breakdown, deadlines, and blockers. Use for project or task questions.",
      parameters: emptySchema,
      execute: (async () => {
        const projects = await prisma.project.findMany({
          where: { orgId },
          include: { tasks: { select: { title: true, status: true, priority: true } } },
          orderBy: { updatedAt: "desc" },
        });

        return {
          totalProjects: projects.length,
          activeProjects: projects.filter((p) => p.status === "IN_PROGRESS").length,
          projects: projects.map((p) => ({
            name: p.name,
            client: p.clientName,
            status: p.status,
            progress: p.progress,
            tasks: p.tasks.map((t) => ({ title: t.title, status: t.status, priority: t.priority })),
            totalTasks: p.tasks.length,
            completedTasks: p.tasks.filter((t) => t.status === "DONE").length,
            todoTasks: p.tasks.filter((t) => t.status === "TODO").length,
          })),
        };
      }) as any,
    } as any),

    getTeamDirectory: tool({
      description: "Get the team directory — all employees and users with roles, departments, and status. Use for HR or team questions.",
      parameters: emptySchema,
      execute: (async () => {
        const [users, employees] = await Promise.all([
          prisma.user.findMany({
            where: { orgId },
            select: { id: true, firstName: true, lastName: true, email: true, role: true },
          }),
          prisma.employee.findMany({
            where: { orgId },
            select: { firstName: true, lastName: true, email: true, department: true, jobTitle: true, status: true },
            orderBy: { firstName: "asc" },
          }),
        ]);

        return {
          platformUsers: users.map((u) => ({
            name: `${u.firstName} ${u.lastName}`,
            email: u.email,
            role: u.role,
          })),
          employees: employees.map((e) => ({
            name: `${e.firstName} ${e.lastName}`,
            email: e.email,
            department: e.department,
            jobTitle: e.jobTitle,
            status: e.status,
          })),
          totalUsers: users.length,
          totalEmployees: employees.length,
        };
      }) as any,
    } as any),

    getCalendarAgenda: tool({
      description: "Get upcoming calendar events and meetings for the next 14 days. Use for scheduling, agenda, or calendar questions.",
      parameters: emptySchema,
      execute: (async () => {
        const events = await prisma.calendarEvent.findMany({
          where: {
            orgId,
            startTime: { gte: new Date() },
          },
          orderBy: { startTime: "asc" },
          take: 15,
        });

        return {
          totalUpcoming: events.length,
          events: events.map((e) => ({
            title: e.title,
            description: e.description,
            startTime: e.startTime.toISOString(),
            endTime: e.endTime.toISOString(),
            type: e.type,
            location: e.location,
          })),
        };
      }) as any,
    } as any),

    getInventoryStatus: tool({
      description: "Get inventory status — stock levels, low-stock alerts, product catalog. Use for inventory or stock questions.",
      parameters: emptySchema,
      execute: (async () => {
        const items = await prisma.inventoryItem.findMany({
          where: { orgId },
          orderBy: { stock: "asc" },
          select: { name: true, sku: true, stock: true, reorderLevel: true, unitPrice: true, status: true, category: true },
        });

        return {
          totalItems: items.length,
          lowStock: items.filter((i) => i.status === "LOW_STOCK").length,
          outOfStock: items.filter((i) => i.status === "OUT_OF_STOCK").length,
          items: items.map((i) => ({
            name: i.name,
            sku: i.sku,
            stock: i.stock,
            reorderLevel: i.reorderLevel,
            unitPrice: i.unitPrice,
            status: i.status,
            category: i.category,
          })),
        };
      }) as any,
    } as any),

    getConversationInbox: tool({
      description: "Get customer support conversations and messages. Use for support, inbox, or customer communication questions.",
      parameters: emptySchema,
      execute: (async () => {
        const conversations = await prisma.conversation.findMany({
          where: { orgId },
          include: {
            customer: { select: { name: true } },
            messages: { orderBy: { createdAt: "desc" }, take: 2 },
          },
          orderBy: { updatedAt: "desc" },
          take: 10,
        });

        return {
          totalConversations: conversations.length,
          openConversations: conversations.filter((c) => c.status === "OPEN").length,
          conversations: conversations.map((c) => ({
            subject: c.subject,
            status: c.status,
            channel: c.channel,
            customer: c.customer?.name || "Unknown",
            lastMessage: c.messages[0]?.content?.slice(0, 150) || "No messages",
            updatedAt: c.updatedAt.toISOString(),
          })),
        };
      }) as any,
    } as any),
  };
}

// ────────────────────────────────────────────────────────
// WRITE TOOLS — Return proposals, DO NOT execute directly
// ────────────────────────────────────────────────────────

function buildWriteTools() {
  return {
    proposeEmail: tool({
      description: "Draft an email for human review. Use this when the user asks you to send, draft, or write an email. NEVER send emails directly — always propose them for human approval.",
      parameters: z.object({
        to: z.string().describe("Recipient email address"),
        subject: z.string().describe("Email subject line"),
        body: z.string().describe("Full email body text, properly formatted with greeting and sign-off"),
        reason: z.string().describe("Brief explanation of why this email is being proposed"),
      }),
      execute: (async (params: { to: string; subject: string; body: string; reason: string }) => {
        return {
          actionType: "email",
          status: "PENDING_APPROVAL",
          proposal: {
            to: params.to,
            subject: params.subject,
            body: params.body,
          },
          reason: params.reason,
          message: `Email draft prepared for ${params.to}. Awaiting your review and approval before sending.`,
        };
      }) as any,
    } as any),

    proposeCustomerCreate: tool({
      description: "Propose creating a new customer or lead in the CRM. Use when the user asks to add, create, or onboard a customer/lead.",
      parameters: z.object({
        name: z.string().describe("Full name of the customer"),
        company: z.string().optional().describe("Company or organization name"),
        email: z.string().optional().describe("Email address"),
        phone: z.string().optional().describe("Phone number"),
        status: z.enum(["LEAD", "ACTIVE"]).describe("Customer status — LEAD for new prospects, ACTIVE for confirmed customers"),
        estimatedLtv: z.number().optional().describe("Estimated lifetime value in dollars"),
        reason: z.string().describe("Brief explanation of why this customer is being created"),
      }),
      execute: (async (params: any) => {
        return {
          actionType: "customer",
          status: "PENDING_APPROVAL",
          proposal: {
            name: params.name,
            company: params.company || null,
            email: params.email || null,
            phone: params.phone || null,
            status: params.status,
            estimatedLtv: params.estimatedLtv || 0,
          },
          reason: params.reason,
          message: `CRM entry prepared for "${params.name}". Awaiting your approval to create this ${params.status.toLowerCase()} in the database.`,
        };
      }) as any,
    } as any),

    proposeTaskCreate: tool({
      description: "Propose creating a new task in a project. Use when the user asks to add, create, or assign a task.",
      parameters: z.object({
        title: z.string().describe("Task title — clear and actionable"),
        projectName: z.string().optional().describe("Name of the project to attach the task to. If not specified, will use the first active project."),
        priority: z.number().min(0).max(3).describe("Priority: 0=Low, 1=Medium, 2=High, 3=Critical"),
        reason: z.string().describe("Brief explanation of why this task is being created"),
      }),
      execute: (async (params: any) => {
        return {
          actionType: "task",
          status: "PENDING_APPROVAL",
          proposal: {
            title: params.title,
            projectName: params.projectName || null,
            priority: params.priority,
          },
          reason: params.reason,
          message: `Task "${params.title}" prepared for your review. Awaiting approval to add to the project board.`,
        };
      }) as any,
    } as any),

    proposeCalendarEvent: tool({
      description: "Propose scheduling a meeting or calendar event. Use when the user asks to schedule, book, or plan a meeting/event.",
      parameters: z.object({
        title: z.string().describe("Event title"),
        startTime: z.string().describe("Start time as ISO string (e.g., 2026-08-15T10:00:00)"),
        endTime: z.string().describe("End time as ISO string"),
        type: z.enum(["MEETING", "CALL", "DEADLINE", "REMINDER"]).describe("Type of calendar event"),
        description: z.string().optional().describe("Event description or agenda"),
        location: z.string().optional().describe("Meeting location or video call link"),
        reason: z.string().describe("Brief explanation of why this event is being scheduled"),
      }),
      execute: (async (params: any) => {
        return {
          actionType: "calendar",
          status: "PENDING_APPROVAL",
          proposal: {
            title: params.title,
            startTime: params.startTime,
            endTime: params.endTime,
            type: params.type,
            description: params.description || null,
            location: params.location || null,
          },
          reason: params.reason,
          message: `Calendar event "${params.title}" prepared. Awaiting your approval to add to the schedule.`,
        };
      }) as any,
    } as any),

    proposeInvoiceUpdate: tool({
      description: "Propose updating an invoice status (e.g., marking as PAID or OVERDUE). Use when the user asks to update, mark, or change an invoice.",
      parameters: z.object({
        invoiceNumber: z.string().optional().describe("Invoice number to update (e.g., INV-2026-001). If not specified, will target the most recent invoice."),
        newStatus: z.enum(["PAID", "OVERDUE", "PENDING"]).describe("New status for the invoice"),
        reason: z.string().describe("Brief explanation of why this status change is being proposed"),
      }),
      execute: (async (params: any) => {
        return {
          actionType: "invoice",
          status: "PENDING_APPROVAL",
          proposal: {
            invoiceNumber: params.invoiceNumber || null,
            newStatus: params.newStatus,
          },
          reason: params.reason,
          message: `Invoice status update to "${params.newStatus}" prepared. Awaiting your approval.`,
        };
      }) as any,
    } as any),
  };
}

// ────────────────────────────────────────────────────────
// MAIN AGENT — Unified Conversational Engine
// ────────────────────────────────────────────────────────

export function filterToolsForRole(
  readTools: Record<string, any>,
  writeTools: Record<string, any>,
  userRole: WorkspaceRole
): Record<string, any> {
  const allowed: Record<string, any> = {};
  for (const [name, def] of Object.entries(readTools)) {
    if (name === "getRevenueAnalysis" && !canAccessFinance(userRole)) continue;
    if (name === "getTeamDirectory" && !hasMinRole(userRole, "ADMIN")) continue;
    allowed[name] = def;
  }
  if (canWriteWorkspace(userRole)) {
    for (const [name, def] of Object.entries(writeTools)) {
      if (name === "proposeInvoiceUpdate" && !canAccessFinance(userRole)) continue;
      allowed[name] = def;
    }
  }
  return allowed;
}

export async function processChat(
  message: string,
  orgId: string,
  userId?: string,
  history: { role: "user" | "assistant"; content: string }[] = [],
  requestedMode: string = "general",
  userRole: WorkspaceRole = "MEMBER"
): Promise<ChatResult> {
  // 1. Auto-detect operating mode from query (or use requested)
  const detectedModeId = detectOperatingMode(message);
  const activeModeId = detectedModeId || requestedMode;
  const activeMode = getOperatingMode(activeModeId);

  // 2. Build live business context
  const businessContext = await buildBusinessContext(orgId);

  // 3. Resolve user name for personalization
  let userName: string | undefined;
  if (userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { firstName: true },
      });
      userName = user?.firstName || undefined;
    } catch {
      // Non-critical
    }
  }

  // 4. Build dynamic system prompt
  const systemPrompt = buildSystemPrompt(activeModeId, businessContext, userName);

  // 5. Build tools (Read + Write) filtered by user role
  const readTools = buildReadTools(orgId);
  const writeTools = buildWriteTools();
  const allTools = filterToolsForRole(readTools, writeTools, userRole);

  // 6. Format conversation history (last 15 messages for context window)
  const conversationMessages = [
    ...history.slice(-15).map((h) => ({
      role: h.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: h.content,
    })),
    { role: "user" as const, content: message },
  ];

  // 7. Execute AI generation with model fallback resilience
  const pendingActions: PendingAction[] = [];
  const toolsUsed: string[] = [];
  const candidateModels = ["gemini-flash-latest", "gemini-1.5-flash"];

  try {
    let lastError: any = null;
    let text = "";
    let toolCalls: any[] = [];
    let toolResults: any[] = [];
    let successfulModel = candidateModels[0];

    for (const modelName of candidateModels) {
      try {
        const res = await generateText({
          model: google(modelName),
          system: systemPrompt,
          messages: conversationMessages,
          tools: allTools as any,
        });

        text = res.text || "";
        toolCalls = (res.toolCalls as any[]) || [];
        toolResults = (res.toolResults as any[]) || [];
        successfulModel = modelName;
        lastError = null;
        break; // Success! Exit loop
      } catch (err: any) {
        console.warn(`[AxioraAI] Model ${modelName} notice:`, err?.message);
        lastError = err;
      }
    }

    if (lastError && !text && toolCalls.length === 0) {
      throw lastError;
    }

    // 8. Process tool results
    if (toolCalls && toolCalls.length > 0) {
      for (const tc of toolCalls as any[]) {
        toolsUsed.push(tc.toolName);
      }
    }

    // Extract pending actions from write tool results
    if (toolResults && Array.isArray(toolResults)) {
      for (const result of toolResults) {
        const resultData = result as any;
        if (resultData?.result?.actionType && resultData?.result?.status === "PENDING_APPROVAL") {
          pendingActions.push({
            id: `action_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            type: resultData.result.actionType,
            title: getActionTitle(resultData.result.actionType, resultData.result.proposal),
            description: resultData.result.reason || "",
            data: resultData.result.proposal,
          });
        }
      }
    }

    // Also check toolCalls directly for write tool results
    if (toolCalls) {
      for (const tc of toolCalls as any[]) {
        const writeToolNames = ["proposeEmail", "proposeCustomerCreate", "proposeTaskCreate", "proposeCalendarEvent", "proposeInvoiceUpdate"];
        if (writeToolNames.includes(tc.toolName)) {
          const args = tc.args as any;
          const actionType = tc.toolName.replace("propose", "").replace("Create", "").replace("Update", "").toLowerCase() as PendingAction["type"];
          
          // Only add if not already captured from toolResults
          const alreadyCaptured = pendingActions.some((pa) => pa.type === actionType);
          if (!alreadyCaptured) {
            pendingActions.push({
              id: `action_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              type: actionType,
              title: getActionTitle(actionType, args),
              description: args.reason || "",
              data: actionType === "email"
                ? { to: args.to, subject: args.subject, body: args.body }
                : actionType === "customer"
                ? { name: args.name, company: args.company, email: args.email, phone: args.phone, status: args.status, estimatedLtv: args.estimatedLtv }
                : actionType === "task"
                ? { title: args.title, projectName: args.projectName, priority: args.priority }
                : actionType === "calendar"
                ? { title: args.title, startTime: args.startTime, endTime: args.endTime, type: args.type, description: args.description, location: args.location }
                : { invoiceNumber: args.invoiceNumber, newStatus: args.newStatus },
            });
          }
        }
      }
    }

    // 9. Log AI activity to memory
    if (toolsUsed.length > 0 && orgId) {
      try {
        await prisma.aIMemory.create({
          data: {
            orgId,
            scope: "OPERATIONAL",
            key: `ai_action_${Date.now()}`,
            value: JSON.stringify({
              mode: activeModeId,
              tools: toolsUsed,
              query: message.slice(0, 200),
              timestamp: new Date().toISOString(),
            }),
            category: "AI_AGENT_EXECUTION",
          },
        });
      } catch {
        // Non-blocking
      }
    }

    return {
      text: text || "I've processed your request. Is there anything else you'd like me to help with?",
      operatingMode: activeMode,
      toolsUsed,
      pendingActions,
      detectedMode: detectedModeId || undefined,
    };
  } catch (error: any) {
    console.error("[AxioraAI] Generation error:", error?.message);

    // Graceful error response using business context
    const { metrics: m } = businessContext;
    const fallbackText = `I apologize — I encountered a temporary issue connecting to the AI engine. Here's what I can tell you from your latest business data:

• **Customers**: ${m.totalCustomers} total (${m.activeCustomers} active, ${m.totalLeads} leads)
• **Revenue**: $${m.totalRevenue.toLocaleString()} collected, $${m.pendingRevenue.toLocaleString()} pending
• **Projects**: ${m.activeProjects} active of ${m.totalProjects} total
• **Team**: ${m.totalEmployees} active employees

Please try your question again, or rephrase it and I'll do my best to assist.`;

    return {
      text: fallbackText,
      operatingMode: activeMode,
      toolsUsed: [],
      pendingActions: [],
    };
  }
}

// ────────────────────────────────────────────────────────
// HELPER: Generate human-readable action titles
// ────────────────────────────────────────────────────────

function getActionTitle(type: string, data: any): string {
  switch (type) {
    case "email":
      return `Send Email to ${data.to || "recipient"}`;
    case "customer":
      return `Create ${data.status || "Lead"}: ${data.name || "New Customer"}`;
    case "task":
      return `Add Task: ${data.title || "New Task"}`;
    case "calendar":
      return `Schedule: ${data.title || "New Event"}`;
    case "invoice":
      return `Update Invoice ${data.invoiceNumber || ""} → ${data.newStatus || ""}`;
    default:
      return `Pending Action: ${type}`;
  }
}

// ────────────────────────────────────────────────────────
// ACTION EXECUTOR — Runs approved write actions
// ────────────────────────────────────────────────────────

export async function executeApprovedAction(
  orgId: string,
  action: PendingAction,
  userId?: string
): Promise<{ success: boolean; message: string; data?: any }> {
  try {
    switch (action.type) {
      case "email": {
        const { sendEmail } = await import("@/lib/email/nodemailer");
        const result = await sendEmail({
          to: action.data.to,
          subject: action.data.subject,
          text: action.data.body,
        });

        // Log audit entry
        await prisma.auditLog.create({
          data: {
            orgId,
            userId: userId || null,
            action: "AI_EMAIL_APPROVED_AND_SENT",
            resource: "EmailEngine",
            details: JSON.stringify({ to: action.data.to, subject: action.data.subject }),
          },
        });

        // Create notification
        await prisma.notification.create({
          data: {
            orgId,
            title: "AI Email Dispatched",
            message: `Email to ${action.data.to} ("${action.data.subject}") approved and sent.`,
            type: "SUCCESS",
            link: "/dashboard/inbox",
          },
        });

        return { success: true, message: `Email sent to ${action.data.to}`, data: result };
      }

      case "customer": {
        const customer = await prisma.customer.create({
          data: {
            orgId,
            name: action.data.name,
            company: action.data.company || null,
            email: action.data.email || null,
            phone: action.data.phone || null,
            status: action.data.status || "LEAD",
            ltv: action.data.estimatedLtv || 0,
          },
        });

        eventBus.emit("customer.created", {
          orgId,
          customerId: customer.id,
          name: customer.name,
          email: customer.email || undefined,
          company: customer.company || undefined,
          status: customer.status,
        });

        await prisma.auditLog.create({
          data: {
            orgId,
            userId: userId || null,
            action: "AI_CUSTOMER_CREATED",
            resource: "CRM",
            details: JSON.stringify({ name: customer.name, status: customer.status }),
          },
        });

        return { success: true, message: `${action.data.status} "${action.data.name}" created in CRM`, data: customer };
      }

      case "task": {
        const project = await prisma.project.findFirst({
          where: {
            orgId,
            ...(action.data.projectName
              ? { name: { contains: action.data.projectName, mode: "insensitive" as const } }
              : {}),
          },
        });

        if (!project) {
          return { success: false, message: "No matching project found to attach task." };
        }

        const task = await prisma.task.create({
          data: {
            projectId: project.id,
            title: action.data.title,
            priority: action.data.priority ?? 1,
            status: "TODO",
          },
        });

        eventBus.emit("task.status_changed", {
          orgId,
          taskId: task.id,
          taskTitle: task.title,
          projectId: project.id,
          status: task.status,
        });

        await prisma.auditLog.create({
          data: {
            orgId,
            userId: userId || null,
            action: "AI_TASK_CREATED",
            resource: "Projects",
            details: JSON.stringify({ title: task.title, project: project.name }),
          },
        });

        return { success: true, message: `Task "${task.title}" added to project "${project.name}"`, data: task };
      }

      case "calendar": {
        const event = await prisma.calendarEvent.create({
          data: {
            orgId,
            title: action.data.title,
            startTime: new Date(action.data.startTime),
            endTime: new Date(action.data.endTime),
            type: action.data.type || "MEETING",
            description: action.data.description || null,
            location: action.data.location || null,
          },
        });

        eventBus.emit("appointment.booked", {
          orgId,
          eventId: event.id,
          title: event.title,
          startTime: event.startTime.toISOString(),
        });

        await prisma.auditLog.create({
          data: {
            orgId,
            userId: userId || null,
            action: "AI_CALENDAR_EVENT_CREATED",
            resource: "Calendar",
            details: JSON.stringify({ title: event.title, startTime: event.startTime }),
          },
        });

        return { success: true, message: `Event "${event.title}" added to calendar`, data: event };
      }

      case "invoice": {
        const invoice = await prisma.invoice.findFirst({
          where: {
            orgId,
            ...(action.data.invoiceNumber ? { invoiceNumber: action.data.invoiceNumber } : {}),
          },
          orderBy: { createdAt: "desc" },
          include: { customer: { select: { name: true } } },
        });

        if (!invoice) {
          return { success: false, message: "No matching invoice found." };
        }

        const updated = await prisma.invoice.update({
          where: { id: invoice.id },
          data: {
            status: action.data.newStatus,
            paidAt: action.data.newStatus === "PAID" ? new Date() : null,
          },
        });

        if (action.data.newStatus === "PAID") {
          eventBus.emit("invoice.paid", {
            orgId,
            invoiceId: updated.id,
            invoiceNumber: updated.invoiceNumber,
            amount: updated.amount,
            customerName: invoice.customer?.name || "Customer",
          });
        } else if (action.data.newStatus === "OVERDUE") {
          eventBus.emit("invoice.overdue", {
            orgId,
            invoiceId: updated.id,
            invoiceNumber: updated.invoiceNumber,
            amount: updated.amount,
            customerName: invoice.customer?.name || "Customer",
          });
        }

        await prisma.auditLog.create({
          data: {
            orgId,
            userId: userId || null,
            action: `AI_INVOICE_${action.data.newStatus}`,
            resource: "Invoices",
            details: JSON.stringify({ invoiceNumber: updated.invoiceNumber, newStatus: action.data.newStatus }),
          },
        });

        return { success: true, message: `Invoice ${updated.invoiceNumber} marked as ${action.data.newStatus}`, data: updated };
      }

      default:
        return { success: false, message: `Unknown action type: ${action.type}` };
    }
  } catch (error: any) {
    console.error("[AxioraAI] Action execution error:", error?.message);
    return { success: false, message: error?.message || "Failed to execute action." };
  }
}
