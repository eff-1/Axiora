import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import eventBus from "@/lib/events/bus";
import { getTenantSession, unauthorizedResponse, canWriteWorkspace, forbiddenResponse } from "@/lib/tenant";

export async function GET() {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

    const workflows = await prisma.workflow.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, workflows });
  } catch (error) {
    console.error("Workflows GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch workflows" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    if (!canWriteWorkspace(tenant.role)) return forbiddenResponse();
    const orgId = tenant.orgId;

    const body = await req.json();
    const { name, trigger, actions } = body;

    if (!name || !trigger) {
      return NextResponse.json({ success: false, error: "Name and trigger event are required" }, { status: 400 });
    }

    const workflow = await prisma.workflow.create({
      data: {
        orgId,
        name,
        trigger,
        actions: actions ? parseInt(actions) : 3,
        status: "ACTIVE",
      },
    });

    eventBus.emit("workflow.triggered", {
      orgId,
      workflowId: workflow.id,
      workflowName: workflow.name,
      trigger: workflow.triggerEvent || workflow.trigger || "",
    });

    return NextResponse.json({ success: true, workflow });
  } catch (error) {
    console.error("Workflow creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to create workflow" }, { status: 500 });
  }
}
