import prisma from "@/lib/prisma";

// ============================================================
// Axiora AI — Business Context Engine
// Builds a live organizational snapshot for AI system prompt injection.
// This is what makes Axiora's AI understand YOUR business.
// ============================================================

export interface BusinessContext {
  organization: {
    name: string;
    industry: string | null;
    timezone: string;
    currency: string;
  };
  metrics: {
    totalCustomers: number;
    activeCustomers: number;
    totalLeads: number;
    totalRevenue: number;
    pendingRevenue: number;
    overdueRevenue: number;
    overdueInvoiceCount: number;
    totalInvoices: number;
    activeProjects: number;
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    totalEmployees: number;
    activeWorkflows: number;
  };
  highlights: {
    topCustomers: { name: string; company: string | null; ltv: number; status: string }[];
    overdueInvoices: { invoiceNumber: string; amount: number; customerName: string; dueDate: Date | null }[];
    activeProjectsList: { name: string; client: string | null; status: string; progress: number; taskCount: number }[];
    upcomingEvents: { title: string; startTime: Date; type: string }[];
    recentActivity: { action: string; resource: string; createdAt: Date }[];
    lowStockItems: { name: string; sku: string; stock: number; reorderLevel: number }[];
  };
  memories: { key: string; value: string; scope: string; category: string | null }[];
}

/**
 * Builds a comprehensive business context snapshot from live database data.
 * This context is injected into every AI system prompt so the AI
 * understands the user's actual business state.
 */
export async function buildBusinessContext(orgId: string): Promise<BusinessContext> {
  // Parallel query for maximum performance
  const [
    org,
    customerCounts,
    invoiceData,
    projectData,
    taskCounts,
    employeeCount,
    workflowCount,
    topCustomers,
    overdueInvoices,
    activeProjects,
    upcomingEvents,
    recentAudit,
    lowStockItems,
    memories,
  ] = await Promise.all([
    // Organization info
    prisma.organization.findUnique({
      where: { id: orgId },
      select: { name: true, industry: true, timezone: true, currency: true },
    }),

    // Customer metrics
    Promise.all([
      prisma.customer.count({ where: { orgId } }),
      prisma.customer.count({ where: { orgId, status: "ACTIVE" } }),
      prisma.customer.count({ where: { orgId, status: "LEAD" } }),
    ]),

    // Invoice/revenue metrics
    Promise.all([
      prisma.invoice.aggregate({ where: { orgId, status: "PAID" }, _sum: { amount: true }, _count: true }),
      prisma.invoice.aggregate({ where: { orgId, status: "PENDING" }, _sum: { amount: true } }),
      prisma.invoice.aggregate({ where: { orgId, status: "OVERDUE" }, _sum: { amount: true }, _count: true }),
      prisma.invoice.count({ where: { orgId } }),
    ]),

    // Project metrics
    Promise.all([
      prisma.project.count({ where: { orgId } }),
      prisma.project.count({ where: { orgId, status: "IN_PROGRESS" } }),
    ]),

    // Task metrics
    Promise.all([
      prisma.task.count({ where: { project: { orgId } } }),
      prisma.task.count({ where: { project: { orgId }, status: "DONE" } }),
    ]),

    // Employee count
    prisma.employee.count({ where: { orgId, status: "ACTIVE" } }),

    // Active workflows
    prisma.workflow.count({ where: { orgId, status: "ACTIVE" } }),

    // Top customers by LTV
    prisma.customer.findMany({
      where: { orgId },
      orderBy: { ltv: "desc" },
      take: 5,
      select: { name: true, company: true, ltv: true, status: true },
    }),

    // Overdue invoices with customer
    prisma.invoice.findMany({
      where: { orgId, status: "OVERDUE" },
      include: { customer: { select: { name: true } } },
      orderBy: { dueDate: "asc" },
      take: 5,
    }),

    // Active projects with task counts
    prisma.project.findMany({
      where: { orgId, status: "IN_PROGRESS" },
      include: { tasks: { select: { id: true } } },
      take: 5,
    }),

    // Upcoming calendar events (next 7 days)
    prisma.calendarEvent.findMany({
      where: {
        orgId,
        startTime: { gte: new Date(), lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { startTime: "asc" },
      take: 5,
      select: { title: true, startTime: true, type: true },
    }),

    // Recent audit log (last 5 actions)
    prisma.auditLog.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { action: true, resource: true, createdAt: true },
    }),

    // Low stock inventory items
    prisma.inventoryItem.findMany({
      where: { orgId, status: "LOW_STOCK" },
      take: 5,
      select: { name: true, sku: true, stock: true, reorderLevel: true },
    }),

    // AI memories (tenant + operational)
    prisma.aIMemory.findMany({
      where: { orgId, scope: { in: ["TENANT", "OPERATIONAL"] } },
      orderBy: { updatedAt: "desc" },
      take: 10,
      select: { key: true, value: true, scope: true, category: true },
    }),
  ]);

  const [totalCustomers, activeCustomers, totalLeads] = customerCounts;
  const [paidAgg, pendingAgg, overdueAgg, totalInvoices] = invoiceData;
  const [totalProjects, activeProjectCount] = projectData;
  const [totalTasks, completedTasks] = taskCounts;

  return {
    organization: {
      name: org?.name || "Organization",
      industry: org?.industry || null,
      timezone: org?.timezone || "UTC",
      currency: org?.currency || "USD",
    },
    metrics: {
      totalCustomers,
      activeCustomers,
      totalLeads,
      totalRevenue: paidAgg._sum.amount || 0,
      pendingRevenue: pendingAgg._sum.amount || 0,
      overdueRevenue: overdueAgg._sum.amount || 0,
      overdueInvoiceCount: overdueAgg._count || 0,
      totalInvoices,
      activeProjects: activeProjectCount,
      totalProjects,
      totalTasks,
      completedTasks,
      totalEmployees: employeeCount,
      activeWorkflows: workflowCount,
    },
    highlights: {
      topCustomers: topCustomers.map((c) => ({
        name: c.name,
        company: c.company,
        ltv: c.ltv,
        status: c.status,
      })),
      overdueInvoices: overdueInvoices.map((inv) => ({
        invoiceNumber: inv.invoiceNumber,
        amount: inv.amount,
        customerName: inv.customer?.name || "Unknown",
        dueDate: inv.dueDate,
      })),
      activeProjectsList: activeProjects.map((p) => ({
        name: p.name,
        client: p.clientName,
        status: p.status,
        progress: p.progress,
        taskCount: p.tasks.length,
      })),
      upcomingEvents,
      recentActivity: recentAudit,
      lowStockItems,
    },
    memories: memories.map((m) => ({
      key: m.key,
      value: m.value,
      scope: m.scope,
      category: m.category,
    })),
  };
}

/**
 * Formats the business context into a human-readable string
 * for injection into the AI system prompt.
 */
export function formatContextForPrompt(ctx: BusinessContext): string {
  const { organization: org, metrics: m, highlights: h } = ctx;
  const currency = org.currency === "USD" ? "$" : org.currency;

  let contextBlock = `
═══════════════════════════════════════════
LIVE BUSINESS CONTEXT — ${org.name}
═══════════════════════════════════════════
Industry: ${org.industry || "Not specified"}
Timezone: ${org.timezone} | Currency: ${currency}

── CUSTOMER & CRM ──
Total Customers: ${m.totalCustomers} | Active: ${m.activeCustomers} | Leads: ${m.totalLeads}`;

  if (h.topCustomers.length > 0) {
    contextBlock += `\nTop Accounts by LTV:`;
    h.topCustomers.forEach((c, i) => {
      contextBlock += `\n  ${i + 1}. ${c.name}${c.company ? ` (${c.company})` : ""} — ${currency}${c.ltv.toLocaleString()} [${c.status}]`;
    });
  }

  contextBlock += `

── FINANCE & INVOICES ──
Revenue Collected: ${currency}${m.totalRevenue.toLocaleString()}
Pending Receivables: ${currency}${m.pendingRevenue.toLocaleString()}
Overdue Receivables: ${currency}${m.overdueRevenue.toLocaleString()} (${m.overdueInvoiceCount} invoices)
Total Invoices Issued: ${m.totalInvoices}`;

  if (h.overdueInvoices.length > 0) {
    contextBlock += `\nOverdue Invoice Details:`;
    h.overdueInvoices.forEach((inv) => {
      contextBlock += `\n  • ${inv.invoiceNumber}: ${currency}${inv.amount.toLocaleString()} — ${inv.customerName}${inv.dueDate ? ` (Due: ${new Date(inv.dueDate).toLocaleDateString()})` : ""}`;
    });
  }

  contextBlock += `

── PROJECTS & OPERATIONS ──
Active Projects: ${m.activeProjects} / ${m.totalProjects} total
Tasks: ${m.completedTasks} completed / ${m.totalTasks} total`;

  if (h.activeProjectsList.length > 0) {
    contextBlock += `\nActive Projects:`;
    h.activeProjectsList.forEach((p) => {
      contextBlock += `\n  • ${p.name}${p.client ? ` (Client: ${p.client})` : ""} — ${p.progress}% complete, ${p.taskCount} tasks`;
    });
  }

  contextBlock += `

── TEAM & HR ──
Active Employees: ${m.totalEmployees}

── AUTOMATION ──
Active Workflows: ${m.activeWorkflows}`;

  if (h.upcomingEvents.length > 0) {
    contextBlock += `\n\n── CALENDAR (Next 7 Days) ──`;
    h.upcomingEvents.forEach((ev) => {
      contextBlock += `\n  • ${ev.title} — ${new Date(ev.startTime).toLocaleDateString()} ${new Date(ev.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} [${ev.type}]`;
    });
  }

  if (h.lowStockItems.length > 0) {
    contextBlock += `\n\n── INVENTORY ALERTS ──`;
    h.lowStockItems.forEach((item) => {
      contextBlock += `\n  ⚠ ${item.name} (SKU: ${item.sku}): ${item.stock} units remaining (reorder at ${item.reorderLevel})`;
    });
  }

  if (ctx.memories.length > 0) {
    contextBlock += `\n\n── ORGANIZATIONAL MEMORY ──`;
    ctx.memories.forEach((mem) => {
      contextBlock += `\n  [${mem.scope}] ${mem.key}: ${mem.value.slice(0, 200)}`;
    });
  }

  contextBlock += `\n═══════════════════════════════════════════`;

  return contextBlock;
}
