import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getAIMemories, saveAIMemory, deleteAIMemory } from "@/lib/ai/memory";
import type { MemoryScope } from "@prisma/client";

export async function GET(req: Request) {
  try {
    let session = null;
    try {
      session = await auth();
    } catch {
      // Dev mode fallback
    }
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: true, memories: [] });
    }

    const { searchParams } = new URL(req.url);
    const scopeParam = searchParams.get("scope") as MemoryScope | null;
    const categoryParam = searchParams.get("category") || undefined;

    const memories = await getAIMemories(
      orgId,
      scopeParam || undefined,
      categoryParam
    );

    return NextResponse.json({ success: true, memories });
  } catch (error) {
    console.error("[AIMemoryAPI] GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch AI memories" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    let session = null;
    try {
      session = await auth();
    } catch {
      // Dev mode fallback
    }
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json(
        { success: false, error: "Organization not found" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { key, value, scope = "TENANT", category } = body;

    if (!key || !value) {
      return NextResponse.json(
        { success: false, error: "Key and value are required" },
        { status: 400 }
      );
    }

    const memory = await saveAIMemory(
      orgId,
      scope as MemoryScope,
      key,
      value,
      category
    );

    return NextResponse.json({ success: true, memory });
  } catch (error) {
    console.error("[AIMemoryAPI] POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save AI memory" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    let session = null;
    try {
      session = await auth();
    } catch {
      // Dev mode fallback
    }
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json(
        { success: false, error: "Organization not found" },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Memory ID is required" },
        { status: 400 }
      );
    }

    const deleted = await deleteAIMemory(orgId, id);

    return NextResponse.json({ success: deleted });
  } catch (error) {
    console.error("[AIMemoryAPI] DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete AI memory" },
      { status: 500 }
    );
  }
}
