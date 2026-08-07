"use client";

import { useState, useEffect } from "react";
import { UsersIcon, PlusIcon, DollarSignIcon, TargetIcon, XIcon, CheckCircleIcon, SearchIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";

interface Customer {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  status: string;
  ltv: number;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // New Customer Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    status: "ACTIVE",
    ltv: "0",
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      if (data.success) {
        setCustomers(data.customers);
      }
    } catch (err) {
      console.error("Failed to fetch customers:", err);
    }
    setLoading(false);
  }

  async function handleCreateCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name || !formData.email || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setFormData({ name: "", email: "", company: "", phone: "", status: "ACTIVE", ltv: "0" });
        fetchCustomers();
      }
    } catch (err) {
      console.error("Error creating customer:", err);
    }
    setSubmitting(false);
  }

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalRevenue = customers.reduce((acc, c) => acc + (c.ltv || 0), 0);

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Customers & CRM</span>
        </h1>
        <p className="dashboard-subtitle">
          Unified customer intelligence, account histories & pipeline management.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Accounts</span>
            <div className="kpi-card-icon">
              <UsersIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">{customers.length}</div>
          <span className="kpi-card-change positive">↑ 8.2% this month</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Active Opportunities</span>
            <div className="kpi-card-icon">
              <TargetIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">
            {customers.filter((c) => c.status === "ACTIVE" || c.status === "LEAD").length}
          </div>
          <span className="kpi-card-change positive">↑ Active pipeline</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Customer LTV</span>
            <div className="kpi-card-icon">
              <DollarSignIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">${totalRevenue.toLocaleString()}</div>
          <span className="kpi-card-change positive">↑ Tracked in Neon DB</span>
        </div>
      </div>

      {/* Accounts Table Card */}
      <div className="dash-card">
        <div className="dash-card-header" style={{ flexWrap: "wrap", gap: "var(--space-3)" }}>
          <h2 className="dash-card-title">Accounts & Contacts</h2>

          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginLeft: "auto" }}>
            {/* Search Input */}
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="Search customers…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: "6px 12px 6px 32px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--color-bg-secondary)",
                  border: "1px solid var(--color-surface-border)",
                  fontSize: "var(--text-xs)",
                  color: "var(--color-text-primary)",
                  outline: "none",
                }}
              />
              <SearchIcon size={14} style={{ position: "absolute", left: 10, top: 8, color: "var(--color-text-tertiary)" }} />
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
              style={{ fontSize: "var(--text-xs)", padding: "6px 14px" }}
            >
              <PlusIcon size={14} /> Add Customer
            </button>
          </div>
        </div>

        <div className="dash-card-body" style={{ overflowX: "auto" }}>
          {loading ? (
            <div style={{ padding: "var(--space-4)" }}>
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "var(--text-sm)" }}>
              No matching customers found.
            </div>
          ) : (
            <table className="mobile-card-table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-surface-border)" }}>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Name</th>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Company</th>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Email</th>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Status</th>
                  <th style={{ textAlign: "right", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>LTV</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                    <td data-label="Name" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", fontWeight: 600 }}>{customer.name}</td>
                    <td data-label="Company" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>{customer.company || "—"}</td>
                    <td data-label="Email" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", color: "var(--color-text-tertiary)" }}>{customer.email}</td>
                    <td data-label="Status" style={{ padding: "var(--space-3) var(--space-4)" }}>
                      <span
                        style={{
                          fontSize: "var(--text-xs)",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: "var(--radius-full)",
                          background: customer.status === "ACTIVE" ? "var(--color-success-subtle)" : "var(--color-info-subtle)",
                          color: customer.status === "ACTIVE" ? "var(--color-success-text)" : "var(--color-info-text)",
                        }}
                      >
                        {customer.status}
                      </span>
                    </td>
                    <td data-label="LTV" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", textAlign: "right", fontWeight: 700, fontFamily: "var(--font-mono)" }}>
                      ${customer.ltv ? customer.ltv.toLocaleString() : "0"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE NEW CUSTOMER MODAL DIALOG */}
      {showAddModal && (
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
              <h3 style={{ fontSize: "var(--text-base)", fontWeight: 700, margin: 0 }}>Add New Customer Account</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}>
                <XIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eleanor Vance"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. eleanor@vancetech.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div>
                  <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                    Company
                  </label>
                  <input
                    type="text"
                    placeholder="Vance Tech"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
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
                    Initial LTV ($)
                  </label>
                  <input
                    type="number"
                    placeholder="15000"
                    value={formData.ltv}
                    onChange={(e) => setFormData({ ...formData, ltv: e.target.value })}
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
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ padding: "var(--space-2) var(--space-4)", fontSize: "var(--text-sm)" }}
                >
                  {submitting ? "Saving…" : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
