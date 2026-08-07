import eventBus from "../bus";
import prisma from "@/lib/prisma";
import type { EventType, BaseEventPayload } from "../types";

/**
 * Register global Audit Logging listener for all platform events.
 * Automatically inserts an AuditLog row in Neon DB.
 */
export function registerAuditLogger() {
  const eventsToLog: EventType[] = [
    "customer.created",
    "customer.updated",
    "invoice.created",
    "invoice.paid",
    "invoice.overdue",
    "project.created",
    "project.completed",
    "task.status_changed",
    "user.registered",
    "user.logged_in",
  ];

  eventsToLog.forEach((eventType) => {
    eventBus.on(eventType, async (payload: BaseEventPayload) => {
      try {
        const action = eventType.toUpperCase().replace(".", "_");
        const details = JSON.stringify(payload);

        await prisma.auditLog.create({
          data: {
            orgId: payload.orgId,
            userId: payload.actorId || null,
            action,
            resource: eventType.split(".")[0],
            details,
          },
        });

        if (process.env.NODE_ENV === "development") {
          console.log(`[AuditLogger] 📝 Recorded audit log: ${action} for Org ${payload.orgId}`);
        }
      } catch (err) {
        console.error(`[AuditLogger] Failed to write audit log for ${eventType}:`, err);
      }
    });
  });
}
