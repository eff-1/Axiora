import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantSession, unauthorizedResponse, hasMinRole, forbiddenResponse } from "@/lib/tenant";

export async function GET() {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();

    const org = await prisma.organization.findUnique({
      where: { id: tenant.orgId },
      select: {
        id: true,
        name: true,
        industry: true,
        domain: true,
        currency: true,
        timezone: true,
      },
    });

    if (!org) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, organization: org });
  } catch (error) {
    console.error("[OnboardingAPI] GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to load organization details." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    if (!hasMinRole(tenant.role, "ADMIN")) {
      return forbiddenResponse("Updating organization details requires Admin or Owner role.");
    }

    const body = await req.json();
    const { name, industry, domain, currency, timezone } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ success: false, error: "Organization name is required." }, { status: 400 });
    }

    const updated = await prisma.organization.update({
      where: { id: tenant.orgId },
      data: {
        name: name.trim(),
        industry: typeof industry === "string" ? industry.trim() || null : undefined,
        domain: typeof domain === "string" ? domain.trim() || null : undefined,
        currency: typeof currency === "string" && currency.trim() ? currency.trim().toUpperCase() : undefined,
        timezone: typeof timezone === "string" && timezone.trim() ? timezone.trim() : undefined,
      },
      select: {
        id: true,
        name: true,
        industry: true,
        domain: true,
        currency: true,
        timezone: true,
      },
    });

    return NextResponse.json({ success: true, organization: updated });
  } catch (error) {
    console.error("[OnboardingAPI] PATCH error:", error);
    return NextResponse.json({ success: false, error: "Failed to save organization details." }, { status: 500 });
  }
}
