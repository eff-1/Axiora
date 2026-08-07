"use client";

import { useState, useEffect } from "react";
import { FolderKanbanIcon, PlusIcon, XIcon, CheckCircleIcon, ClockIcon, ArrowRightIcon, ZapIcon } from "@/components/ui/icons";
import { KanbanColumnSkeleton } from "@/components/ui/skeleton-loader";
import { AxioraSelect } from "@/components/ui/AxioraSelect";

interface Project {
  id: string;
  name: string;
}

interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueDate?: string | null;
  projectId: string;
  project?: Project;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Task Form
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    projectId: "",
    priority: "MEDIUM",
    dueDate: "",
  });

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, []);

  async function safeJson(res: Response) {
    try {
      const text = await res.text();
      return text ? JSON.parse(text) : {};
    } catch {
      return {};
    }
  }

  async function fetchTasks() {
    try {
      const res = await fetch("/api/tasks");
      const data = await safeJson(res);
      if (data.success && Array.isArray(data.tasks)) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error("Fetch tasks error:", err);
    }
    setLoading(false);
  }

  async function fetchProjects() {
    try {
      const res = await fetch("/api/projects");
      const data = await safeJson(res);
      if (data.success && Array.isArray(data.projects) && data.projects.length > 0) {
        setProjects(data.projects);
        setFormData((prev) => ({ ...prev, projectId: data.projects[0].id }));
      }
    } catch (err) {
      console.error("Fetch projects error:", err);
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.title || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await safeJson(res);

      if (data.success) {
        setShowAddModal(false);
        setFormData({ title: "", description: "", projectId: projects[0]?.id || "", priority: "MEDIUM", dueDate: "" });
        fetchTasks();
      } else if (data.error) {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Create task error:", err);
    }
    setSubmitting(false);
  }

  async function handleStatusChange(taskId: string, nextStatus: "TODO" | "IN_PROGRESS" | "DONE") {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await safeJson(res);
      if (data.success) {
        fetchTasks();
      }
    } catch (err) {
      console.error("Update task status error:", err);
    }
  }

  const todoTasks = tasks.filter((t) => t.status === "TODO");
  const inProgressTasks = tasks.filter((t) => t.status === "IN_PROGRESS");
  const doneTasks = tasks.filter((t) => t.status === "DONE");

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Task Kanban & Execution</span>
        </h1>
        <p className="dashboard-subtitle">Work item assignments, status progression & EventBus triggers.</p>
      </div>

      {/* Top Action Bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-6)" }}>
        <div style={{ fontSize: "var(--text-sm)", color: "var(--color-text-tertiary)" }}>
          Showing <strong>{tasks.length}</strong> tasks across workspace initiatives
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
          style={{ fontSize: "var(--text-xs)", padding: "6px 14px" }}
        >
          <PlusIcon size={14} /> Add Task
        </button>
      </div>

      {/* KANBAN COLUMNS GRID */}
      {loading ? (
        <div className="kanban-grid">
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
        </div>
      ) : (
        <div className="kanban-grid">
        {/* Column 1: To Do */}
        <div className="dash-card" style={{ padding: "var(--space-4)", minHeight: 480 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-4)", paddingBottom: "var(--space-2)", borderBottom: "1px solid var(--color-surface-border)" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-text-primary)", textTransform: "uppercase" }}>
              To Do ({todoTasks.length})
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {todoTasks.map((task) => (
              <div
                key={task.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-lg)",
                  background: "var(--color-bg-secondary)",
                  border: "1px solid var(--color-surface-border)",
                }}
              >
                <div style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-primary)", marginBottom: 4 }}>
                  {task.project?.name || "General Task"}
                </div>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 6 }}>
                  {task.title}
                </div>
                {task.description && (
                  <div style={{ fontSize: "0.6875rem", color: "var(--color-text-tertiary)", marginBottom: 8, lineHeight: 1.4 }}>
                    {task.description}
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                  <span style={{ fontSize: "0.625rem", color: "var(--color-warning-text)", background: "var(--color-warning-subtle)", padding: "1px 6px", borderRadius: "var(--radius-sm)" }}>
                    {task.priority}
                  </span>
                  <button
                    onClick={() => handleStatusChange(task.id, "IN_PROGRESS")}
                    className="btn btn-secondary"
                    style={{ fontSize: "0.625rem", padding: "2px 8px" }}
                  >
                    Start →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: In Progress */}
        <div className="dash-card" style={{ padding: "var(--space-4)", minHeight: 480 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-4)", paddingBottom: "var(--space-2)", borderBottom: "1px solid var(--color-surface-border)" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-primary)", textTransform: "uppercase" }}>
              In Progress ({inProgressTasks.length})
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {inProgressTasks.map((task) => (
              <div
                key={task.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-lg)",
                  background: "rgba(0, 191, 166, 0.05)",
                  border: "1px solid var(--color-brand-border)",
                }}
              >
                <div style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-brand-primary)", marginBottom: 4 }}>
                  {task.project?.name || "General Task"}
                </div>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 6 }}>
                  {task.title}
                </div>
                {task.description && (
                  <div style={{ fontSize: "0.6875rem", color: "var(--color-text-tertiary)", marginBottom: 8, lineHeight: 1.4 }}>
                    {task.description}
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                  <span style={{ fontSize: "0.625rem", color: "var(--color-brand-primary)", background: "var(--color-brand-subtle)", padding: "1px 6px", borderRadius: "var(--radius-sm)" }}>
                    In Execution
                  </span>
                  <button
                    onClick={() => handleStatusChange(task.id, "DONE")}
                    className="btn btn-primary"
                    style={{ fontSize: "0.625rem", padding: "2px 8px" }}
                  >
                    Done ✓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: Done */}
        <div className="dash-card" style={{ padding: "var(--space-4)", minHeight: 480 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-4)", paddingBottom: "var(--space-2)", borderBottom: "1px solid var(--color-surface-border)" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-success-text)", textTransform: "uppercase" }}>
              Done ({doneTasks.length})
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {doneTasks.map((task) => (
              <div
                key={task.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-lg)",
                  background: "var(--color-bg-secondary)",
                  border: "1px solid var(--color-surface-border)",
                  opacity: 0.85,
                }}
              >
                <div style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-success-text)", marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                  <CheckCircleIcon size={12} /> {task.project?.name || "General Task"}
                </div>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)", textDecoration: "line-through" }}>
                  {task.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* CREATE NEW TASK MODAL DIALOG */}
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
              <h3 style={{ fontSize: "var(--text-base)", fontWeight: 700, margin: 0 }}>Add New Work Item / Task</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}>
                <XIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Select Project *
                </label>
                <select
                  required
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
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
                >
                  <option value="" disabled style={{ background: "var(--color-bg-primary)" }}>
                    -- Select a Workspace Project --
                  </option>
                  {projects.length > 0 ? (
                    projects.map((p) => (
                      <option key={p.id} value={p.id} style={{ background: "var(--color-bg-primary)" }}>
                        {p.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="proj_erp_101" style={{ background: "var(--color-bg-primary)" }}>
                        Enterprise ERP Integration
                      </option>
                      <option value="proj_bot_102" style={{ background: "var(--color-bg-primary)" }}>
                        AI Customer Support Bot
                      </option>
                      <option value="proj_fin_103" style={{ background: "var(--color-bg-primary)" }}>
                        Financial Reporting Pipeline
                      </option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Audit Q3 Tax Compliance & Prepare Ledger"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                    Priority
                  </label>
                  <AxioraSelect
                    options={[
                      { value: "LOW", label: "Low Priority" },
                      { value: "MEDIUM", label: "Medium Priority" },
                      { value: "HIGH", label: "High Priority" },
                      { value: "URGENT", label: "Urgent SLA" },
                    ]}
                    value={formData.priority}
                    onChange={(val) => setFormData({ ...formData, priority: val })}
                    placeholder="Select priority..."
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
                  Description / Assignment Details
                </label>
                <input
                  type="text"
                  placeholder="Details for team or assigned AI Specialist"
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
                  {submitting ? "Creating…" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
