"use client";

import { useState, useEffect, useRef } from "react";
import {
  SearchIcon,
  BellIcon,
  HelpCircleIcon,
  MenuIcon,
  SparklesIcon,
  CheckCircleIcon,
  DollarSignIcon,
  UsersIcon,
  FolderKanbanIcon,
  ZapIcon,
  XIcon
} from "@/components/ui/icons";

interface NotificationItem {
  id: string;
  event: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: "finance" | "crm" | "project" | "system";
}

interface TopbarProps {
  collapsed: boolean;
  title?: string;
  onMobileMenuToggle?: () => void;
}

export default function Topbar({ collapsed, title = "Dashboard", onMobileMenuToggle }: TopbarProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = (localStorage.getItem("axiora-theme") as "dark" | "light" | null) || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // Fallback notifications if offline
      setNotifications([
        {
          id: "1",
          event: "invoice.paid",
          title: "Invoice #INV-2026-004 Paid",
          message: "$1,200.00 received from Enterprise Solutions Ltd.",
          timestamp: "5m ago",
          read: false,
          type: "finance",
        },
        {
          id: "2",
          event: "customer.created",
          title: "New Enterprise Account",
          message: "Acme Corp onboarded with $45,000 ARR tier.",
          timestamp: "25m ago",
          read: false,
          type: "crm",
        },
        {
          id: "3",
          event: "ai.action_executed",
          title: "Finance AI Risk Flag",
          message: "Overdue invoice flagged and automated follow-up scheduled.",
          timestamp: "1h ago",
          read: true,
          type: "system",
        },
      ]);
      setUnreadCount(2);
    }
  }

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("axiora-theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "finance":
        return <DollarSignIcon size={14} color="var(--color-brand-primary)" />;
      case "crm":
        return <UsersIcon size={14} color="var(--color-accent)" />;
      case "project":
        return <FolderKanbanIcon size={14} color="var(--color-warning)" />;
      default:
        return <ZapIcon size={14} color="var(--color-brand-primary)" />;
    }
  };

  return (
    <header className={`topbar ${collapsed ? "sidebar-collapsed" : ""}`}>
      <div className="topbar-left">
        {/* Hamburger menu — visible only on mobile via CSS */}
        <button
          className="topbar-mobile-menu"
          onClick={onMobileMenuToggle}
          aria-label="Open menu"
        >
          <MenuIcon size={22} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      <div className="topbar-right">
        <button className="topbar-search" id="global-search">
          <SearchIcon size={16} color="var(--color-text-tertiary)" />
          <span className="topbar-search-text">Search anything…</span>
          <span className="topbar-search-shortcut">⌘K</span>
        </button>

        {/* Theme Switcher Toggle Button */}
        <button
          onClick={toggleTheme}
          className="topbar-icon-btn"
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
          style={{ fontSize: "var(--text-xs)", display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 8px", width: "auto" }}
        >
          <SparklesIcon size={14} color="var(--color-brand-primary)" />
          <span style={{ fontWeight: 600 }}>{theme === "dark" ? "Dark" : "Light"}</span>
        </button>

        {/* Interactive Notifications Bell Button */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="topbar-icon-btn"
            id="notifications-btn"
            title="Notifications"
          >
            <BellIcon size={18} />
            {unreadCount > 0 && <span className="notification-dot"></span>}
          </button>

          {/* Notifications Popover Menu */}
          {showNotifications && (
            <div className="topbar-notifications-popover" ref={popoverRef}>
              <div className="notifications-popover-header">
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                  <span style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="notifications-unread-badge">{unreadCount} new</span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="notifications-clear-btn"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="notifications-popover-list">
                {notifications.length === 0 ? (
                  <div className="notifications-empty-state">No new notifications</div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`notification-item-card ${!item.read ? "unread" : ""}`}
                    >
                      <div className="notification-icon-wrapper">
                        {getTypeIcon(item.type)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="notification-item-title">{item.title}</div>
                        <div className="notification-item-msg">{item.message}</div>
                        <div className="notification-item-time">{item.timestamp}</div>
                      </div>
                      {!item.read && <span className="notification-unread-indicator"></span>}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button className="topbar-icon-btn topbar-help-btn" id="help-btn" title="Help">
          <HelpCircleIcon size={18} />
        </button>

        <div className="topbar-avatar" id="user-menu" title="Account">
          AH
        </div>
      </div>
    </header>
  );
}
