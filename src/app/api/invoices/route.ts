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
      return NextResponse.json({ success: true, invoices: [] });
    }

    const rawInvoices = await prisma.invoice.findMany({
      where: { orgId },
      include: {
        customer: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const invoices = rawInvoices.map((inv) => ({
      ...inv,
      number: inv.invoiceNumber,
      notes: inv.description,
    }));

    return NextResponse.json({ success: true, invoices });
  } catch (error) {
    console.error("Invoices GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch invoices" }, { status: 500 });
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
    const { customerId, amount, dueDate, notes } = body;

    if (!customerId || !amount) {
      return NextResponse.json({ success: false, error: "Customer and amount are required" }, { status: 400 });
    }

    const invoiceCount = await prisma.invoice.count({ where: { orgId } });
    const invoiceNumber = `INV-2026-${String(invoiceCount + 1).padStart(3, "0")}`;

    const numAmount = parseFloat(amount);
    const dateDue = dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const created = await prisma.invoice.create({
      data: {
        orgId,
        customerId,
        invoiceNumber,
        amount: numAmount,
        status: "PENDING",
        dueDate: dateDue,
        description: notes || null,
      },
      include: {
        customer: true,
      },
    });

    const invoice = {
      ...created,
      number: created.invoiceNumber,
      notes: created.description,
    };

    // Emit business event
    eventBus.emit("invoice.created", {
      orgId,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      number: invoice.invoiceNumber,
      amount: invoice.amount,
      customerName: invoice.customer?.name || "Customer",
      dueDate: invoice.dueDate ? invoice.dueDate.toISOString() : undefined,
    });

    return NextResponse.json({ success: true, invoice });
  } catch (error) {
    console.error("Invoice creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to create invoice" }, { status: 500 });
  }
}
