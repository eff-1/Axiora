import prisma from "@/lib/prisma";

export async function getDashboardStats(orgId: string) {
  const [
    totalRevenue,
    activeCustomers,
    pendingInvoices,
    activeWorkflows,
    recentActivity,
  ] = await Promise.all([
    // Total revenue from paid invoices
    prisma.invoice.aggregate({
      where: { orgId, status: "PAID" },
      _sum: { amount: true },
    }),
    // Active customer count
    prisma.customer.count({
      where: { orgId, status: "ACTIVE" },
    }),
    // Pending invoice count
    prisma.invoice.count({
      where: { orgId, status: { in: ["PENDING", "OVERDUE"] } },
    }),
    // Active workflow count
    prisma.workflow.count({
      where: { orgId, status: "ACTIVE" },
    }),
    // Recent audit log entries for activity feed
    prisma.auditLog.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { firstName: true, lastName: true } } },
    }),
  ]);

  return {
    totalRevenue: totalRevenue._sum.amount || 0,
    activeCustomers,
    pendingInvoices,
    activeWorkflows,
    recentActivity,
  };
}

export async function getRevenueByMonth(orgId: string) {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const invoices = await prisma.invoice.findMany({
    where: {
      orgId,
      status: "PAID",
      paidAt: { gte: sixMonthsAgo },
    },
    select: {
      amount: true,
      paidAt: true,
    },
    orderBy: { paidAt: "asc" },
  });

  // Group by month
  const monthlyRevenue: Record<string, number> = {};
  invoices.forEach((inv) => {
    if (inv.paidAt) {
      const key = inv.paidAt.toISOString().slice(0, 7); // YYYY-MM
      monthlyRevenue[key] = (monthlyRevenue[key] || 0) + inv.amount;
    }
  });

  return monthlyRevenue;
}
