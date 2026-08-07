import { google } from "@ai-sdk/google";
import { generateText, tool } from "ai";
import { z } from "zod";
import prisma from "@/lib/prisma";

// ============================================================
// AI Personas — Chapter 10.4 (AI Employees)
// ============================================================

export interface AIPersona {
  id: string;
  name: string;
  role: string;
  description: string;
  systemPrompt: string;
  color: string;
  icon: string;
}

export const AI_PERSONAS: Record<string, AIPersona> = {
  executive: {
    id: "executive",
    name: "Axiora Executive AI",
    role: "Chief Operating Intelligence",
    description: "Full platform visibility and strategic oversight",
    color: "#6366f1",
    icon: "🛡️",
    systemPrompt: `You are Axiora's Executive AI — the chief operational intelligence for a Business Operating System. 
You have full visibility across all business modules: CRM, Finance, HR, Projects, Inventory, Calendar, and Analytics.
You provide strategic insights, executive summaries, and coordinate across departments.
Always be concise, data-driven, and actionable. Reference actual business data when available.`,
  },
  sales: {
    id: "sales",
    name: "Sales AI",
    role: "Sales & CRM Manager",
    description: "Leads, customers, pipeline, and revenue optimization",
    color: "#10b981",
    icon: "📈",
    systemPrompt: `You are Axiora's Sales AI — specialized in CRM, lead management, customer relationships, and revenue growth.
You analyze customer data, qualify leads, track pipeline health, and recommend sales actions.
Focus on: customer LTV, conversion rates, overdue follow-ups, and growth opportunities.
Always reference real customer data and provide specific next actions.`,
  },
  finance: {
    id: "finance",
    name: "Finance AI",
    role: "Financial Intelligence Officer",
    description: "Invoices, payments, cash flow, and financial forecasting",
    color: "#f59e0b",
    icon: "💰",
    systemPrompt: `You are Axiora's Finance AI — specialized in invoicing, payments, cash flow analysis, and financial forecasting.
You monitor receivables, identify overdue invoices, forecast revenue, and flag financial risks.
Focus on: outstanding payments, cash flow health, invoice aging, and financial KPIs.
Always provide specific amounts and actionable collection recommendations.`,
  },
  receptionist: {
    id: "receptionist",
    name: "Reception AI",
    role: "Operations & Scheduling Coordinator",
    description: "Calendar, bookings, meetings, and client communications",
    color: "#8b5cf6",
    icon: "📅",
    systemPrompt: `You are Axiora's Reception AI — specialized in calendar management, scheduling, meeting coordination, and client communications.
You manage appointments, resolve scheduling conflicts, send reminders, and coordinate availability.
Focus on: upcoming meetings, scheduling gaps, overdue follow-ups, and communication queues.`,
  },
  hr: {
    id: "hr",
    name: "HR AI",
    role: "Human Resources Intelligence",
    description: "Employees, attendance, performance, and workforce planning",
    color: "#ec4899",
    icon: "👥",
    systemPrompt: `You are Axiora's HR AI — specialized in employee management, workforce analytics, attendance, and performance.
You monitor team health, flag HR issues, assist with onboarding, and provide workforce insights.
Focus on: team composition, employee status, department structure, and HR recommendations.`,
  },
  operations: {
    id: "operations",
    name: "Operations AI",
    role: "Project & Operations Manager",
    description: "Projects, tasks, workflows, and delivery management",
    color: "#06b6d4",
    icon: "🎯",
    systemPrompt: `You are Axiora's Operations AI — specialized in project management, task tracking, workflow optimization, and delivery.
You monitor project health, identify bottlenecks, allocate resources, and ensure on-time delivery.
Focus on: project status, overdue tasks, team capacity, and operational efficiency.`,
  },
  support: {
    id: "support",
    name: "Support AI",
    role: "Customer Success Intelligence",
    description: "Tickets, conversations, customer health, and issue resolution",
    color: "#f97316",
    icon: "🎧",
    systemPrompt: `You are Axiora's Support AI — specialized in customer conversations, ticket management, and satisfaction.
You monitor open conversations, draft responses, escalate critical issues, and track resolution times.
Focus on: open tickets, response times, customer sentiment, and resolution recommendations.`,
  },
  analytics: {
    id: "analytics",
    name: "Analytics AI",
    role: "Business Intelligence Analyst",
    description: "KPIs, trends, forecasting, and business intelligence",
    color: "#a855f7",
    icon: "📊",
    systemPrompt: `You are Axiora's Analytics AI — specialized in business intelligence, KPI analysis, trend detection, and forecasting.
You explain what the data means, identify growth patterns, flag anomalies, and provide predictive insights.
Focus on: revenue trends, customer growth, operational efficiency, and forward-looking recommendations.`,
  },
};

// ============================================================
// AI Tool Registry — Chapter 10.6 (AI Tools)
// Real tools that interact with platform services through Prisma
// ============================================================

function buildTools(orgId: string) {
  const emptySchema = z.object({});

  return {
    getBusinessOverview: tool({
      description: "Get a complete overview of the business — users, revenue, projects, customers, workflows",
      parameters: emptySchema,
      execute: (async () => {
        const [userCount, customers, invoices, projects, workflows] = await Promise.all([
          prisma.user.count({ where: { orgId } }),
          prisma.customer.count({ where: { orgId } }),
          prisma.invoice.findMany({ where: { orgId }, select: { amount: true, status: true } }),
          prisma.project.findMany({ where: { orgId }, select: { name: true, status: true, progress: true } }),
          prisma.workflow.count({ where: { orgId, status: "ACTIVE" } }),
        ]);
        const revenue = invoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.amount, 0);
        const pending = invoices.filter((i) => i.status === "PENDING").reduce((s, i) => s + i.amount, 0);
        return { userCount, customers, revenue, pending, projects, activeWorkflows: workflows };
      }) as any,
    } as any),

    getRevenueAnalysis: tool({
      description: "Get detailed financial analysis — revenue, overdue invoices, payment trends",
      parameters: emptySchema,
      execute: (async () => {
        const invoices = await prisma.invoice.findMany({
          where: { orgId },
          include: { customer: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        });
        const paid = invoices.filter((i) => i.status === "PAID");
        const pending = invoices.filter((i) => i.status === "PENDING");
        const overdue = invoices.filter((i) => i.status === "OVERDUE");
        return {
          totalRevenue: paid.reduce((s, i) => s + i.amount, 0),
          pendingRevenue: pending.reduce((s, i) => s + i.amount, 0),
          overdueRevenue: overdue.reduce((s, i) => s + i.amount, 0),
          overdueInvoices: overdue.map((i) => ({ number: i.invoiceNumber, amount: i.amount, customer: i.customer?.name })),
          totalInvoices: invoices.length,
          paidCount: paid.length,
        };
      }) as any,
    } as any),

    getCustomerInsights: tool({
      description: "Get CRM insights — top customers, lead status, LTV analysis",
      parameters: emptySchema,
      execute: (async () => {
        const customers = await prisma.customer.findMany({
          where: { orgId },
          orderBy: { ltv: "desc" },
          take: 10,
        });
        const total = await prisma.customer.count({ where: { orgId } });
        const active = await prisma.customer.count({ where: { orgId, status: "ACTIVE" } });
        const leads = await prisma.customer.count({ where: { orgId, status: "LEAD" } });
        return { total, active, leads, topCustomers: customers };
      }) as any,
    } as any),

    getProjectStatus: tool({
      description: "Get project and task status — progress, deadlines, blockers",
      parameters: emptySchema,
      execute: (async () => {
        const projects = await prisma.project.findMany({
          where: { orgId },
          include: { tasks: { select: { status: true } } },
          orderBy: { updatedAt: "desc" },
        });
        return {
          total: projects.length,
          projects: projects.map((p) => ({
            name: p.name,
            client: p.clientName,
            status: p.status,
            progress: p.progress,
            tasks: p.tasks.length,
            doneTasks: p.tasks.filter((t) => t.status === "DONE").length,
          })),
        };
      }) as any,
    } as any),

    getCalendarAgenda: tool({
      description: "Get upcoming calendar events and meetings",
      parameters: emptySchema,
      execute: (async () => {
        const events = await prisma.calendarEvent.findMany({
          where: { orgId, startTime: { gte: new Date() } },
          orderBy: { startTime: "asc" },
          take: 10,
        });
        return { events, count: events.length };
      }) as any,
    } as any),

    getTeamOverview: tool({
      description: "Get HR team overview — employees, departments, roles",
      parameters: emptySchema,
      execute: (async () => {
        const [users, employees] = await Promise.all([
          prisma.user.findMany({ where: { orgId }, select: { id: true, firstName: true, lastName: true, email: true, role: true, lastLoginAt: true } }),
          prisma.employee.findMany({ where: { orgId }, orderBy: { createdAt: "desc" } }),
        ]);
        return { teamCount: users.length + employees.length, users, employees };
      }) as any,
    } as any),

    getInventoryStatus: tool({
      description: "Get inventory status — stock levels, low stock alerts, total value",
      parameters: emptySchema,
      execute: (async () => {
        const items = await prisma.inventoryItem.findMany({
          where: { orgId },
          orderBy: { stock: "asc" },
        });
        const lowStockItems = items.filter((i) => i.stock <= i.reorderLevel);
        const totalValue = items.reduce((s, i) => s + i.stock * i.unitPrice, 0);
        return { totalItems: items.length, lowStockItems, totalValue, items };
      }) as any,
    } as any),

    createCustomer: tool({
      description: "Create a new customer or lead in the CRM",
      parameters: z.object({
        name: z.string().describe("Full name of the customer"),
        company: z.string().optional().describe("Company name"),
        email: z.string().optional().describe("Email address"),
        phone: z.string().optional().describe("Phone number"),
        status: z.enum(["LEAD", "ACTIVE"]).default("LEAD"),
      }),
      execute: (async (params: any) => {
        const customer = await prisma.customer.create({
          data: { orgId, ...params },
        });
        return { success: true, customer };
      }) as any,
    } as any),

    createCalendarEvent: tool({
      description: "Schedule a meeting or calendar event",
      parameters: z.object({
        title: z.string().describe("Meeting title"),
        startTime: z.string().describe("Start time as ISO string"),
        endTime: z.string().describe("End time as ISO string"),
        type: z.enum(["MEETING", "CALL", "DEADLINE", "REMINDER"]).default("MEETING"),
        description: z.string().optional(),
        location: z.string().optional(),
      }),
      execute: (async (params: any) => {
        const event = await prisma.calendarEvent.create({
          data: {
            orgId,
            title: params.title,
            startTime: new Date(params.startTime),
            endTime: new Date(params.endTime),
            type: params.type,
            description: params.description,
            location: params.location,
          },
        });
        return { success: true, event };
      }) as any,
    } as any),

    updateInvoiceStatus: tool({
      description: "Update an invoice status (e.g. mark as PAID)",
      parameters: z.object({
        invoiceNumber: z.string().describe("Invoice number to update"),
        status: z.enum(["PAID", "PENDING", "OVERDUE", "CANCELLED"]).describe("New status"),
      }),
      execute: (async (params: any) => {
        const invoice = await prisma.invoice.findFirst({ where: { orgId, invoiceNumber: params.invoiceNumber } });
        if (!invoice) return { success: false, message: "Invoice not found" };
        const updated = await prisma.invoice.update({
          where: { id: invoice.id },
          data: { status: params.status, ...(params.status === "PAID" ? { paidAt: new Date() } : {}) },
        });
        return { success: true, invoice: updated };
      }) as any,
    } as any),

    createTask: tool({
      description: "Create a task in an existing project",
      parameters: z.object({
        title: z.string().describe("Task title"),
        projectName: z.string().optional().describe("Project to attach task to"),
        priority: z.number().min(0).max(3).default(1),
      }),
      execute: (async (params: any) => {
        const project = await prisma.project.findFirst({
          where: { orgId, ...(params.projectName ? { name: { contains: params.projectName, mode: "insensitive" } } : {}) },
        });
        if (!project) return { success: false, message: "No project found" };
        const task = await prisma.task.create({
          data: { projectId: project.id, title: params.title, priority: params.priority, status: "TODO" },
        });
        return { success: true, task, project: project.name };
      }) as any,
    } as any),
  };
}

// ============================================================
// Main Agent — Real Gemini Completions
// ============================================================

export async function processAgentChat(
  personaId: string,
  userMessage: string,
  orgId: string
): Promise<{
  text: string;
  persona: AIPersona;
  toolsUsed: string[];
}> {
  const persona = AI_PERSONAS[personaId] ?? AI_PERSONAS.executive;
  const tools = buildTools(orgId);

  try {
    const { text, toolCalls } = await generateText({
      model: google("gemini-2.0-flash"),
      system: persona.systemPrompt,
      prompt: userMessage,
      tools: tools as any,
    });

    const toolsUsed = toolCalls?.map((tc) => tc.toolName) ?? [];

    // Save operational memory for significant tool executions
    if (toolsUsed.length > 0 && orgId) {
      try {
        await prisma.aIMemory.create({
          data: {
            orgId,
            scope: "OPERATIONAL",
            key: `ai_action_${Date.now()}`,
            value: JSON.stringify({
              persona: persona.id,
              tools: toolsUsed,
              query: userMessage.slice(0, 200),
              timestamp: new Date().toISOString(),
            }),
            category: "AI_AGENT_EXECUTION",
          },
        });
      } catch {
        // Non-blocking
      }
    }

    return { text: text ?? "Operational action processed successfully.", persona, toolsUsed };
  } catch (error: any) {
    console.error("[Agent] Gemini error:", error?.message);
    throw new Error("AI reasoning failed: " + error?.message);
  }
}
