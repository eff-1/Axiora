import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import eventBus from "@/lib/events/bus";

export async function GET() {
  try {
    const session = await auth();
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: true, conversations: [] });
    }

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
    const session = await auth();
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });
    }

    const body = await req.json();
    const { conversationId, content, customerId, subject, channel } = body;

    if (conversationId) {
      // Add message to existing conversation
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
