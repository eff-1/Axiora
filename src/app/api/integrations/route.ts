import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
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
      return NextResponse.json({ success: true, integrations: [] });
    }

    const integrations = await prisma.integration.findMany({
      where: { orgId },
      orderBy: { provider: "asc" },
    });

    return NextResponse.json({ success: true, integrations });
  } catch (error) {
    console.error("Integrations GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch integrations" }, { status: 500 });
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
      return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });
    }

    const body = await req.json();
    const { provider, category, status, apiKey, webhookUrl } = body;

    if (!provider) {
      return NextResponse.json({ success: false, error: "Provider is required" }, { status: 400 });
    }

    const integration = await prisma.integration.upsert({
      where: {
        orgId_provider: {
          orgId,
          provider,
        },
      },
      update: {
        status: status || "CONNECTED",
        ...(apiKey && { apiKey }),
        ...(webhookUrl && { webhookUrl }),
      },
      create: {
        orgId,
        provider,
        category: category || "General",
        status: status || "CONNECTED",
        apiKey: apiKey || null,
        webhookUrl: webhookUrl || null,
      },
    });

    return NextResponse.json({ success: true, integration });
  } catch (error: any) {
    console.error("Integration update error:", error);
    return NextResponse.json({ success: false, error: error?.message || "Failed to update integration" }, { status: 500 });
  }
}
