import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTenantSession, unauthorizedResponse } from "@/lib/tenant";

export async function GET() {
  try {
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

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
    const tenant = await getTenantSession();
    if (!tenant) return unauthorizedResponse();
    const orgId = tenant.orgId;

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
