import "dotenv/config";
import { sendEmail } from "../src/lib/email/nodemailer";

async function sendTestEmail() {
  const recipient = process.env.TEST_EMAIL_RECIPIENT;
  if (!recipient) {
    console.error("Set TEST_EMAIL_RECIPIENT in your environment before running this script.");
    process.exit(1);
  }
  const res = await sendEmail({
    to: recipient,
    subject: "Axiora SMTP Test",
    text: "This is a test email from Axiora.",
  });
  console.log("Email result:", res);
}

sendTestEmail().catch(console.error);
