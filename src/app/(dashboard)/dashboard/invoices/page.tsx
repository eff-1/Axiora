"use client";

import { useState, useEffect } from "react";
import { FileTextIcon, DollarSignIcon, AlertTriangleIcon, ClockIcon, PlusIcon, XIcon, CheckCircleIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";
import { AxioraSelect } from "@/components/ui/AxioraSelect";

interface Customer {
  id: string;
  name: string;
  email: string;
}

interface Invoice {
  id: string;
  number: string;
  amount: number;
  status: string;
  dueDate: string;
  paidAt?: string | null;
  notes?: string | null;
  customer: Customer;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "PAID" | "OVERDUE">("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  // New Invoice Form
  const [formData, setFormData] = useState({
    customerId: "",
    amount: "",
    dueDate: "",
    notes: "",
  });

  useEffect(() => {
    fetchInvoices();
    fetchCustomers();
  }, []);

  async function fetchInvoices() {
    try {
      const res = await fetch("/api/invoices");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setInvoices(data.invoices);
        }
      }
    } catch (err) {
      console.error("Fetch invoices error:", err);
    }
    setLoading(false);
  }

  async function fetchCustomers() {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      if (data.success) {
        setCustomers(data.customers);
        if (data.customers.length > 0 && !formData.customerId) {
          setFormData((prev) => ({ ...prev, customerId: data.customers[0].id }));
        }
      }
    } catch (err) {
      console.error("Fetch customers error:", err);
    }
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.customerId || !formData.amount || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setFormData({ customerId: customers[0]?.id || "", amount: "", dueDate: "", notes: "" });
        fetchInvoices();
      }
    } catch (err) {
      console.error("Create invoice error:", err);
    }
    setSubmitting(false);
  }

  async function handleRecordPayment(invoiceId: string) {
    setPayingId(invoiceId);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/pay`, {
        method: "POST",
      });

      const data = await res.json();
      if (data.success) {
        fetchInvoices();
      }
    } catch (err) {
      console.error("Record payment error:", err);
    }
    setPayingId(null);
  }

  const outstanding = invoices.filter((i) => i.status !== "PAID").reduce((sum, i) => sum + i.amount, 0);
  const collected = invoices.filter((i) => i.status === "PAID").reduce((sum, i) => sum + i.amount, 0);
  const overdueCount = invoices.filter((i) => i.status === "OVERDUE").length;

  const filteredInvoices = statusFilter === "ALL"
    ? invoices
    : invoices.filter((i) => i.status === statusFilter);

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Invoices & Billing</span>
        </h1>
        <p className="dashboard-subtitle">Issue statements, track receivables & automated financial ledger.</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Outstanding</span>
            <div className="kpi-card-icon"><FileTextIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">${outstanding.toLocaleString()}</div>
          <span className="kpi-card-change negative">{invoices.filter((i) => i.status !== "PAID").length} unpaid invoices</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Collected Capital</span>
            <div className="kpi-card-icon"><DollarSignIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">${collected.toLocaleString()}</div>
          <span className="kpi-card-change positive">↑ Realized in Neon DB</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Overdue</span>
            <div className="kpi-card-icon" style={{ background: "var(--color-danger-subtle)", color: "var(--color-danger-text)" }}>
              <AlertTriangleIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">{overdueCount}</div>
          <span className="kpi-card-change negative">Past due statements</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Issued</span>
            <div className="kpi-card-icon"><ClockIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{invoices.length}</div>
          <span className="kpi-card-change positive">↑ Optimal ledger health</span>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h2 className="dash-card-title">Accounts Receivable Ledger</h2>
          </div>

          {/* STATUS FILTER BUTTONS */}
          <div style={{ display: "flex", gap: "0.25rem", background: "var(--color-bg-secondary)", padding: "2px", borderRadius: "var(--radius-md)" }}>
            {(["ALL", "PENDING", "PAID", "OVERDUE"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  padding: "4px 10px",
                  borderRadius: "var(--radius-sm)",
                  background: statusFilter === st ? "var(--color-brand-primary)" : "transparent",
                  color: statusFilter === st ? "#020617" : "var(--color-text-tertiary)",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
            style={{ fontSize: "var(--text-xs)", padding: "6px 14px", marginLeft: "auto" }}
          >
            <PlusIcon size={14} /> Create Invoice
          </button>
        </div>

        <div className="dash-card-body" style={{ overflowX: "auto" }}>
          {loading ? (
            <div style={{ padding: "var(--space-4)" }}>
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
            </div>
          ) : invoices.length === 0 ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "var(--text-sm)" }}>
              No invoices created yet.
            </div>
          ) : (
            <table className="mobile-card-table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-surface-border)" }}>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Number</th>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Customer</th>
                  <th style={{ textAlign: "right", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Amount</th>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Status</th>
                  <th style={{ textAlign: "left", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Due Date</th>
                  <th style={{ textAlign: "right", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                    <td data-label="Invoice" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>
                      {inv.number}
                    </td>
                    <td data-label="Customer" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                      {inv.customer?.name || "Customer"}
                    </td>
                    <td data-label="Amount" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", fontWeight: 700, fontFamily: "var(--font-mono)" }}>
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td data-label="Status" style={{ padding: "var(--space-3) var(--space-4)" }}>
                      <span
                        style={{
                          fontSize: "var(--text-xs)",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: "var(--radius-full)",
                          background: inv.status === "PAID" ? "var(--color-success-subtle)" : inv.status === "OVERDUE" ? "var(--color-danger-subtle)" : "var(--color-warning-subtle)",
                          color: inv.status === "PAID" ? "var(--color-success-text)" : inv.status === "OVERDUE" ? "var(--color-danger-text)" : "var(--color-warning-text)",
                        }}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td data-label="Due" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", color: "var(--color-text-tertiary)" }}>
                      {new Date(inv.dueDate).toLocaleDateString()}
                    </td>
                    <td data-label="" style={{ padding: "var(--space-3) var(--space-4)" }}>
                      {inv.status !== "PAID" ? (
                        <button
                          onClick={() => handleRecordPayment(inv.id)}
                          disabled={payingId === inv.id}
                          className="btn btn-primary"
                          style={{ fontSize: "0.6875rem", padding: "3px 10px" }}
                        >
                          {payingId === inv.id ? "Recording…" : "Record Payment"}
                        </button>
                      ) : (
                        <span style={{ fontSize: "var(--text-xs)", color: "var(--color-success-text)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <CheckCircleIcon size={12} /> Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE NEW INVOICE MODAL DIALOG */}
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
              <h3 style={{ fontSize: "var(--text-base)", fontWeight: 700, margin: 0 }}>Create New Invoice</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}>
                <XIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Select Customer *
                </label>
                <AxioraSelect
                  options={customers.map((c) => ({
                    value: c.id,
                    label: c.name,
                    sublabel: c.email,
                  }))}
                  value={formData.customerId}
                  onChange={(val) => setFormData({ ...formData, customerId: val })}
                  placeholder="Select customer..."
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div>
                  <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                    Invoice Amount ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="2500.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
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
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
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

              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Notes / Billing Items
                </label>
                <input
                  type="text"
                  placeholder="Monthly SaaS Retainer & Support"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
                  {submitting ? "Creating…" : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
