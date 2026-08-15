"use client";

import { useState, useEffect } from "react";
import {
  ZapIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  PlusIcon,
  FileTextIcon,
  ClockIcon,
  UsersIcon,
  DollarSignIcon,
  TargetIcon,
  XIcon,
  ChevronRightIcon,
  SparklesIcon,
} from "@/components/ui/icons";
import { AxioraSelect } from "@/components/ui/AxioraSelect";

interface WorkflowLog {
  id: string;
  workflowName: string;
  triggerEvent: string;
  status: "SUCCESS" | "FAILED" | "SKIPPED";
  details: string;
  executedAt: string;
}

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  triggerEvent: string;
  actionType: string;
  actionConfig: string | null;
  runs: number;
  status: "ACTIVE" | "PAUSED" | "DISABLED";
  lastRunAt: string | null;
  createdAt: string;
  recentLogs?: { id: string; status: string; details: string; executedAt: string }[];
}

const TEMPLATE_WORKFLOWS = [
  {
    name: "Overdue Invoice Payment Reminder",
    description: "Automatically dispatch payment reminder email via Resend when an invoice becomes overdue.",
    triggerEvent: "invoice.overdue",
    actionType: "SEND_EMAIL",
    actionConfig: {
      subject: "Important Notice: Payment Reminder for Overdue Invoice",
      body: "Dear Client,\n\nOur system detected an overdue invoice statement on your account.\n\nPlease log into your portal to review and complete payment.\n\nThank you,\nAxiora Accounts Team",
    },
    icon: DollarSignIcon,
    color: "#f59e0b",
  },
  {
    name: "New Lead Onboarding Task",
    description: "Create an onboarding follow-up task in the active delivery project when a new CRM lead is added.",
    triggerEvent: "customer.created",
    actionType: "CREATE_TASK",
    actionConfig: {
      taskTitle: "Qualify and schedule discovery call with new CRM lead",
      priority: 2,
    },
    icon: UsersIcon,
    color: "#10b981",
  },
  {
    name: "Appointment Booking Alert",
    description: "Emit a high-priority platform alert when a client books a calendar appointment.",
    triggerEvent: "appointment.booked",
    actionType: "CREATE_NOTIFICATION",
    actionConfig: {
      title: "New Client Appointment Booked",
      message: "A new client meeting has been added to your calendar agenda.",
      type: "SUCCESS",
    },
    icon: ClockIcon,
    color: "#8b5cf6",
  },
  {
    name: "Task Status Security Audit",
    description: "Record an explicit audit log entry whenever a delivery task status changes.",
    triggerEvent: "task.status_changed",
    actionType: "LOG_AUDIT",
    actionConfig: {},
    icon: TargetIcon,
    color: "#06b6d4",
  },
];

export default function WorkflowsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"automations" | "templates" | "logs">("automations");
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [logs, setLogs] = useState<WorkflowLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBuilderModal, setShowBuilderModal] = useState(false);

  // Builder Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [triggerEvent, setTriggerEvent] = useState("invoice.overdue");
  const [actionType, setActionType] = useState("SEND_EMAIL");
  const [emailSubject, setEmailSubject] = useState("Automated Notice from Axiora");
  const [emailBody, setEmailBody] = useState("This is an automated operational notice.");
  const [taskTitle, setTaskTitle] = useState("Follow up on automation alert");
  const [notifTitle, setNotifTitle] = useState("Automation Alert");
  const [saving, setSaving] = useState(false);

  // Banner State
  const [bannerMessage, setBannerMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      const res = await fetch("/api/workflows");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setWorkflows(data.workflows || []);
          setLogs(data.logs || []);
        }
      }
    } catch {
      // Graceful fallback
    } finally {
      setLoading(false);
    }
  }

  async function toggleStatus(id: string, currentStatus: string) {
    const nextStatus = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";
    try {
      const res = await fetch("/api/workflows", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.ok) {
        setWorkflows((prev) =>
          prev.map((w) => (w.id === id ? { ...w, status: nextStatus as any } : w))
        );
        setBannerMessage({ type: "success", text: `Workflow rule ${nextStatus === "ACTIVE" ? "activated" : "paused"} successfully.` });
      }
    } catch {
      setBannerMessage({ type: "error", text: "Failed to update workflow status." });
    }
  }

  async function deleteWorkflow(id: string) {
    if (!confirm("Are you sure you want to delete this workflow rule?")) return;
    try {
      const res = await fetch(`/api/workflows?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setWorkflows((prev) => prev.filter((w) => w.id !== id));
        setBannerMessage({ type: "success", text: "Workflow rule deleted." });
      }
    } catch {
      setBannerMessage({ type: "error", text: "Failed to delete workflow rule." });
    }
  }

  async function handleActivateTemplate(tmpl: (typeof TEMPLATE_WORKFLOWS)[0]) {
    try {
      setSaving(true);
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tmpl.name,
          description: tmpl.description,
          triggerEvent: tmpl.triggerEvent,
          actionType: tmpl.actionType,
          actionConfig: tmpl.actionConfig,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchData();
        setActiveTab("automations");
        setBannerMessage({ type: "success", text: `Template "${tmpl.name}" activated successfully!` });
      } else {
        setBannerMessage({ type: "error", text: data.error || "Failed to activate template." });
      }
    } catch (err: any) {
      setBannerMessage({ type: "error", text: err?.message || "Server error activating template." });
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateWorkflow(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || saving) return;

    let actionConfig: any = {};
    if (actionType === "SEND_EMAIL") {
      actionConfig = { subject: emailSubject, body: emailBody };
    } else if (actionType === "CREATE_TASK") {
      actionConfig = { taskTitle, priority: 2 };
    } else if (actionType === "CREATE_NOTIFICATION") {
      actionConfig = { title: notifTitle, type: "INFO" };
    }

    setSaving(true);
    try {
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          triggerEvent,
          actionType,
          actionConfig,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.workflow) {
        setWorkflows((prev) => [data.workflow, ...prev]);
        setShowBuilderModal(false);
        setName("");
        setDescription("");
        setBannerMessage({ type: "success", text: `Workflow "${data.workflow.name}" created successfully!` });
      } else {
        setBannerMessage({ type: "error", text: data.error || "Failed to create workflow rule." });
      }
    } catch (err: any) {
      setBannerMessage({ type: "error", text: err?.message || "Failed to create workflow." });
    } finally {
      setSaving(false);
    }
  }

  if (!mounted) return null;

  const totalRuns = workflows.reduce((acc, w) => acc + w.runs, 0);
  const activeCount = workflows.filter((w) => w.status === "ACTIVE").length;

  return (
    <div style={{ maxWidth: "1140px", margin: "0 auto", paddingBottom: "80px" }}>
      {/* BANNER NOTIFICATION */}
      {bannerMessage && (
        <div
          style={{
            padding: "10px 16px",
            borderRadius: "8px",
            marginBottom: "1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "13px",
            fontWeight: 600,
            background: bannerMessage.type === "success" ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
            border: bannerMessage.type === "success" ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
            color: bannerMessage.type === "success" ? "#10b981" : "#ef4444",
          }}
        >
          <span>{bannerMessage.text}</span>
          <button
            onClick={() => setBannerMessage(null)}
            style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}
          >
            <XIcon size={14} />
          </button>
        </div>
      )}
      {/* HEADER SECTION */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
            <ZapIcon size={28} color="var(--color-brand-primary)" /> Workflow Automation Engine
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#94a3b8", marginTop: "4px" }}>
            Chapter 12 — Event-driven trigger-action automation engine connecting CRM, Invoices, HR, Projects, and Resend email dispatch.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowBuilderModal(true)}
          style={{ gap: "6px", fontSize: "0.875rem" }}
        >
          <PlusIcon size={16} /> Build Automation Rule
        </button>
      </div>

      {/* METRICS CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <div className="dash-card" style={{ padding: "1.25rem" }}>
          <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>Active Rules</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{activeCount} / {workflows.length}</div>
          <div style={{ fontSize: "11px", color: "var(--color-brand-primary)", marginTop: "4px" }}>Active background listeners</div>
        </div>

        <div className="dash-card" style={{ padding: "1.25rem" }}>
          <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>Total Executions</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{totalRuns}</div>
          <div style={{ fontSize: "11px", color: "#3b82f6", marginTop: "4px" }}>Events processed by engine</div>
        </div>

        <div className="dash-card" style={{ padding: "1.25rem" }}>
          <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>Execution Logs</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{logs.length}</div>
          <div style={{ fontSize: "11px", color: "#10b981", marginTop: "4px" }}>Execution history records</div>
        </div>

        <div className="dash-card" style={{ padding: "1.25rem" }}>
          <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>Engine Status</div>
          <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#10b981", marginTop: "8px", display: "flex", alignItems: "center", gap: 6 }}>
            <CheckCircleIcon size={18} /> EventBus Operational
          </div>
          <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>Listening on port 3000</div>
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "0.75rem" }}>
        <button
          onClick={() => setActiveTab("automations")}
          className={`btn ${activeTab === "automations" ? "btn-primary" : "btn-secondary"}`}
          style={{ fontSize: "12px", gap: "6px" }}
        >
          <ZapIcon size={14} /> Active Rules ({workflows.length})
        </button>
        <button
          onClick={() => setActiveTab("templates")}
          className={`btn ${activeTab === "templates" ? "btn-primary" : "btn-secondary"}`}
          style={{ fontSize: "12px", gap: "6px" }}
        >
          <SparklesIcon size={14} /> Pre-Built Templates (4)
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`btn ${activeTab === "logs" ? "btn-primary" : "btn-secondary"}`}
          style={{ fontSize: "12px", gap: "6px" }}
        >
          <FileTextIcon size={14} /> Live Execution Logs ({logs.length})
        </button>
      </div>

      {/* TAB 1: ACTIVE AUTOMATIONS */}
      {activeTab === "automations" && (
        <div>
          {loading ? (
            <div style={{ color: "#94a3b8", padding: "2rem", textAlign: "center" }}>Loading automation rules…</div>
          ) : workflows.length === 0 ? (
            <div className="dash-card" style={{ padding: "3rem", textAlign: "center" }}>
              <ZapIcon size={40} color="var(--color-brand-primary)" style={{ opacity: 0.6, margin: "0 auto 1rem" }} />
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>No Automation Rules Active</h3>
              <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "4px", maxWidth: "420px", margin: "4px auto 1.5rem" }}>
                Build custom trigger-action automations or activate 1-click pre-built templates to automate your business.
              </p>
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
                <button className="btn btn-primary" onClick={() => setShowBuilderModal(true)} style={{ fontSize: "12px" }}>
                  + Build Custom Rule
                </button>
                <button className="btn btn-secondary" onClick={() => setActiveTab("templates")} style={{ fontSize: "12px" }}>
                  View Templates
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "1.25rem" }}>
              {workflows.map((wf) => (
                <div key={wf.id} className="dash-card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    {/* Top Row */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: "12px",
                          background: wf.status === "ACTIVE" ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                          color: wf.status === "ACTIVE" ? "#10b981" : "#f59e0b",
                        }}
                      >
                        {wf.status}
                      </span>
                      <div style={{ display: "flex", gap: "4px" }}>
                        <button
                          onClick={() => toggleStatus(wf.id, wf.status)}
                          className="btn btn-secondary"
                          style={{ padding: "3px 8px", fontSize: "11px" }}
                          title={wf.status === "ACTIVE" ? "Pause Workflow" : "Activate Workflow"}
                        >
                          {wf.status === "ACTIVE" ? "Pause" : "Activate"}
                        </button>
                        <button
                          onClick={() => deleteWorkflow(wf.id)}
                          className="btn btn-secondary"
                          style={{ padding: "3px 8px", fontSize: "11px", color: "#ef4444" }}
                          title="Delete Workflow"
                        >
                          <XIcon size={12} />
                        </button>
                      </div>
                    </div>

                    <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>
                      {wf.name}
                    </h3>
                    {wf.description && (
                      <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "1rem", lineHeight: "1.4" }}>
                        {wf.description}
                      </p>
                    )}

                    {/* Trigger -> Action Flow Box */}
                    <div style={{ background: "rgba(0,0,0,0.3)", padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)", fontSize: "11px", marginBottom: "1rem" }}>
                      <div style={{ color: "#cbd5e1", display: "flex", alignItems: "center", gap: "6px" }}>
                        <strong style={{ color: "var(--color-brand-primary)" }}>TRIGGER:</strong> Event &quot;{wf.triggerEvent}&quot;
                      </div>
                      <div style={{ color: "#cbd5e1", display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
                        <strong style={{ color: "#3b82f6" }}>ACTION:</strong> {wf.actionType}
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div style={{ fontSize: "10px", color: "#64748b", display: "flex", justifyContent: "space-between", paddingTop: "0.75rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <span>Runs: <strong>{wf.runs}</strong></span>
                    <span>Last run: {wf.lastRunAt ? new Date(wf.lastRunAt).toLocaleString() : "Never"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRE-BUILT TEMPLATES */}
      {activeTab === "templates" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "1.25rem" }}>
          {TEMPLATE_WORKFLOWS.map((tmpl, i) => {
            const Icon = tmpl.icon;
            const isAlreadyActive = workflows.some((w) => w.name === tmpl.name);

            return (
              <div key={i} className="dash-card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "0.75rem" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: `${tmpl.color}20`, border: `1px solid ${tmpl.color}40`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={18} color={tmpl.color} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff" }}>{tmpl.name}</h3>
                      <span style={{ fontSize: "10px", color: tmpl.color, fontWeight: 600 }}>1-Click Automation Template</span>
                    </div>
                  </div>

                  <p style={{ fontSize: "12px", color: "#94a3b8", lineHeight: "1.5", marginBottom: "1rem" }}>
                    {tmpl.description}
                  </p>

                  <div style={{ background: "rgba(0,0,0,0.3)", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)", fontSize: "11px" }}>
                    <div><strong style={{ color: "var(--color-brand-primary)" }}>Trigger:</strong> {tmpl.triggerEvent}</div>
                    <div style={{ marginTop: "3px" }}><strong style={{ color: "#3b82f6" }}>Action:</strong> {tmpl.actionType}</div>
                  </div>
                </div>

                <div style={{ marginTop: "1.25rem" }}>
                  {isAlreadyActive ? (
                    <div style={{ fontSize: "11px", color: "#10b981", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                      <CheckCircleIcon size={14} /> Active in your workflows
                    </div>
                  ) : (
                    <button
                      className="btn btn-primary"
                      disabled={saving}
                      onClick={() => handleActivateTemplate(tmpl)}
                      style={{ width: "100%", justifyContent: "center", fontSize: "12px", background: tmpl.color, border: "none", cursor: "pointer" }}
                    >
                      {saving ? "Activating..." : "Activate Template ⚡"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: LIVE LOGS */}
      {activeTab === "logs" && (
        <div className="dash-card">
          <div className="dash-card-header">
            <h2 className="dash-card-title">📜 Execution Audit Logs</h2>
          </div>
          <div className="dash-card-body" style={{ padding: 0 }}>
            {logs.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "#94a3b8" }}>No execution logs recorded yet.</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", textTransform: "uppercase", fontSize: "10px", color: "#64748b" }}>
                      <th style={{ padding: "10px 16px", textAlign: "left" }}>Status</th>
                      <th style={{ padding: "10px 16px", textAlign: "left" }}>Workflow Name</th>
                      <th style={{ padding: "10px 16px", textAlign: "left" }}>Trigger Event</th>
                      <th style={{ padding: "10px 16px", textAlign: "left" }}>Execution Details</th>
                      <th style={{ padding: "10px 16px", textAlign: "right" }}>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <td style={{ padding: "10px 16px" }}>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: "10px",
                              background: log.status === "SUCCESS" ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
                              color: log.status === "SUCCESS" ? "#10b981" : "#ef4444",
                            }}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td style={{ padding: "10px 16px", fontWeight: 600, color: "#fff" }}>{log.workflowName}</td>
                        <td style={{ padding: "10px 16px", color: "var(--color-brand-primary)" }}>{log.triggerEvent}</td>
                        <td style={{ padding: "10px 16px", color: "#94a3b8" }}>{log.details}</td>
                        <td style={{ padding: "10px 16px", textAlign: "right", color: "#64748b" }}>
                          {new Date(log.executedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BUILDER MODAL */}
      {showBuilderModal && (
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box" style={{ maxWidth: "560px" }}>
            <div className="axiora-modal-header">
              <h3>Build Automation Rule</h3>
              <button onClick={() => setShowBuilderModal(false)}>
                <XIcon size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateWorkflow} className="axiora-modal-body">
              <div className="form-group">
                <label>Workflow Rule Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Overdue Invoice Email Notice"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label>Description (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Dispatches payment reminder when invoice is overdue"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label style={{ display: "block", marginBottom: 4 }}>Trigger Event (IF)</label>
                <AxioraSelect
                  options={[
                    { value: "invoice.overdue", label: "Invoice Overdue (invoice.overdue)" },
                    { value: "customer.created", label: "New Customer Created (customer.created)" },
                    { value: "task.status_changed", label: "Task Status Changed (task.status_changed)" },
                    { value: "appointment.booked", label: "Appointment Booked (appointment.booked)" },
                    { value: "invoice.paid", label: "Invoice Paid (invoice.paid)" },
                  ]}
                  value={triggerEvent}
                  onChange={(val) => setTriggerEvent(val)}
                  placeholder="Select Trigger Event..."
                />
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label style={{ display: "block", marginBottom: 4 }}>Action Type (THEN DO)</label>
                <AxioraSelect
                  options={[
                    { value: "SEND_EMAIL", label: "SEND_EMAIL (Dispatch Resend email)" },
                    { value: "CREATE_TASK", label: "CREATE_TASK (Add task to active project)" },
                    { value: "CREATE_NOTIFICATION", label: "CREATE_NOTIFICATION (Platform alert)" },
                    { value: "LOG_AUDIT", label: "LOG_AUDIT (Audit log entry)" },
                  ]}
                  value={actionType}
                  onChange={(val) => setActionType(val)}
                  placeholder="Select Action Type..."
                />
              </div>

              {/* Action Config Fields */}
              {actionType === "SEND_EMAIL" && (
                <div style={{ marginTop: "1rem", background: "rgba(0,0,0,0.3)", padding: "10px", borderRadius: "8px" }}>
                  <div className="form-group">
                    <label>Email Subject</label>
                    <input
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="form-group" style={{ marginTop: "0.5rem" }}>
                    <label>Email Body Template</label>
                    <textarea
                      rows={3}
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      className="input-field"
                      style={{ width: "100%", padding: "0.5rem" }}
                    />
                  </div>
                </div>
              )}

              {actionType === "CREATE_TASK" && (
                <div style={{ marginTop: "1rem", background: "rgba(0,0,0,0.3)", padding: "10px", borderRadius: "8px" }}>
                  <div className="form-group">
                    <label>Task Title</label>
                    <input
                      type="text"
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              {actionType === "CREATE_NOTIFICATION" && (
                <div style={{ marginTop: "1rem", background: "rgba(0,0,0,0.3)", padding: "10px", borderRadius: "8px" }}>
                  <div className="form-group">
                    <label>Notification Alert Title</label>
                    <input
                      type="text"
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1.5rem" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBuilderModal(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={saving || !name.trim()} className="btn btn-primary">
                  {saving ? "Saving..." : "Create Workflow"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
