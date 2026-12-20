"use client";

import { useState } from "react";
import {
  AxioraLogoIcon,
  DashboardIcon,
  UsersIcon,
  FileTextIcon,
  FolderKanbanIcon,
  ZapIcon,
  SparklesIcon,
  CheckCircleIcon,
  ClockIcon,
} from "@/components/ui/icons";

type PreviewTab = "overview" | "finance" | "ai";

export function HeroWorkspacePreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("overview");

  return (
    <div className="ax-preview-frame" aria-label="Interactive Axiora workspace preview">
      <div className="ax-preview-chrome">
        <div className="ax-preview-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="ax-preview-url">workspace.axiora.app / overview</div>
        <div style={{ fontSize: "0.7rem", color: "var(--ax-ink-muted)", fontWeight: 500 }}>
          Interactive Preview
        </div>
      </div>

      <div className="ax-preview-body">
        {/* Preview Sidebar */}
        <div className="ax-preview-sidebar">
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 8px" }}>
            <span className="ax-brand-mark" style={{ width: 22, height: 22, borderRadius: 6 }}>
              <AxioraLogoIcon size={13} color="#ffffff" />
            </span>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--ax-ink)" }}>
              Axiora
            </span>
          </div>

          <div>
            <div className="ax-preview-nav-group-label">Workspace</div>
            <button
              type="button"
              className={`ax-preview-nav-item ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              <DashboardIcon size={14} />
              Overview
            </button>
            <button
              type="button"
              className={`ax-preview-nav-item ${activeTab === "ai" ? "active" : ""}`}
              onClick={() => setActiveTab("ai")}
            >
              <SparklesIcon size={14} />
              AI Intelligence
            </button>
          </div>

          <div>
            <div className="ax-preview-nav-group-label">Business</div>
            <button
              type="button"
              className={`ax-preview-nav-item ${activeTab === "finance" ? "active" : ""}`}
              onClick={() => setActiveTab("finance")}
            >
              <FileTextIcon size={14} />
              Finance &amp; CRM
            </button>
            <div className="ax-preview-nav-item" style={{ cursor: "default", opacity: 0.78 }}>
              <UsersIcon size={14} />
              HR &amp; Staff
            </div>
            <div className="ax-preview-nav-item" style={{ cursor: "default", opacity: 0.78 }}>
              <FolderKanbanIcon size={14} />
              Projects
            </div>
            <div className="ax-preview-nav-item" style={{ cursor: "default", opacity: 0.78 }}>
              <ZapIcon size={14} />
              Automation
            </div>
          </div>
        </div>

        {/* Preview Main Content */}
        <div className="ax-preview-main">
          <div className="ax-preview-topbar">
            <div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--ax-ink)" }}>
                {activeTab === "overview" && "Operations Overview"}
                {activeTab === "finance" && "Receivables & Customer Accounts"}
                {activeTab === "ai" && "Contextual AI Briefings"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--ax-ink-muted)" }}>
                Connected data across CRM, invoicing, projects, and automated workflows
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {(["overview", "finance", "ai"] as PreviewTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "5px 10px",
                    borderRadius: 6,
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: "1px solid",
                    borderColor: activeTab === tab ? "var(--ax-teal)" : "var(--ax-border)",
                    background: activeTab === tab ? "var(--ax-teal-soft)" : "var(--ax-surface)",
                    color: activeTab === tab ? "var(--ax-teal-hover)" : "var(--ax-ink-secondary)",
                  }}
                >
                  {tab === "overview" ? "Overview" : tab === "finance" ? "Finance & CRM" : "AI Layer"}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "overview" && (
            <>
              <div className="ax-preview-kpis">
                <div className="ax-preview-kpi">
                  <div className="ax-preview-kpi-label">Collected Revenue</div>
                  <div className="ax-preview-kpi-val">$48,250</div>
                  <div className="ax-preview-kpi-meta">Paid invoices synced</div>
                </div>
                <div className="ax-preview-kpi">
                  <div className="ax-preview-kpi-label">Active Accounts</div>
                  <div className="ax-preview-kpi-val">34</div>
                  <div className="ax-preview-kpi-meta">6 active pipelines</div>
                </div>
                <div className="ax-preview-kpi">
                  <div className="ax-preview-kpi-label">Open Invoices</div>
                  <div className="ax-preview-kpi-val">4</div>
                  <div className="ax-preview-kpi-meta" style={{ color: "var(--ax-warning)" }}>
                    1 due this week
                  </div>
                </div>
                <div className="ax-preview-kpi">
                  <div className="ax-preview-kpi-label">Active Projects</div>
                  <div className="ax-preview-kpi-val">9</div>
                  <div className="ax-preview-kpi-meta">On-schedule delivery</div>
                </div>
              </div>

              <div className="ax-preview-panels">
                <div className="ax-preview-panel">
                  <div className="ax-preview-panel-head">
                    <span>Cross-Module Activity</span>
                    <span style={{ fontSize: "0.72rem", color: "var(--ax-teal)", fontWeight: 500 }}>
                      Real-time event bus
                    </span>
                  </div>
                  <div className="ax-preview-row">
                    <div>
                      <strong style={{ color: "var(--ax-ink)" }}>Invoice #INV-1042 settled</strong>
                      <div style={{ color: "var(--ax-ink-muted)", fontSize: "0.72rem" }}>
                        Stripe webhook updated ledger &amp; customer LTV
                      </div>
                    </div>
                    <span style={{ color: "var(--ax-success)", fontWeight: 600 }}>Paid</span>
                  </div>
                  <div className="ax-preview-row">
                    <div>
                      <strong style={{ color: "var(--ax-ink)" }}>Client onboarding workflow</strong>
                      <div style={{ color: "var(--ax-ink-muted)", fontSize: "0.72rem" }}>
                        Created project workspace &amp; assigned kickoff tasks
                      </div>
                    </div>
                    <span style={{ color: "var(--ax-teal-hover)", fontWeight: 600 }}>Completed</span>
                  </div>
                  <div className="ax-preview-row">
                    <div>
                      <strong style={{ color: "var(--ax-ink)" }}>Inventory reorder threshold</strong>
                      <div style={{ color: "var(--ax-ink-muted)", fontSize: "0.72rem" }}>
                        Alert queued for operations approval
                      </div>
                    </div>
                    <span style={{ color: "var(--ax-warning)", fontWeight: 600 }}>Review</span>
                  </div>
                </div>

                <div className="ax-preview-panel">
                  <div className="ax-preview-panel-head">
                    <span>AI Operational Briefing</span>
                    <span
                      style={{
                        fontSize: "0.68rem",
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: "var(--ax-teal-soft)",
                        color: "var(--ax-teal-hover)",
                      }}
                    >
                      Human-approved
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: "var(--ax-bg-subtle)",
                        fontSize: "0.76rem",
                        color: "var(--ax-ink-secondary)",
                      }}
                    >
                      <strong style={{ color: "var(--ax-ink)", display: "block", marginBottom: 2 }}>
                        Receivables attention
                      </strong>
                      1 invoice is 6 days past due. Drafted follow-up email ready for your approval.
                    </div>
                    <div
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: "var(--ax-bg-subtle)",
                        fontSize: "0.76rem",
                        color: "var(--ax-ink-secondary)",
                      }}
                    >
                      <strong style={{ color: "var(--ax-ink)", display: "block", marginBottom: 2 }}>
                        Delivery capacity
                      </strong>
                      Q4 implementation project has 2 unassigned milestones before Friday.
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "finance" && (
            <div className="ax-preview-panels" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div className="ax-preview-panel">
                <div className="ax-preview-panel-head">
                  <span>Recent Invoices</span>
                  <span style={{ fontSize: "0.72rem", color: "var(--ax-ink-muted)" }}>
                    Linked to CRM accounts
                  </span>
                </div>
                {[
                  { id: "INV-1042", client: "Northstar Logistics", amount: "$6,400", status: "Paid" },
                  { id: "INV-1043", client: "Meridian Health", amount: "$3,800", status: "Pending" },
                  { id: "INV-1044", client: "Kestrel Manufacturing", amount: "$5,200", status: "Overdue" },
                ].map((inv) => (
                  <div key={inv.id} className="ax-preview-row">
                    <div>
                      <strong style={{ color: "var(--ax-ink)" }}>{inv.id}</strong>
                      <div style={{ fontSize: "0.72rem", color: "var(--ax-ink-muted)" }}>{inv.client}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 600, color: "var(--ax-ink)" }}>{inv.amount}</div>
                      <div
                        style={{
                          fontSize: "0.7rem",
                          color:
                            inv.status === "Paid"
                              ? "var(--ax-success)"
                              : inv.status === "Overdue"
                              ? "var(--ax-danger)"
                              : "var(--ax-warning)",
                        }}
                      >
                        {inv.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="ax-preview-panel">
                <div className="ax-preview-panel-head">
                  <span>Customer Directory</span>
                  <span style={{ fontSize: "0.72rem", color: "var(--ax-ink-muted)" }}>
                    Lifetime value &amp; status
                  </span>
                </div>
                {[
                  { name: "Northstar Logistics", tier: "Active", ltv: "$28,400" },
                  { name: "Meridian Health", tier: "Active", ltv: "$19,200" },
                  { name: "Boreal Advisory", tier: "Lead", ltv: "$4,500" },
                ].map((cust) => (
                  <div key={cust.name} className="ax-preview-row">
                    <div>
                      <strong style={{ color: "var(--ax-ink)" }}>{cust.name}</strong>
                      <div style={{ fontSize: "0.72rem", color: "var(--ax-ink-muted)" }}>{cust.tier}</div>
                    </div>
                    <div style={{ fontWeight: 600, color: "var(--ax-ink)" }}>{cust.ltv}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "ai" && (
            <div className="ax-preview-panel">
              <div className="ax-preview-panel-head">
                <span>Pending AI Action Approvals</span>
                <span style={{ fontSize: "0.72rem", color: "var(--ax-teal-hover)", fontWeight: 600 }}>
                  Human oversight enforced
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: 12,
                    borderRadius: 8,
                    border: "1px solid var(--ax-border)",
                    background: "var(--ax-bg)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--ax-ink)" }}>
                      AI Finance · Send payment reminder for INV-1044
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--ax-ink-muted)" }}>
                      Drafted polite follow-up to Kestrel Manufacturing with Stripe payment link
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        padding: "4px 10px",
                        borderRadius: 6,
                        background: "var(--ax-teal)",
                        color: "#ffffff",
                      }}
                    >
                      <CheckCircleIcon size={12} /> Approve
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: 12,
                    borderRadius: 8,
                    border: "1px solid var(--ax-border)",
                    background: "var(--ax-bg)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--ax-ink)" }}>
                      AI Operations · Schedule kickoff tasks for Meridian Health
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--ax-ink-muted)" }}>
                      Proposes 4 milestone tasks assigned to onboarding team
                    </div>
                  </div>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: 6,
                      background: "var(--ax-bg-subtle)",
                      color: "var(--ax-ink-secondary)",
                    }}
                  >
                    <ClockIcon size={12} /> Awaiting review
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
