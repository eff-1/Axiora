import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Chat Session History API
 * GET /api/ai/conversations — List sessions or fetch a session's messages
 * POST /api/ai/conversations — Create a new session
 * DELETE /api/ai/conversations?sessionId=... — Delete a session
 */

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    if (sessionId) {
      // Fetch messages for a specific session
      const chatSession = await prisma.aIChatSession.findFirst({
        where: { id: sessionId, orgId },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
            take: 100,
          },
        },
      });

      if (!chatSession) {
        return NextResponse.json({ success: false, error: "Session not found." }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        session: {
          id: chatSession.id,
          title: chatSession.title,
          mode: chatSession.mode,
          createdAt: chatSession.createdAt,
          messages: chatSession.messages.map((m) => ({
            id: m.id,
            role: m.role,
            modeId: m.modeId,
            modeName: m.modeName,
            text: m.content,
            toolsUsed: m.toolsUsed ? JSON.parse(m.toolsUsed) : [],
            pendingActions: m.actions ? JSON.parse(m.actions) : [],
            timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          })),
        },
      });
    }

    // List recent sessions (limit to 30 most recent to keep DB fast and lean)
    const sessions = await prisma.aIChatSession.findMany({
      where: { orgId },
      orderBy: { updatedAt: "desc" },
      take: 30,
      select: {
        id: true,
        title: true,
        mode: true,
        updatedAt: true,
        _count: { select: { messages: true } },
      },
    });

    return NextResponse.json({
      success: true,
      sessions: sessions.map((s) => ({
        id: s.id,
        title: s.title,
        mode: s.mode,
        messageCount: s._count.messages,
        updatedAt: s.updatedAt,
      })),
    });
  } catch (error: any) {
    console.error("[AIChatHistoryAPI] Error:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to fetch chat history." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { title, mode } = await req.json();

    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";
    const userId = session?.user?.id;

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    const newSession = await prisma.aIChatSession.create({
      data: {
        orgId,
        userId: userId || null,
        title: title || "New Conversation",
        mode: mode || "general",
      },
    });

    return NextResponse.json({
      success: true,
      session: {
        id: newSession.id,
        title: newSession.title,
        mode: newSession.mode,
        createdAt: newSession.createdAt,
      },
    });
  } catch (error: any) {
    console.error("[AIChatHistoryAPI] Error creating session:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to create chat session." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ success: false, error: "sessionId required." }, { status: 400 });
    }

    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    await prisma.aIChatSession.deleteMany({
      where: { id: sessionId, orgId },
    });

    return NextResponse.json({ success: true, message: "Chat session deleted." });
  } catch (error: any) {
    console.error("[AIChatHistoryAPI] Error deleting session:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to delete chat session." }, { status: 500 });
  }
}
