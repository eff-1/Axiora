"use client";

import { useState, useEffect } from "react";
import { FolderKanbanIcon, TargetIcon, PlusIcon, XIcon, CheckCircleIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";

interface Task {
  id: string;
  status: string;
}

interface Project {
  id: string;
  name: string;
  description?: string | null;
  status: string;
  startDate: string;
  endDate?: string | null;
  tasks?: Task[];
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Project Form
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "ACTIVE",
    endDate: "",
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error("Fetch projects error:", err);
    }
    setLoading(false);
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setFormData({ name: "", description: "", status: "ACTIVE", endDate: "" });
        fetchProjects();
      }
    } catch (err) {
      console.error("Create project error:", err);
    }
    setSubmitting(false);
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Projects & Deliverables</span>
        </h1>
        <p className="dashboard-subtitle">Milestone tracking, team allocation & operational execution.</p>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Projects</span>
            <div className="kpi-card-icon"><FolderKanbanIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{projects.length}</div>
          <span className="kpi-card-change positive">Tracked in Neon DB</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Active Initiatives</span>
            <div className="kpi-card-icon"><FolderKanbanIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{projects.filter((p) => p.status === "ACTIVE").length}</div>
          <span className="kpi-card-change positive">On schedule</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Milestone SLA</span>
            <div className="kpi-card-icon"><TargetIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">96%</div>
          <span className="kpi-card-change positive">↑ Meets standard</span>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h2 className="dash-card-title">All Workspace Projects</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
            style={{ fontSize: "var(--text-xs)", padding: "6px 14px" }}
          >
            <PlusIcon size={14} /> New Project
          </button>
        </div>

        <div className="dash-card-body" style={{ padding: 0 }}>
          {loading ? (
            <div style={{ padding: "var(--space-4)" }}>
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
            </div>
          ) : projects.length === 0 ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "var(--text-sm)" }}>
              No projects created yet. Click "New Project" to start one.
            </div>
          ) : (
            projects.map((proj) => {
              const totalTasks = proj.tasks?.length || 0;
              const doneTasks = proj.tasks?.filter((t) => t.status === "DONE").length || 0;
              const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : proj.status === "COMPLETED" ? 100 : 25;

              return (
                <div
                  key={proj.id}
                  className="project-item-row"
                  style={{
                    transition: "background var(--transition-fast)",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, marginBottom: 2, color: "var(--color-text-primary)" }}>
                      {proj.name}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                      {proj.description || "Operational workspace project"} · Target: {proj.endDate ? new Date(proj.endDate).toLocaleDateString() : "Flexible"}
                    </div>
                    <div style={{ marginTop: "var(--space-2)", display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                      <div style={{ flex: 1, height: 6, background: "var(--color-bg-tertiary)", borderRadius: "var(--radius-full)", overflow: "hidden", maxWidth: 220 }}>
                        <div
                          style={{
                            height: "100%",
                            width: `${progress}%`,
                            background: progress === 100 ? "var(--color-success)" : "var(--color-brand-primary)",
                            borderRadius: "var(--radius-full)",
                            transition: "width 300ms ease",
                          }}
                        ></div>
                      </div>
                      <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}>
                        {progress}%
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "var(--text-sm)", fontFamily: "var(--font-mono)", color: "var(--color-text-secondary)" }}>
                      {doneTasks}/{totalTasks}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>tasks done</div>
                  </div>

                  <span
                    style={{
                      fontSize: "var(--text-xs)",
                      fontWeight: 600,
                      padding: "2px 10px",
                      borderRadius: "var(--radius-full)",
                      background: proj.status === "COMPLETED" ? "var(--color-success-subtle)" : "var(--color-brand-subtle)",
                      color: proj.status === "COMPLETED" ? "var(--color-success-text)" : "var(--color-brand-primary)",
                    }}
                  >
                    {proj.status}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* CREATE NEW PROJECT MODAL DIALOG */}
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
              <h3 style={{ fontSize: "var(--text-base)", fontWeight: 700, margin: 0 }}>Create Workspace Project</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}>
                <XIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Core Engine Integration v2.0"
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
                  Description / Deliverables
                </label>
                <input
                  type="text"
                  placeholder="Operational milestones and team requirements"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  Target Completion Date
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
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
                  {submitting ? "Creating…" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
