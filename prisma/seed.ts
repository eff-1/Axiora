import { PrismaClient, CustomerStatus, InvoiceStatus, ProjectStatus, EventType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hash } from "bcryptjs";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "true") {
    console.log("Demo seed skipped. Set ALLOW_DEMO_SEED=true in non-production to load demo data.");
    return;
  }
  console.log("Seeding Axiora demo workspace...");

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  // Create Demo Organization
  const org = await prisma.organization.create({
    data: {
      name: "Northstar Demo Workspace",
      industry: "Operations & Services",
      domain: "example.com",
      timezone: "UTC",
      currency: "USD",
    },
  });

  // Create Demo User
  const passwordHash = await hash("demo-password-123", 12);
  const user = await prisma.user.create({
    data: {
      email: "demo@example.com",
      passwordHash,
      firstName: "Alex",
      lastName: "Morgan",
      role: "OWNER",
      orgId: org.id,
    },
  });

  // Create Customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        orgId: org.id,
        name: "Sarah Mitchell",
        company: "Pinnacle Group",
        email: "sarah@pinnacle.com",
        phone: "+1 (555) 234-5678",
        status: CustomerStatus.ACTIVE,
        ltv: 12400,
      },
    }),
    prisma.customer.create({
      data: {
        orgId: org.id,
        name: "James Rivera",
        company: "Oakwood Consulting",
        email: "james@oakwood.co",
        phone: "+1 (555) 876-5432",
        status: CustomerStatus.ACTIVE,
        ltv: 8200,
      },
    }),
    prisma.customer.create({
      data: {
        orgId: org.id,
        name: "Emily Chen",
        company: "Nova Digital",
        email: "emily@novadigital.io",
        phone: "+1 (555) 345-6789",
        status: CustomerStatus.LEAD,
        ltv: 0,
      },
    }),
    prisma.customer.create({
      data: {
        orgId: org.id,
        name: "Marcus Johnson",
        company: "Skyline Corp",
        email: "marcus@skyline.com",
        phone: "+1 (555) 987-6543",
        status: CustomerStatus.ACTIVE,
        ltv: 24800,
      },
    }),
    prisma.customer.create({
      data: {
        orgId: org.id,
        name: "Lisa Park",
        company: "Bloom Agency",
        email: "lisa@bloom.agency",
        phone: "+1 (555) 456-7890",
        status: CustomerStatus.INACTIVE,
        ltv: 3600,
      },
    }),
  ]);

  // Create Invoices
  await Promise.all([
    prisma.invoice.create({
      data: {
        orgId: org.id,
        invoiceNumber: "INV-2026-001",
        customerId: customers[0].id,
        amount: 4500,
        status: InvoiceStatus.PAID,
        dueDate: new Date("2026-02-15"),
        paidAt: new Date("2026-02-14"),
        description: "Enterprise Axiora AI License — Q1",
      },
    }),
    prisma.invoice.create({
      data: {
        orgId: org.id,
        invoiceNumber: "INV-2026-002",
        customerId: customers[1].id,
        amount: 2800,
        status: InvoiceStatus.PAID,
        dueDate: new Date("2026-02-28"),
        paidAt: new Date("2026-02-25"),
        description: "Custom Workflow Automation Implementation",
      },
    }),
    prisma.invoice.create({
      data: {
        orgId: org.id,
        invoiceNumber: "INV-2026-003",
        customerId: customers[3].id,
        amount: 12500,
        status: InvoiceStatus.PENDING,
        dueDate: new Date("2026-03-15"),
        description: "Annual Platform Tier 3 Subscription",
      },
    }),
    prisma.invoice.create({
      data: {
        orgId: org.id,
        invoiceNumber: "INV-2026-004",
        customerId: customers[4].id,
        amount: 1200,
        status: InvoiceStatus.OVERDUE,
        dueDate: new Date("2026-01-31"),
        description: "Data Analytics Setup & Onboarding",
      },
    }),
  ]);

  // Create Projects
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        orgId: org.id,
        name: "Enterprise ERP Integration",
        clientName: "Pinnacle Group",
        status: ProjectStatus.IN_PROGRESS,
        progress: 68,
        dueDate: new Date("2026-04-15"),
      },
    }),
    prisma.project.create({
      data: {
        orgId: org.id,
        name: "AI Customer Support Bot",
        clientName: "Oakwood Consulting",
        status: ProjectStatus.REVIEW,
        progress: 90,
        dueDate: new Date("2026-03-01"),
      },
    }),
    prisma.project.create({
      data: {
        orgId: org.id,
        name: "Financial Reporting Pipeline",
        clientName: "Skyline Corp",
        status: ProjectStatus.STARTING,
        progress: 25,
        dueDate: new Date("2026-05-30"),
      },
    }),
  ]);

  // Create Tasks for projects
  await Promise.all([
    prisma.task.create({
      data: {
        projectId: projects[0].id,
        title: "Configure OAuth 2.0 Endpoints",
        status: "DONE",
        priority: 1,
        creatorId: user.id,
        assigneeId: user.id,
      },
    }),
    prisma.task.create({
      data: {
        projectId: projects[0].id,
        title: "Database Sync Pipeline",
        status: "IN_PROGRESS",
        priority: 2,
        creatorId: user.id,
        assigneeId: user.id,
      },
    }),
  ]);

  // Create Calendar Events
  const now = new Date();
  await Promise.all([
    prisma.calendarEvent.create({
      data: {
        orgId: org.id,
        title: "Product Strategy & Architecture Sync",
        description: "Review Axiora Phase 1 progress and platform capabilities.",
        startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 3 * 60 * 60 * 1000),
        type: EventType.MEETING,
        location: "Virtual Meeting Room 1",
      },
    }),
    prisma.calendarEvent.create({
      data: {
        orgId: org.id,
        title: "Client Onboarding Demo — Pinnacle Group",
        description: "Demonstrate AI Business OS workflows.",
        startTime: new Date(now.getTime() + 26 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 27 * 60 * 60 * 1000),
        type: EventType.CALL,
        location: "Google Meet",
      },
    }),
  ]);

  // Create Workflows
  await Promise.all([
    prisma.workflow.create({
      data: {
        orgId: org.id,
        name: "Auto-Send Invoice Reminder",
        trigger: "Invoice Overdue by 3 Days",
        actions: 3,
        runs: 142,
        status: "ACTIVE",
      },
    }),
    prisma.workflow.create({
      data: {
        orgId: org.id,
        name: "New Lead CRM Enrichment",
        trigger: "Form Submission Received",
        actions: 4,
        runs: 89,
        status: "ACTIVE",
      },
    }),
  ]);

  // Create Conversations & Messages
  const conversations = await Promise.all([
    prisma.conversation.create({
      data: {
        orgId: org.id,
        customerId: customers[0].id,
        subject: "Re: Axiora AI License & Integration Proposal",
        channel: "EMAIL",
        status: "OPEN",
      },
    }),
    prisma.conversation.create({
      data: {
        orgId: org.id,
        customerId: customers[1].id,
        subject: "Meeting rescheduled demo preview",
        channel: "EMAIL",
        status: "OPEN",
      },
    }),
    prisma.conversation.create({
      data: {
        orgId: org.id,
        customerId: customers[2].id,
        subject: "Inquiry regarding Enterprise Tier custom workflows",
        channel: "WHATSAPP",
        status: "OPEN",
      },
    }),
  ]);

  await Promise.all([
    prisma.message.create({
      data: {
        conversationId: conversations[0].id,
        content: "Hi Alex, I've reviewed the documents and we are ready to proceed with the execution phase.",
        isInbound: true,
      },
    }),
    prisma.message.create({
      data: {
        conversationId: conversations[0].id,
        content: "Fantastic Sarah! Our team has initialized the platform environment and configured the AI employees.",
        isInbound: false,
        senderId: user.id,
      },
    }),
    prisma.message.create({
      data: {
        conversationId: conversations[1].id,
        content: "Can we push our demo call to 15:00 UTC? Something urgent came up on our side.",
        isInbound: true,
      },
    }),
    prisma.message.create({
      data: {
        conversationId: conversations[2].id,
        content: "Hello! We are looking to automate our lead intake via WhatsApp and webhook triggers.",
        isInbound: true,
      },
    }),
  ]);

  // Create AI Memory items (Chapter 10.5)
  await Promise.all([
    prisma.aIMemory.create({
      data: {
        orgId: org.id,
        scope: "TENANT",
        category: "OPERATIONAL_RULES",
        key: "OVERDUE_PAYMENT_ESCALATION",
        value: "Escalate invoices overdue > 7 days automatically with 5% late fee warning and Finance AI notification.",
      },
    }),
    prisma.aIMemory.create({
      data: {
        orgId: org.id,
        scope: "OPERATIONAL",
        category: "CLIENT_PREFERENCES",
        key: "PINNACLE_GROUP_SLA",
        value: "Pinnacle Group requires direct COO & Executive AI executive summaries sent on Fridays.",
      },
    }),
  ]);

  // Create Integration Connectors (Chapter 15)
  await Promise.all([
    prisma.integration.create({
      data: {
        orgId: org.id,
        provider: "WhatsApp",
        category: "Communication",
        status: "CONNECTED",
        webhookUrl: "https://example.com/webhooks/whatsapp",
      },
    }),
    prisma.integration.create({
      data: {
        orgId: org.id,
        provider: "Stripe",
        category: "Payments",
        status: "CONNECTED",
        apiKey: "sk_test_demo_placeholder",
      },
    }),
    prisma.integration.create({
      data: {
        orgId: org.id,
        provider: "Paystack",
        category: "Payments",
        status: "CONNECTED",
      },
    }),
    prisma.integration.create({
      data: {
        orgId: org.id,
        provider: "Google Calendar",
        category: "Calendar & Scheduling",
        status: "CONNECTED",
      },
    }),
    prisma.integration.create({
      data: {
        orgId: org.id,
        provider: "Slack",
        category: "Communication",
        status: "DISCONNECTED",
      },
    }),
  ]);

  // Create Audit Logs
  await prisma.auditLog.create({
    data: {
      orgId: org.id,
      userId: user.id,
      action: "DATABASE_SEEDED",
      resource: "System",
      details: "Initial demo seed data loaded for Northstar Demo Workspace including AI Memory and Integrations.",
    },
  });

  console.log("Axiora database successfully seeded!");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
    await prisma.$disconnect();
  });
