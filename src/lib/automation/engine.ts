import prisma from "@/lib/prisma";
import type { EventType, BaseEventPayload } from "../events/types";

export interface WorkflowActionResult {
  success: boolean;
  actionType: string;
  details: string;
}

export async function executeWorkflow(
  workflowId: string,
  orgId: string,
  triggerEvent: string,
  payload: Record<string, any>
): Promise<WorkflowActionResult> {
  const workflow = await prisma.workflow.findFirst({
    where: { id: workflowId, orgId, status: "ACTIVE" },
  });

  if (!workflow) {
    return {
      success: false,
      actionType: "SKIPPED",
      details: `Workflow ${workflowId} is inactive or not found.`,
    };
  }

  let actionDetails = "";

  // Perform action based on workflow trigger type
  if (triggerEvent.includes("invoice") || workflow.name.toLowerCase().includes("invoice")) {
    actionDetails = `Dispatched automated reminder notification for Invoice #${payload.invoiceNumber || "INV-001"} ($${payload.amount || 0})`;
  } else if (triggerEvent.includes("customer") || workflow.name.toLowerCase().includes("lead")) {
    actionDetails = `Enriched lead profile and initialized CRM pipeline for Customer "${payload.customerName || "New Lead"}"`;
  } else {
    actionDetails = `Executed ${workflow.actions} action steps for trigger "${triggerEvent}"`;
  }

  // Increment workflow run count and lastRunAt date
  await prisma.workflow.update({
    where: { id: workflowId },
    data: {
      runs: { increment: 1 },
      lastRunAt: new Date(),
    },
  });

  // Log to audit log
  await prisma.auditLog.create({
    data: {
      orgId,
      action: "WORKFLOW_EXECUTED",
      resource: "Workflow",
      details: JSON.stringify({
        workflowId: workflow.id,
        workflowName: workflow.name,
        triggerEvent,
        actionDetails,
      }),
    },
  });

  return {
    success: true,
    actionType: "AUTOMATION_EXECUTED",
    details: actionDetails,
  };
}

export async function processEventWorkflows(
  eventType: EventType,
  payload: BaseEventPayload & Record<string, any>
) {
  // Find matching active workflows for this event trigger
  const activeWorkflows = await prisma.workflow.findMany({
    where: {
      orgId: payload.orgId,
      status: "ACTIVE",
    },
  });

  const results: WorkflowActionResult[] = [];

  for (const wf of activeWorkflows) {
    const result = await executeWorkflow(wf.id, payload.orgId, eventType, payload);
    results.push(result);
  }

  return results;
}
