import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { eventBus } from "@/lib/events/bus";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let session = null;
    try {
      session = await auth();
    } catch {
      // Dev mode fallback
    }
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });
    }

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, orgId },
      include: { customer: true },
    });

    if (!existingInvoice) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    // Update invoice status to PAID
    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: "PAID",
        paidAt: new Date(),
      },
      include: { customer: true },
    });

    // Update Customer LTV if customer exists
    if (updated.customerId) {
      await prisma.customer.update({
        where: { id: updated.customerId },
        data: {
          ltv: { increment: updated.amount },
          status: "ACTIVE",
        },
      });
    }

    const invoice = {
      ...updated,
      number: updated.invoiceNumber,
      notes: updated.description,
    };

    // Emit invoice.paid business event -> triggers Audit Log & Automations!
    eventBus.emit("invoice.paid", {
      orgId,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      number: invoice.invoiceNumber,
      amount: invoice.amount,
      customerName: invoice.customer?.name || "Customer",
      paidAt: invoice.paidAt ? invoice.paidAt.toISOString() : new Date().toISOString(),
    });

    return NextResponse.json({ success: true, invoice });
  } catch (error) {
    console.error("Record payment error:", error);
    return NextResponse.json({ success: false, error: "Failed to record payment" }, { status: 500 });
  }
}
