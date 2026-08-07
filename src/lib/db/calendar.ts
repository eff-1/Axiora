import prisma from "@/lib/prisma";
import type { EventType } from "@prisma/client";

export async function getCalendarEvents(
  orgId: string,
  startRange?: Date,
  endRange?: Date
) {
  return prisma.calendarEvent.findMany({
    where: {
      orgId,
      ...(startRange && endRange
        ? {
            startTime: { gte: startRange },
            endTime: { lte: endRange },
          }
        : {}),
    },
    orderBy: { startTime: "asc" },
  });
}

export async function createCalendarEvent(
  orgId: string,
  data: {
    title: string;
    description?: string;
    startTime: Date;
    endTime: Date;
    type?: EventType;
    location?: string;
    allDay?: boolean;
    color?: string;
  }
) {
  return prisma.calendarEvent.create({
    data: { ...data, orgId },
  });
}

export async function getUpcomingEvents(orgId: string, limit = 5) {
  return prisma.calendarEvent.findMany({
    where: {
      orgId,
      startTime: { gte: new Date() },
    },
    orderBy: { startTime: "asc" },
    take: limit,
  });
}
