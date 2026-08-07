import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { eventBus } from "@/lib/events/bus";

export async function GET() {
  try {
    const session = await auth();
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: true, customers: [] });
    }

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
    const session = await auth();
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });
    }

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
