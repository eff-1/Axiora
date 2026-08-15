import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Workflow Automation API
 * GET /api/workflows — List workflows and execution logs
 * POST /api/workflows — Create a new workflow or activate template
 * PUT /api/workflows — Toggle status (ACTIVE/PAUSED) or edit rule
 * DELETE /api/workflows?id=... — Delete a workflow
 */

export async function GET(req: Request) {
  try {
    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    const [workflows, logs] = await Promise.all([
      prisma.workflow.findMany({
        where: { orgId },
        include: {
          logs: {
            orderBy: { executedAt: "desc" },
            take: 5,
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.workflowLog.findMany({
        where: { workflow: { orgId } },
        include: {
          workflow: { select: { name: true, triggerEvent: true } },
        },
        orderBy: { executedAt: "desc" },
        take: 20,
      }),
    ]);

    return NextResponse.json({
      success: true,
      workflows: workflows.map((w) => ({
        id: w.id,
        name: w.name,
        description: w.description,
        triggerEvent: w.triggerEvent,
        actionType: w.actionType,
        actionConfig: w.actionConfig,
        runs: w.runs,
        status: w.status,
        lastRunAt: w.lastRunAt,
        createdAt: w.createdAt,
        recentLogs: w.logs.map((l) => ({
          id: l.id,
          status: l.status,
          details: l.details,
          executedAt: l.executedAt,
        })),
      })),
      logs: logs.map((l) => ({
        id: l.id,
        workflowName: l.workflow?.name || "Workflow",
        triggerEvent: l.workflow?.triggerEvent || "event",
        status: l.status,
        details: l.details,
        executedAt: l.executedAt,
      })),
    });
  } catch (error: any) {
    console.error("[WorkflowsAPI] Error:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to fetch workflows." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, description, triggerEvent, actionType, actionConfig } = await req.json();

    if (!name || !triggerEvent || !actionType) {
      return NextResponse.json(
        { success: false, error: "Workflow name, trigger event, and action type are required." },
        { status: 400 }
      );
    }

    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    const workflow = await prisma.workflow.create({
      data: {
        orgId,
        name,
        description: description || null,
        triggerEvent,
        actionType,
        actionConfig: typeof actionConfig === "object" ? JSON.stringify(actionConfig) : actionConfig || null,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ success: true, workflow });
  } catch (error: any) {
    console.error("[WorkflowsAPI] Error creating workflow:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to create workflow rule." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, status, name, description, triggerEvent, actionType, actionConfig } = await req.json();

    if (!id) {
      return NextResponse.json({ success: false, error: "Workflow ID is required." }, { status: 400 });
    }

    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    const updated = await prisma.workflow.updateMany({
      where: { id, orgId },
      data: {
        ...(status ? { status } : {}),
        ...(name ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(triggerEvent ? { triggerEvent } : {}),
        ...(actionType ? { actionType } : {}),
        ...(actionConfig !== undefined
          ? { actionConfig: typeof actionConfig === "object" ? JSON.stringify(actionConfig) : actionConfig }
          : {}),
      },
    });

    return NextResponse.json({ success: true, count: updated.count });
  } catch (error: any) {
    console.error("[WorkflowsAPI] Error updating workflow:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to update workflow." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Workflow ID is required." }, { status: 400 });
    }

    const session = await auth().catch(() => null);
    const org = await prisma.organization.findFirst();
    const orgId = session?.user?.orgId || org?.id || "";

    if (!orgId) {
      return NextResponse.json({ success: false, error: "Organization not found." }, { status: 400 });
    }

    await prisma.workflow.deleteMany({
      where: { id, orgId },
    });

    return NextResponse.json({ success: true, message: "Workflow deleted successfully." });
  } catch (error: any) {
    console.error("[WorkflowsAPI] Error deleting workflow:", error?.message);
    return NextResponse.json({ success: false, error: "Failed to delete workflow." }, { status: 500 });
  }
}
