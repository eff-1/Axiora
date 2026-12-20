"use client";

import { useState } from "react";
import { CheckCircleIcon, SparklesIcon } from "@/components/ui/icons";

interface AiRolePreview {
  id: string;
  name: string;
  scope: string;
  insightTitle: string;
  insightDetail: string;
  suggestedAction: string;
  impactNote: string;
}

const aiRoles: AiRolePreview[] = [
  {
    id: "executive",
    name: "Executive AI",
    scope: "Cross-workspace operational oversight",
    insightTitle: "Weekly operational briefing compiled",
    insightDetail:
      "Reviewed 4 active projects, 12 customer accounts, and open receivables. Cash collection is on track, with 1 project milestone requiring resource assignment.",
    suggestedAction: "Assign milestone owner to Operations Lead and notify team",
    impactNote: "Requires manager confirmation before task reassignment",
  },
  {
    id: "sales",
    name: "AI Sales",
    scope: "Customer intelligence & pipeline follow-up",
    insightTitle: "Dormant lead re-engagement opportunity",
    insightDetail:
      "Identified 3 qualified accounts in CRM with no activity in the past 14 days. Drafted tailored follow-up notes referencing their prior inquiry.",
    suggestedAction: "Review and send personalized check-in emails",
    impactNote: "Drafts remain queued until approved by account owner",
  },
  {
    id: "finance",
    name: "AI Finance",
    scope: "Receivables monitoring & invoice clarity",
    insightTitle: "Overdue receivable flagged for follow-up",
    insightDetail:
      "Invoice #INV-1044 ($5,200) is 6 days past due. Customer history shows reliable settlement after a single reminder.",
    suggestedAction: "Send payment reminder with embedded checkout link",
    impactNote: "Human approval required before outbound email dispatch",
  },
  {
    id: "operations",
    name: "AI Operations",
    scope: "Workflow efficiency & stock thresholds",
    insightTitle: "Inventory threshold & workflow bottleneck",
    insightDetail:
      "2 SKU items dropped below safety stock while project fulfillment demand increased. Prepared purchase order draft for review.",
    suggestedAction: "Approve supplier restock draft and update task queue",
    impactNote: "Logged in audit trail upon approval",
  },
  {
    id: "support",
    name: "AI Support",
    scope: "Inbox triage & customer response drafting",
    insightTitle: "Priority customer thread summarized",
    insightDetail:
      "Customer inquiry in Unified Inbox references an active invoice and delivery timeline. Context pulled from CRM and project records.",
    suggestedAction: "Insert verified status reply into inbox composer",
    impactNote: "Agent reviews and edits before sending",
  },
  {
    id: "analytics",
    name: "AI Analytics",
    scope: "Performance trends & anomaly detection",
    insightTitle: "Invoice settlement velocity shift detected",
    insightDetail:
      "Average time-to-payment improved after enabling automated Stripe checkout links on standard invoices.",
    suggestedAction: "Enable checkout links by default on new invoice templates",
    impactNote: "Configuration change previewed before saving",
  },
];

export function AiIntelligenceShowcase() {
  const [selectedId, setSelectedId] = useState<string>("executive");
  const active = aiRoles.find((r) => r.id === selectedId) || aiRoles[0];

  return (
    <div className="ax-ai-grid">
      <div className="ax-ai-roles" role="tablist" aria-label="Axiora AI roles">
        {aiRoles.map((role) => {
          const isSelected = role.id === selectedId;
          return (
            <button
              key={role.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`ax-ai-role-card ${isSelected ? "active" : ""}`}
              onClick={() => setSelectedId(role.id)}
            >
              <div style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--ax-ink)" }}>
                {role.name}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--ax-ink-muted)", marginTop: 4 }}>
                {role.scope}
              </div>
            </button>
          );
        })}
      </div>

      <div className="ax-ai-console" role="tabpanel">
        <div className="ax-ai-console-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <SparklesIcon size={16} color="var(--ax-teal)" />
            <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--ax-ink)" }}>
              {active.name} · Workspace Context
            </span>
          </div>
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 600,
              color: "var(--ax-teal-hover)",
              background: "var(--ax-teal-soft)",
              padding: "3px 10px",
              borderRadius: 999,
            }}
          >
            Human-in-the-loop
          </span>
        </div>

        <div className="ax-ai-console-body">
          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ax-ink-faint)" }}>
              Operational Observation
            </div>
            <h3 className="ax-h3" style={{ fontSize: "1.0625rem", marginTop: 4 }}>
              {active.insightTitle}
            </h3>
            <p className="ax-body" style={{ fontSize: "0.875rem", marginTop: 6 }}>
              {active.insightDetail}
            </p>
          </div>

          <div className="ax-ai-suggestion">
            <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--ax-teal-hover)", marginBottom: 4 }}>
              Proposed Action
            </div>
            <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--ax-ink)" }}>
              {active.suggestedAction}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--ax-ink-muted)", marginTop: 6, display: "flex", alignItems: "center", gap: 6 }}>
              <CheckCircleIcon size={14} color="var(--ax-teal)" />
              {active.impactNote}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
