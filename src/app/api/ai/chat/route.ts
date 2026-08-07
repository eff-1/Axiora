import { NextResponse } from "next/server";
import { processAgentChat } from "@/lib/ai/agent";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { personaId, message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    // Get orgId from session (multi-tenancy enforcement)
    const session = await auth();
    let orgId = session?.user?.orgId;

    // Dev fallback — find first org if no session
    if (!orgId) {
      const org = await prisma.organization.findFirst();
      orgId = org?.id ?? "";
    }

    if (!orgId) {
      return NextResponse.json({ error: "Organization not found." }, { status: 400 });
    }

    const result = await processAgentChat(personaId ?? "executive", message, orgId);

    // Audit log for AI actions (ADR-001 compliance)
    if (result.toolsUsed.length > 0) {
      await prisma.auditLog.create({
        data: {
          orgId,
          userId: session?.user?.id ?? null,
          action: `AI_${(personaId ?? "executive").toUpperCase()}_ACTION`,
          resource: "AIEngine",
          details: JSON.stringify({
            personaId: result.persona.id,
            toolsUsed: result.toolsUsed,
            query: message.slice(0, 200),
          }),
        },
      });
    }

    return NextResponse.json({
      success: true,
      response: result.text,
      persona: result.persona,
      toolsUsed: result.toolsUsed,
    });
  } catch (error: any) {
    console.error("[AIChatAPI] Error:", error?.message);
    return NextResponse.json({ error: "AI reasoning failed." }, { status: 500 });
  }
}
