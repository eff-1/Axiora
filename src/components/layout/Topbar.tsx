"use client";

import { useState, useEffect, useRef } from "react";
import {
  SearchIcon,
  BellIcon,
  HelpCircleIcon,
  MenuIcon,
  SparklesIcon,
  DollarSignIcon,
  UsersIcon,
  FolderKanbanIcon,
  ZapIcon,
} from "@/components/ui/icons";
import { useUIStore, useNotificationStore } from "@/store";
import { useNotifications } from "@/hooks/queries";

interface TopbarProps {
  collapsed: boolean;
  title?: string;
  onMobileMenuToggle?: () => void;
}

export default function Topbar({ collapsed, title = "Dashboard", onMobileMenuToggle }: TopbarProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [showNotifications, setShowNotifications] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const { data: dbNotifications = [] } = useNotifications();
  const { notifications, markAllRead, setNotifications } = useNotificationStore();

  useEffect(() => {
    const savedTheme = (localStorage.getItem("axiora-theme") as "dark" | "light" | null) || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  // Sync DB Notifications to Zustand Store
  useEffect(() => {
    if (dbNotifications && dbNotifications.length > 0) {
      setNotifications(
        dbNotifications.map((n: any) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          type: n.type || "INFO",
          readAt: n.readAt,
          link: n.link,
          createdAt: n.createdAt,
        }))
      );
    }
  }, [dbNotifications, setNotifications]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("axiora-theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "SUCCESS":
        return <DollarSignIcon size={14} color="var(--color-brand-primary)" />;
      case "INFO":
        return <UsersIcon size={14} color="var(--color-accent)" />;
      case "WARNING":
        return <FolderKanbanIcon size={14} color="var(--color-warning)" />;
      default:
        return <ZapIcon size={14} color="var(--color-brand-primary)" />;
    }
  };

  return (
    <header className={`topbar ${collapsed ? "sidebar-collapsed" : ""}`}>
      <div className="topbar-left">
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
        {/* CLICKABLE GLOBAL SEARCH BUTTON → OPENS COMMAND PALETTE */}
        <button
          className="topbar-search"
          id="global-search"
          onClick={() => setCommandPaletteOpen(true)}
          style={{ cursor: "pointer" }}
        >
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
                    onClick={markAllRead}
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
                      className={`notification-item-card ${!item.readAt ? "unread" : ""}`}
                    >
                      <div className="notification-icon-wrapper">
                        {getTypeIcon(item.type)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="notification-item-title">{item.title}</div>
                        <div className="notification-item-msg">{item.message}</div>
                        <div className="notification-item-time">
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                      {!item.readAt && <span className="notification-unread-indicator"></span>}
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
