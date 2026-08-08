import Stripe from "stripe";

// ============================================================
// Real Stripe Client — Chapter 15 (Integrations)
// ============================================================

export function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return null;

  return new Stripe(secretKey, {
    apiVersion: "2025-02-24.acacia" as any,
  });
}

export interface CreateCheckoutSessionOptions {
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  customerEmail?: string;
  customerName?: string;
  successUrl: string;
  cancelUrl: string;
}

export async function createStripeCheckoutSession({
  invoiceId,
  invoiceNumber,
  amount,
  customerEmail,
  customerName,
  successUrl,
  cancelUrl,
}: CreateCheckoutSessionOptions) {
  const stripe = getStripeClient();

  if (stripe) {
    try {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        customer_email: customerEmail,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `Axiora Invoice #${invoiceNumber}`,
                description: `Invoice payment for ${customerName || "Customer"}`,
              },
              unit_amount: Math.round(amount * 100), // Stripe expects cents
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        metadata: {
          invoiceId,
          invoiceNumber,
        },
        success_url: successUrl,
        cancel_url: cancelUrl,
      });

      return { success: true, url: session.url, sessionId: session.id };
    } catch (error: any) {
      console.error("[Stripe] Checkout Session Creation Error:", error?.message);
      return { success: false, error: error?.message };
    }
  }

  // Test mode fallback when STRIPE_SECRET_KEY is not yet configured in .env
  return {
    success: true,
    simulated: true,
    url: `${successUrl}?simulated_payment=true&invoiceId=${invoiceId}`,
    message: "Stripe test mode simulated — invoice payment approved.",
  };
}
