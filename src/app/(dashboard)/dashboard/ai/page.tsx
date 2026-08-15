"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  SparklesIcon,
  SendIcon,
  UsersIcon,
  TrendingUpIcon,
  DollarSignIcon,
  TargetIcon,
  BarChartIcon,
  ShieldIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  PaperclipIcon,
  MicIcon,
  ClockIcon,
  SettingsIcon,
  InfoIcon,
  ZapIcon,
  XIcon,
  ChevronRightIcon,
  FileTextIcon,
  AlertTriangleIcon,
} from "@/components/ui/icons";
import { AxioraSelect } from "@/components/ui/AxioraSelect";
import { OPERATING_MODES, type OperatingMode } from "@/lib/ai/operating-modes";

// ============================================================
// Types
// ============================================================

interface PendingAction {
  id: string;
  type: "email" | "customer" | "task" | "calendar" | "invoice";
  title: string;
  description: string;
  data: Record<string, any>;
}

interface ChatMessage {
  sender: "user" | "ai";
  modeId: string;
  modeName: string;
  text: string;
  toolsUsed?: string[];
  pendingActions?: PendingAction[];
  timestamp: string;
}

// ============================================================
// Icon Mapping
// ============================================================

const modeIcons: Record<string, any> = {
  general: SparklesIcon,
  executive: ShieldIcon,
  sales: TrendingUpIcon,
  finance: DollarSignIcon,
  operations: TargetIcon,
  support: UsersIcon,
  analytics: BarChartIcon,
  hr: ZapIcon,
  receptionist: ClockIcon,
};

// ============================================================
// Action Approval Card Component
// ============================================================

function ActionCard({ action, onComplete }: { action: PendingAction; onComplete: (success: boolean, message: string) => void }) {
  const [status, setStatus] = useState<"PENDING" | "EXECUTING" | "DONE" | "REJECTED">("PENDING");
  const [editData, setEditData] = useState(action.data);
  const [isEditing, setIsEditing] = useState(false);

  async function handleApprove() {
    setStatus("EXECUTING");
    try {
      const res = await fetch("/api/ai/approve-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: { ...action, data: editData } }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("DONE");
        onComplete(true, data.message || "Action completed successfully.");
      } else {
        setStatus("PENDING");
        onComplete(false, data.error || "Action failed.");
      }
    } catch {
      setStatus("PENDING");
      onComplete(false, "Network error executing action.");
    }
  }

  function handleReject() {
    setStatus("REJECTED");
    onComplete(false, "Action rejected by user.");
  }

  if (status === "DONE") {
    return (
      <div className="ax-action-card ax-action-done">
        <div className="ax-action-header">
          <CheckCircleIcon size={16} />
          <span>✓ {action.title} — Completed</span>
        </div>
      </div>
    );
  }

  if (status === "REJECTED") {
    return (
      <div className="ax-action-card ax-action-rejected">
        <div className="ax-action-header">
          <XIcon size={14} />
          <span>Canceled: {action.title}</span>
        </div>
      </div>
    );
  }

  const typeColors: Record<string, string> = {
    email: "#f59e0b",
    customer: "#10b981",
    task: "#06b6d4",
    calendar: "#8b5cf6",
    invoice: "#f97316",
  };
  const color = typeColors[action.type] || "#00BFA6";

  return (
    <div className="ax-action-card" style={{ borderColor: `${color}40` }}>
      {/* Header */}
      <div className="ax-action-header" style={{ color }}>
        <AlertTriangleIcon size={14} />
        <span>{action.type === "email" ? "⚠️ Human Verification Required" : "⚡ Action Requires Approval"}</span>
        <span className="ax-action-badge" style={{ background: `${color}20`, color }}>
          PENDING
        </span>
      </div>

      {/* Action Title */}
      <div className="ax-action-title">{action.title}</div>
      {action.description && <div className="ax-action-desc">{action.description}</div>}

      {/* Type-specific content */}
      {action.type === "email" && (
        <div className="ax-action-body">
          <div className="ax-action-field">
            <label>To:</label>
            <input
              value={editData.to || ""}
              onChange={(e) => setEditData({ ...editData, to: e.target.value })}
              className="ax-action-input"
            />
          </div>
          <div className="ax-action-field">
            <label>Subject:</label>
            <input
              value={editData.subject || ""}
              onChange={(e) => setEditData({ ...editData, subject: e.target.value })}
              className="ax-action-input"
            />
          </div>
          <div className="ax-action-field">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label>Body:</label>
              <button onClick={() => setIsEditing(!isEditing)} className="ax-action-edit-btn">
                {isEditing ? "Done" : "✎ Edit"}
              </button>
            </div>
            <textarea
              rows={8}
              value={editData.body || ""}
              onChange={(e) => setEditData({ ...editData, body: e.target.value })}
              className="ax-action-textarea"
              style={{ borderColor: isEditing ? color : "rgba(255,255,255,0.08)" }}
            />
          </div>
        </div>
      )}

      {action.type === "customer" && (
        <div className="ax-action-body">
          <div className="ax-action-detail-grid">
            <div><strong>Name:</strong> {editData.name}</div>
            {editData.company && <div><strong>Company:</strong> {editData.company}</div>}
            {editData.email && <div><strong>Email:</strong> {editData.email}</div>}
            <div><strong>Status:</strong> {editData.status}</div>
            {editData.estimatedLtv > 0 && <div><strong>Est. LTV:</strong> ${editData.estimatedLtv?.toLocaleString()}</div>}
          </div>
        </div>
      )}

      {action.type === "task" && (
        <div className="ax-action-body">
          <div className="ax-action-detail-grid">
            <div><strong>Task:</strong> {editData.title}</div>
            {editData.projectName && <div><strong>Project:</strong> {editData.projectName}</div>}
            <div><strong>Priority:</strong> {["Low", "Medium", "High", "Critical"][editData.priority] || "Medium"}</div>
          </div>
        </div>
      )}

      {action.type === "calendar" && (
        <div className="ax-action-body">
          <div className="ax-action-detail-grid">
            <div><strong>Event:</strong> {editData.title}</div>
            <div><strong>Type:</strong> {editData.type}</div>
            {editData.startTime && <div><strong>Start:</strong> {new Date(editData.startTime).toLocaleString()}</div>}
            {editData.location && <div><strong>Location:</strong> {editData.location}</div>}
          </div>
        </div>
      )}

      {action.type === "invoice" && (
        <div className="ax-action-body">
          <div className="ax-action-detail-grid">
            {editData.invoiceNumber && <div><strong>Invoice:</strong> {editData.invoiceNumber}</div>}
            <div><strong>New Status:</strong> <span style={{ color }}>{editData.newStatus}</span></div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="ax-action-buttons">
        <button className="btn btn-secondary ax-action-btn-cancel" onClick={handleReject}>
          Cancel
        </button>
        <button
          className="btn btn-primary ax-action-btn-approve"
          disabled={status === "EXECUTING"}
          onClick={handleApprove}
          style={{ background: color }}
        >
          {status === "EXECUTING"
            ? "Executing..."
            : action.type === "email"
            ? "Approve & Send ✉️"
            : "Approve ✓"}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// Simple Markdown Renderer
// ============================================================

function renderMarkdown(text: string) {
  if (!text) return null;

  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let inList = false;
  let listItems: React.ReactNode[] = [];

  function flushList() {
    if (listItems.length > 0) {
      elements.push(<ul key={`list-${elements.length}`} className="ax-md-list">{listItems}</ul>);
      listItems = [];
      inList = false;
    }
  }

  lines.forEach((line, i) => {
    // Bold: **text**
    const processInline = (str: string): React.ReactNode => {
      const parts: React.ReactNode[] = [];
      let remaining = str;
      let key = 0;

      while (remaining.length > 0) {
        const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
        if (boldMatch && boldMatch.index !== undefined) {
          if (boldMatch.index > 0) {
            parts.push(remaining.slice(0, boldMatch.index));
          }
          parts.push(<strong key={key++}>{boldMatch[1]}</strong>);
          remaining = remaining.slice(boldMatch.index + boldMatch[0].length);
        } else {
          parts.push(remaining);
          break;
        }
      }
      return parts.length === 1 ? parts[0] : <>{parts}</>;
    };

    const trimmed = line.trim();

    // Headers
    if (trimmed.startsWith("### ")) {
      flushList();
      elements.push(<h4 key={i} className="ax-md-h3">{processInline(trimmed.slice(4))}</h4>);
    } else if (trimmed.startsWith("## ")) {
      flushList();
      elements.push(<h3 key={i} className="ax-md-h2">{processInline(trimmed.slice(3))}</h3>);
    } else if (trimmed.startsWith("# ")) {
      flushList();
      elements.push(<h2 key={i} className="ax-md-h1">{processInline(trimmed.slice(2))}</h2>);
    }
    // Bullet points
    else if (/^[-•*]\s/.test(trimmed)) {
      inList = true;
      listItems.push(<li key={i}>{processInline(trimmed.replace(/^[-•*]\s/, ""))}</li>);
    }
    // Numbered lists
    else if (/^\d+\.\s/.test(trimmed)) {
      inList = true;
      listItems.push(<li key={i}>{processInline(trimmed.replace(/^\d+\.\s/, ""))}</li>);
    }
    // Horizontal rule
    else if (/^---+$/.test(trimmed)) {
      flushList();
      elements.push(<hr key={i} className="ax-md-hr" />);
    }
    // Empty line
    else if (trimmed === "") {
      flushList();
    }
    // Normal paragraph
    else {
      flushList();
      elements.push(<p key={i} className="ax-md-p">{processInline(trimmed)}</p>);
    }
  });

  flushList();
  return <div className="ax-md-content">{elements}</div>;
}

// ============================================================
// Tool Execution Indicator
// ============================================================

function ToolIndicator({ toolName }: { toolName: string }) {
  const toolLabels: Record<string, string> = {
    getBusinessOverview: "📊 Analyzed business overview",
    getRevenueAnalysis: "💰 Queried financial data",
    getCustomerInsights: "👥 Queried CRM records",
    getProjectStatus: "🎯 Checked project status",
    getTeamDirectory: "👤 Loaded team directory",
    getCalendarAgenda: "📅 Checked calendar",
    getInventoryStatus: "📦 Checked inventory",
    getConversationInbox: "💬 Loaded support inbox",
    proposeEmail: "✉️ Drafted email for review",
    proposeCustomerCreate: "👤 Prepared CRM entry",
    proposeTaskCreate: "✅ Prepared task creation",
    proposeCalendarEvent: "📅 Prepared calendar event",
    proposeInvoiceUpdate: "📄 Prepared invoice update",
  };

  return (
    <div className="ax-tool-indicator">
      <span>{toolLabels[toolName] || `⚡ Used: ${toolName}`}</span>
    </div>
  );
}

// ============================================================
// Main AI Page Component
// ============================================================

export default function AIPage() {
  const [mounted, setMounted] = useState(false);
  const [activeMode, setActiveMode] = useState<OperatingMode>(OPERATING_MODES.general);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [viewMode, setViewMode] = useState<"chat" | "memory">("chat");

  // Memory state
  const [memories, setMemories] = useState<any[]>([]);
  const [memoryLoading, setMemoryLoading] = useState(false);
  const [showAddMemoryModal, setShowAddMemoryModal] = useState(false);
  const [newMemKey, setNewMemKey] = useState("");
  const [newMemValue, setNewMemValue] = useState("");
  const [newMemScope, setNewMemScope] = useState<"TENANT" | "OPERATIONAL" | "SESSION">("TENANT");
  const [savingMemory, setSavingMemory] = useState(false);

  // Chat History Session State
  const [sessions, setSessions] = useState<any[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  // Dynamic Loading Progress Text State
  const [loadingStepText, setLoadingStepText] = useState("Connecting to Axiora AI engine...");

  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    fetchMemories();
    fetchSessions();
  }, []);

  // Dynamic Loading Text Cycle Effect
  useEffect(() => {
    if (!loading) return;
    const steps = [
      "Connecting to Axiora AI engine...",
      "Querying live business database...",
      "Executing domain reasoning & database tools...",
      "Structuring response & action proposals...",
    ];
    let stepIdx = 0;
    setLoadingStepText(steps[0]);

    const interval = setInterval(() => {
      stepIdx = (stepIdx + 1) % steps.length;
      setLoadingStepText(steps[stepIdx]);
    }, 1600);

    return () => clearInterval(interval);
  }, [loading]);

  async function fetchSessions() {
    try {
      setSessionsLoading(true);
      const res = await fetch("/api/ai/conversations");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.sessions) {
          setSessions(data.sessions);
        }
      }
    } catch {} finally {
      setSessionsLoading(false);
    }
  }

  async function createNewSession(modeId = activeMode.id) {
    try {
      const res = await fetch("/api/ai/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Conversation", mode: modeId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.session) {
          setCurrentSessionId(data.session.id);
          setMessages([]);
          setSessions((prev) => [data.session, ...prev]);
          setShowHistoryDrawer(false);
          return data.session.id;
        }
      }
    } catch {}
    return null;
  }

  async function loadSession(sessionId: string) {
    try {
      setLoading(true);
      const res = await fetch(`/api/ai/conversations?sessionId=${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.session) {
          setCurrentSessionId(data.session.id);
          setMessages(data.session.messages || []);
          const targetMode = OPERATING_MODES[data.session.mode];
          if (targetMode) setActiveMode(targetMode);
          setShowHistoryDrawer(false);
        }
      }
    } catch {} finally {
      setLoading(false);
    }
  }

  async function handleDeleteSession(sessionId: string, e: React.MouseEvent) {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/ai/conversations?sessionId=${sessionId}`, { method: "DELETE" });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
        if (currentSessionId === sessionId) {
          setCurrentSessionId(null);
          setMessages([]);
        }
      }
    } catch {}
  }

  // Close mode menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modeMenuRef.current && !modeMenuRef.current.contains(e.target as Node)) {
        setShowModeMenu(false);
      }
    }
    if (showModeMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showModeMenu]);

  // Auto-scroll
  useEffect(() => {
    if (mounted && messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, mounted]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [inputText]);

  async function fetchMemories() {
    try {
      setMemoryLoading(true);
      const res = await fetch("/api/ai/memory");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.memories) setMemories(data.memories);
      }
    } catch {} finally { setMemoryLoading(false); }
  }

  async function handleAddMemory(e: React.FormEvent) {
    e.preventDefault();
    if (!newMemKey.trim() || !newMemValue.trim() || savingMemory) return;
    setSavingMemory(true);
    try {
      const res = await fetch("/api/ai/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: newMemKey, value: newMemValue, scope: newMemScope }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.memory) {
          setMemories((prev) => [data.memory, ...prev.filter((m) => m.id !== data.memory.id)]);
          setShowAddMemoryModal(false);
          setNewMemKey("");
          setNewMemValue("");
        }
      }
    } catch {} finally { setSavingMemory(false); }
  }

  async function handleDeleteMemory(id: string) {
    try {
      const res = await fetch(`/api/ai/memory?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) setMemories((prev) => prev.filter((m) => m.id !== id));
      }
    } catch {}
  }

  const handleSendMessage = useCallback(async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() || loading) return;

    // Ensure session exists
    let activeSessionId = currentSessionId;
    if (!activeSessionId) {
      activeSessionId = await createNewSession(activeMode.id);
    }

    const userMsg: ChatMessage = {
      sender: "user",
      modeId: activeMode.id,
      modeName: activeMode.name,
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          operatingMode: activeMode.id,
          sessionId: activeSessionId || undefined,
          history: messages.map((m) => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text,
          })),
        }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.sessionId && !currentSessionId) {
          setCurrentSessionId(data.sessionId);
        }

        // Update active mode if AI auto-detected a different one
        if (data.detectedMode && data.operatingMode) {
          const newMode = OPERATING_MODES[data.operatingMode.id];
          if (newMode && newMode.id !== activeMode.id) {
            setActiveMode(newMode);
          }
        }

        const aiMsg: ChatMessage = {
          sender: "ai",
          modeId: data.operatingMode?.id || activeMode.id,
          modeName: data.operatingMode?.name || activeMode.name,
          text: data.response,
          toolsUsed: data.toolsUsed,
          pendingActions: data.pendingActions,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, aiMsg]);
        fetchSessions(); // Refresh session list
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            modeId: activeMode.id,
            modeName: activeMode.name,
            text: data.error || "Something went wrong. Please try again.",
            timestamp: "Just now",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          modeId: activeMode.id,
          modeName: activeMode.name,
          text: "Connection error. Please check your network and try again.",
          timestamp: "Just now",
        },
      ]);
    }

    setLoading(false);
  }, [inputText, loading, activeMode, messages, currentSessionId]);

  if (!mounted) return null;

  const ActiveIcon = modeIcons[activeMode.id] || SparklesIcon;
  const allModes = Object.values(OPERATING_MODES);
  const hasMessages = messages.length > 0;

  return (
    <div className="ax-ai-page">
      {/* TOP BAR — View Mode Toggle & History Drawer */}
      <div className="ax-top-bar" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setViewMode("chat")}
            className={`ax-top-tab ${viewMode === "chat" ? "active" : ""}`}
          >
            <SparklesIcon size={14} /> AI Assistant
          </button>
          <button
            onClick={() => setViewMode("memory")}
            className={`ax-top-tab ${viewMode === "memory" ? "active" : ""}`}
          >
            <ShieldIcon size={14} /> Memory Base ({memories.length})
          </button>
          <button
            onClick={() => setShowHistoryDrawer(!showHistoryDrawer)}
            className={`ax-top-tab ${showHistoryDrawer ? "active" : ""}`}
          >
            <ClockIcon size={14} /> Chat History ({sessions.length})
          </button>
        </div>

        {viewMode === "chat" && (
          <button
            onClick={() => createNewSession()}
            className="ax-top-tab"
            style={{ background: "rgba(0, 191, 166, 0.15)", border: "1px solid rgba(0, 191, 166, 0.3)", color: "#00BFA6" }}
          >
            + New Chat
          </button>
        )}
      </div>

      {/* CHAT HISTORY DRAWER / MODAL */}
      {showHistoryDrawer && (
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box" style={{ maxWidth: "540px" }}>
            <div className="axiora-modal-header">
              <h3>💬 Chat Conversations History</h3>
              <button onClick={() => setShowHistoryDrawer(false)}>
                <XIcon size={16} />
              </button>
            </div>
            <div className="axiora-modal-body" style={{ maxHeight: "400px", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>
                  Saved sessions (capped at 30 to keep database lean)
                </span>
                <button
                  className="btn btn-primary"
                  onClick={() => createNewSession()}
                  style={{ fontSize: "11px", padding: "4px 10px" }}
                >
                  + Start New Chat
                </button>
              </div>

              {sessionsLoading ? (
                <div style={{ padding: "1rem", color: "var(--color-text-tertiary)" }}>Loading sessions…</div>
              ) : sessions.length === 0 ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "13px" }}>
                  No previous conversations found. Start typing below to begin a new thread!
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {sessions.map((sess) => (
                    <div
                      key={sess.id}
                      onClick={() => loadSession(sess.id)}
                      style={{
                        padding: "10px 14px",
                        borderRadius: "10px",
                        background: currentSessionId === sess.id ? "rgba(0, 191, 166, 0.12)" : "rgba(255, 255, 255, 0.03)",
                        border: currentSessionId === sess.id ? "1px solid rgba(0, 191, 166, 0.4)" : "1px solid rgba(255, 255, 255, 0.06)",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "#f8fafc" }}>
                          {sess.title}
                        </div>
                        <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                          Mode: {sess.mode} · {sess.messageCount || 0} messages · {new Date(sess.updatedAt).toLocaleDateString()} {new Date(sess.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDeleteSession(sess.id, e)}
                        style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: "4px" }}
                        title="Delete Session"
                      >
                        <XIcon size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {viewMode === "memory" ? (
        /* ══════════════════════════════════════════
           MEMORY VIEW
           ══════════════════════════════════════════ */
        <div className="dash-card">
          <div className="dash-card-header" style={{ justifyContent: "space-between" }}>
            <div>
              <h2 className="dash-card-title">🧠 AI Memory & Knowledge Base</h2>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", marginTop: "2px" }}>
                Persistent organizational memory — helps AI understand your business policies, rules, and preferences.
              </p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddMemoryModal(true)} style={{ fontSize: "var(--text-xs)" }}>
              + Add Memory
            </button>
          </div>

          <div className="dash-card-body">
            {memoryLoading ? (
              <div style={{ padding: "1rem", color: "var(--color-text-tertiary)" }}>Loading memories…</div>
            ) : memories.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-tertiary)" }}>
                <p>No stored memories yet. Add business rules, policies, or preferences for the AI.</p>
                <button className="btn btn-secondary" onClick={() => setShowAddMemoryModal(true)} style={{ marginTop: "1rem", fontSize: "var(--text-xs)" }}>
                  Create First Memory Entry
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                {memories.map((mem) => (
                  <div key={mem.id} className="ax-memory-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                      <span
                        className="ax-memory-scope"
                        style={{
                          background: mem.scope === "TENANT" ? "rgba(0, 191, 166, 0.15)" : mem.scope === "OPERATIONAL" ? "rgba(59, 130, 246, 0.15)" : "rgba(168, 85, 247, 0.15)",
                          color: mem.scope === "TENANT" ? "var(--color-brand-primary)" : mem.scope === "OPERATIONAL" ? "#3b82f6" : "#a855f7",
                        }}
                      >
                        {mem.scope}
                      </span>
                      <button onClick={() => handleDeleteMemory(mem.id)} className="ax-memory-delete" title="Delete">
                        <XIcon size={14} />
                      </button>
                    </div>
                    <div className="ax-memory-key">{mem.key}</div>
                    <div className="ax-memory-value">{mem.value}</div>
                    <div className="ax-memory-date">Updated {new Date(mem.updatedAt).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ══════════════════════════════════════════
           CHAT VIEW
           ══════════════════════════════════════════ */
        <>
          {/* Welcome State (no messages) */}
          {!hasMessages && (
            <div className="ax-welcome">
              <div className="ax-welcome-icon">
                <SparklesIcon size={32} color="var(--color-brand-primary)" />
              </div>
              <h2 className="ax-welcome-title">
                <span style={{ color: "var(--color-brand-primary)" }}>Axiora</span> AI
              </h2>
              <p className="ax-welcome-subtitle">
                Unified intelligence for your business operations. Select a mode or ask anything to begin.
              </p>

              {/* Active Mode Indicator */}
              <div className="ax-welcome-mode">
                <ActiveIcon size={14} />
                <span>{activeMode.name}</span>
                <span className="ax-welcome-mode-role">{activeMode.role}</span>
              </div>

              {/* Suggested Prompts */}
              <div className="ax-suggested-prompts">
                {activeMode.suggestedPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    className="ax-prompt-pill"
                    onClick={() => handleSendMessage(prompt)}
                  >
                    <SparklesIcon size={12} color="var(--color-brand-primary)" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Stream */}
          {hasMessages && (
            <div className="ax-chat-stream">
              {messages.map((msg, i) => {
                const MsgIcon = modeIcons[msg.modeId] || SparklesIcon;

                return (
                  <div key={i} className={`ax-chat-row ${msg.sender}`}>
                    {msg.sender === "ai" && (
                      <div className="ax-ai-avatar" style={{ background: `${OPERATING_MODES[msg.modeId]?.color || "#00BFA6"}20` }}>
                        <MsgIcon size={14} color={OPERATING_MODES[msg.modeId]?.color || "#00BFA6"} />
                      </div>
                    )}

                    <div className={`ax-message ${msg.sender}`}>
                      {msg.sender === "ai" && (
                        <div className="ax-message-sender">
                          <span>{msg.modeName}</span>
                          {msg.modeId !== "general" && (
                            <span className="ax-mode-badge" style={{ color: OPERATING_MODES[msg.modeId]?.color }}>
                              {OPERATING_MODES[msg.modeId]?.role}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Tool indicators */}
                      {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                        <div className="ax-tools-strip">
                          {msg.toolsUsed.map((t, j) => (
                            <ToolIndicator key={j} toolName={t} />
                          ))}
                        </div>
                      )}

                      {/* Message content with markdown */}
                      <div className="ax-message-text">
                        {msg.sender === "ai" ? renderMarkdown(msg.text) : <p>{msg.text}</p>}
                      </div>

                      {/* Pending action approval cards */}
                      {msg.pendingActions && msg.pendingActions.map((action) => (
                        <ActionCard
                          key={action.id}
                          action={action}
                          onComplete={(success, message) => {
                            // Optionally add a system message about the result
                          }}
                        />
                      ))}

                      <span className="ax-timestamp">{msg.timestamp}</span>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator with dynamic step progress text */}
              {loading && (
                <div className="ax-chat-row ai">
                  <div className="ax-ai-avatar" style={{ background: `${activeMode.color}20` }}>
                    <ActiveIcon size={14} color={activeMode.color} />
                  </div>
                  <div className="ax-typing-indicator">
                    <div className="ax-typing-dots">
                      <span></span><span></span><span></span>
                    </div>
                    <span className="ax-typing-label">
                      <strong>{activeMode.name}</strong> — {loadingStepText}
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}

          {/* Floating Input Bar */}
          <div className={`ax-input-wrapper ${isInputFocused ? "focused" : ""}`}>
            <form
              className="ax-input-box"
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            >
              {/* Mode Selector */}
              <div className="ax-mode-selector-wrapper" ref={modeMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowModeMenu(!showModeMenu)}
                  className="ax-mode-trigger"
                  title="Switch Operating Mode"
                >
                  <ActiveIcon size={14} color={activeMode.color} />
                  <span className="ax-mode-label">{activeMode.name}</span>
                  <ChevronDownIcon size={12} />
                </button>

                {showModeMenu && (
                  <div className="ax-mode-dropdown">
                    <div className="ax-mode-dropdown-header">
                      <span>Operating Mode</span>
                      <button type="button" onClick={() => setShowModeMenu(false)}>
                        <XIcon size={14} />
                      </button>
                    </div>
                    <div className="ax-mode-dropdown-list">
                      {allModes.map((mode) => {
                        const Icon = modeIcons[mode.id] || SparklesIcon;
                        const isActive = activeMode.id === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => { setActiveMode(mode); setShowModeMenu(false); }}
                            className={`ax-mode-item ${isActive ? "active" : ""}`}
                          >
                            <Icon size={16} color={isActive ? mode.color : "var(--color-text-tertiary)"} />
                            <div className="ax-mode-item-text">
                              <div className="ax-mode-item-name">{mode.name}</div>
                              <div className="ax-mode-item-role">{mode.role}</div>
                            </div>
                            {isActive && <CheckCircleIcon size={14} color={mode.color} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Text Input */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`Ask Axiora AI anything…`}
                className="ax-input-textarea"
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                className="ax-send-btn"
              >
                <SendIcon size={16} />
              </button>
            </form>

            {!isInputFocused && (
              <div className="ax-disclaimer">
                Axiora AI executes real business operations on live data. Write actions require your approval.
              </div>
            )}
          </div>
        </>
      )}

      {/* Memory Modal */}
      {showAddMemoryModal && (
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box">
            <div className="axiora-modal-header">
              <h3>Add AI Memory</h3>
              <button onClick={() => setShowAddMemoryModal(false)}>
                <XIcon size={16} />
              </button>
            </div>
            <form onSubmit={handleAddMemory} className="axiora-modal-body">
              <div className="form-group">
                <label>Memory Key (Topic / Title)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. refund_policy or vip_discount_rate"
                  value={newMemKey}
                  onChange={(e) => setNewMemKey(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label style={{ display: "block", marginBottom: 4 }}>Memory Scope</label>
                <AxioraSelect
                  options={[
                    { value: "TENANT", label: "TENANT", sublabel: "Shared Organization Knowledge" },
                    { value: "OPERATIONAL", label: "OPERATIONAL", sublabel: "Workflow & Event History" },
                    { value: "SESSION", label: "SESSION", sublabel: "Temporary Context" },
                  ]}
                  value={newMemScope}
                  onChange={(val) => setNewMemScope(val as any)}
                  placeholder="Select Scope..."
                />
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label>Memory Value / Content</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Customers qualify for 10% discount if invoice total exceeds $10,000."
                  value={newMemValue}
                  onChange={(e) => setNewMemValue(e.target.value)}
                  className="input-field"
                  style={{ width: "100%", padding: "0.5rem" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1.5rem" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddMemoryModal(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={savingMemory || !newMemKey.trim() || !newMemValue.trim()} className="btn btn-primary">
                  {savingMemory ? "Saving..." : "Save Memory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className={`axiora-mobile-bottom-tabs ${isInputFocused ? "keyboard-focused-hide" : ""}`}>
        <button onClick={() => setViewMode("chat")} className={`axiora-bottom-tab ${viewMode === "chat" ? "active" : ""}`}>
          <SparklesIcon size={18} color={viewMode === "chat" ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
          <span>AI Assistant</span>
        </button>
        <button onClick={() => setViewMode("memory")} className={`axiora-bottom-tab ${viewMode === "memory" ? "active" : ""}`}>
          <ShieldIcon size={18} color={viewMode === "memory" ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
          <span>Memory</span>
        </button>
        <button className="axiora-bottom-tab">
          <ClockIcon size={18} color="var(--color-text-tertiary)" />
          <span>History</span>
        </button>
        <button className="axiora-bottom-tab">
          <SettingsIcon size={18} color="var(--color-text-tertiary)" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
