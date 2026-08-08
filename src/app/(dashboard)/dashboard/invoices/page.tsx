"use client";

import { useState } from "react";
import { FileTextIcon, DollarSignIcon, AlertTriangleIcon, ClockIcon, PlusIcon, XIcon, CheckCircleIcon, ZapIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";
import { AxioraSelect } from "@/components/ui/AxioraSelect";
import { useInvoices, useCreateInvoice, useCustomers } from "@/hooks/queries";
import { useQueryClient } from "@tanstack/react-query";

export default function InvoicesPage() {
  const { data: invoices = [], isLoading } = useInvoices();
  const { data: customers = [] } = useCustomers();
  const createInvoiceMutation = useCreateInvoice();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "PAID" | "OVERDUE">("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [stripePayingId, setStripePayingId] = useState<string | null>(null);
  const [log, setLog] = useState<string | null>(null);

  // New Invoice Form
  const [formData, setFormData] = useState({
    customerId: "",
    amount: "",
    dueDate: "",
    notes: "",
  });

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.customerId || !formData.amount || createInvoiceMutation.isPending) return;

    createInvoiceMutation.mutate(
      {
        customerId: formData.customerId,
        amount: Number(formData.amount),
        dueDate: formData.dueDate,
        description: formData.notes,
      },
      {
        onSuccess: (data) => {
          setShowAddModal(false);
          setFormData({ customerId: customers[0]?.id || "", amount: "", dueDate: "", notes: "" });
          setLog(`✨ Invoice #${data.invoice?.invoiceNumber || "created"} issued. Event \`invoice.created\` emitted.`);
        },
        onError: (err: any) => {
          setLog(`❌ ${err.message || "Failed to create invoice"}`);
        },
      }
    );
  }

  async function handleRecordPayment(invoiceId: string) {
    setPayingId(invoiceId);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkout: false }),
      });

      const data = await res.json();
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["invoices"] });
        queryClient.invalidateQueries({ queryKey: ["customers"] });
        setLog(`✅ Payment recorded for Invoice #${data.invoice?.invoiceNumber}. Email receipt sent & LTV updated.`);
      }
    } catch (err) {
      console.error("Record payment error:", err);
      setLog("❌ Connection error recording payment.");
    } finally {
      setPayingId(null);
    }
  }

  async function handleStripeCheckout(invoiceId: string) {
    setStripePayingId(invoiceId);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkout: true }),
      });

      const data = await res.json();
      if (data.success && data.stripeCheckout?.url) {
        window.location.href = data.stripeCheckout.url;
      } else {
        setLog(`⚠️ Stripe payment checkout: ${data.error || "Unable to open session"}`);
      }
    } catch (err) {
      console.error("Stripe Checkout Error:", err);
      setLog("❌ Connection error initiating Stripe Checkout.");
    } finally {
      setStripePayingId(null);
    }
  }

  const outstanding = invoices.filter((i: any) => i.status !== "PAID").reduce((sum: number, i: any) => sum + i.amount, 0);
  const collected = invoices.filter((i: any) => i.status === "PAID").reduce((sum: number, i: any) => sum + i.amount, 0);
  const overdueCount = invoices.filter((i: any) => i.status === "OVERDUE").length;

  const filteredInvoices = statusFilter === "ALL"
    ? invoices
    : invoices.filter((i: any) => i.status === statusFilter);

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Invoices & Billing</span>
        </h1>
        <p className="dashboard-subtitle">Issue statements, track receivables, collect payments via Stripe & automated email receipts.</p>
      </div>

      {log && (
        <div
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "rgba(0, 191, 166, 0.15)",
            border: "1px solid rgba(0, 191, 166, 0.3)",
            color: "var(--color-brand-primary)",
            fontSize: "var(--text-xs)",
            fontFamily: "var(--font-mono)",
            marginBottom: "var(--space-5)",
          }}
        >
          {log}
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Outstanding</span>
            <div className="kpi-card-icon"><FileTextIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">${outstanding.toLocaleString()}</div>
          <span className="kpi-card-change negative">{invoices.filter((i: any) => i.status !== "PAID").length} unpaid invoices</span>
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
          {isLoading ? (
            <div style={{ padding: "var(--space-4)" }}>
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
            </div>
          ) : invoices.length === 0 ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "var(--text-sm)" }}>
              No invoices created yet in DB. Click &quot;Create Invoice&quot; to issue your first statement.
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
                  <th style={{ textAlign: "right", padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontWeight: 600, textTransform: "uppercase" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv: any) => (
                  <tr key={inv.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                    <td data-label="Invoice" style={{ padding: "var(--space-3) var(--space-4)", fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>
                      {inv.number || inv.invoiceNumber}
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
                      {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}
                    </td>
                    <td data-label="" style={{ padding: "var(--space-3) var(--space-4)" }}>
                      {inv.status !== "PAID" ? (
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.375rem" }}>
                          <button
                            onClick={() => handleStripeCheckout(inv.id)}
                            disabled={stripePayingId === inv.id}
                            className="btn btn-secondary"
                            style={{ fontSize: "0.6875rem", padding: "3px 8px", display: "inline-flex", alignItems: "center", gap: 4 }}
                          >
                            <ZapIcon size={10} color="#6366f1" /> {stripePayingId === inv.id ? "Opening..." : "Pay via Stripe"}
                          </button>
                          <button
                            onClick={() => handleRecordPayment(inv.id)}
                            disabled={payingId === inv.id}
                            className="btn btn-primary"
                            style={{ fontSize: "0.6875rem", padding: "3px 8px" }}
                          >
                            {payingId === inv.id ? "Saving…" : "Mark Paid"}
                          </button>
                        </div>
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
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box" style={{ maxWidth: 480 }}>
            <div className="axiora-modal-header">
              <h3>Create New Invoice</h3>
              <button onClick={() => setShowAddModal(false)}>
                <XIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="axiora-modal-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Select Customer *
                </label>
                <AxioraSelect
                  options={customers.map((c: any) => ({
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
                    className="input-field"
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
                    className="input-field"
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
                  className="input-field"
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createInvoiceMutation.isPending || !formData.customerId || !formData.amount}
                  className="btn btn-primary"
                >
                  {createInvoiceMutation.isPending ? "Creating…" : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
