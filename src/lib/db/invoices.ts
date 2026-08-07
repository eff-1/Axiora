import prisma from "@/lib/prisma";
import type { InvoiceStatus } from "@prisma/client";

export async function getInvoices(orgId: string) {
  return prisma.invoice.findMany({
    where: { orgId },
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { name: true, company: true } },
    },
  });
}

export async function createInvoice(
  orgId: string,
  data: {
    invoiceNumber: string;
    amount: number;
    status?: InvoiceStatus;
    dueDate?: Date;
    customerId?: string;
    description?: string;
  }
) {
  return prisma.invoice.create({
    data: { ...data, orgId },
  });
}

export async function updateInvoiceStatus(
  orgId: string,
  invoiceId: string,
  status: InvoiceStatus
) {
  return prisma.invoice.updateMany({
    where: { id: invoiceId, orgId },
    data: {
      status,
      paidAt: status === "PAID" ? new Date() : undefined,
    },
  });
}

export async function getInvoiceStats(orgId: string) {
  const [outstanding, collected, overdue, totalInvoices] = await Promise.all([
    // Total outstanding (pending + overdue)
    prisma.invoice.aggregate({
      where: { orgId, status: { in: ["PENDING", "OVERDUE"] } },
      _sum: { amount: true },
      _count: true,
    }),
    // Collected this month
    prisma.invoice.aggregate({
      where: {
        orgId,
        status: "PAID",
        paidAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
      _sum: { amount: true },
    }),
    // Overdue amount
    prisma.invoice.aggregate({
      where: { orgId, status: "OVERDUE" },
      _sum: { amount: true },
      _count: true,
    }),
    // Total count
    prisma.invoice.count({ where: { orgId } }),
  ]);

  return {
    totalOutstanding: outstanding._sum.amount || 0,
    outstandingCount: outstanding._count || 0,
    collectedThisMonth: collected._sum.amount || 0,
    overdueAmount: overdue._sum.amount || 0,
    overdueCount: overdue._count || 0,
    totalInvoices,
  };
}
