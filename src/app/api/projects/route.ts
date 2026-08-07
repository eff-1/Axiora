import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import eventBus from "@/lib/events/bus";
import { getCachedOrgId } from "@/lib/cache";

export async function GET() {
  try {
    let session = null;
    try {
      session = await auth();
    } catch {
      // Dev mode fallback
    }

    const orgId = await getCachedOrgId(session?.user?.orgId);

    if (!orgId) {
      return NextResponse.json({ success: true, projects: [] });
    }

    if (!orgId) {
      return NextResponse.json({ success: true, projects: [] });
    }

    const projects = await prisma.project.findMany({
      where: { orgId },
      include: {
        tasks: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, projects });
  } catch (error) {
    console.error("Projects GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch projects" }, { status: 500 });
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
    const { name, clientName, status, endDate } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: "Project name is required" }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        orgId,
        name,
        clientName: clientName || null,
        status: status || "IN_PROGRESS",
        dueDate: endDate ? new Date(endDate) : null,
      },
    });

    // Emit business event
    eventBus.emit("project.created", {
      orgId,
      projectId: project.id,
      projectName: project.name,
      status: project.status,
    });

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error("Project creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to create project" }, { status: 500 });
  }
}
