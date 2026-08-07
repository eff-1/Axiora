"use client";

import { useState, useEffect } from "react";
import { ZapIcon, CheckCircleIcon, XIcon, PlusIcon, SparklesIcon, FileTextIcon } from "@/components/ui/icons";
import { CardSkeleton } from "@/components/ui/skeleton-loader";

interface Integration {
  id: string;
  provider: string;
  category: string;
  status: "CONNECTED" | "DISCONNECTED" | "PENDING";
  apiKey?: string | null;
  webhookUrl?: string | null;
}

const PROVIDER_ICONS: Record<string, string> = {
  WhatsApp: "💬",
  Stripe: "💳",
  Paystack: "⚡",
  "Google Calendar": "📅",
  Slack: "📢",
  GitHub: "🐙",
  Cloudinary: "🖼️",
  OpenAI: "🤖",
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<Integration | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [webhookUrlInput, setWebhookUrlInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  async function fetchIntegrations() {
    try {
      const res = await fetch("/api/integrations");
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (data.success && Array.isArray(data.integrations)) {
        setIntegrations(data.integrations);
      }
    } catch (err) {
      console.error("Fetch integrations error:", err);
    }
    setLoading(false);
  }

  async function toggleStatus(integration: Integration) {
    const nextStatus = integration.status === "CONNECTED" ? "DISCONNECTED" : "CONNECTED";
    try {
      const res = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: integration.provider,
          category: integration.category,
          status: nextStatus,
        }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (data.success) {
        fetchIntegrations();
      }
    } catch (err) {
      console.error("Toggle integration status error:", err);
    }
  }

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProvider || saving) return;

    setSaving(true);
    try {
      const res = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: selectedProvider.provider,
          category: selectedProvider.category,
          status: "CONNECTED",
          apiKey: apiKeyInput,
          webhookUrl: webhookUrlInput,
        }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (data.success) {
        setSelectedProvider(null);
        fetchIntegrations();
      }
    } catch (err) {
      console.error("Save integration config error:", err);
    }
    setSaving(false);
  }

  const defaultProviders: Integration[] = [
    { id: "1", provider: "WhatsApp", category: "Communication", status: "CONNECTED" },
    { id: "2", provider: "Stripe", category: "Payments", status: "CONNECTED" },
    { id: "3", provider: "Paystack", category: "Payments", status: "CONNECTED" },
    { id: "4", provider: "Google Calendar", category: "Scheduling", status: "CONNECTED" },
    { id: "5", provider: "Slack", category: "Communication", status: "DISCONNECTED" },
    { id: "6", provider: "GitHub", category: "Developer Tools", status: "DISCONNECTED" },
    { id: "7", provider: "Cloudinary", category: "Storage & Media", status: "DISCONNECTED" },
    { id: "8", provider: "OpenAI", category: "AI Gateway", status: "CONNECTED" },
  ];

  const activeIntegrations = integrations.length > 0 ? integrations : defaultProviders;
  const connectedCount = activeIntegrations.filter((i) => i.status === "CONNECTED").length;

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Integration Hub & Connectors</span>
        </h1>
        <p className="dashboard-subtitle">
          Third-party application integrations, webhooks & API connection management (Chapter 15).
        </p>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Active Connectors</span>
            <div className="kpi-card-icon"><ZapIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{connectedCount} / {activeIntegrations.length}</div>
          <span className="kpi-card-change positive">Live in Neon DB</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">EventBus Sync Rate</span>
            <div className="kpi-card-icon"><SparklesIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">100%</div>
          <span className="kpi-card-change positive">↑ Webhooks active</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Security & Isolation</span>
            <div className="kpi-card-icon"><FileTextIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">ADR-012</div>
          <span className="kpi-card-change positive">Tenant isolated</span>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h2 className="dash-card-title">Available Connectors</h2>
        </div>

        <div className="dash-card-body">
          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--space-4)" }}>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--space-4)" }}>
              {activeIntegrations.map((item) => {
                const icon = PROVIDER_ICONS[item.provider] || "🔌";
                const isConnected = item.status === "CONNECTED";

                return (
                  <div
                    key={item.provider}
                    style={{
                      padding: "var(--space-4)",
                      borderRadius: "var(--radius-xl)",
                      background: "var(--color-bg-secondary)",
                      border: isConnected ? "1px solid var(--color-brand-border)" : "1px solid var(--color-surface-border)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "var(--space-3)",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
                        <span style={{ fontSize: "1.5rem" }}>{icon}</span>
                        <span
                          style={{
                            fontSize: "var(--text-xs)",
                            fontWeight: 600,
                            padding: "2px 8px",
                            borderRadius: "var(--radius-full)",
                            background: isConnected ? "var(--color-success-subtle)" : "var(--color-bg-tertiary)",
                            color: isConnected ? "var(--color-success-text)" : "var(--color-text-tertiary)",
                          }}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div style={{ fontSize: "var(--text-base)", fontWeight: 700, color: "var(--color-text-primary)" }}>
                        {item.provider}
                      </div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                        Category: {item.category}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                      <button
                        onClick={() => toggleStatus(item)}
                        className={`btn ${isConnected ? "btn-secondary" : "btn-primary"}`}
                        style={{ flex: 1, fontSize: "var(--text-xs)", padding: "6px" }}
                      >
                        {isConnected ? "Disconnect" : "Connect"}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProvider(item);
                          setApiKeyInput(item.apiKey || "");
                          setWebhookUrlInput(item.webhookUrl || "");
                        }}
                        className="btn btn-secondary"
                        style={{ fontSize: "var(--text-xs)", padding: "6px 10px" }}
                      >
                        Configure
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CONFIG MODAL */}
      {selectedProvider && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(4px)",
            zIndex: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-4)",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 480,
              background: "var(--color-bg-primary)",
              border: "1px solid var(--color-surface-border)",
              borderRadius: "var(--radius-xl)",
              padding: "var(--space-6)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-4)", paddingBottom: "var(--space-3)", borderBottom: "1px solid var(--color-surface-border)" }}>
              <h3 style={{ fontSize: "var(--text-base)", fontWeight: 700, margin: 0 }}>
                Configure {selectedProvider.provider}
              </h3>
              <button onClick={() => setSelectedProvider(null)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}>
                <XIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  API Key / Secret Token
                </label>
                <input
                  type="password"
                  placeholder="e.g. sk_live_..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "var(--space-3)",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-surface-border)",
                    color: "var(--color-text-primary)",
                    fontSize: "var(--text-sm)",
                    outline: "none",
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Webhook Delivery Endpoint
                </label>
                <input
                  type="text"
                  placeholder="https://api.haftech.com/webhooks/..."
                  value={webhookUrlInput}
                  onChange={(e) => setWebhookUrlInput(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "var(--space-3)",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-surface-border)",
                    color: "var(--color-text-primary)",
                    fontSize: "var(--text-sm)",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
                <button
                  type="button"
                  onClick={() => setSelectedProvider(null)}
                  style={{
                    padding: "var(--space-2) var(--space-4)",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-bg-tertiary)",
                    border: "1px solid var(--color-surface-border)",
                    color: "var(--color-text-primary)",
                    fontSize: "var(--text-sm)",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                  style={{ padding: "var(--space-2) var(--space-4)", fontSize: "var(--text-sm)" }}
                >
                  {saving ? "Saving…" : "Save Configuration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
