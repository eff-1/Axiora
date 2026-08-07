import prisma from "@/lib/prisma";
import type { CustomerStatus } from "@prisma/client";

export async function getCustomers(orgId: string) {
  return prisma.customer.findMany({
    where: { orgId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { invoices: true } },
    },
  });
}

export async function getCustomerById(orgId: string, customerId: string) {
  return prisma.customer.findFirst({
    where: { id: customerId, orgId },
    include: {
      invoices: { orderBy: { createdAt: "desc" }, take: 10 },
      conversations: { orderBy: { updatedAt: "desc" }, take: 5 },
    },
  });
}

export async function createCustomer(
  orgId: string,
  data: {
    name: string;
    company?: string;
    email?: string;
    phone?: string;
    status?: CustomerStatus;
  }
) {
  return prisma.customer.create({
    data: { ...data, orgId },
  });
}

export async function updateCustomer(
  orgId: string,
  customerId: string,
  data: Partial<{
    name: string;
    company: string;
    email: string;
    phone: string;
    status: CustomerStatus;
    ltv: number;
    notes: string;
  }>
) {
  return prisma.customer.updateMany({
    where: { id: customerId, orgId },
    data,
  });
}

export async function deleteCustomer(orgId: string, customerId: string) {
  return prisma.customer.deleteMany({
    where: { id: customerId, orgId },
  });
}

export async function getCustomerStats(orgId: string) {
  const [total, active, newThisMonth, avgLtv] = await Promise.all([
    prisma.customer.count({ where: { orgId } }),
    prisma.customer.count({ where: { orgId, status: "ACTIVE" } }),
    prisma.customer.count({
      where: {
        orgId,
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
    prisma.customer.aggregate({
      where: { orgId, status: "ACTIVE" },
      _avg: { ltv: true },
    }),
  ]);

  return {
    total,
    active,
    newThisMonth,
    avgLtv: avgLtv._avg.ltv || 0,
  };
}
