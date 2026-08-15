import { sendEmail } from "../src/lib/email/nodemailer";
import "dotenv/config";

async function testResend() {
  console.log("--------------------------------------------------");
  console.log("📧 Testing Resend Live Email Dispatch Engine");
  console.log("--------------------------------------------------");

  const result = await sendEmail({
    to: "delivered@resend.dev",
    subject: "Axiora Live AI Email Test",
    text: "This is a live test email dispatched via Axiora AI Business OS & Resend engine.",
  });

  console.log("Result:", result);
}

testResend().catch(console.error);
