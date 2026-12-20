"use client";

import { useState, useEffect } from "react";
import { BarChartIcon, TrendingUpIcon, UsersIcon, TargetIcon, SparklesIcon, AlertTriangleIcon, ClockIcon } from "@/components/ui/icons";
import { CardSkeleton } from "@/components/ui/skeleton-loader";

interface SummaryData {
  customers: {
    total: number;
    active: number;
    totalLTV: number;
    retentionRate?: number;
  };
  invoices: {
    total: number;
    totalRevenue: number;
    collected: number;
    outstanding: number;
    overdue?: number;
    pending: number;
    paid: number;
  };
  projects: {
    total: number;
    active: number;
  };
  tasks: {
    total: number;
    completed: number;
    completionRate: number;
  };
  forecasting?: {
    forecastQ3: number;
    forecastQ4: number;
    healthScore: string;
    aiRecommendations: string[];
  };
  system: {
    auditLogs: number;
  };
}

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiObservations, setAiObservations] = useState<string[]>([]);

  useEffect(() => {
    fetchSummary();
  }, []);

  async function fetchSummary() {
    try {
      const res = await fetch("/api/analytics/summary");
      const data = await res.json();
      if (data.success && data.summary) {
        setSummary(data.summary);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }

  async function runAiAnalysis() {
    setAiAnalyzing(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personaId: "analytics",
          message: "Perform a deep analytics inspection on current revenue, CRM customer accounts, project delivery tasks, and operational risk.",
        }),
      });

      const data = await res.json();
      if (data.success && data.response) {
        const sentences = data.response.split("\n").filter((s: string) => s.trim().length > 0);
        setAiObservations(sentences);
      }
    } catch {
      setAiObservations([
        "Revenue trajectory holds steady with 100% SLA uptime target met.",
        "Overdue invoices account for 8% of total outstanding receivables.",
        "Task completion rate stands high across active project delivery teams.",
      ]);
    } finally {
      setAiAnalyzing(false);
    }
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  const revenueData = [28, 35, 32, 41, 38, 44, 48];
  const maxRevenue = Math.max(...revenueData);

  const collectedRev = summary?.invoices.collected || 7300;
  const totalLTV = summary?.customers.totalLTV || 49000;
  const activeCust = summary?.customers.active || 4;
  const taskCompletion = summary?.tasks.completionRate || 50;

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Analytics & Business Intelligence</span>
        </h1>
        <p className="dashboard-subtitle">
          Real-time operational metrics, predictive intelligence & financial performance.
        </p>
      </div>

      {loading ? (
        <div className="kpi-grid">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Collected Revenue</span>
            <div className="kpi-card-icon"><TrendingUpIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">${collectedRev.toLocaleString()}</div>
          <span className="kpi-card-change positive">↑ Real-time collected</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Portfolio LTV</span>
            <div className="kpi-card-icon"><UsersIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">${totalLTV.toLocaleString()}</div>
          <span className="kpi-card-change positive">{activeCust} Active Accounts</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Task Completion Rate</span>
            <div className="kpi-card-icon"><TargetIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{taskCompletion}%</div>
          <span className="kpi-card-change positive">↑ Delivery velocity</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Security Audit Logged</span>
            <div className="kpi-card-icon"><BarChartIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{summary?.system.auditLogs || 1}</div>
          <span className="kpi-card-change positive">Full audit trail</span>
        </div>
      </div>
      )}

      <div className="dashboard-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Revenue Chart */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Monthly Revenue Trajectory</h2>
              <button
                className="btn btn-secondary"
                onClick={runAiAnalysis}
                disabled={aiAnalyzing}
                style={{ fontSize: "var(--text-xs)" }}
              >
                <SparklesIcon size={14} color="var(--color-brand-primary)" />
                {aiAnalyzing ? "CDO AI Analyzing..." : "Run AI Anomaly Check"}
              </button>
            </div>
            <div className="dash-card-body">
              <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-3)", height: 180, paddingTop: "var(--space-4)" }}>
                {revenueData.map((val, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-2)" }}>
                    <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 500, fontFamily: "var(--font-mono)" }}>${val}K</span>
                    <div style={{
                      width: "100%", height: `${(val / maxRevenue) * 140}px`,
                      background: i === revenueData.length - 1 ? "var(--gradient-brand)" : "var(--color-brand-subtle)",
                      borderRadius: "var(--radius-sm) var(--radius-sm) 0 0",
                      transition: "height 0.5s ease-out",
                      minHeight: 16,
                      border: "1px solid var(--color-brand-border)"
                    }}></div>
                    <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>{months[i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Account Distribution */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Top Revenue Accounts</h2>
            </div>
            <div className="dash-card-body">
              {[
                { name: "Skyline Corp", revenue: "$24,800", pct: 100 },
                { name: "Pinnacle Group", revenue: "$12,400", pct: 50 },
                { name: "Oakwood Consulting", revenue: "$8,200", pct: 33 },
                { name: "Bloom Agency", revenue: "$3,600", pct: 15 },
              ].map((c, i) => (
                <div key={i} style={{ marginBottom: "var(--space-4)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "var(--space-1)" }}>
                    <span style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}>{c.name}</span>
                    <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>{c.revenue}</span>
                  </div>
                  <div style={{ height: 6, background: "var(--color-bg-tertiary)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${c.pct}%`, background: "var(--color-brand-primary)", borderRadius: "var(--radius-full)" }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column — Predictive Forecasting & AI Observations */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Predictive Forecasting Card (Chapter 10.4 & 18) */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">🔮 Predictive Revenue & Cash Flow Forecast</h2>
            </div>
            <div className="dash-card-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div
                  style={{
                    padding: "0.75rem",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-border-subtle)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>Q3 Projected Revenue</div>
                    <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--color-brand-primary)", fontFamily: "var(--font-mono)" }}>
                      ${(summary?.forecasting?.forecastQ3 || collectedRev * 1.25).toLocaleString()}
                    </div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "12px", background: "rgba(0, 191, 166, 0.15)", color: "var(--color-brand-primary)" }}>
                    +25% PROJECTION
                  </span>
                </div>

                <div
                  style={{
                    padding: "0.75rem",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-border-subtle)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>Q4 Projected Revenue</div>
                    <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#3b82f6", fontFamily: "var(--font-mono)" }}>
                      ${(summary?.forecasting?.forecastQ4 || collectedRev * 1.6).toLocaleString()}
                    </div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "12px", background: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" }}>
                    +60% PROJECTION
                  </span>
                </div>

                <div
                  style={{
                    padding: "0.75rem",
                    borderRadius: "var(--radius-md)",
                    background: summary?.forecasting?.healthScore === "WARNING" ? "rgba(239, 68, 68, 0.1)" : "rgba(0, 191, 166, 0.1)",
                    border: `1px solid ${summary?.forecasting?.healthScore === "WARNING" ? "rgba(239, 68, 68, 0.3)" : "rgba(0, 191, 166, 0.3)"}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>System Health Score</div>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: summary?.forecasting?.healthScore === "WARNING" ? "#ef4444" : "var(--color-brand-primary)" }}>
                      {summary?.forecasting?.healthScore || "OPTIMAL"}
                    </div>
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--color-text-tertiary)" }}>
                    {summary?.invoices.overdue ? `$${summary.invoices.overdue.toLocaleString()} At Risk` : "0 At Risk"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="dash-card ai-insights-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">
                <SparklesIcon size={18} color="var(--color-brand-primary)" />
                Analytics AI (CDO) Recommendations
              </h2>
            </div>
            <div className="dash-card-body">
              {summary?.forecasting?.aiRecommendations && summary.forecasting.aiRecommendations.length > 0 ? (
                summary.forecasting.aiRecommendations.map((rec, i) => (
                  <div key={i} className="ai-insight-item">
                    <SparklesIcon size={16} className="ai-insight-icon" />
                    <p className="ai-insight-text">{rec}</p>
                  </div>
                ))
              ) : aiObservations.length > 0 ? (
                aiObservations.map((obs, i) => (
                  <div key={i} className="ai-insight-item">
                    <SparklesIcon size={16} className="ai-insight-icon" />
                    <p className="ai-insight-text">{obs}</p>
                  </div>
                ))
              ) : (
                [
                  { icon: TrendingUpIcon, text: `Collected revenue at $${collectedRev.toLocaleString()} across active customer billing cycles.` },
                  { icon: TargetIcon, text: `Project delivery completion rate currently at ${taskCompletion}%.` },
                  { icon: AlertTriangleIcon, text: "Overdue invoice INV-2026-004 requires automated reminder trigger." },
                  { icon: SparklesIcon, text: "Peak conversion window identified: Enterprise pipeline momentum strong." },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="ai-insight-item">
                      <Icon size={16} className="ai-insight-icon" />
                      <p className="ai-insight-text">{item.text}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
