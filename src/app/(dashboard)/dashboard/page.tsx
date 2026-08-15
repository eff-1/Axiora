"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CardSkeleton, TableRowSkeleton } from "@/components/ui/skeleton-loader";
import {
  DollarSignIcon,
  UsersIcon,
  FileTextIcon,
  ZapIcon,
  TrendingUpIcon,
  PlusIcon,
  CalendarIcon,
  BarChartIcon,
  SendIcon,
  SparklesIcon,
  TargetIcon,
  AlertTriangleIcon,
  ClockIcon,
  CheckCircleIcon
} from "@/components/ui/icons";

interface ActivityItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: string;
}

export default function DashboardPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [kpi, setKpi] = useState({
    totalRevenue: 0,
    activeCustomers: 0,
    pendingInvoices: 0,
    automationsExecuted: 0,
  });

  useEffect(() => {
    async function loadActivities() {
      try {
        const res = await fetch("/api/notifications");
        const data = await res.json();
        if (data.success && data.notifications?.length > 0) {
          setActivities(data.notifications.slice(0, 5));
        } else {
          setActivities([
            {
              id: "1",
              title: "Invoice #INV-2026-004 Paid",
              message: "$1,200.00 received from Enterprise Solutions Ltd.",
              timestamp: "5 minutes ago",
              type: "finance",
            },
            {
              id: "2",
              title: "New Customer Onboarded",
              message: "Acme Corp added to CRM with Enterprise tier.",
              timestamp: "25 minutes ago",
              type: "crm",
            },
            {
              id: "3",
              title: "AI Risk Flag Executed",
              message: "Finance AI flagged overdue invoice and scheduled reminder.",
              timestamp: "1 hour ago",
              type: "system",
            },
          ]);
        }
      } catch {
        setActivities([
          {
            id: "1",
            title: "Invoice #INV-2026-004 Paid",
            message: "$1,200.00 received from Enterprise Solutions Ltd.",
            timestamp: "5 minutes ago",
            type: "finance",
          },
        ]);
      }
      setLoading(false);
    }

    async function loadKpis() {
      try {
        const res = await fetch("/api/analytics/summary");
        const data = await res.json();
        if (data.success && data.summary) {
          const s = data.summary;
          setKpi({
            totalRevenue: s.invoices.totalRevenue || 0,
            activeCustomers: s.customers.total || 0,
            pendingInvoices: s.invoices.pending || 0,
            automationsExecuted: s.system.auditLogs || 0,
          });
        }
      } catch {
        // Keep defaults
      }
    }

    loadActivities();
    loadKpis();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          {getGreeting()}, <span>Ariyo</span>
        </h1>
        <p className="dashboard-subtitle">
          Operational overview & system intelligence for HafTech.
        </p>
      </div>

      {/* KPI Cards */}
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
            <span className="kpi-card-label">Total Revenue</span>
            <div className="kpi-card-icon">
              <DollarSignIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">${kpi.totalRevenue.toLocaleString()}</div>
          <span className="kpi-card-change positive">↑ Live from Neon DB</span>
        </div>

        <div className="kpi-card animate-fade-in-up">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Customers</span>
            <div className="kpi-card-icon">
              <UsersIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">{kpi.activeCustomers}</div>
          <span className="kpi-card-change positive">↑ Live from CRM</span>
        </div>

        <div className="kpi-card animate-fade-in-up">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Pending Invoices</span>
            <div className="kpi-card-icon">
              <FileTextIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">{kpi.pendingInvoices}</div>
          <span className="kpi-card-change negative">Awaiting payment</span>
        </div>

        <div className="kpi-card animate-fade-in-up">
          <div className="kpi-card-header">
            <span className="kpi-card-label">System Events</span>
            <div className="kpi-card-icon">
              <ZapIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">{kpi.automationsExecuted}</div>
          <span className="kpi-card-change positive">↑ Audit log entries</span>
        </div>
      </div>
      )}

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Activity Feed */}
          <div className="dash-card animate-fade-in-up">
            <div className="dash-card-header">
              <h2 className="dash-card-title">System Activity Log</h2>
              <span className="dash-card-action">View All Log Entries</span>
            </div>
            <div className="dash-card-body">
              <div className="activity-list">
                {activities.map((act) => (
                  <div key={act.id} className="activity-item">
                    <div className="activity-icon-box">
                      {act.type === "finance" ? (
                        <DollarSignIcon size={16} />
                      ) : act.type === "crm" ? (
                        <UsersIcon size={16} />
                      ) : (
                        <ZapIcon size={16} />
                      )}
                    </div>
                    <div className="activity-content">
                      <p className="activity-text">
                        <strong>{act.title}</strong> — {act.message}
                      </p>
                      <p className="activity-time">{act.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Active Operating Modules */}
          <div>
            <h3 style={{ marginBottom: "var(--space-1)", fontSize: "var(--text-lg)" }}>Active Modules</h3>
            <p style={{ color: "var(--color-text-tertiary)", fontSize: "var(--text-xs)", marginBottom: "var(--space-4)" }}>
              Unified capabilities currently provisioned for this workspace
            </p>
            <div className="modules-grid">
              <Link href="/dashboard/customers" className="module-card">
                <div className="module-card-icon">
                  <UsersIcon size={20} />
                </div>
                <div className="module-card-name">CRM</div>
                <div className="module-card-desc">Customer records, pipeline & communication history</div>
                <div className="module-card-status">Active</div>
              </Link>
              <Link href="/dashboard/calendar" className="module-card">
                <div className="module-card-icon">
                  <CalendarIcon size={20} />
                </div>
                <div className="module-card-name">Calendar</div>
                <div className="module-card-desc">Schedule coordination & booking infrastructure</div>
                <div className="module-card-status">Active</div>
              </Link>
              <Link href="/dashboard/invoices" className="module-card">
                <div className="module-card-icon">
                  <FileTextIcon size={20} />
                </div>
                <div className="module-card-name">Invoicing</div>
                <div className="module-card-desc">Billing, automated receipts & cash tracking</div>
                <div className="module-card-status">Active</div>
              </Link>
              <Link href="/dashboard/workflows" className="module-card">
                <div className="module-card-icon">
                  <ZapIcon size={20} />
                </div>
                <div className="module-card-name">Workflows</div>
                <div className="module-card-desc">Event-driven triggers & background workflows</div>
                <div className="module-card-status">Active</div>
              </Link>
              <Link href="/dashboard/analytics" className="module-card">
                <div className="module-card-icon">
                  <BarChartIcon size={20} />
                </div>
                <div className="module-card-name">Analytics</div>
                <div className="module-card-desc">Real-time reporting & operational forecasting</div>
                <div className="module-card-status">Active</div>
              </Link>
              <Link href="/dashboard/ai" className="module-card">
                <div className="module-card-icon">
                  <SparklesIcon size={20} />
                </div>
                <div className="module-card-name">AI Assistant</div>
                <div className="module-card-desc">Autonomous specialists for sales, finance & ops</div>
                <div className="module-card-status">Active</div>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* AI Proactive Intelligence */}
          <div className="dash-card ai-insights-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">
                <SparklesIcon size={18} color="var(--color-brand-primary)" />
                AI Proactive Intelligence
              </h2>
              <span className="dash-card-action">Details</span>
            </div>
            <div className="dash-card-body">
              <div className="ai-insight-item">
                <TrendingUpIcon size={16} className="ai-insight-icon" />
                <p className="ai-insight-text">
                  <strong>Revenue trajectory:</strong> Projections indicate +15% over forecast if current pipeline velocity holds.
                </p>
              </div>
              <div className="ai-insight-item">
                <AlertTriangleIcon size={16} className="ai-insight-icon" style={{ color: "var(--color-warning-text)" }} />
                <p className="ai-insight-text">
                  <strong>Overdue Receivables:</strong> 3 accounts pending &gt; 14 days. Automated escalation ready.
                </p>
              </div>
              <div className="ai-insight-item">
                <TargetIcon size={16} className="ai-insight-icon" />
                <p className="ai-insight-text">
                  <strong>Segment Opportunity:</strong> Enterprise tier engagement increased 28% this week.
                </p>
              </div>

              <div className="ai-chat-input-box">
                <span className="ai-dot"></span>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", flex: 1 }}>
                  Ask Axiora AI about your operations…
                </span>
                <SendIcon size={14} color="var(--color-brand-primary)" />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Operational Shortcuts</h2>
            </div>
            <div className="dash-card-body">
              <div className="quick-actions-grid">
                <button className="quick-action-btn">
                  <PlusIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Add Contact</span>
                </button>
                <button className="quick-action-btn">
                  <FileTextIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Issue Invoice</span>
                </button>
                <button className="quick-action-btn">
                  <CalendarIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Book Meeting</span>
                </button>
                <button className="quick-action-btn">
                  <ZapIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>New Workflow</span>
                </button>
                <button className="quick-action-btn">
                  <BarChartIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Run Report</span>
                </button>
                <button className="quick-action-btn">
                  <SendIcon size={16} />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 500 }}>Send Email</span>
                </button>
              </div>
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Schedule Today</h2>
            </div>
            <div className="dash-card-body">
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-icon-box">
                    <ClockIcon size={16} />
                  </div>
                  <div className="activity-content">
                    <p className="activity-text">
                      <strong>10:00</strong> — Strategy Review with Pinnacle
                    </p>
                    <p className="activity-time">In 2 hours</p>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon-box">
                    <ClockIcon size={16} />
                  </div>
                  <div className="activity-content">
                    <p className="activity-text">
                      <strong>14:00</strong> — Platform Demo for Oakwood
                    </p>
                    <p className="activity-time">In 6 hours</p>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon-box">
                    <ClockIcon size={16} />
                  </div>
                  <div className="activity-content">
                    <p className="activity-text">
                      <strong>16:30</strong> — Operations Standup
                    </p>
                    <p className="activity-time">In 8.5 hours</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
