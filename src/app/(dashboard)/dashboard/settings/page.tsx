"use client";

import { useState, useEffect } from "react";
import {
  UsersIcon,
  FileTextIcon,
  ZapIcon,
  ShieldIcon,
  BellIcon,
  SettingsIcon,
} from "@/components/ui/icons";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [domain, setDomain] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/onboarding")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data.organization) {
          setName(data.organization.name || "");
          setIndustry(data.organization.industry || "");
          setDomain(data.organization.domain || "");
          setTimezone(data.organization.timezone || "UTC");
          setCurrency(data.organization.currency || "USD");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, industry, domain, timezone, currency }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("Configuration saved.");
      } else {
        setStatus(data.error || "Failed to save configuration.");
      }
    } catch {
      setStatus("Connection error saving configuration.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Settings &amp; Administration</span>
        </h1>
        <p className="dashboard-subtitle">
          Workspace configuration, currency, timezone, and access preferences.
        </p>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {/* Settings Sub-nav */}
        <div className="dash-card" style={{ alignSelf: "flex-start" }}>
          <div className="dash-card-body" style={{ padding: "var(--space-2)" }}>
            {[
              { name: "Organization", icon: SettingsIcon, active: true },
              { name: "Team & Roles", icon: UsersIcon, active: false },
              { name: "Billing & Plans", icon: FileTextIcon, active: false },
              { name: "Automations", icon: ZapIcon, active: false },
              { name: "Security & Logs", icon: ShieldIcon, active: false },
              { name: "Notifications", icon: BellIcon, active: false },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="sidebar-link"
                  style={{
                    background: item.active ? "var(--color-brand-subtle)" : "transparent",
                    color: item.active ? "var(--color-brand-primary)" : "var(--color-text-secondary)",
                    border: item.active ? "1px solid var(--color-brand-border)" : "none",
                  }}
                >
                  <span className="sidebar-link-icon">
                    <Icon size={16} strokeWidth={1.5} />
                  </span>
                  <span>{item.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Settings Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Organization Details</h2>
            </div>
            <div className="dash-card-body">
              {loading ? (
                <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-tertiary)" }}>
                  Loading organization settings...
                </p>
              ) : (
                <form className="auth-form" style={{ maxWidth: 480 }} onSubmit={handleSave}>
                  {status && (
                    <div
                      style={{
                        padding: "10px 12px",
                        borderRadius: 6,
                        background: "var(--color-brand-subtle)",
                        border: "1px solid var(--color-brand-border)",
                        color: "var(--color-text-primary)",
                        fontSize: "var(--text-xs)",
                        marginBottom: "var(--space-3)",
                      }}
                    >
                      {status}
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label" htmlFor="org-name">
                      Organization Name
                    </label>
                    <input
                      id="org-name"
                      className="form-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your organization name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="org-industry">
                      Industry Classification
                    </label>
                    <input
                      id="org-industry"
                      className="form-input"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. Software, Services, Retail"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="org-domain">
                      Primary Domain
                    </label>
                    <input
                      id="org-domain"
                      className="form-input"
                      type="text"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      placeholder="your-company.com"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="org-timezone">
                      Timezone
                    </label>
                    <input
                      id="org-timezone"
                      className="form-input"
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="UTC"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="org-currency">
                      Base Currency
                    </label>
                    <input
                      id="org-currency"
                      className="form-input"
                      type="text"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      placeholder="USD"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn btn-primary"
                    style={{ alignSelf: "flex-start", marginTop: "var(--space-2)" }}
                  >
                    {saving ? "Saving..." : "Save Configuration"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
