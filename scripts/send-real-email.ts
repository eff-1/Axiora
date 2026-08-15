import { sendEmail } from "../src/lib/email/nodemailer";
import "dotenv/config";

async function sendToFaruq() {
  console.log("--------------------------------------------------");
  console.log("📧 Dispatching Live Email to faruqs01@gmail.com via Resend...");
  console.log("--------------------------------------------------");

  const result = await sendEmail({
    to: "ariyofaruq1@gmail.com",
    subject: "Axiora AI Business Operating System — Live Dispatch Verification",
    text: `Hello Faruq,

This is an automated live email verification sent from your Axiora AI Business Operating System via Resend (https://resend.com).

If you are reading this email in your inbox, your Resend API integration (re_DidmYm5Z...) is 100% LIVE and WORKING!

System Details:
• Product: Axiora AI OS (HafTech)
• Dispatch Engine: Resend SMTP / API
• Environment: Production Active

Best regards,
Axiora Executive Team`,
  });

  console.log("Dispatch Result:", result);
}

sendToFaruq().catch(console.error);
