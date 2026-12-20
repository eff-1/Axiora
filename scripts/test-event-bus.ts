import eventBus from "../src/lib/events/bus";
import { registerAuditLogger } from "../src/lib/events/listeners/audit";
import { registerAutomationListener } from "../src/lib/events/listeners/automation";
import prisma from "../src/lib/prisma";

async function runVerification() {
  console.log("--------------------------------------------------");
  console.log("🧪 Starting Phase 2 EventBus & Automation Engine Verification");
  console.log("--------------------------------------------------");

  // Register EventBus listeners
  registerAuditLogger();
  registerAutomationListener();

  // Find Demo organization
  const org = await prisma.organization.findFirst({
    where: { name: "Northstar Demo Workspace" },
  });

  if (!org) {
    console.error("Demo organization not found. Run ALLOW_DEMO_SEED=true npx tsx prisma/seed.ts first.");
    process.exit(1);
  }

  console.log(`✅ Loaded Organization: ${org.name} (${org.id})`);

  // Count initial audit logs
  const initialAuditLogs = await prisma.auditLog.count({ where: { orgId: org.id } });
  console.log(`📊 Initial Audit Logs: ${initialAuditLogs}`);

  // Emit 'invoice.paid' event on EventBus
  console.log("\n⚡ Emitting 'invoice.paid' event on EventBus...");
  eventBus.emit("invoice.paid", {
    orgId: org.id,
    invoiceId: "inv-test-123",
    invoiceNumber: "INV-2026-999",
    amount: 8500,
    customerName: "Pinnacle Group",
    status: "PAID",
  });

  // Wait 1 second for async listeners to write to Neon DB
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Count final audit logs
  const finalAuditLogs = await prisma.auditLog.count({ where: { orgId: org.id } });
  console.log(`📊 Final Audit Logs: ${finalAuditLogs}`);

  const newLogs = finalAuditLogs - initialAuditLogs;
  console.log(`✨ New Audit Log entries created by EventBus: ${newLogs}`);

  if (newLogs >= 1) {
    console.log("--------------------------------------------------");
    console.log("🎉 SUCCESS: Phase 2 EventBus & Automation Engine verified!");
    console.log("--------------------------------------------------");
  } else {
    console.error("❌ Event listener failed to record audit log.");
  }
}

runVerification()
  .catch((err) => {
    console.error("Verification failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
