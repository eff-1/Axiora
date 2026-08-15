import nodemailer from "nodemailer";

// ============================================================
// Real Transporter Configuration — Chapter 15 (Integrations)
// Supports Resend API key, Gmail, SendGrid, and custom SMTP
// ============================================================

export interface SendEmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  from?: string;
}

function getTransporter() {
  // Automatic Resend integration if RESEND_API_KEY is present
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    return nodemailer.createTransport({
      host: "smtp.resend.com",
      port: 465,
      secure: true,
      auth: {
        user: "resend",
        pass: resendApiKey,
      },
    });
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  // Fallback dev transporter (logs to console cleanly)
  return null;
}

export async function sendEmail({ to, subject, text, html, from }: SendEmailOptions) {
  const transporter = getTransporter();
  const resendApiKey = process.env.RESEND_API_KEY;
  const sender = from ?? process.env.SMTP_FROM ?? (resendApiKey ? "Axiora OS <onboarding@resend.dev>" : "Axiora OS <notifications@axiora.ai>");

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: sender,
        to,
        subject,
        text,
        html: html ?? `<div style="font-family: sans-serif; padding: 20px; color: #333; line-height: 1.6;">${text?.replace(/\n/g, "<br/>")}</div>`,
      });
      console.log("[EmailEngine] Email dispatched successfully:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error: any) {
      console.error("[EmailEngine] Failed to dispatch email:", error?.message);
      return { success: false, error: error?.message };
    }
  } else {
    console.log(`[Email Dispatch Log Mode]
    FROM: ${sender}
    TO: ${to}
    SUBJECT: ${subject}
    BODY: ${text ?? html}
    (Set RESEND_API_KEY="re_..." in .env to send real emails via Resend)`);
    return { success: true, simulated: true };
  }
}
