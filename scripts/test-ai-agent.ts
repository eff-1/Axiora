import { processAgentChat } from "../src/lib/ai/agent";
import prisma from "../src/lib/prisma";
import "dotenv/config";

async function runAIVerification() {
  console.log("--------------------------------------------------");
  console.log("🤖 Starting Phase 3 AI Worker & Intelligence Verification");
  console.log("--------------------------------------------------");

  const org = await prisma.organization.findFirst({
    where: { name: "Northstar Demo Workspace" },
  });

  if (!org) {
    console.error("Demo organization not found. Run ALLOW_DEMO_SEED=true npx tsx prisma/seed.ts first.");
    process.exit(1);
  }

  console.log(`✅ Organization Context: ${org.name} (${org.id})\n`);

  // Test 1: Finance AI Query
  console.log("🔹 Testing Finance AI: 'What is our current overdue invoice total?'");
  const financeRes = await processAgentChat("finance", "What is our current overdue invoice total?", org.id);
  console.log(`🤖 [${financeRes.persona.name}] Output:\n${financeRes.text}`);
  console.log(`🛠️ Executed Tool: ${financeRes.toolResult?.toolName} (${financeRes.toolResult?.summary})\n`);

  // Test 2: Sales AI Query
  console.log("--------------------------------------------------");
  console.log("🔹 Testing Sales AI: 'Who are our top customer accounts?'");
  const salesRes = await processAgentChat("sales", "Who are our top customer accounts?", org.id);
  console.log(`🤖 [${salesRes.persona.name}] Output:\n${salesRes.text}`);
  console.log(`🛠️ Executed Tool: ${salesRes.toolResult?.toolName} (${salesRes.toolResult?.summary})\n`);

  // Test 3: Operations AI Query
  console.log("--------------------------------------------------");
  console.log("🔹 Testing Operations AI: 'What projects are currently in progress?'");
  const opsRes = await processAgentChat("operations", "What projects are currently in progress?", org.id);
  console.log(`🤖 [${opsRes.persona.name}] Output:\n${opsRes.text}`);
  console.log(`🛠️ Executed Tool: ${opsRes.toolResult?.toolName} (${opsRes.toolResult?.summary})\n`);

  if (financeRes.toolResult && salesRes.toolResult && opsRes.toolResult) {
    console.log("--------------------------------------------------");
    console.log("🎉 SUCCESS: Phase 3 AI Worker & Intelligence Layer verified!");
    console.log("--------------------------------------------------");
  } else {
    console.error("❌ AI Agent tool execution test failed.");
  }
}

runAIVerification()
  .catch((err) => {
    console.error("AI Verification failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
