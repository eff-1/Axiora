export type EventType =
  | "customer.created"
  | "customer.updated"
  | "invoice.created"
  | "invoice.paid"
  | "invoice.overdue"
  | "project.created"
  | "project.completed"
  | "task.status_changed"
  | "user.registered"
  | "user.logged_in"
  | "workflow.triggered"
  | "appointment.booked"
  | "bi.generated"
  | "inventory.low_stock";

export interface BaseEventPayload {
  orgId: string;
  actorId?: string; // User ID who initiated action
  timestamp?: Date;
}

export interface CustomerEventPayload extends BaseEventPayload {
  customerId: string;
  customerName?: string;
  name?: string;
  email?: string;
  company?: string;
  status: string;
}

export interface InvoiceEventPayload extends BaseEventPayload {
  invoiceId: string;
  invoiceNumber?: string;
  number?: string;
  amount: number;
  customerId?: string;
  customerName?: string;
  status?: string;
  dueDate?: string;
  paidAt?: string;
}

export interface ProjectEventPayload extends BaseEventPayload {
  projectId: string;
  projectName: string;
  status: string;
  progress?: number;
}

export interface TaskEventPayload extends BaseEventPayload {
  taskId: string;
  taskTitle: string;
  projectId: string;
  status: string;
}

export interface UserEventPayload extends BaseEventPayload {
  userId: string;
  email: string;
  fullName: string;
}

export interface WorkflowEventPayload extends BaseEventPayload {
  workflowId: string;
  workflowName: string;
  trigger: string;
}

export interface AppointmentEventPayload extends BaseEventPayload {
  eventId: string;
  title: string;
  startTime: string;
}

export interface BIEventPayload extends BaseEventPayload {
  revenueCollected: number;
  revenueAtRisk: number;
  healthScore: string;
}

export interface InventoryEventPayload extends BaseEventPayload {
  itemId: string;
  sku: string;
  name: string;
  currentStock: number;
  reorderLevel: number;
}

export type EventPayloadMap = {
  "customer.created": CustomerEventPayload;
  "customer.updated": CustomerEventPayload;
  "invoice.created": InvoiceEventPayload;
  "invoice.paid": InvoiceEventPayload;
  "invoice.overdue": InvoiceEventPayload;
  "project.created": ProjectEventPayload;
  "project.completed": ProjectEventPayload;
  "task.status_changed": TaskEventPayload;
  "user.registered": UserEventPayload;
  "user.logged_in": UserEventPayload;
  "workflow.triggered": WorkflowEventPayload;
  "appointment.booked": AppointmentEventPayload;
  "bi.generated": BIEventPayload;
  "inventory.low_stock": InventoryEventPayload;
};
