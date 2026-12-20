"use client";

import {
  UsersIcon,
  FileTextIcon,
  ZapIcon,
  ShieldIcon,
  BellIcon,
  SettingsIcon,
  AlertTriangleIcon
} from "@/components/ui/icons";

export default function SettingsPage() {
  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting"><span>Settings & Platform Administration</span></h1>
        <p className="dashboard-subtitle">Workspace configuration, access controls, tenant preferences & integrations.</p>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: "240px 1fr" }}>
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
                <div key={i} className="sidebar-link" style={{ background: item.active ? "var(--color-brand-subtle)" : "transparent", color: item.active ? "var(--color-brand-primary)" : "var(--color-text-secondary)", border: item.active ? "1px solid var(--color-brand-border)" : "none" }}>
                  <span className="sidebar-link-icon"><Icon size={16} /></span>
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
              <div className="auth-form" style={{ maxWidth: 480 }}>
                <div className="form-group">
                  <label className="form-label">Organization Name</label>
                  <input className="form-input" type="text" placeholder="Your organization name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Industry Classification</label>
                  <input className="form-input" type="text" placeholder="e.g. Software, Services, Retail" />
                </div>
                <div className="form-group">
                  <label className="form-label">Primary Domain</label>
                  <input className="form-input" type="url" placeholder="https://your-company.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Timezone</label>
                  <input className="form-input" type="text" defaultValue="UTC" />
                </div>
                <div className="form-group">
                  <label className="form-label">Base Currency</label>
                  <input className="form-input" type="text" defaultValue="USD" />
                </div>
                <button className="btn btn-primary" style={{ alignSelf: "flex-start", marginTop: "var(--space-2)" }}>
                  Save Configuration
                </button>
              </div>
            </div>
          </div>

          <div className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Danger Zone</h2>
            </div>
            <div className="dash-card-body">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-4)", background: "var(--color-danger-subtle)", borderRadius: "var(--radius-md)", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
                <div>
                  <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-danger-text)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <AlertTriangleIcon size={16} /> Deprovision Organization
                  </div>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>Permanently delete this organization, tenant databases, and security credentials</div>
                </div>
                <button className="btn" style={{ background: "var(--color-danger)", color: "white", fontSize: "var(--text-xs)" }}>Deprovision</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
