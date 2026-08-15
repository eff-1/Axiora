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
      return NextResponse.json({ success: true, workflows: [] });
    }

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
