import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { eventBus } from "@/lib/events/bus";
import { createUnifiedCheckoutSession, PaymentProvider } from "@/lib/payments/gateway";
import { sendEmail } from "@/lib/email/nodemailer";

async function getOrgId(): Promise<string | null> {
  try {
    const session = await auth();
    if (session?.user?.orgId) return session.user.orgId;
  } catch {}
  const org = await prisma.organization.findFirst();
  return org?.id ?? null;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orgId = await getOrgId();

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });
    }

    const session = await auth().catch(() => null);
    const body = await req.json().catch(() => ({}));
    const { checkout, provider = "STRIPE" } = body;

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, orgId },
      include: { customer: true },
    });

    if (!existingInvoice) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    // Handle Online Checkout Request (Stripe or Bachs.io Bank Connection)
    if (checkout) {
      const origin = req.headers.get("origin") ?? "http://localhost:3000";
      const checkoutResult = await createUnifiedCheckoutSession({
        provider: provider as PaymentProvider,
        invoiceId: existingInvoice.id,
        invoiceNumber: existingInvoice.invoiceNumber,
        amount: existingInvoice.amount,
        customerEmail: existingInvoice.customer?.email ?? undefined,
        customerName: existingInvoice.customer?.name ?? undefined,
        successUrl: `${origin}/dashboard/invoices?paid=true&invoiceId=${existingInvoice.id}`,
        cancelUrl: `${origin}/dashboard/invoices?canceled=true`,
      });

      return NextResponse.json({ success: true, checkout: checkoutResult, provider });
    }

    // Process Direct Payment Lifecycle
    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: "PAID",
        paidAt: new Date(),
      },
      include: { customer: true },
    });

    // Update Customer LTV if attached
    if (updated.customerId) {
      await prisma.customer.update({
        where: { id: updated.customerId },
        data: {
          ltv: { increment: updated.amount },
          status: "ACTIVE",
        },
      });
    }

    // Emit invoice.paid business event -> triggers EventBus listeners
    eventBus.emit("invoice.paid", {
      orgId,
      invoiceId: updated.id,
      invoiceNumber: updated.invoiceNumber,
      number: updated.invoiceNumber,
      amount: updated.amount,
      customerName: updated.customer?.name || "Customer",
      paidAt: updated.paidAt ? updated.paidAt.toISOString() : new Date().toISOString(),
    });

    // Create Notification in DB
    await prisma.notification.create({
      data: {
        orgId,
        title: "Payment Received",
        message: `Invoice #${updated.invoiceNumber} ($${updated.amount.toLocaleString()}) was successfully paid by ${updated.customer?.name || "Client"}.`,
        type: "SUCCESS",
        link: "/dashboard/invoices",
      },
    });

    // Audit Log Entry
    await prisma.auditLog.create({
      data: {
        orgId,
        userId: session?.user?.id || null,
        action: "INVOICE_PAID",
        resource: "Invoice",
        details: JSON.stringify({
          invoiceNumber: updated.invoiceNumber,
          amount: updated.amount,
          customer: updated.customer?.name,
        }),
      },
    });

    // Dispatch Email Receipt via Nodemailer if customer email present
    if (updated.customer?.email) {
      await sendEmail({
        to: updated.customer.email,
        subject: `Receipt for Invoice #${updated.invoiceNumber}`,
        text: `Thank you for your payment!\n\nInvoice: #${updated.invoiceNumber}\nAmount Paid: $${updated.amount.toLocaleString()}\nDate: ${new Date().toLocaleDateString()}\n\nBest regards,\nAxiora Team`,
      });
    }

    return NextResponse.json({ success: true, invoice: updated });
  } catch (error) {
    console.error("Record payment error:", error);
    return NextResponse.json({ success: false, error: "Failed to record payment" }, { status: 500 });
  }
}
