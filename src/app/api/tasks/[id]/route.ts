import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import eventBus from "@/lib/events/bus";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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
