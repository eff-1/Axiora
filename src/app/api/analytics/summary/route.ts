import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: true, summary: null });
    }

    // Aggregate real metrics from Neon PostgreSQL
    const [
      customerCount,
      activeCustomers,
      invoiceAgg,
      paidInvoiceAgg,
      overdueInvoiceAgg,
      pendingInvoiceCount,
      projectCount,
      activeProjects,
      taskCount,
      completedTasks,
      auditLogCount,
      totalLTV,
    ] = await Promise.all([
      prisma.customer.count({ where: { orgId } }),
      prisma.customer.count({ where: { orgId, status: "ACTIVE" } }),
      prisma.invoice.aggregate({ where: { orgId }, _sum: { amount: true }, _count: true }),
      prisma.invoice.aggregate({ where: { orgId, status: "PAID" }, _sum: { amount: true }, _count: true }),
      prisma.invoice.aggregate({ where: { orgId, status: "OVERDUE" }, _sum: { amount: true }, _count: true }),
      prisma.invoice.count({ where: { orgId, status: "PENDING" } }),
      prisma.project.count({ where: { orgId } }),
      prisma.project.count({ where: { orgId, status: "IN_PROGRESS" } }),
      prisma.task.count({ where: { project: { orgId } } }),
      prisma.task.count({ where: { project: { orgId }, status: "DONE" } }),
      prisma.auditLog.count({ where: { orgId } }),
      prisma.customer.aggregate({ where: { orgId }, _sum: { ltv: true } }),
    ]);

    const totalRevenue = invoiceAgg._sum.amount || 0;
    const collectedRevenue = paidInvoiceAgg._sum.amount || 0;
    const overdueRevenue = overdueInvoiceAgg._sum.amount || 0;
    const outstandingRevenue = totalRevenue - collectedRevenue;
    const aggregateLTV = totalLTV._sum.ltv || 0;

    // Predictive BI Calculations (Chapter 10.4 & 18)
    const forecastQ3 = Math.round(collectedRevenue * 1.25 + aggregateLTV * 0.15);
    const forecastQ4 = Math.round(collectedRevenue * 1.6 + aggregateLTV * 0.3);
    const retentionRate = customerCount > 0 ? Math.round((activeCustomers / customerCount) * 100) : 100;
    const healthScore = overdueRevenue > 5000 ? "WARNING" : "OPTIMAL";

    const aiRecommendations = [];
    if (overdueRevenue > 0) {
      aiRecommendations.push(
        `⚡ Finance AI Alert: $${overdueRevenue.toLocaleString()} in overdue accounts detected. Recommend dispatching automated payment reminders via Finance AI.`
      );
    }
    if (taskCount > 0 && completedTasks / taskCount < 0.5) {
      aiRecommendations.push(
        `🎯 Operations AI Alert: Task completion velocity is at ${Math.round((completedTasks / taskCount) * 100)}%. Recommend reviewing blocked Kanban milestones.`
      );
    }
    if (activeCustomers > 0) {
      aiRecommendations.push(
        `📈 Sales AI Projection: Customer LTV pool of $${aggregateLTV.toLocaleString()} indicates strong Q3 expansion potential (${forecastQ3.toLocaleString()}).`
      );
    }

    const summary = {
      customers: {
        total: customerCount,
        active: activeCustomers,
        totalLTV: aggregateLTV,
        retentionRate,
      },
      invoices: {
        total: invoiceAgg._count,
        totalRevenue,
        collected: collectedRevenue,
        outstanding: outstandingRevenue,
        overdue: overdueRevenue,
        overdueCount: overdueInvoiceAgg._count,
        pending: pendingInvoiceCount,
        paid: paidInvoiceAgg._count,
      },
      projects: {
        total: projectCount,
        active: activeProjects,
      },
      tasks: {
        total: taskCount,
        completed: completedTasks,
        completionRate: taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0,
      },
      forecasting: {
        forecastQ3,
        forecastQ4,
        healthScore,
        aiRecommendations,
      },
      system: {
        auditLogs: auditLogCount,
      },
    };

    return NextResponse.json({ success: true, summary });
  } catch (error) {
    console.error("Analytics summary error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate analytics summary" }, { status: 500 });
  }
}
