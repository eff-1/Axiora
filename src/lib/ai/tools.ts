import prisma from "@/lib/prisma";
import eventBus from "@/lib/events/bus";

export interface ToolResult {
  toolName: string;
  summary: string;
  data: any;
}

export async function executeAITool(
  toolName: string,
  orgId: string,
  args: Record<string, any> = {}
): Promise<ToolResult> {
  switch (toolName) {
    case "get_revenue_summary": {
      const [totalRevenue, paidInvoices, pendingInvoices, overdueInvoices] = await Promise.all([
        prisma.invoice.aggregate({ where: { orgId, status: "PAID" }, _sum: { amount: true } }),
        prisma.invoice.count({ where: { orgId, status: "PAID" } }),
        prisma.invoice.findMany({ where: { orgId, status: "PENDING" }, include: { customer: true } }),
        prisma.invoice.findMany({ where: { orgId, status: "OVERDUE" }, include: { customer: true } }),
      ]);

      const totalPaid = totalRevenue._sum.amount || 0;
      const pendingTotal = pendingInvoices.reduce((acc, inv) => acc + inv.amount, 0);
      const overdueTotal = overdueInvoices.reduce((acc, inv) => acc + inv.amount, 0);

      return {
        toolName: "get_revenue_summary",
        summary: `Total Revenue: $${totalPaid.toLocaleString()} | Pending: $${pendingTotal.toLocaleString()} (${pendingInvoices.length}) | Overdue: $${overdueTotal.toLocaleString()} (${overdueInvoices.length})`,
        data: {
          totalPaid,
          paidCount: paidInvoices,
          pendingTotal,
          pendingCount: pendingInvoices.length,
          overdueTotal,
          overdueCount: overdueInvoices.length,
          overdueDetails: overdueInvoices.map((i) => ({
            number: i.invoiceNumber,
            customer: i.customer?.name || i.customer?.company || "Unknown",
            amount: i.amount,
            dueDate: i.dueDate,
          })),
        },
      };
    }

    case "get_customer_insights": {
      const [totalCustomers, activeCustomers, topCustomers] = await Promise.all([
        prisma.customer.count({ where: { orgId } }),
        prisma.customer.count({ where: { orgId, status: "ACTIVE" } }),
        prisma.customer.findMany({
          where: { orgId },
          orderBy: { ltv: "desc" },
          take: 5,
        }),
      ]);

      return {
        toolName: "get_customer_insights",
        summary: `Total Customers: ${totalCustomers} (${activeCustomers} active). Top LTV customer: ${topCustomers[0]?.name || "N/A"} ($${topCustomers[0]?.ltv || 0})`,
        data: {
          totalCustomers,
          activeCustomers,
          topAccounts: topCustomers.map((c) => ({
            name: c.name,
            company: c.company,
            status: c.status,
            ltv: c.ltv,
          })),
        },
      };
    }

    case "get_project_status": {
      const [projects, activeTasks] = await Promise.all([
        prisma.project.findMany({
          where: { orgId },
          include: { tasks: true },
        }),
        prisma.task.findMany({
          where: { project: { orgId } },
          take: 10,
        }),
      ]);

      return {
        toolName: "get_project_status",
        summary: `Total Projects: ${projects.length}. Active Projects: ${projects.filter((p) => p.status === "IN_PROGRESS").length}`,
        data: {
          projects: projects.map((p) => ({
            name: p.name,
            client: p.clientName,
            status: p.status,
            progress: p.progress,
            taskCount: p.tasks.length,
          })),
          recentTasks: activeTasks.map((t) => ({
            title: t.title,
            status: t.status,
          })),
        },
      };
    }

    case "get_system_overview": {
      const [users, workflows, auditLogs] = await Promise.all([
        prisma.user.count({ where: { orgId } }),
        prisma.workflow.findMany({ where: { orgId, status: "ACTIVE" } }),
        prisma.auditLog.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, take: 5 }),
      ]);

      return {
        toolName: "get_system_overview",
        summary: `Users: ${users} | Active Workflows: ${workflows.length} | Recent Audit Events: ${auditLogs.length}`,
        data: {
          userCount: users,
          activeWorkflows: workflows.map((w) => ({ name: w.name, trigger: w.trigger, runs: w.runs })),
          recentActivity: auditLogs.map((a) => ({ action: a.action, resource: a.resource, date: a.createdAt })),
        },
      };
    }

    case "create_customer_lead": {
      const name = args.name || "Apex Enterprise";
      const company = args.company || "Apex Global Corp";
      const email = args.email || `contact@${name.toLowerCase().replace(/[^a-z0-0]/g, "")}.com`;
      const ltv = args.ltv ? parseFloat(args.ltv) : 15000;

      const customer = await prisma.customer.create({
        data: {
          orgId,
          name,
          company,
          email,
          status: "LEAD",
          ltv,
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

      return {
        toolName: "create_customer_lead",
        summary: `Created new Customer Lead "${customer.name}" (${customer.company}) with $${customer.ltv.toLocaleString()} estimated LTV. Emitted customer.created event.`,
        data: { customer },
      };
    }

    case "update_invoice_status": {
      const targetStatus = args.status === "PAID" ? "PAID" : "OVERDUE";
      const invoice = await prisma.invoice.findFirst({
        where: { orgId },
        orderBy: { createdAt: "desc" },
        include: { customer: true },
      });

      if (!invoice) {
        return {
          toolName: "update_invoice_status",
          summary: "No invoice found to update.",
          data: { status: "not_found" },
        };
      }

      const updated = await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: targetStatus,
          paidAt: targetStatus === "PAID" ? new Date() : null,
        },
      });

      if (targetStatus === "PAID") {
        eventBus.emit("invoice.paid", {
          orgId,
          invoiceId: updated.id,
          invoiceNumber: updated.invoiceNumber,
          amount: updated.amount,
          customerName: invoice.customer?.name || "Customer",
        });
      } else {
        eventBus.emit("invoice.overdue", {
          orgId,
          invoiceId: updated.id,
          invoiceNumber: updated.invoiceNumber,
          amount: updated.amount,
          customerName: invoice.customer?.name || "Customer",
        });
      }

      return {
        toolName: "update_invoice_status",
        summary: `Updated Invoice ${updated.invoiceNumber} status to "${targetStatus}" ($${updated.amount.toLocaleString()}). Emitted invoice.${targetStatus.toLowerCase()} event.`,
        data: { invoice: updated },
      };
    }

    case "create_project_task": {
      const project = await prisma.project.findFirst({ where: { orgId } });
      if (!project) {
        return {
          toolName: "create_project_task",
          summary: "No active project found to attach task.",
          data: { status: "no_project" },
        };
      }

      const taskTitle = args.title || "Critical delivery milestone review";
      const task = await prisma.task.create({
        data: {
          projectId: project.id,
          title: taskTitle,
          status: "TODO",
          priority: 1,
        },
      });

      eventBus.emit("task.status_changed", {
        orgId,
        taskId: task.id,
        taskTitle: task.title,
        projectId: project.id,
        status: task.status,
      });

      return {
        toolName: "create_project_task",
        summary: `Created Task "${task.title}" in Project "${project.name}". Emitted task.status_changed event.`,
        data: { task, project: project.name },
      };
    }

    case "get_calendar_agenda": {
      const events = await prisma.calendarEvent.findMany({
        where: { orgId },
        orderBy: { startTime: "asc" },
        take: 5,
      });

      return {
        toolName: "get_calendar_agenda",
        summary: `Fetched ${events.length} scheduled calendar events.`,
        data: { events },
      };
    }

    case "get_team_members": {
      const users = await prisma.user.findMany({
        where: { orgId },
        select: { id: true, firstName: true, lastName: true, email: true, role: true },
      });

      return {
        toolName: "get_team_members",
        summary: `Active Team Directory: ${users.length} members loaded.`,
        data: { users },
      };
    }

    case "create_calendar_event": {
      const title = args.title || "Client Strategy Session";
      const description = args.description || "Scheduled via Reception AI Assistant";
      const start = args.startTime ? new Date(args.startTime) : new Date(Date.now() + 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + 60 * 60 * 1000);

      const event = await prisma.calendarEvent.create({
        data: {
          orgId,
          title,
          description,
          startTime: start,
          endTime: end,
          type: "MEETING",
          location: "Virtual Meeting Room",
        },
      });

      eventBus.emit("appointment.booked", {
        orgId,
        eventId: event.id,
        title: event.title,
        startTime: event.startTime.toISOString(),
      });

      return {
        toolName: "create_calendar_event",
        summary: `Scheduled Meeting "${event.title}" for ${event.startTime.toLocaleDateString()} at ${event.startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Emitted appointment.booked event.`,
        data: { event },
      };
    }

    case "send_invoice_reminder": {
      const overdueInvoices = await prisma.invoice.findMany({
        where: { orgId, status: "OVERDUE" },
        include: { customer: true },
      });

      if (overdueInvoices.length === 0) {
        return {
          toolName: "send_invoice_reminder",
          summary: "No overdue invoices found to remind.",
          data: { remindedCount: 0, details: [] },
        };
      }

      for (const inv of overdueInvoices) {
        eventBus.emit("invoice.overdue", {
          orgId,
          invoiceId: inv.id,
          invoiceNumber: inv.invoiceNumber,
          amount: inv.amount,
          customerName: inv.customer?.name || "Customer",
        });
      }

      return {
        toolName: "send_invoice_reminder",
        summary: `Dispatched payment reminders for ${overdueInvoices.length} overdue invoices totaling $${overdueInvoices.reduce((a, b) => a + b.amount, 0).toLocaleString()}. Emitted invoice.overdue events.`,
        data: {
          remindedCount: overdueInvoices.length,
          details: overdueInvoices.map((i) => ({ number: i.invoiceNumber, amount: i.amount, customer: i.customer?.name })),
        },
      };
    }

    case "generate_bi_analytics": {
      const [customers, paidAgg, overdueAgg, projects] = await Promise.all([
        prisma.customer.count({ where: { orgId } }),
        prisma.invoice.aggregate({ where: { orgId, status: "PAID" }, _sum: { amount: true } }),
        prisma.invoice.aggregate({ where: { orgId, status: "OVERDUE" }, _sum: { amount: true } }),
        prisma.project.count({ where: { orgId, status: "IN_PROGRESS" } }),
      ]);

      const revenue = paidAgg._sum.amount || 0;
      const atRisk = overdueAgg._sum.amount || 0;
      const projectedQ3 = revenue * 1.25;

      return {
        toolName: "generate_bi_analytics",
        summary: `BI Report Generated: $${revenue.toLocaleString()} Revenue | $${projectedQ3.toLocaleString()} Projected Growth | $${atRisk.toLocaleString()} At Risk`,
        data: {
          totalCustomers: customers,
          activeProjects: projects,
          revenueCollected: revenue,
          revenueAtRisk: atRisk,
          projectedQ3,
          healthScore: atRisk > 10000 ? "WARNING" : "OPTIMAL",
        },
      };
    }

    default:
      return {
        toolName,
        summary: `Query executed for ${toolName}`,
        data: { status: "success" },
      };
  }
}

