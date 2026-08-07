import { EventEmitter } from "events";
import type { EventType, EventPayloadMap } from "./types";

class AxioraEventBus {
  private emitter: EventEmitter;
  private static instance: AxioraEventBus;

  private constructor() {
    this.emitter = new EventEmitter();
    // Allow up to 50 listeners per event
    this.emitter.setMaxListeners(50);
  }

  public static getInstance(): AxioraEventBus {
    if (!AxioraEventBus.instance) {
      AxioraEventBus.instance = new AxioraEventBus();
    }
    return AxioraEventBus.instance;
  }

  /**
   * Emit a typed business event across the Axiora platform.
   */
  public emit<K extends EventType>(event: K, payload: EventPayloadMap[K]): boolean {
    const enrichedPayload = {
      ...payload,
      timestamp: payload.timestamp || new Date(),
    };

    if (process.env.NODE_ENV === "development") {
      console.log(`[EventBus] ⚡ Event Emitted: "${event}"`, {
        orgId: enrichedPayload.orgId,
        timestamp: enrichedPayload.timestamp,
      });
    }

    // Non-blocking audit trail & workflow execution logging
    if (enrichedPayload.orgId) {
      import("@/lib/prisma").then(({ default: prisma }) => {
        prisma.auditLog
          .create({
            data: {
              orgId: enrichedPayload.orgId,
              action: event,
              resource: "EventBus",
              details: JSON.stringify(enrichedPayload),
            },
          })
          .catch(() => {});

        prisma.workflow
          .updateMany({
            where: { orgId: enrichedPayload.orgId, trigger: event, status: "ACTIVE" },
            data: {
              runs: { increment: 1 },
              lastRunAt: new Date(),
            },
          })
          .catch(() => {});
      });
    }

    return this.emitter.emit(event, enrichedPayload);
  }

  /**
   * Subscribe to a typed business event.
   */
  public on<K extends EventType>(
    event: K,
    listener: (payload: EventPayloadMap[K]) => Promise<void> | void
  ): this {
    const safeListener = async (payload: EventPayloadMap[K]) => {
      try {
        await listener(payload);
      } catch (err) {
        console.error(`[EventBus] ❌ Error in listener for event "${event}":`, err);
      }
    };

    this.emitter.on(event, safeListener);
    return this;
  }

  /**
   * Subscribe once to a typed business event.
   */
  public once<K extends EventType>(
    event: K,
    listener: (payload: EventPayloadMap[K]) => Promise<void> | void
  ): this {
    const safeListener = async (payload: EventPayloadMap[K]) => {
      try {
        await listener(payload);
      } catch (err) {
        console.error(`[EventBus] ❌ Error in once-listener for event "${event}":`, err);
      }
    };

    this.emitter.once(event, safeListener);
    return this;
  }

  public removeListener<K extends EventType>(
    event: K,
    listener: (...args: any[]) => void
  ): this {
    this.emitter.removeListener(event, listener);
    return this;
  }
}

export const eventBus = AxioraEventBus.getInstance();
export default eventBus;
