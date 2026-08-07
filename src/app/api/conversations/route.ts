import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import eventBus from "@/lib/events/bus";
import { sendEmail } from "@/lib/email/nodemailer";

async function getOrgId(): Promise<string | null> {
  try {
    const session = await auth();
    if (session?.user?.orgId) return session.user.orgId;
  } catch {}
  const org = await prisma.organization.findFirst();
  return org?.id ?? null;
}

export async function GET() {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: true, conversations: [] });

    const conversations = await prisma.conversation.findMany({
      where: { orgId },
      include: {
        customer: true,
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ success: true, conversations });
  } catch (error) {
    console.error("Conversations GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch conversations" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });

    const session = await auth().catch(() => null);
    const body = await req.json();
    const { conversationId, content, customerId, subject, channel } = body;

    if (!content) {
      return NextResponse.json({ success: false, error: "Message content is required" }, { status: 400 });
    }

    if (conversationId) {
      // Add message to existing conversation
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: { customer: true },
      });

      if (!conversation) {
        return NextResponse.json({ success: false, error: "Conversation not found" }, { status: 404 });
      }

      const message = await prisma.message.create({
        data: {
          conversationId,
          content,
          isInbound: false,
          senderId: session?.user?.id || null,
        },
      });

      await prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });

      // Dispatch real email if channel is EMAIL and customer has email address
      if (conversation.channel === "EMAIL" && conversation.customer?.email) {
        await sendEmail({
          to: conversation.customer.email,
          subject: `Re: ${conversation.subject}`,
          text: content,
        });
      }

      // Audit log & EventBus
      await prisma.auditLog.create({
        data: {
          orgId,
          userId: session?.user?.id || null,
          action: "INBOX_MESSAGE_SENT",
          resource: "Conversation",
          details: JSON.stringify({ conversationId, channel: conversation.channel, recipient: conversation.customer?.email }),
        },
      });

      return NextResponse.json({ success: true, message });
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        orgId,
        customerId: customerId || null,
        subject: subject || "Inbound Customer Inquiry",
        channel: channel || "EMAIL",
        status: "OPEN",
        messages: {
          create: {
            content,
            isInbound: true,
          },
        },
      },
      include: {
        customer: true,
        messages: true,
      },
    });

    return NextResponse.json({ success: true, conversation });
  } catch (error) {
    console.error("Conversation POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to send message" }, { status: 500 });
  }
}
