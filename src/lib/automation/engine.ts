import prisma from "@/lib/prisma";
import eventBus from "@/lib/events/bus";
import type { EventType, BaseEventPayload } from "../events/types";
import { sendEmail } from "@/lib/email/nodemailer";

// ============================================================
// Axiora — Workflow Automation Engine (Chapter 12)
// Central event-driven execution engine for automated business rules
// ============================================================

export interface WorkflowExecutionResult {
  workflowId: string;
  workflowName: string;
  status: "SUCCESS" | "FAILED" | "SKIPPED";
  actionType: string;
  details: string;
}

/**
 * Execute a single active workflow rule against an incoming event payload.
 */
export async function executeWorkflowRule(
  workflowId: string,
  triggerEvent: string,
  payload: BaseEventPayload & Record<string, any>
): Promise<WorkflowExecutionResult> {
  const workflow = await prisma.workflow.findFirst({
    where: { id: workflowId, orgId: payload.orgId, status: "ACTIVE" },
  });

  if (!workflow) {
    return {
      workflowId,
      workflowName: "Unknown",
      status: "SKIPPED",
      actionType: "NONE",
      details: "Workflow rule is inactive or not found.",
    };
  }

  let executionDetails = "";
  let success = true;

  try {
    // Parse custom action configuration if present
    let config: Record<string, any> = {};
    if (workflow.actionConfig) {
      try {
        config = JSON.parse(workflow.actionConfig);
      } catch {}
    }

    // Execute requested action type
    switch (workflow.actionType) {
      case "SEND_EMAIL": {
        const recipient = config.to || payload.email || payload.customerEmail;
        if (!recipient) {
          executionDetails = "Skipped email dispatch: no recipient address configured on workflow or event payload.";
          success = false;
          break;
        }
        const subject = config.subject || `[Automation Alert] ${workflow.name} Triggered`;
        const body = config.body || `Hello,\n\nThis is an automated notice from Axiora OS for event "${triggerEvent}".\n\nDetails: ${JSON.stringify(payload, null, 2)}\n\nBest regards,\nAxiora Automation Engine`;

        const emailRes = await sendEmail({ to: recipient, subject, text: body });
        executionDetails = emailRes.success
          ? `Dispatched automated email to ${recipient} ("${subject}")`
          : `Failed email dispatch: ${emailRes.error || "Unknown email error"}`;
        success = emailRes.success;
        break;
      }

      case "CREATE_NOTIFICATION": {
        const title = config.title || `Workflow: ${workflow.name}`;
        const message = config.message || `Automated action executed for event "${triggerEvent}".`;
        const type = (config.type as any) || "INFO";

        await prisma.notification.create({
          data: {
            orgId: payload.orgId,
            title,
            message,
            type,
            link: config.link || "/dashboard/workflows",
          },
        });
        executionDetails = `Created platform notification: "${title}"`;
        break;
      }

      case "CREATE_TASK": {
        const activeProject = await prisma.project.findFirst({
          where: { orgId: payload.orgId, status: "IN_PROGRESS" },
        });

        if (!activeProject) {
          executionDetails = "Skipped task creation: No active project found.";
          success = false;
          break;
        }

        const taskTitle = config.taskTitle || `Follow-up: ${workflow.name}`;
        const task = await prisma.task.create({
          data: {
            projectId: activeProject.id,
            title: taskTitle,
            priority: config.priority ?? 1,
            status: "TODO",
          },
        });
        executionDetails = `Created follow-up task "${task.title}" in project "${activeProject.name}"`;
        break;
      }

      case "LOG_AUDIT":
      default: {
        executionDetails = `Logged automation audit entry for event "${triggerEvent}"`;
        break;
      }
    }

    // Update workflow stats
    await prisma.workflow.update({
      where: { id: workflow.id },
      data: {
        runs: { increment: 1 },
        lastRunAt: new Date(),
      },
    });

    // Record execution log in WorkflowLog table
    await prisma.workflowLog.create({
      data: {
        workflowId: workflow.id,
        status: success ? "SUCCESS" : "FAILED",
        details: executionDetails,
      },
    });

    // Record audit trail
    await prisma.auditLog.create({
      data: {
        orgId: payload.orgId,
        action: `WORKFLOW_${workflow.actionType}_EXECUTED`,
        resource: "WorkflowEngine",
        details: JSON.stringify({
          workflowId: workflow.id,
          workflowName: workflow.name,
          triggerEvent,
          actionType: workflow.actionType,
          executionDetails,
        }),
      },
    });

    return {
      workflowId: workflow.id,
      workflowName: workflow.name,
      status: success ? "SUCCESS" : "FAILED",
      actionType: workflow.actionType,
      details: executionDetails,
    };
  } catch (error: any) {
    const errorDetails = `Execution error: ${error?.message || "Unknown error"}`;
    await prisma.workflowLog.create({
      data: {
        workflowId: workflow.id,
        status: "FAILED",
        details: errorDetails,
      },
    }).catch(() => {});

    return {
      workflowId: workflow.id,
      workflowName: workflow.name,
      status: "FAILED",
      actionType: workflow.actionType,
      details: errorDetails,
    };
  }
}

/**
 * Process all active workflows matching an emitted business event.
 */
export async function processEventWorkflows(
  eventType: EventType,
  payload: BaseEventPayload & Record<string, any>
): Promise<WorkflowExecutionResult[]> {
  if (!payload?.orgId) return [];

  const matchingWorkflows = await prisma.workflow.findMany({
    where: {
      orgId: payload.orgId,
      status: "ACTIVE",
      triggerEvent: eventType,
    },
  });

  const results: WorkflowExecutionResult[] = [];

  for (const wf of matchingWorkflows) {
    const res = await executeWorkflowRule(wf.id, eventType, payload);
    results.push(res);
  }

  return results;
}

/**
 * Initialize global EventBus listeners for platform-wide automations.
 */
export function initAutomationEngine() {
  const events: EventType[] = [
    "invoice.overdue",
    "customer.created",
    "task.status_changed",
    "appointment.booked",
    "invoice.paid",
  ];

  events.forEach((evt) => {
    eventBus.on(evt, async (payload) => {
      if (process.env.NODE_ENV === "development") {
        console.log(`[AutomationEngine] ⚡ Received Event: "${evt}" for Org: ${payload.orgId}`);
      }
      await processEventWorkflows(evt, payload as any);
    });
  });
}

/**
 * Legacy compatibility wrapper for executeWorkflow.
 */
export async function executeWorkflow(
  workflowId: string,
  orgId: string,
  triggerEvent: string,
  payload: Record<string, any>
) {
  const res = await executeWorkflowRule(workflowId, triggerEvent, { orgId, ...payload });
  return {
    success: res.status === "SUCCESS",
    actionType: res.actionType,
    details: res.details,
  };
}

// Auto-initialize listeners
initAutomationEngine();
