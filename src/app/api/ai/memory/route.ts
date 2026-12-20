import { NextResponse } from "next/server";
import { getAIMemories, saveAIMemory, deleteAIMemory, type MemoryScope } from "@/lib/ai/memory";
import { getTenantSession, unauthorizedResponse } from "@/lib/tenant";

export async function GET(req: Request) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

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
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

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
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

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
