"use client";

import { useState, useEffect, useRef } from "react";
import { InboxIcon, SendIcon, ClockIcon, SparklesIcon, UsersIcon, CheckCircleIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";

interface MessageItem {
  id: string;
  content: string;
  isInbound: boolean;
  createdAt: string;
}

interface ConversationItem {
  id: string;
  subject: string;
  channel: string;
  status: string;
  updatedAt: string;
  customer?: {
    name: string;
    email: string;
    company: string;
  };
  messages: MessageItem[];
}

export default function InboxPage() {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedConv, setSelectedConv] = useState<ConversationItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [aiDrafting, setAiDrafting] = useState(false);
  const [mobileActiveView, setMobileActiveView] = useState<"list" | "detail">("list");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedConv?.messages]);

  async function fetchConversations() {
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();
      if (data.success && data.conversations && data.conversations.length > 0) {
        setConversations(data.conversations);
        setSelectedConv(data.conversations[0]);
      } else {
        // Fallback default sample data if empty
        const sample: ConversationItem = {
          id: "conv-1",
          subject: "Re: Axiora AI License & Integration Proposal",
          channel: "EMAIL",
          status: "OPEN",
          updatedAt: new Date().toISOString(),
          customer: { name: "Sarah Mitchell", email: "sarah@pinnacle.com", company: "Pinnacle Group" },
          messages: [
            { id: "m1", content: "Hi Ariyo, I've reviewed the documents and we are ready to proceed with the execution phase.", isInbound: true, createdAt: "10:14 AM" },
            { id: "m2", content: "Fantastic Sarah! Our team has initialized the platform environment and configured the AI employees.", isInbound: false, createdAt: "10:16 AM" },
          ],
        };
        setConversations([sample]);
        setSelectedConv(sample);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }

  async function handleSendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!replyText.trim() || !selectedConv || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: selectedConv.id,
          content: replyText,
        }),
      });

      const data = await res.json();
      if (data.success && data.message) {
        const newMsg: MessageItem = {
          id: data.message.id || String(Date.now()),
          content: replyText,
          isInbound: false,
          createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        const updated = {
          ...selectedConv,
          messages: [...selectedConv.messages, newMsg],
        };

        setSelectedConv(updated);
        setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setReplyText("");
      }
    } catch {
      // Handle error
    } finally {
      setSending(false);
    }
  }

  async function generateAiReply() {
    if (!selectedConv) return;
    setAiDrafting(true);
    try {
      const lastInbound = selectedConv.messages.filter((m) => m.isInbound).slice(-1)[0];
      const contextPrompt = lastInbound ? lastInbound.content : selectedConv.subject;

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personaId: "support",
          message: `Draft a concise, professional customer support response to: "${contextPrompt}" for client ${selectedConv.customer?.name || "Customer"}.`,
        }),
      });

      const data = await res.json();
      if (data.success && data.response) {
        setReplyText(data.response);
      }
    } catch {
      setReplyText("Thank you for reaching out! Our team is actively reviewing your request and will follow up shortly.");
    } finally {
      setAiDrafting(false);
    }
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Omnichannel Inbox & Support AI</span>
        </h1>
        <p className="dashboard-subtitle">
          Unified client communication — Email, WhatsApp, Chat & AI Support Assistant routing.
        </p>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Active Conversations</span>
            <div className="kpi-card-icon"><InboxIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{conversations.length}</div>
          <span className="kpi-card-change positive">Requires response</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Avg AI Resolution Time</span>
            <div className="kpi-card-icon"><ClockIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">1.4 min</div>
          <span className="kpi-card-change positive">↑ 4x faster with Support AI</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Customer CSAT Score</span>
            <div className="kpi-card-icon"><UsersIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">98.4%</div>
          <span className="kpi-card-change positive">High satisfaction rating</span>
        </div>
      </div>

      {/* DUAL-PANEL CHAT SYSTEM */}
      <div className="inbox-layout-grid">
        {/* CONVERSATION THREAD LIST */}
        <div className={`dash-card inbox-list-pane ${mobileActiveView === "detail" ? "mobile-hide" : ""}`} style={{ padding: 0, overflow: "hidden" }}>
          <div className="dash-card-header" style={{ padding: "var(--space-4) var(--space-5)", borderBottom: "1px solid var(--color-border)" }}>
            <h2 className="dash-card-title" style={{ fontSize: "var(--text-sm)" }}>Conversations</h2>
          </div>
          <div style={{ maxHeight: "480px", overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: "var(--space-3)" }}>
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
              </div>
            ) : (
              conversations.map((conv) => {
              const isSelected = selectedConv?.id === conv.id;
              const lastMsg = conv.messages[conv.messages.length - 1];

              return (
                <div
                  key={conv.id}
                  onClick={() => {
                    setSelectedConv(conv);
                    setMobileActiveView("detail");
                  }}
                  style={{
                    padding: "var(--space-4)",
                    borderBottom: "1px solid rgba(255,255,255,0.03)",
                    cursor: "pointer",
                    background: isSelected ? "rgba(0, 191, 166, 0.08)" : "transparent",
                    borderLeft: isSelected ? "3px solid var(--color-brand-primary)" : "3px solid transparent",
                    transition: "all var(--transition-fast)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                      {conv.customer?.name || "Anonymous Contact"}
                    </span>
                    <span style={{ fontSize: "0.6875rem", color: "var(--color-brand-primary)", background: "rgba(0,191,166,0.1)", padding: "1px 6px", borderRadius: "4px" }}>
                      {conv.channel}
                    </span>
                  </div>
                  <div style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {conv.subject}
                  </div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--color-text-tertiary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {lastMsg ? lastMsg.content : "No messages yet"}
                  </div>
                </div>
              );
            })
            )}
          </div>
        </div>

        {/* THREAD DETAIL & MESSAGE CANVAS */}
        <div className={`dash-card inbox-detail-pane ${mobileActiveView === "list" ? "mobile-hide" : ""}`} style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
          {selectedConv ? (
            <>
              {/* THREAD HEADER */}
              <div style={{ padding: "var(--space-4) var(--space-5)", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1, minWidth: 0 }}>
                  <button
                    type="button"
                    onClick={() => setMobileActiveView("list")}
                    className="inbox-back-btn"
                  >
                    ← Back
                  </button>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {selectedConv.subject}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      Client: {selectedConv.customer?.name} ({selectedConv.customer?.company || "Direct"}) · Channel: {selectedConv.channel}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={generateAiReply}
                  disabled={aiDrafting}
                  className="btn btn-secondary"
                  style={{ fontSize: "var(--text-xs)", padding: "var(--space-1) var(--space-3)", flexShrink: 0 }}
                >
                  <SparklesIcon size={14} color="var(--color-brand-primary)" />
                  {aiDrafting ? "Drafting..." : "AI Auto-Draft"}
                </button>
              </div>

              {/* MESSAGES LIST */}
              <div style={{ flex: 1, padding: "var(--space-5)", overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-4)", minHeight: "320px", maxHeight: "380px" }}>
                {selectedConv.messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: m.isInbound ? "flex-start" : "flex-end",
                      maxWidth: "75%",
                      padding: "var(--space-3) var(--space-4)",
                      borderRadius: "var(--radius-lg)",
                      background: m.isInbound ? "var(--color-bg-tertiary)" : "rgba(0, 191, 166, 0.15)",
                      border: m.isInbound ? "1px solid var(--color-border)" : "1px solid rgba(0, 191, 166, 0.3)",
                      color: "var(--color-text-primary)",
                      fontSize: "var(--text-xs)",
                      lineHeight: 1.5,
                    }}
                  >
                    <div style={{ fontSize: "0.6875rem", color: m.isInbound ? "var(--color-text-tertiary)" : "var(--color-brand-primary)", marginBottom: 4, fontWeight: 600 }}>
                      {m.isInbound ? selectedConv.customer?.name || "Client" : "HafTech Support AI / Team"}
                    </div>
                    {m.content}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* REPLY FORM */}
              <form onSubmit={handleSendMessage} style={{ padding: "var(--space-4)", borderTop: "1px solid var(--color-border)", display: "flex", gap: "var(--space-3)" }}>
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type a response or click AI Auto-Draft..."
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button
                  type="submit"
                  disabled={sending || !replyText.trim()}
                  className="btn btn-primary"
                  style={{ fontSize: "var(--text-xs)", padding: "var(--space-2) var(--space-4)" }}
                >
                  <SendIcon size={14} /> Send
                </button>
              </form>
            </>
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--color-text-tertiary)", fontSize: "var(--text-sm)" }}>
              Select a conversation to view message history
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
