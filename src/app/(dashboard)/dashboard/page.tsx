"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { CardSkeleton } from "@/components/ui/skeleton-loader";
import {
  AxioraLogoIcon,
  DollarSignIcon,
  UsersIcon,
  FileTextIcon,
  ZapIcon,
  PlusIcon,
  CalendarIcon,
  BarChartIcon,
  SendIcon,
  AlertTriangleIcon,
  ClockIcon,
  FolderKanbanIcon,
  CheckCircleIcon,
} from "@/components/ui/icons";

interface ActivityItem {
  id: string;
  title: string;
  message: string;
  createdAt?: string;
  timestamp?: string;
  type: string;
}

interface CalendarEventItem {
  id: string;
  title: string;
  startTime: string;
  type?: string;
}

interface AnalyticsSummary {
  customers: { total: number; active: number; totalLTV: number; retentionRate: number };
  invoices: {
    total: number;
    totalRevenue: number;
    collected: number;
    outstanding: number;
    overdue: number;
    overdueCount: number;
    pending: number;
    paid: number;
  };
  projects: { total: number; active: number };
  tasks: { total: number; completed: number };
  system: { auditLogs: number };
  aiRecommendations?: string[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as { firstName?: string; orgName?: string } | undefined;

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [summaryRes, notifRes, calRes] = await Promise.all([
          fetch("/api/analytics/summary"),
          fetch("/api/notifications"),
          fetch("/api/calendar"),
        ]);

        if (!active) return;

        if (summaryRes.ok) {
          const sData = await summaryRes.json();
          if (sData.success && sData.summary) {
            setSummary(sData.summary);
          }
        }

        if (notifRes.ok) {
          const nData = await notifRes.json();
          if (nData.success && Array.isArray(nData.notifications)) {
            setActivities(nData.notifications.slice(0, 6));
          }
        }

        if (calRes.ok) {
          const cData = await calRes.json();
          if (cData.success && Array.isArray(cData.events)) {
            const upcoming = cData.events
              .filter((ev: CalendarEventItem) => new Date(ev.startTime).getTime() >= Date.now() - 86400000)
              .slice(0, 4);
            setEvents(upcoming);
          }
        }
      } catch {
        if (active) setError("Unable to load some workspace metrics. Please refresh.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const collectedRevenue = summary?.invoices.collected ?? 0;
  const totalCustomers = summary?.customers.total ?? 0;
  const pendingInvoices = summary?.invoices.pending ?? 0;
  const overdueInvoices = summary?.invoices.overdueCount ?? 0;
  const activeProjects = summary?.projects.active ?? 0;
  const totalTasks = summary?.tasks.total ?? 0;
  const completedTasks = summary?.tasks.completed ?? 0;
  const auditLogs = summary?.system.auditLogs ?? 0;
  const aiRecommendations = summary?.aiRecommendations ?? [];

  return (
    <div>
      {/* Workspace Greeting */}
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          {getGreeting()}
          {user?.firstName ? (
            <>
              , <span>{user.firstName}</span>
            </>
          ) : null}
        </h1>
        <p className="dashboard-subtitle">
          Operational overview &amp; live intelligence{user?.orgName ? ` for ${user.orgName}` : ""}.
        </p>
      </div>

      {error && (
        <div
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-warning-subtle)",
            color: "var(--color-warning-text)",
            fontSize: "var(--text-xs)",
            marginBottom: "var(--space-5)",
          }}
        >
          {error}
        </div>
      )}

      {/* Get Set Up Checklist for New Workspaces */}
      {!loading && totalCustomers === 0 && (summary?.invoices.total ?? 0) === 0 && (
        <div className="dash-card" style={{ marginBottom: "var(--space-6)" }}>
          <div className="dash-card-header">
            <h2 className="dash-card-title">Get set up</h2>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--color-text-tertiary)" }}>
              New workspace
            </span>
          </div>
          <div className="dash-card-body">
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-4)" }}>
              Your workspace starts empty. Complete these steps to begin operating from Axiora:
            </p>
            <div style={{ borderTop: "1px solid var(--color-surface-border)" }}>
              {[
                { label: "Confirm company details, currency, and timezone", href: "/dashboard/settings", done: Boolean(user?.orgName) },
                { label: "Add your first customer", href: "/dashboard/customers", done: totalCustomers > 0 },
                { label: "Create your first invoice", href: "/dashboard/invoices", done: (summary?.invoices.total ?? 0) > 0 },
                { label: "Add a team member", href: "/dashboard/hr", done: false },
                { label: "Open the AI Assistant", href: "/dashboard/ai", done: false },
              ].map((step) => (
                <Link
                  key={step.href}
                  href={step.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "11px 4px",
                    borderBottom: "1px solid var(--color-surface-border)",
                    textDecoration: "none",
                    color: "var(--color-text-primary)",
                    fontSize: "var(--text-sm)",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        border: "1px solid var(--color-surface-border)",
                        background: step.done ? "var(--color-brand-primary)" : "transparent",
                        color: "#F6F3EC",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.68rem",
                      }}
                    >
                      {step.done ? "1" : ""}
                    </span>
                    <span style={{ textDecoration: step.done ? "line-through" : "none", color: step.done ? "var(--color-text-tertiary)" : "var(--color-text-primary)" }}>
                      {step.label}
                    </span>
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--color-brand-primary)" }}>
                    {step.done ? "Done" : "Start →"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Business Performance Summary KPIs */}
      {loading ? (
        <div className="kpi-grid">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="kpi-grid">
          <div className="kpi-card animate-fade-in-up">
            <div className="kpi-card-header">
              <span className="kpi-card-label">Collected Revenue</span>
              <div className="kpi-card-icon">
                <DollarSignIcon size={18} />
              </div>
            </div>
            <div className="kpi-card-value">${collectedRevenue.toLocaleString()}</div>
            <span className="kpi-card-change positive">
              {summary?.invoices.paid ?? 0} paid invoices
            </span>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="kpi-card-header">
              <span className="kpi-card-label">Customers</span>
              <div className="kpi-card-icon">
                <UsersIcon size={18} />
              </div>
            </div>
            <div className="kpi-card-value">{totalCustomers}</div>
            <span className="kpi-card-change positive">
              {summary?.customers.active ?? 0} active accounts
            </span>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="kpi-card-header">
              <span className="kpi-card-label">Open Receivables</span>
              <div className="kpi-card-icon">
                <FileTextIcon size={18} />
              </div>
            </div>
            <div className="kpi-card-value">{pendingInvoices + overdueInvoices}</div>
            <span className={`kpi-card-change ${overdueInvoices > 0 ? "negative" : "positive"}`}>
              {overdueInvoices > 0 ? `${overdueInvoices} overdue` : "No overdue invoices"}
            </span>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="kpi-card-header">
              <span className="kpi-card-label">Active Projects</span>
              <div className="kpi-card-icon">
                <FolderKanbanIcon size={18} />
              </div>
            </div>
            <div className="kpi-card-value">{activeProjects}</div>
            <span className="kpi-card-change positive">
              {completedTasks}/{totalTasks} tasks completed · {auditLogs} events
            </span>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Recent Operational Events */}
          <div className="dash-card animate-fade-in-up">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Recent Operational Activity</h2>
              <Link href="/dashboard/audit" className="dash-card-action">
                View Audit Log →
              </Link>
            </div>
            <div className="dash-card-body">
              {activities.length === 0 ? (
                <div style={{ fontSize: "var(--text-sm)", color: "var(--color-text-tertiary)", padding: "var(--space-4) 0" }}>
                  No recent notifications or system events recorded yet. Actions across CRM, invoices, and workflows will appear here.
                </div>
              ) : (
                <div className="activity-list">
                  {activities.map((act) => (
                    <div key={act.id} className="activity-item">
                      <div className="activity-icon-box">
                        {act.type === "SUCCESS" || act.type === "finance" ? (
                          <DollarSignIcon size={16} />
                        ) : act.type === "INFO" || act.type === "crm" ? (
                          <UsersIcon size={16} />
                        ) : (
                          <ZapIcon size={16} />
                        )}
                      </div>
                      <div className="activity-content">
                        <p className="activity-text">
                          <strong>{act.title}</strong> — {act.message}
                        </p>
                        <p className="activity-time">
                          {act.createdAt
                            ? new Date(act.createdAt).toLocaleString([], {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : act.timestamp || "Recent"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Connected Modules */}
          <div>
            <h3 style={{ marginBottom: "var(--space-1)", fontSize: "var(--text-lg)" }}>Workspace Modules</h3>
            <p style={{ color: "var(--color-text-tertiary)", fontSize: "var(--text-xs)", marginBottom: "var(--space-4)" }}>
              Direct access to connected operational modules
            </p>
            <div style={{ borderTop: "1px solid var(--color-surface-border)" }}>
              {[
                { href: "/dashboard/customers", name: "CRM & Customers", desc: "Customer directory, LTV & account activity" },
                { href: "/dashboard/invoices", name: "Finance & Invoicing", desc: "Invoices, receivables & Stripe checkout" },
                { href: "/dashboard/projects", name: "Projects & Tasks", desc: "Deliverables, assignments & progress" },
                { href: "/dashboard/hr", name: "HR & Staff", desc: "Employee directory, roles & departments" },
                { href: "/dashboard/workflows", name: "Workflows", desc: "Event-driven triggers & automated actions" },
                { href: "/dashboard/analytics", name: "Analytics", desc: "Revenue, retention & operational metrics" },
              ].map((mod) => (
                <Link
                  key={mod.href}
                  href={mod.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 4px",
                    borderBottom: "1px solid var(--color-surface-border)",
                    color: "var(--color-text-primary)",
                    textDecoration: "none",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}>{mod.name}</div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>{mod.desc}</div>
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--color-brand-primary)" }}>
                    Open →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Contextual AI Intelligence */}
          <div className="dash-card ai-insights-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">
                <AxioraLogoIcon size={18} color="var(--color-brand-primary)" strokeWidth={1.8} />
                Contextual AI Intelligence
              </h2>
              <Link href="/dashboard/ai" className="dash-card-action">
                Open AI →
              </Link>
            </div>
            <div className="dash-card-body">
              {aiRecommendations.length > 0 ? (
                aiRecommendations.map((rec, idx) => (
                  <div key={idx} className="ai-insight-item">
                    <AlertTriangleIcon size={16} className="ai-insight-icon" style={{ color: "var(--color-brand-primary)" }} />
                    <p className="ai-insight-text">{rec}</p>
                  </div>
                ))
              ) : (
                <div className="ai-insight-item">
                  <CheckCircleIcon size={16} className="ai-insight-icon" />
                  <p className="ai-insight-text">
                    Operations look balanced. Open the AI Assistant to query your CRM, invoices, or project records.
                  </p>
                </div>
              )}

              <Link href="/dashboard/ai" className="ai-chat-input-box" style={{ textDecoration: "none" }}>
                <span className="ai-dot"></span>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", flex: 1 }}>
                  Ask Axiora AI about your operations…
                </span>
                <SendIcon size={14} color="var(--color-brand-primary)" />
              </Link>
            </div>
          </div>

          {/* Next Actions */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Quick Actions</h2>
            </div>
            <div className="dash-card-body">
              <div className="quick-actions-grid">
                <Link href="/dashboard/customers" className="quick-action-btn">
                  <PlusIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Customers</span>
                </Link>
                <Link href="/dashboard/invoices" className="quick-action-btn">
                  <FileTextIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Invoices</span>
                </Link>
                <Link href="/dashboard/calendar" className="quick-action-btn">
                  <CalendarIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Calendar</span>
                </Link>
                <Link href="/dashboard/workflows" className="quick-action-btn">
                  <ZapIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Workflows</span>
                </Link>
                <Link href="/dashboard/analytics" className="quick-action-btn">
                  <BarChartIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Analytics</span>
                </Link>
                <Link href="/dashboard/inbox" className="quick-action-btn">
                  <SendIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Inbox</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Upcoming Schedule */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Upcoming Schedule</h2>
              <Link href="/dashboard/calendar" className="dash-card-action">
                Calendar →
              </Link>
            </div>
            <div className="dash-card-body">
              {events.length === 0 ? (
                <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                  No upcoming calendar events scheduled.
                </div>
              ) : (
                <div className="activity-list">
                  {events.map((ev) => (
                    <div key={ev.id} className="activity-item">
                      <div className="activity-icon-box">
                        <ClockIcon size={16} />
                      </div>
                      <div className="activity-content">
                        <p className="activity-text">
                          <strong>{ev.title}</strong>
                        </p>
                        <p className="activity-time">
                          {new Date(ev.startTime).toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
