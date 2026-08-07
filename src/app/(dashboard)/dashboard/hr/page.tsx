"use client";

import { useState } from "react";
import { UsersIcon, PlusIcon, ZapIcon, TargetIcon, SparklesIcon, XIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";
import { AxioraSelect } from "@/components/ui/AxioraSelect";
import { useEmployees } from "@/hooks/queries";
import { useQueryClient } from "@tanstack/react-query";

export default function HRPage() {
  const { data: employees = [], isLoading, isError } = useEmployees();
  const queryClient = useQueryClient();

  const [showAddModal, setShowAddModal] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [jobTitle, setJobTitle] = useState("Software Engineer");
  const [creating, setCreating] = useState(false);
  const [log, setLog] = useState<string | null>(null);

  async function handleCreateEmployee(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || creating) return;

    setCreating(true);
    try {
      const res = await fetch("/api/hr/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, department, jobTitle }),
      });

      const data = await res.json();
      if (data.success && data.employee) {
        queryClient.invalidateQueries({ queryKey: ["employees"] });
        setLog(`✨ Onboarded ${data.employee.firstName} ${data.employee.lastName} (${data.employee.jobTitle}). Saved to DB.`);
        setShowAddModal(false);
        setFirstName("");
        setLastName("");
        setEmail("");
      } else {
        setLog(`❌ ${data.error || "Failed to add employee"}`);
      }
    } catch {
      setLog("❌ Connection error onboarding employee.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>HR & Staff Directory</span>
        </h1>
        <p className="dashboard-subtitle">
          Phase 3 Enterprise — Manage organization staff, departments, job titles, and HR AI support.
        </p>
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

      {/* KPI GRID */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Active Staff</span>
            <div className="kpi-card-icon"><UsersIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{employees.length}</div>
          <span className="kpi-card-change positive">100% active staff in DB</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Departments</span>
            <div className="kpi-card-icon"><TargetIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">
            {new Set(employees.map((e: any) => e.department)).size || 1}
          </div>
          <span className="kpi-card-change positive">Active departments</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Leave Rate</span>
            <div className="kpi-card-icon"><ZapIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">0.0%</div>
          <span className="kpi-card-change positive">Full attendance</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">HR AI Status</span>
            <div className="kpi-card-icon"><SparklesIcon size={18} /></div>
          </div>
          <div className="kpi-card-value" style={{ color: "var(--color-brand-primary)" }}>Active</div>
          <span className="kpi-card-change positive">Directory synced</span>
        </div>
      </div>

      {/* EMPLOYEE DIRECTORY TABLE */}
      <div className="dash-card">
        <div className="dash-card-header" style={{ justifyContent: "space-between" }}>
          <h2 className="dash-card-title">Staff Directory</h2>
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
            style={{ fontSize: "var(--text-xs)" }}
          >
            <PlusIcon size={14} /> Onboard Staff
          </button>
        </div>

        <div className="dash-card-body" style={{ padding: 0 }}>
          {isLoading ? (
            <div style={{ padding: "var(--space-4)" }}>
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
            </div>
          ) : isError ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-danger-text)" }}>
              ⚠️ Failed to load employees from database.
            </div>
          ) : employees.length === 0 ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-text-tertiary)" }}>
              No employee records found in DB. Click &quot;Onboard Staff&quot; to add your first staff member.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="axiora-table mobile-card-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border-subtle)", textAlign: "left", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                    <th style={{ padding: "1rem" }}>NAME & EMAIL</th>
                    <th style={{ padding: "1rem" }}>JOB TITLE</th>
                    <th style={{ padding: "1rem" }}>DEPARTMENT</th>
                    <th style={{ padding: "1rem" }}>STATUS</th>
                    <th style={{ padding: "1rem" }}>JOINED</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp: any) => (
                    <tr key={emp.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                      <td data-label="Staff" style={{ padding: "1rem" }}>
                        <div style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                          {emp.firstName ? `${emp.firstName} ${emp.lastName}` : emp.name}
                        </div>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>{emp.email}</div>
                      </td>
                      <td data-label="Job Title" style={{ padding: "1rem", fontSize: "var(--text-xs)", fontWeight: 600 }}>
                        {emp.jobTitle || emp.role || "Employee"}
                      </td>
                      <td data-label="Dept" style={{ padding: "1rem", fontSize: "var(--text-xs)", color: "var(--color-text-secondary)" }}>
                        {emp.department || "General"}
                      </td>
                      <td data-label="Status" style={{ padding: "1rem" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--color-success-text)" }}>
                          ● {emp.status || "Active"}
                        </span>
                      </td>
                      <td data-label="Joined" style={{ padding: "1rem", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)" }}>
                        {new Date(emp.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ONBOARD EMPLOYEE MODAL */}
      {showAddModal && (
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box">
            <div className="axiora-modal-header">
              <h3>Onboard New Employee</h3>
              <button onClick={() => setShowAddModal(false)}>
                <XIcon size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateEmployee} className="axiora-modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jenkins"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label>Work Email *</label>
                <input
                  type="email"
                  required
                  placeholder="sjenkins@haftech.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "1rem" }}>
                <div className="form-group">
                  <label style={{ display: "block", marginBottom: 4 }}>Department</label>
                  <AxioraSelect
                    options={[
                      { value: "Engineering", label: "Engineering" },
                      { value: "Operations", label: "Operations" },
                      { value: "Sales & Marketing", label: "Sales & Marketing" },
                      { value: "Finance & Legal", label: "Finance & Legal" },
                      { value: "Executive", label: "Executive" },
                    ]}
                    value={department}
                    onChange={(val) => setDepartment(val)}
                    placeholder="Department..."
                  />
                </div>

                <div className="form-group">
                  <label>Job Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Product Lead"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1.5rem" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !firstName.trim() || !lastName.trim() || !email.trim()}
                  className="btn btn-primary"
                >
                  {creating ? "Saving to DB..." : "Confirm Onboarding"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
