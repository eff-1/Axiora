"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  AxioraLogoIcon,
  SendIcon,
  MenuIcon,
  XIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { OPERATING_MODES } from "@/lib/ai/operating-modes";

interface PendingAction {
  id: string;
  type: "email" | "customer" | "task" | "calendar" | "invoice";
  title: string;
  description: string;
  data: Record<string, any>;
}

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  modeId: string;
  modeName: string;
  text: string;
  toolsUsed?: string[];
  pendingActions?: PendingAction[];
  timestamp: string;
}

interface ConversationSummary {
  id: string;
  title: string;
  mode: string;
  updatedAt: string;
}

const TOOL_SOURCE_MAP: Record<string, { label: string; href: string }> = {
  getBusinessOverview: { label: "Overview", href: "/dashboard" },
  getRevenueAnalysis: { label: "Invoices", href: "/dashboard/invoices" },
  getCustomerInsights: { label: "Customers", href: "/dashboard/customers" },
  getProjectStatus: { label: "Projects", href: "/dashboard/projects" },
  getTeamDirectory: { label: "HR & Staff", href: "/dashboard/hr" },
  getCalendarAgenda: { label: "Calendar", href: "/dashboard/calendar" },
  getInventoryStatus: { label: "Inventory", href: "/dashboard/inventory" },
  getConversationInbox: { label: "Inbox", href: "/dashboard/inbox" },
  proposeEmail: { label: "Inbox", href: "/dashboard/inbox" },
  proposeCustomerCreate: { label: "Customers", href: "/dashboard/customers" },
  proposeTaskCreate: { label: "Tasks", href: "/dashboard/tasks" },
  proposeCalendarEvent: { label: "Calendar", href: "/dashboard/calendar" },
  proposeInvoiceUpdate: { label: "Invoices", href: "/dashboard/invoices" },
};

const AVAILABLE_MODES = ["general", "executive", "sales", "finance", "operations", "support", "analytics"] as const;

function ActionProposalCard({
  action,
  onComplete,
}: {
  action: PendingAction;
  onComplete: (ok: boolean, msg: string) => void;
}) {
  const [status, setStatus] = useState<"PENDING" | "EXECUTING" | "APPROVED" | "DISMISSED">("PENDING");
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>(action.data || {});

  async function handleApprove() {
    setStatus("EXECUTING");
    try {
      const res = await fetch("/api/ai/approve-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: { ...action, data: formData } }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("APPROVED");
        onComplete(true, data.message || `${action.title} completed.`);
      } else {
        setStatus("PENDING");
        onComplete(false, data.error || "Action execution failed.");
      }
    } catch {
      setStatus("PENDING");
      onComplete(false, "Network error while executing action.");
    }
  }

  return (
    <div
      style={{
        border: "1px solid var(--color-surface-border)",
        borderRadius: 8,
        padding: "14px 16px",
        background: "var(--color-surface)",
        marginTop: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
        <div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--color-brand-primary)", textTransform: "uppercase" }}>
            Proposed {action.type}
          </span>
          <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-text-primary)" }}>{action.title}</div>
        </div>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--color-text-tertiary)" }}>
          {status}
        </span>
      </div>

      {action.description && (
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", marginBottom: 10 }}>
          {action.description}
        </p>
      )}

      <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
        {Object.entries(formData).map(([key, val]) => (
          <div key={key} style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 8, alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--color-text-tertiary)" }}>
              {key}
            </span>
            {editing ? (
              <input
                type="text"
                value={String(val ?? "")}
                onChange={(e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }))}
                style={{
                  padding: "6px 8px",
                  borderRadius: 6,
                  border: "1px solid var(--color-surface-border)",
                  background: "var(--color-bg-root)",
                  color: "var(--color-text-primary)",
                  fontSize: "0.8125rem",
                }}
              />
            ) : (
              <span style={{ fontSize: "0.8125rem", color: "var(--color-text-primary)", wordBreak: "break-word" }}>
                {String(val ?? "")}
              </span>
            )}
          </div>
        ))}
      </div>

      {status === "PENDING" && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleApprove}
            className="btn btn-primary"
            style={{ minHeight: 38, padding: "0 14px" }}
          >
            Approve
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="btn btn-secondary"
            style={{ minHeight: 38, padding: "0 14px" }}
          >
            {editing ? "Done editing" : "Edit"}
          </button>
          <button
            type="button"
            onClick={() => setStatus("DISMISSED")}
            className="btn btn-secondary"
            style={{ minHeight: 38, padding: "0 14px" }}
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

export default function AIAssistantPage() {
  const { data: session } = useSession();
  const user = session?.user as { firstName?: string; role?: string } | undefined;

  const [sessions, setSessions] = useState<ConversationSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [modeId, setModeId] = useState<string>("general");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEmptyWorkspace, setIsEmptyWorkspace] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/ai/conversations");
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.sessions)) {
        setSessions(data.sessions);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadSessions();
    fetch("/api/analytics/summary")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.summary) {
          const empty =
            (d.summary.customers?.total ?? 0) === 0 &&
            (d.summary.invoices?.total ?? 0) === 0 &&
            (d.summary.projects?.total ?? 0) === 0;
          setIsEmptyWorkspace(empty);
        }
      })
      .catch(() => {});
  }, [loadSessions]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function selectSession(id: string) {
    setActiveSessionId(id);
    setMobileDrawerOpen(false);
    setError(null);
    try {
      const res = await fetch(`/api/ai/conversations?sessionId=${encodeURIComponent(id)}`);
      const data = await res.json();
      if (data.success && data.session?.messages) {
        setMessages(
          data.session.messages.map((m: any) => ({
            id: m.id,
            sender: m.role === "user" ? "user" : "ai",
            modeId: m.modeId || "general",
            modeName: m.modeName || "Axiora AI",
            text: m.content,
            toolsUsed: m.toolsUsed ? JSON.parse(m.toolsUsed) : undefined,
            pendingActions: m.actions ? JSON.parse(m.actions) : undefined,
            timestamp: m.createdAt,
          }))
        );
      }
    } catch {
      setError("Unable to load conversation history.");
    }
  }

  async function startNewChat() {
    setActiveSessionId(null);
    setMessages([]);
    setSelectedSources([]);
    setError(null);
    setMobileDrawerOpen(false);
    textareaRef.current?.focus();
  }

  async function renameSession(id: string) {
    if (!renameText.trim()) {
      setRenamingId(null);
      return;
    }
    await fetch("/api/ai/conversations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: id, title: renameText.trim() }),
    });
    setRenamingId(null);
    loadSessions();
  }

  async function deleteSession(id: string) {
    await fetch(`/api/ai/conversations?sessionId=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (activeSessionId === id) {
      startNewChat();
    }
    loadSessions();
  }

  async function sendMessage(overridePrompt?: string) {
    const promptText = (overridePrompt ?? input).trim();
    if (!promptText || loading) return;

    setError(null);
    if (!overridePrompt) setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    let sessionId = activeSessionId;
    if (!sessionId) {
      try {
        const createRes = await fetch("/api/ai/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: promptText.slice(0, 48),
            mode: modeId,
          }),
        });
        const createData = await createRes.json();
        if (createData.success && createData.session?.id) {
          sessionId = createData.session.id;
          setActiveSessionId(sessionId);
          loadSessions();
        }
      } catch {
        // continue without persistence if session creation fails
      }
    }

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: "user",
      modeId,
      modeName: "You",
      text: promptText,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const historyPayload = messages.slice(-10).map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: promptText,
          operatingMode: modeId,
          history: historyPayload,
          sessionId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete request.");
        setLoading(false);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        sender: "ai",
        modeId: data.operatingMode?.id || modeId,
        modeName: data.operatingMode?.name || "Axiora AI",
        text: data.reply || "No response returned.",
        toolsUsed: data.toolsUsed || [],
        pendingActions: data.pendingActions || [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (aiMsg.toolsUsed && aiMsg.toolsUsed.length > 0) {
        setSelectedSources(aiMsg.toolsUsed);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setError("Connection error communicating with Axiora AI.");
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function handleStop() {
    abortRef.current?.abort();
    setLoading(false);
  }

  function handleRegenerate() {
    const lastUser = [...messages].reverse().find((m) => m.sender === "user");
    if (!lastUser || loading) return;
    setMessages((prev) => {
      const idx = prev.findLastIndex((m) => m.sender === "user");
      return idx >= 0 ? prev.slice(0, idx) : prev;
    });
    sendMessage(lastUser.text);
  }

  const suggestedPrompts = isEmptyWorkspace
    ? [
        "What should I do first in this workspace?",
        "Help me set up my first customer",
        "Help me create my first invoice",
        "Explain how AI approvals work",
      ]
    : [
        "Summarize current revenue and open invoices",
        "Which customers or tasks need attention today?",
        "Check inventory levels and upcoming calendar events",
        "Give me an executive overview of the workspace",
      ];

  const activeMode = OPERATING_MODES[modeId] || OPERATING_MODES.general;

  const toggleConversationsSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) {
      setMobileDrawerOpen((v) => !v);
    } else {
      setSidebarOpen((v) => !v);
    }
  };

  return (
    <div
      className={`ai-workspace-shell ${sidebarOpen ? "" : "sidebar-closed"} ${showSourcesPanel ? "sources-open" : ""} ${mobileDrawerOpen ? "mobile-drawer-open" : ""}`}
    >
      {/* Mobile Backdrop */}
      <div
        className="ai-conv-backdrop"
        onClick={() => setMobileDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* Left Column: Toggleable Conversations Sidebar */}
      <aside className="ai-conv-sidebar" aria-label="Conversation history">
        <div style={{ padding: 12, borderBottom: "1px solid var(--color-surface-border)", display: "flex", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            onClick={startNewChat}
            className="btn btn-primary"
            style={{ flex: 1, minHeight: 38, fontSize: "0.8125rem", padding: "0 10px" }}
          >
            <PlusIcon size={14} strokeWidth={1.5} />
            New chat
          </button>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              setMobileDrawerOpen(false);
            }}
            aria-label="Close sidebar"
            title="Close sidebar"
            style={{
              width: 34,
              height: 38,
              borderRadius: 6,
              border: "1px solid var(--color-surface-border)",
              background: "var(--color-surface)",
              color: "var(--color-text-secondary)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <XIcon size={14} strokeWidth={1.5} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 8 }}>
          {sessions.length === 0 ? (
            <p style={{ fontSize: "0.78rem", color: "var(--color-text-tertiary)", padding: 10 }}>
              No saved conversations yet.
            </p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  padding: "8px 10px",
                  borderRadius: 6,
                  marginBottom: 4,
                  background: activeSessionId === s.id ? "var(--color-surface)" : "transparent",
                  border: activeSessionId === s.id ? "1px solid var(--color-surface-border)" : "1px solid transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                }}
              >
                {renamingId === s.id ? (
                  <input
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    onBlur={() => renameSession(s.id)}
                    onKeyDown={(e) => e.key === "Enter" && renameSession(s.id)}
                    autoFocus
                    style={{
                      width: "100%",
                      fontSize: "0.8rem",
                      padding: "2px 6px",
                      border: "1px solid var(--color-surface-border)",
                      borderRadius: 4,
                      background: "var(--color-bg-root)",
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => selectSession(s.id)}
                    style={{
                      flex: 1,
                      textAlign: "left",
                      fontSize: "0.8125rem",
                      color: "var(--color-text-primary)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                    }}
                  >
                    {s.title}
                  </button>
                )}

                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(s.id);
                      setRenameText(s.title);
                    }}
                    title="Rename"
                    style={{ fontSize: "0.7rem", color: "var(--color-text-tertiary)", cursor: "pointer", padding: "2px 4px" }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSession(s.id)}
                    title="Delete"
                    style={{ fontSize: "0.7rem", color: "var(--color-danger-text)", cursor: "pointer", padding: "2px 4px" }}
                  >
                    Del
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Center Column: Focused Conversation */}
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0, background: "var(--color-bg-root)" }}>
        {/* Toolbar */}
        <div className="ai-toolbar">
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <button
              type="button"
              onClick={toggleConversationsSidebar}
              aria-label="Toggle conversations sidebar"
              title="Toggle conversations sidebar"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 34,
                height: 34,
                border: "1px solid var(--color-surface-border)",
                borderRadius: 6,
                background: "var(--color-bg-root)",
                color: "var(--color-text-primary)",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <MenuIcon size={15} strokeWidth={1.5} />
            </button>
            <AxioraLogoIcon size={17} color="var(--color-brand-primary)" strokeWidth={1.8} />
            <span style={{ fontSize: "0.875rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {activeMode.name}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <label htmlFor="ai-mode-select" style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)" }}>
              Mode
            </label>
            <select
              id="ai-mode-select"
              value={modeId}
              onChange={(e) => setModeId(e.target.value)}
              style={{
                padding: "5px 10px",
                borderRadius: 6,
                border: "1px solid var(--color-surface-border)",
                background: "var(--color-bg-root)",
                fontSize: "0.8125rem",
                color: "var(--color-text-primary)",
              }}
            >
              {AVAILABLE_MODES.map((id) => {
                const m = OPERATING_MODES[id];
                if (!m) return null;
                return (
                  <option key={id} value={id}>
                    {m.name}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() => setShowSourcesPanel((v) => !v)}
              className="btn btn-secondary"
              style={{ minHeight: 32, padding: "0 10px", fontSize: "0.75rem" }}
            >
              Sources
            </button>
          </div>
        </div>

        {/* Scrollable Message Stream */}
        <div
          style={{ flex: 1, overflowY: "auto", padding: "28px 20px" }}
          aria-live="polite"
        >
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            {messages.length === 0 ? (
              <div style={{ paddingTop: 28 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-serif), Georgia, serif",
                    fontSize: "2.25rem",
                    fontWeight: 400,
                    letterSpacing: "-0.02em",
                    marginBottom: 8,
                  }}
                >
                  {user?.firstName ? `Hello, ${user.firstName}.` : "Axiora Assistant"}
                </h2>
                <p style={{ fontSize: "0.9375rem", color: "var(--color-text-secondary)", marginBottom: 28, maxWidth: "52ch" }}>
                  Ask questions grounded in your workspace records, or request actions that queue for your approval.
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
                  {suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      style={{
                        textAlign: "left",
                        padding: "12px 14px",
                        borderRadius: 8,
                        border: "1px solid var(--color-surface-border)",
                        background: "var(--color-surface)",
                        color: "var(--color-text-primary)",
                        fontSize: "0.84rem",
                        cursor: "pointer",
                        minHeight: 44,
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {messages.map((msg) =>
                  msg.sender === "user" ? (
                    <div
                      key={msg.id}
                      style={{
                        alignSelf: "flex-end",
                        maxWidth: "82%",
                        background: "var(--color-bg-secondary)",
                        border: "1px solid var(--color-surface-border)",
                        borderRadius: 8,
                        padding: "10px 14px",
                        fontSize: "0.9rem",
                        color: "var(--color-text-primary)",
                      }}
                    >
                      {msg.text}
                    </div>
                  ) : (
                    <div
                      key={msg.id}
                      style={{
                        borderLeft: "2px solid var(--color-brand-primary)",
                        paddingLeft: 16,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--color-text-tertiary)" }}>
                          {msg.modeName}
                        </span>
                        <div style={{ display: "flex", gap: 10 }}>
                          <button
                            type="button"
                            onClick={() => navigator.clipboard?.writeText(msg.text)}
                            style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)", cursor: "pointer" }}
                          >
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={handleRegenerate}
                            style={{ fontSize: "0.75rem", color: "var(--color-text-tertiary)", cursor: "pointer" }}
                          >
                            Regenerate
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          fontSize: "0.9375rem",
                          lineHeight: 1.65,
                          color: "var(--color-text-primary)",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {msg.text}
                      </div>

                      {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
                          {Array.from(new Set(msg.toolsUsed)).map((t) => {
                            const src = TOOL_SOURCE_MAP[t];
                            if (!src) return null;
                            return (
                              <Link
                                key={t}
                                href={src.href}
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  fontSize: "0.72rem",
                                  color: "var(--color-brand-primary)",
                                  textDecoration: "underline",
                                }}
                              >
                                Source: {src.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}

                      {msg.pendingActions?.map((action) => (
                        <ActionProposalCard
                          key={action.id}
                          action={action}
                          onComplete={(_ok, resultMsg) => {
                            setMessages((prev) => [
                              ...prev,
                              {
                                id: `sys_${Date.now()}`,
                                sender: "ai",
                                modeId: "general",
                                modeName: "System",
                                text: resultMsg,
                                timestamp: new Date().toISOString(),
                              },
                            ]);
                          }}
                        />
                      ))}
                    </div>
                  )
                )}

                {loading && (
                  <div style={{ borderLeft: "2px solid var(--color-surface-border)", paddingLeft: 16, fontSize: "0.875rem", color: "var(--color-text-tertiary)" }}>
                    Querying workspace records...
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    style={{
                      padding: "10px 14px",
                      borderRadius: 6,
                      background: "var(--color-danger-subtle)",
                      color: "var(--color-danger-text)",
                      fontSize: "0.8125rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      style={{ fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}
                    >
                      Retry
                    </button>
                  </div>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* Fixed Bottom Composer */}
        <div
          style={{
            borderTop: "1px solid var(--color-surface-border)",
            background: "var(--color-surface)",
            padding: "12px 20px",
          }}
        >
          <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", gap: 10, alignItems: "flex-end" }}>
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about customers, invoices, projects, or propose an action..."
              aria-label="Message Axiora Assistant"
              style={{
                flex: 1,
                minHeight: 44,
                maxHeight: 140,
                padding: "10px 12px",
                borderRadius: 6,
                border: "1px solid var(--color-surface-border)",
                background: "var(--color-bg-root)",
                color: "var(--color-text-primary)",
                fontSize: "0.9rem",
                resize: "none",
              }}
            />

            {loading ? (
              <button
                type="button"
                onClick={handleStop}
                className="btn btn-secondary"
                style={{ minHeight: 44, padding: "0 16px" }}
              >
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={!input.trim()}
                className="btn btn-primary"
                style={{ minHeight: 44, padding: "0 16px", opacity: input.trim() ? 1 : 0.5 }}
              >
                <SendIcon size={15} strokeWidth={1.5} />
                Send
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Optional Right Panel: Data Sources */}
      {showSourcesPanel && (
        <aside className="ai-sources-panel" aria-label="Data sources">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--color-text-tertiary)" }}>
              DATA SOURCES
            </div>
            <button
              type="button"
              onClick={() => setShowSourcesPanel(false)}
              aria-label="Close sources panel"
              style={{ color: "var(--color-text-tertiary)", cursor: "pointer", padding: 2 }}
            >
              <XIcon size={14} strokeWidth={1.5} />
            </button>
          </div>
          {selectedSources.length === 0 ? (
            <p style={{ fontSize: "0.8rem", color: "var(--color-text-tertiary)" }}>
              When the assistant queries workspace modules, linked records appear here.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Array.from(new Set(selectedSources)).map((tool) => {
                const src = TOOL_SOURCE_MAP[tool];
                if (!src) return null;
                return (
                  <Link
                    key={tool}
                    href={src.href}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 6,
                      border: "1px solid var(--color-surface-border)",
                      background: "var(--color-surface)",
                      textDecoration: "none",
                      color: "var(--color-text-primary)",
                      fontSize: "0.8125rem",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{src.label}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--color-text-tertiary)" }}>
                      {tool}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
