import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantSession, unauthorizedResponse } from "@/lib/tenant";

export async function GET() {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

    const tasks = await prisma.task.findMany({
      where: {
        project: { orgId },
      },
      include: {
        project: true,
        assignee: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, tasks });
  } catch (error) {
    console.error("Tasks GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

    const body = await req.json();
    let { title, description, projectId, assigneeId, priority, dueDate } = body;

    if (!title) {
      return NextResponse.json({ success: false, error: "Task title is required" }, { status: 400 });
    }

    const defaultUserId = tenant.userId;
    const targetProject = projectId
      ? await prisma.project.findFirst({ where: { id: projectId, orgId } })
      : await prisma.project.findFirst({ where: { orgId } });

    let finalProject = targetProject;
    if (!finalProject) {
      finalProject = await prisma.project.findFirst({ where: { orgId } });
    }

    if (!finalProject) {
      finalProject = await prisma.project.create({
        data: {
          orgId,
          name: "Enterprise ERP Integration",
          clientName: "Pinnacle Group",
          status: "IN_PROGRESS",
          progress: 50,
        },
      });
    }

    let parsedDueDate: Date | null = null;
    if (dueDate) {
      const d = new Date(dueDate);
      if (!isNaN(d.getTime())) {
        parsedDueDate = d;
      }
    }

    const numPriority = priority === "URGENT" ? 3 : priority === "HIGH" ? 2 : priority === "MEDIUM" ? 1 : 0;

    const task = await prisma.task.create({
      data: {
        projectId: finalProject.id,
        creatorId: defaultUserId,
        assigneeId: assigneeId || null,
        title,
        description: description || null,
        status: "TODO",
        priority: numPriority,
        dueDate: parsedDueDate,
      },
      include: {
        project: true,
        assignee: true,
      },
    });

    return NextResponse.json({ success: true, task });
  } catch (error: any) {
    console.error("Task creation error details:", error);
    return NextResponse.json({ success: false, error: error?.message || String(error) }, { status: 500 });
  }
}
