import assert from "node:assert/strict";
import { filterToolsForRole } from "../src/lib/ai/agent";

const dummyReadTools = {
  getBusinessOverview: { type: "read" },
  getRevenueAnalysis: { type: "read" },
  getCustomerInsights: { type: "read" },
  getProjectStatus: { type: "read" },
  getTeamDirectory: { type: "read" },
};

const dummyWriteTools = {
  proposeEmail: { type: "write" },
  proposeCustomerCreate: { type: "write" },
  proposeInvoiceUpdate: { type: "write" },
};

// 1. VIEWER cannot access finance, HR directory, or write tools
const viewerTools = filterToolsForRole(dummyReadTools, dummyWriteTools, "VIEWER");
assert.equal("getRevenueAnalysis" in viewerTools, false, "VIEWER must not access finance read tool");
assert.equal("getTeamDirectory" in viewerTools, false, "VIEWER must not access HR read tool");
assert.equal("proposeEmail" in viewerTools, false, "VIEWER must not access write tools");
assert.equal("getCustomerInsights" in viewerTools, true, "VIEWER can read non-sensitive CRM insights");

// 2. MEMBER can propose customer/email writes, but cannot access finance or HR directory
const memberTools = filterToolsForRole(dummyReadTools, dummyWriteTools, "MEMBER");
assert.equal("getRevenueAnalysis" in memberTools, false, "MEMBER must not access finance read tool");
assert.equal("proposeInvoiceUpdate" in memberTools, false, "MEMBER must not propose invoice updates");
assert.equal("proposeEmail" in memberTools, true, "MEMBER can propose email drafts");

// 3. ADMIN and OWNER have full finance, HR, and write proposal access
const adminTools = filterToolsForRole(dummyReadTools, dummyWriteTools, "ADMIN");
assert.equal("getRevenueAnalysis" in adminTools, true, "ADMIN can access finance read tool");
assert.equal("getTeamDirectory" in adminTools, true, "ADMIN can access HR read tool");
assert.equal("proposeInvoiceUpdate" in adminTools, true, "ADMIN can propose invoice updates");

console.log("AI tool layer role & permission assertions passed.");
