import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    let orgId = session?.user?.orgId;

    if (!orgId) {
      const defaultOrg = await prisma.organization.findFirst();
      orgId = defaultOrg?.id;
    }

    if (!orgId) {
      return NextResponse.json({ success: true, events: [] });
    }

    const events = await prisma.calendarEvent.findMany({
      where: { orgId },
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json({ success: true, events });
  } catch (error) {
    console.error("Calendar GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch calendar events" }, { status: 500 });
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
    const { title, description, startTime, endTime, type, location, color } = body;

    if (!title || !startTime || !endTime) {
      return NextResponse.json({ success: false, error: "Title, start time, and end time are required" }, { status: 400 });
    }

    const event = await prisma.calendarEvent.create({
      data: {
        orgId,
        title,
        description: description || null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        type: type || "MEETING",
        location: location || null,
        color: color || "#00BFA6",
      },
    });

    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error("Calendar event creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to create calendar event" }, { status: 500 });
  }
}
