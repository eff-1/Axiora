import { NextResponse } from "next/server";
import { processChat } from "@/lib/ai/agent";
import prisma from "@/lib/prisma";
import { getTenantSession, unauthorizedResponse } from "@/lib/tenant";

const userRateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = userRateMap.get(userId);
  if (!entry || now > entry.resetAt) {
    userRateMap.set(userId, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();

    if (!checkRateLimit(tenant.userId)) {
      return NextResponse.json(
        { error: "Rate limit reached. Please wait a moment before sending another request." },
        { status: 429 }
      );
    }

    const { message, operatingMode, history = [], sessionId } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    if (message.length > 4000) {
      return NextResponse.json({ error: "Message exceeds 4,000 character limit." }, { status: 400 });
    }

    const orgId = tenant.orgId;
    const userId = tenant.userId;

    // Resolve or create AIChatSession if requested
    let currentSessionId = sessionId;
    if (currentSessionId) {
      const existingSession = await prisma.aIChatSession.findFirst({
        where: { id: currentSessionId, orgId },
      });
      if (existingSession) {
        // Auto-update title if it's still default
        if (existingSession.title === "New Conversation" && message.length > 0) {
          await prisma.aIChatSession.update({
            where: { id: existingSession.id },
            data: { title: message.slice(0, 40) },
          }).catch(() => {});
        }
      } else {
        currentSessionId = null;
      }
    }

    // Execute the unified AI agent with role-scoped tools
    const result = await processChat(
      message,
      orgId,
      userId || undefined,
      history,
      operatingMode || "general",
      tenant.role
    );

    // Persist messages if session exists
    if (currentSessionId) {
      try {
        await prisma.aIChatMessage.createMany({
          data: [
            {
              sessionId: currentSessionId,
              role: "user",
              modeId: operatingMode || "general",
              modeName: "User",
              content: message,
            },
            {
              sessionId: currentSessionId,
              role: "assistant",
              modeId: result.operatingMode.id,
              modeName: result.operatingMode.name,
              content: result.text,
              toolsUsed: result.toolsUsed.length > 0 ? JSON.stringify(result.toolsUsed) : null,
              actions: result.pendingActions.length > 0 ? JSON.stringify(result.pendingActions) : null,
            },
          ],
        });

        await prisma.aIChatSession.update({
          where: { id: currentSessionId },
          data: { updatedAt: new Date() },
        });
      } catch (err: any) {
        console.warn("[AIChatAPI] Message persistence notice:", err?.message);
      }
    }

    // Audit log for tool-using AI actions
    if (result.toolsUsed.length > 0) {
      try {
        await prisma.auditLog.create({
          data: {
            orgId,
            userId: userId ?? null,
            action: `AI_${result.operatingMode.id.toUpperCase()}_ACTION`,
            resource: "AIEngine",
            details: JSON.stringify({
              mode: result.operatingMode.id,
              toolsUsed: result.toolsUsed,
              query: message.slice(0, 200),
              pendingActions: result.pendingActions.length,
            }),
          },
        });
      } catch {
        // Non-blocking audit log
      }
    }

    return NextResponse.json({
      success: true,
      response: result.text,
      sessionId: currentSessionId || undefined,
      operatingMode: {
        id: result.operatingMode.id,
        name: result.operatingMode.name,
        role: result.operatingMode.role,
        icon: result.operatingMode.icon,
        color: result.operatingMode.color,
      },
      toolsUsed: result.toolsUsed,
      pendingActions: result.pendingActions,
      detectedMode: result.detectedMode,
    });
  } catch (error: any) {
    console.error("[AIChatAPI] Error:", error?.message);
    return NextResponse.json({ error: "AI reasoning failed." }, { status: 500 });
  }
}
