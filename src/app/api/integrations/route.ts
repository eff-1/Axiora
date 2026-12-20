import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantSession, unauthorizedResponse, hasMinRole, forbiddenResponse } from "@/lib/tenant";

export async function GET() {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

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
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    if (!hasMinRole(tenant.role, "ADMIN")) {
      return forbiddenResponse("Managing integrations requires Admin or Owner role.");
    }
    const orgId = tenant.orgId;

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
