"use server";

import prisma from "@/lib/prisma";
import eventBus from "@/lib/events/bus";
import { executeWorkflow } from "@/lib/automation/engine";
import { revalidatePath } from "next/cache";

export async function toggleWorkflowStatusAction(workflowId: string, currentStatus: string) {
  const newStatus = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";

  await prisma.workflow.update({
    where: { id: workflowId },
    data: { status: newStatus as any },
  });

  revalidatePath("/dashboard/automation");
  return { success: true, newStatus };
}

export async function triggerWorkflowTestAction(workflowId: string, orgId: string) {
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId },
  });

  if (!workflow) {
    return { success: false, error: "Workflow not found" };
  }

  // Emit event on EventBus
  eventBus.emit("workflow.triggered", {
    orgId,
    workflowId: workflow.id,
    workflowName: workflow.name,
    trigger: workflow.triggerEvent || workflow.trigger || "",
  });

  // Execute workflow engine
  const result = await executeWorkflow(workflow.id, orgId, "manual.test", {
    workflowName: workflow.name,
    invoiceNumber: "INV-2026-TEST",
    amount: 5000,
    customerName: "Test Account",
  });

  revalidatePath("/dashboard/automation");
  return {
    success: true,
    message: result.details,
  };
}

export async function createWorkflowAction(formData: FormData) {
  const name = formData.get("name") as string;
  const trigger = formData.get("trigger") as string;
  const orgId = formData.get("orgId") as string;

  if (!name || !trigger || !orgId) {
    return { error: "Name and trigger are required." };
  }

  await prisma.workflow.create({
    data: {
      orgId,
      name,
      trigger,
      actions: 2,
      status: "ACTIVE",
    },
  });

  revalidatePath("/dashboard/automation");
  return { success: true };
}
