import eventBus from "../bus";
import { processEventWorkflows } from "@/lib/automation/engine";
import type { EventType, BaseEventPayload } from "../types";

/**
 * Register global Automation Engine listener for all platform events.
 * Triggers workflow evaluations when events fire on the EventBus.
 */
export function registerAutomationListener() {
  const listenedEvents: EventType[] = [
    "invoice.overdue",
    "invoice.paid",
    "customer.created",
    "project.completed",
    "workflow.triggered",
  ];

  listenedEvents.forEach((eventType) => {
    eventBus.on(eventType, async (payload: BaseEventPayload & Record<string, any>) => {
      try {
        if (process.env.NODE_ENV === "development") {
          console.log(`[AutomationListener] ⚙️ Evaluating workflows for "${eventType}"`);
        }
        await processEventWorkflows(eventType, payload);
      } catch (err) {
        console.error(`[AutomationListener] Error evaluating workflows for "${eventType}":`, err);
      }
    });
  });
}
