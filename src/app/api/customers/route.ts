import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { eventBus } from "@/lib/events/bus";
import { getTenantSession, unauthorizedResponse, canWriteWorkspace, forbiddenResponse } from "@/lib/tenant";

export async function GET() {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

    const customers = await prisma.customer.findMany({
      where: { orgId },
      include: {
        invoices: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, customers });
  } catch (error) {
    console.error("Customers GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch customers" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    if (!canWriteWorkspace(tenant.role)) return forbiddenResponse();
    const orgId = tenant.orgId;

    const body = await req.json();
    const { name, email, company, phone, status, ltv } = body;

    if (!name || !email) {
      return NextResponse.json({ success: false, error: "Name and email are required" }, { status: 400 });
    }

    const customer = await prisma.customer.create({
      data: {
        orgId,
        name,
        email,
        company: company || null,
        phone: phone || null,
        status: status || "LEAD",
        ltv: ltv ? parseFloat(ltv) : 0,
      },
    });

    // Emit business event
    eventBus.emit("customer.created", {
      orgId,
      customerId: customer.id,
      name: customer.name,
      email: customer.email || undefined,
      company: customer.company || undefined,
      status: customer.status,
    });

    return NextResponse.json({ success: true, customer });
  } catch (error) {
    console.error("Customer creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to create customer" }, { status: 500 });
  }
}
