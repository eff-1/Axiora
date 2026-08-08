import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/payments/stripe";
import prisma from "@/lib/prisma";
import { eventBus } from "@/lib/events/bus";
import { sendEmail } from "@/lib/email/nodemailer";

export async function POST(req: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook secret not configured" }, { status: 400 });
  }

  const payload = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err: any) {
    console.error("[Stripe Webhook] Signature verification failed:", err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle Stripe Payment Events
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;
    const invoiceId = session.metadata?.invoiceId;

    if (invoiceId) {
      const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: { customer: true },
      });

      if (invoice && invoice.status !== "PAID") {
        const updated = await prisma.invoice.update({
          where: { id: invoice.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
          },
          include: { customer: true },
        });

        // Increment Customer LTV
        if (updated.customerId) {
          await prisma.customer.update({
            where: { id: updated.customerId },
            data: { ltv: { increment: updated.amount }, status: "ACTIVE" },
          });
        }

        // Emit EventBus Event
        eventBus.emit("invoice.paid", {
          orgId: updated.orgId,
          invoiceId: updated.id,
          invoiceNumber: updated.invoiceNumber,
          number: updated.invoiceNumber,
          amount: updated.amount,
          customerName: updated.customer?.name || "Customer",
          paidAt: updated.paidAt ? updated.paidAt.toISOString() : new Date().toISOString(),
        });

        // Team Notification
        await prisma.notification.create({
          data: {
            orgId: updated.orgId,
            title: "Stripe Payment Succeeded",
            message: `Stripe processed $${updated.amount.toLocaleString()} for Invoice #${updated.invoiceNumber}.`,
            type: "SUCCESS",
            link: "/dashboard/invoices",
          },
        });

        // Email Receipt
        if (updated.customer?.email) {
          await sendEmail({
            to: updated.customer.email,
            subject: `Payment Confirmed — Invoice #${updated.invoiceNumber}`,
            text: `Your online payment of $${updated.amount.toLocaleString()} via Stripe was successful.\n\nThank you for your business!`,
          });
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
