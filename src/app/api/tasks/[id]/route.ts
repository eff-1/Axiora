import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import eventBus from "@/lib/events/bus";
import { getTenantSession, unauthorizedResponse } from "@/lib/tenant";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const { id } = await params;
    const orgId = tenant.orgId;

    const existing = await prisma.task.findFirst({
      where: { id, project: { orgId } },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
    }

    const body = await req.json();
    const { status, priority } = body;

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(priority !== undefined && {
          priority: priority === "URGENT" ? 3 : priority === "HIGH" ? 2 : priority === "MEDIUM" ? 1 : 0,
        }),
      },
      include: {
        project: true,
        assignee: true,
      },
    });

    // Emit task status change event
    if (status) {
      eventBus.emit("task.status_changed", {
        orgId,
        taskId: task.id,
        taskTitle: task.title,
        projectId: task.projectId,
        status: task.status,
      });
    }

    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error("Task update error:", error);
    return NextResponse.json({ success: false, error: "Failed to update task" }, { status: 500 });
  }
}
