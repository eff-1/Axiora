import nodemailer from "nodemailer";

// ============================================================
// Real Transporter Configuration — Chapter 15 (Integrations)
// Supports custom SMTP (Gmail, Outlook, SendGrid, Mailtrap)
// ============================================================

export interface SendEmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  from?: string;
}

function getTransporter() {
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
  const sender = from ?? process.env.SMTP_FROM ?? "Axiora OS <notifications@axiora.ai>";

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: sender,
        to,
        subject,
        text,
        html: html ?? `<div style="font-family: sans-serif; padding: 20px; color: #333;">${text?.replace(/\n/g, "<br/>")}</div>`,
      });
      console.log("[Nodemailer] Email sent successfully:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error: any) {
      console.error("[Nodemailer] Failed to send email:", error?.message);
      return { success: false, error: error?.message };
    }
  } else {
    console.log(`[Email Dispatch Log Mode]
    FROM: ${sender}
    TO: ${to}
    SUBJECT: ${subject}
    BODY: ${text ?? html}
    (Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env to send real emails via your mail server)`);
    return { success: true, simulated: true };
  }
}
