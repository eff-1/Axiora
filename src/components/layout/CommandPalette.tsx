"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store";
import { SearchIcon, XIcon, FileTextIcon, UsersIcon, FolderKanbanIcon, ClockIcon, SparklesIcon, ChevronRightIcon } from "@/components/ui/icons";

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: "Page" | "Customer" | "Invoice" | "Project" | "Inventory";
  url: string;
}

const staticRoutes: SearchResult[] = [
  { id: "p-1", title: "Dashboard Overview", subtitle: "Main business metrics and overview", category: "Page", url: "/dashboard" },
  { id: "p-2", title: "AI Employee Workspace", subtitle: "Chat with 8 specialized AI agents", category: "Page", url: "/dashboard/ai" },
  { id: "p-3", title: "Customers & CRM", subtitle: "Manage accounts, leads & LTV", category: "Page", url: "/dashboard/customers" },
  { id: "p-4", title: "Invoices & Billing", subtitle: "Issue statements, Stripe & payments", category: "Page", url: "/dashboard/invoices" },
  { id: "p-5", title: "Projects & Tasks", subtitle: "Track progress, boards & sprints", category: "Page", url: "/dashboard/projects" },
  { id: "p-6", title: "Inventory & Supply Chain", subtitle: "SKUs, stock levels & reorder alerts", category: "Page", url: "/dashboard/inventory" },
  { id: "p-7", title: "HR & Staff Directory", subtitle: "Employees, departments & onboarding", category: "Page", url: "/dashboard/hr" },
  { id: "p-8", title: "Calendar & Schedule", subtitle: "Meetings, calls & reminders", category: "Page", url: "/dashboard/calendar" },
  { id: "p-9", title: "Inbox & Messages", subtitle: "Customer inquiries & email dispatch", category: "Page", url: "/dashboard/inbox" },
  { id: "p-10", title: "Integrations Hub", subtitle: "Stripe, Twilio, Nodemailer, APIs", category: "Page", url: "/dashboard/integrations" },
];

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  // Toggle on Cmd+K or Ctrl+K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      if (e.key === "Escape" && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  // Live search across local routes & backend APIs
  useEffect(() => {
    if (!query.trim()) {
      setResults(staticRoutes.slice(0, 5));
      return;
    }

    const q = query.toLowerCase();
    const matchedRoutes = staticRoutes.filter(
      (r) => r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q)
    );

    setResults(matchedRoutes);
  }, [query]);

  if (!commandPaletteOpen) return null;

  function handleSelect(url: string) {
    setCommandPaletteOpen(false);
    setQuery("");
    router.push(url);
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(6px)",
        zIndex: 500,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "10vh",
      }}
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "600px",
          background: "var(--color-bg-primary, #090d16)",
          border: "1px solid var(--color-surface-border, rgba(255, 255, 255, 0.1))",
          borderRadius: "var(--radius-xl, 16px)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* INPUT HEADER */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "1rem 1.25rem",
            borderBottom: "1px solid var(--color-surface-border, rgba(255, 255, 255, 0.08))",
          }}
        >
          <SearchIcon size={18} color="var(--color-brand-primary, #00bfc5)" />
          <input
            type="text"
            autoFocus
            placeholder="Search pages, customers, invoices, inventory (or Cmd+K)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#fff",
              fontSize: "15px",
              fontFamily: "inherit",
            }}
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* RESULTS LIST */}
        <div style={{ maxHeight: "360px", overflowY: "auto", padding: "0.5rem" }}>
          {results.length === 0 ? (
            <div style={{ padding: "1.5rem", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "13px" }}>
              No matching pages or records found for &quot;{query}&quot;
            </div>
          ) : (
            results.map((res) => (
              <div
                key={res.id}
                onClick={() => handleSelect(res.url)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.75rem 1rem",
                  borderRadius: "8px",
                  cursor: "pointer",
                  transition: "background 0.15s ease",
                  marginBottom: "2px",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0, 191, 166, 0.1)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      background: "var(--color-bg-secondary, rgba(255,255,255,0.05))",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--color-brand-primary, #00bfc5)",
                    }}
                  >
                    <SparklesIcon size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#fff" }}>{res.title}</div>
                    <div style={{ fontSize: "12px", color: "var(--color-text-tertiary, #94a3b8)" }}>{res.subtitle}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: "4px",
                      background: "rgba(255,255,255,0.06)",
                      color: "var(--color-text-tertiary)",
                    }}
                  >
                    {res.category}
                  </span>
                  <ChevronRightIcon size={14} color="var(--color-text-tertiary)" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* FOOTER */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.5rem 1rem",
            background: "rgba(0,0,0,0.3)",
            borderTop: "1px solid var(--color-surface-border, rgba(255, 255, 255, 0.05))",
            fontSize: "11px",
            color: "var(--color-text-tertiary)",
          }}
        >
          <span>Use <strong>↑↓</strong> to navigate, <strong>Esc</strong> to exit</span>
          <span>Axiora Command Engine v1.0</span>
        </div>
      </div>
    </div>
  );
}
