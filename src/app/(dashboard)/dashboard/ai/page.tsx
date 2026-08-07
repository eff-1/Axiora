"use client";

import { useState, useRef, useEffect } from "react";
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
  XIcon
} from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";
import { AxioraSelect } from "@/components/ui/AxioraSelect";
import { AxioraLogo3D } from "@/components/ui/AxioraLogo3D";
import { AI_PERSONAS, AIPersona } from "@/lib/ai/personas";

interface ChatMessage {
  sender: "user" | "ai";
  personaId: string;
  personaName: string;
  text: string;
  toolSummary?: string;
  routedFrom?: string;
  timestamp: string;
}

const personaIcons: Record<string, any> = {
  executive: ShieldIcon,
  sales: TrendingUpIcon,
  finance: DollarSignIcon,
  support: UsersIcon,
  operations: TargetIcon,
  analytics: BarChartIcon,
  receptionist: ClockIcon,
  hr: ZapIcon,
};

const personaShortBadges: Record<string, string> = {
  executive: "@EX",
  sales: "@SA",
  finance: "@FI",
  support: "@SU",
  operations: "@OP",
  analytics: "@AN",
  receptionist: "@RC",
  hr: "@HR",
};

export default function AIPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<AIPersona>(AI_PERSONAS.executive);
  const [chatStarted, setChatStarted] = useState(false);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [activeTab, setActiveTab] = useState<"assistant" | "workspaces" | "history" | "settings">("assistant");
  const [viewMode, setViewMode] = useState<"chat" | "memory">("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);

  // AI Memory Engine State
  const [memories, setMemories] = useState<any[]>([]);
  const [memoryLoading, setMemoryLoading] = useState(false);
  const [showAddMemoryModal, setShowAddMemoryModal] = useState(false);
  const [newMemKey, setNewMemKey] = useState("");
  const [newMemValue, setNewMemValue] = useState("");
  const [newMemScope, setNewMemScope] = useState<"TENANT" | "OPERATIONAL" | "SESSION">("TENANT");
  const [newMemCategory, setNewMemCategory] = useState("KNOWLEDGE");
  const [savingMemory, setSavingMemory] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchMemories();
  }, []);

  async function fetchMemories() {
    try {
      setMemoryLoading(true);
      const res = await fetch("/api/ai/memory");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.memories) {
          setMemories(data.memories);
        }
      }
    } catch {
      // Fallback
    } finally {
      setMemoryLoading(false);
    }
  }

  async function handleAddMemory(e: React.FormEvent) {
    e.preventDefault();
    if (!newMemKey.trim() || !newMemValue.trim() || savingMemory) return;

    setSavingMemory(true);
    try {
      const res = await fetch("/api/ai/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: newMemKey,
          value: newMemValue,
          scope: newMemScope,
          category: newMemCategory,
        }),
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
    } catch {
      // Error handling
    } finally {
      setSavingMemory(false);
    }
  }

  async function handleDeleteMemory(id: string) {
    try {
      const res = await fetch(`/api/ai/memory?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setMemories((prev) => prev.filter((m) => m.id !== id));
        }
      }
    } catch {
      // Fallback
    }
  }


  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-expand textarea on typing
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputText]);

  useEffect(() => {
    if (mounted && (messages.length > 0 || chatStarted)) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, chatStarted, mounted]);

  if (!mounted) {
    return null;
  }

  function startChatWithModel(persona: AIPersona) {
    setSelectedPersona(persona);
    setChatStarted(true);
    setShowModelMenu(false);
  }

  async function handleSendMessage(textToSend?: string) {
    const query = textToSend || inputText;
    if (!query.trim() || loading) return;

    if (!chatStarted) {
      setChatStarted(true);
    }

    const userMsg: ChatMessage = {
      sender: "user",
      personaId: selectedPersona.id,
      personaName: selectedPersona.name,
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
          personaId: selectedPersona.id,
          message: query,
        }),
      });

      const data = await res.json();

      if (data.success && data.persona) {
        if (data.persona.id !== selectedPersona.id) {
          const newPersona = AI_PERSONAS[data.persona.id];
          if (newPersona) setSelectedPersona(newPersona);
        }

        const aiMsg: ChatMessage = {
          sender: "ai",
          personaId: data.persona.id || selectedPersona.id,
          personaName: data.persona.name || selectedPersona.name,
          text: data.response,
          toolSummary: data.toolResult?.summary,
          routedFrom: data.routedFrom,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            personaId: selectedPersona.id,
            personaName: selectedPersona.name,
            text: "Encountered an error querying system records.",
            timestamp: "Just now",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          personaId: selectedPersona.id,
          personaName: selectedPersona.name,
          text: "Communication error connecting to Axiora AI engine.",
          timestamp: "Just now",
        },
      ]);
    }

    setLoading(false);
  }

  const ActiveIcon = personaIcons[selectedPersona.id] || SparklesIcon;
  const allPersonas = Object.values(AI_PERSONAS);

  return (
    <div className={`axiora-ai-page ${chatStarted ? "chat-mode-active" : "intro-mode-active"}`}>
      {/* TOP VIEW MODE TOGGLE BAR */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button
          onClick={() => setViewMode("chat")}
          className={`btn ${viewMode === "chat" ? "btn-primary" : "btn-secondary"}`}
          style={{ fontSize: "var(--text-xs)", gap: "0.4rem" }}
        >
          <SparklesIcon size={14} /> AI Chat Workspace
        </button>
        <button
          onClick={() => setViewMode("memory")}
          className={`btn ${viewMode === "memory" ? "btn-primary" : "btn-secondary"}`}
          style={{ fontSize: "var(--text-xs)", gap: "0.4rem" }}
        >
          <ShieldIcon size={14} /> AI Memory Base ({memories.length})
        </button>
      </div>

      {viewMode === "memory" ? (
        <div className="dash-card">
          <div className="dash-card-header" style={{ justifyContent: "space-between" }}>
            <div>
              <h2 className="dash-card-title">🧠 AI Memory & Knowledge Base</h2>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", marginTop: "2px" }}>
                Chapter 10.5 — Persistent organizational memory across Session, Tenant, and Operational scopes.
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setShowAddMemoryModal(true)}
              style={{ fontSize: "var(--text-xs)" }}
            >
              + Add Tenant Memory
            </button>
          </div>

          <div className="dash-card-body">
            {memoryLoading ? (
              <div style={{ padding: "1rem", color: "var(--color-text-tertiary)" }}>Loading AI Memories…</div>
            ) : memories.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-tertiary)" }}>
                <p>No stored AI memories found for this organization.</p>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowAddMemoryModal(true)}
                  style={{ marginTop: "1rem", fontSize: "var(--text-xs)" }}
                >
                  Create Initial Tenant Knowledge Entry
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                {memories.map((mem) => (
                  <div
                    key={mem.id}
                    style={{
                      padding: "1rem",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--color-border-subtle)",
                      background: "var(--color-bg-secondary)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: "12px",
                            background:
                              mem.scope === "TENANT"
                                ? "rgba(0, 191, 166, 0.15)"
                                : mem.scope === "OPERATIONAL"
                                ? "rgba(59, 130, 246, 0.15)"
                                : "rgba(168, 85, 247, 0.15)",
                            color:
                              mem.scope === "TENANT"
                                ? "var(--color-brand-primary)"
                                : mem.scope === "OPERATIONAL"
                                ? "#3b82f6"
                                : "#a855f7",
                          }}
                        >
                          {mem.scope} MEMORY
                        </span>
                        <button
                          onClick={() => handleDeleteMemory(mem.id)}
                          style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}
                          title="Delete Memory"
                        >
                          <XIcon size={14} />
                        </button>
                      </div>

                      <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                        {mem.key}
                      </div>

                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-secondary)", marginTop: "0.5rem" }}>
                        {mem.value}
                      </div>
                    </div>

                    <div style={{ fontSize: "10px", color: "var(--color-text-tertiary)", marginTop: "1rem", borderTop: "1px solid var(--color-border-subtle)", paddingTop: "0.5rem" }}>
                      Updated {new Date(mem.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* INITIAL HERO SECTION — Collapses smoothly once chat is started */}
          {!chatStarted && (
            <div className="axiora-hero-container animated-intro">
              <div className="axiora-hero-text">
                <h1 className="axiora-hero-title">
                  <span className="axiora-brand-teal">AI</span> Assistant
                </h1>
                <p className="axiora-hero-subtitle">
                  Your intelligent assistant for smarter decisions and better results.
                </p>


            <div className="axiora-hero-badges">
              <div className="axiora-badge">
                <ZapIcon size={14} color="var(--color-brand-primary)" />
                <span>Smarter Decisions</span>
              </div>
              <div className="axiora-badge">
                <ClockIcon size={14} color="var(--color-brand-primary)" />
                <span>Save Time</span>
              </div>
              <div className="axiora-badge">
                <TrendingUpIcon size={14} color="var(--color-brand-primary)" />
                <span>Better Results</span>
              </div>
            </div>
          </div>

          <div className="axiora-hero-graphic">
            <AxioraLogo3D size={220} />
          </div>
        </div>
      )}

      {/* INITIAL MODEL SELECTION CARDS — Displayed only on desktop intro */}
      {!chatStarted && (
        <div className="axiora-intro-section desktop-only-intro">
          <div className="axiora-section-header">
            <span className="axiora-section-title">Select AI Model</span>
            <InfoIcon size={14} color="var(--color-text-tertiary)" />
          </div>

          <div className="axiora-model-cards-grid">
            {allPersonas.map((persona) => {
              const Icon = personaIcons[persona.id] || SparklesIcon;
              const isSelected = selectedPersona.id === persona.id;

              return (
                <div
                  key={persona.id}
                  onClick={() => startChatWithModel(persona)}
                  className={`axiora-model-card ${isSelected ? "selected" : ""}`}
                >
                  <div className="axiora-model-card-top">
                    <Icon size={18} color={isSelected ? "#00E6C3" : "var(--color-brand-primary)"} />
                    {isSelected && <CheckCircleIcon size={16} color="#00E6C3" className="axiora-check-icon" />}
                  </div>
                  <div className="axiora-model-card-name">{persona.name}</div>
                  <div className="axiora-model-card-sub">{persona.role}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CHAT CANVAS */}
      <div className="axiora-chat-canvas">
        {chatStarted && messages.length === 0 && (
          <div className="axiora-empty-chat-welcome">
            <div className="axiora-welcome-icon">
              <ActiveIcon size={24} color="#00E6C3" />
            </div>
            <h3>Connected to {selectedPersona.name}</h3>
            <p>{selectedPersona.role} · Ready for queries & business actions</p>

            <div className="axiora-suggested-prompt-pills">
              {selectedPersona.suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  className="axiora-prompt-pill"
                  onClick={() => handleSendMessage(prompt)}
                >
                  <SparklesIcon size={12} color="var(--color-brand-primary)" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <div className="axiora-chat-stream">
            {messages.map((msg, i) => {
              const MsgIcon = personaIcons[msg.personaId] || SparklesIcon;
              return (
                <div
                  key={i}
                  className={`axiora-chat-row ${msg.sender === "user" ? "user-row" : "ai-row"}`}
                >
                  {msg.sender === "ai" && (
                    <div className="axiora-ai-avatar">
                      <MsgIcon size={14} />
                    </div>
                  )}

                  <div className={`axiora-message-bubble ${msg.sender}`}>
                    {msg.sender === "ai" && (
                      <div className="axiora-ai-sender-name">
                        <span>{msg.personaName}</span>
                        {msg.routedFrom && (
                          <span className="axiora-routed-badge">
                            <ZapIcon size={10} /> Auto-routed from {msg.routedFrom}
                          </span>
                        )}
                      </div>
                    )}

                    {msg.toolSummary && (
                      <div className="axiora-tool-executed-tag">
                        <CheckCircleIcon size={12} /> {msg.toolSummary}
                      </div>
                    )}

                    <p className="axiora-message-text">{msg.text}</p>
                    <span className="axiora-message-timestamp">{msg.timestamp}</span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="axiora-loading-indicator">
                <ActiveIcon size={14} color="var(--color-brand-primary)" className="axiora-spin-icon" />
                <span>{selectedPersona.name} is executing Neon database tools…</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* FLOATING BOTTOM INPUT BAR WITH COMPACT MODEL PICKER */}
      <div className={`axiora-floating-input-wrapper ${isInputFocused ? "focused-active" : ""}`}>
        <form
          className="axiora-input-box"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
        >
          {/* Attachment Icon */}
          <button type="button" className="axiora-input-action-btn" title="Attach file">
            <PaperclipIcon size={18} color="var(--color-text-tertiary)" />
          </button>

          {/* Model Selector @ Badge attached inside chat bar */}
          <div className="axiora-input-model-badge-wrapper">
            <button
              type="button"
              onClick={() => setShowModelMenu(!showModelMenu)}
              className="axiora-model-at-badge"
              title="Switch AI Employee"
            >
              <ActiveIcon size={14} color="var(--color-brand-primary)" />
              <span className="desktop-badge-label">@{selectedPersona.name.split(" ")[0]}</span>
              <span className="mobile-badge-label">{personaShortBadges[selectedPersona.id] || "@AI"}</span>
              <ChevronDownIcon size={12} />
            </button>

            {/* Model Popover List when @ Badge is clicked */}
            {showModelMenu && (
              <div className="axiora-input-model-popover">
                <div className="axiora-popover-header">
                  <span>Switch AI Employee</span>
                  <button type="button" onClick={() => setShowModelMenu(false)}>
                    <XIcon size={14} />
                  </button>
                </div>
                <div className="axiora-popover-list">
                  {allPersonas.map((persona) => {
                    const Icon = personaIcons[persona.id] || SparklesIcon;
                    const isSelected = selectedPersona.id === persona.id;

                    return (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => {
                          setSelectedPersona(persona);
                          setShowModelMenu(false);
                        }}
                        className={`axiora-popover-item ${isSelected ? "selected" : ""}`}
                      >
                        <Icon size={16} color={isSelected ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
                        <div className="axiora-popover-item-text">
                          <div className="axiora-popover-name">{persona.name}</div>
                          <div className="axiora-popover-role">{persona.role}</div>
                        </div>
                        {isSelected && <CheckCircleIcon size={14} color="var(--color-brand-primary)" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Multi-line Auto-Expanding Textarea Input */}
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
            placeholder={`Query ${selectedPersona.name}… (Shift+Enter for new line)`}
            className="axiora-input-textarea"
          />

          {/* Voice Mic Icon */}
          <button type="button" className="axiora-input-action-btn desktop-only-action" title="Voice input">
            <MicIcon size={18} color="var(--color-text-tertiary)" />
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="axiora-send-btn"
          >
            <SendIcon size={16} />
          </button>
        </form>

        {/* Disclaimer Note at the bottom — Hidden when typing/focused */}
        {!isInputFocused && (
          <div className="axiora-disclaimer-row">
            <span>Axiora AI Assistant can make mistakes. Please verify important information.</span>
            <a href="#" className="axiora-learn-more">Learn more ↗</a>
          </div>
        )}
      </div>
      </>
      )}

      {/* ADD MEMORY MODAL */}
      {showAddMemoryModal && (
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box">
            <div className="axiora-modal-header">
              <h3>Create AI Tenant Memory Entry</h3>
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
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddMemoryModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingMemory || !newMemKey.trim() || !newMemValue.trim()}
                  className="btn btn-primary"
                >
                  {savingMemory ? "Saving..." : "Save Memory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION TABS — Hidden automatically when user focuses input/types */}
      <div className={`axiora-mobile-bottom-tabs ${isInputFocused ? "keyboard-focused-hide" : ""}`}>
        <button
          onClick={() => setActiveTab("assistant")}
          className={`axiora-bottom-tab ${activeTab === "assistant" ? "active" : ""}`}
        >
          <SparklesIcon size={18} color={activeTab === "assistant" ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
          <span>AI Assistant</span>
        </button>

        <button
          onClick={() => setActiveTab("workspaces")}
          className={`axiora-bottom-tab ${activeTab === "workspaces" ? "active" : ""}`}
        >
          <TargetIcon size={18} color={activeTab === "workspaces" ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
          <span>Workspaces</span>
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`axiora-bottom-tab ${activeTab === "history" ? "active" : ""}`}
        >
          <ClockIcon size={18} color={activeTab === "history" ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
          <span>History</span>
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`axiora-bottom-tab ${activeTab === "settings" ? "active" : ""}`}
        >
          <SettingsIcon size={18} color={activeTab === "settings" ? "var(--color-brand-primary)" : "var(--color-text-tertiary)"} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}

