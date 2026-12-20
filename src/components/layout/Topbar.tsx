"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  AxioraLogoIcon,
  SearchIcon,
  BellIcon,
  HelpCircleIcon,
  MenuIcon,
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

const routeTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/ai": "AI Assistant",
  "/dashboard/customers": "Customers & CRM",
  "/dashboard/calendar": "Calendar",
  "/dashboard/invoices": "Finance & Invoices",
  "/dashboard/hr": "HR & Staff",
  "/dashboard/inbox": "Unified Inbox",
  "/dashboard/projects": "Projects",
  "/dashboard/tasks": "Tasks",
  "/dashboard/workflows": "Workflows",
  "/dashboard/automation": "Automation",
  "/dashboard/inventory": "Inventory",
  "/dashboard/analytics": "Analytics",
  "/dashboard/audit": "Audit Logs",
  "/dashboard/integrations": "Integrations",
  "/dashboard/settings": "Settings",
};

export default function Topbar({ collapsed, title, onMobileMenuToggle }: TopbarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const { data: dbNotifications = [] } = useNotifications();
  const { notifications, markAllRead, setNotifications } = useNotificationStore();

  const resolvedTitle =
    title ||
    Object.entries(routeTitles).find(([route]) =>
      route === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(route)
    )?.[1] ||
    "Workspace";

  const user = session?.user as
    | { name?: string; email?: string; firstName?: string; lastName?: string; orgName?: string; role?: string }
    | undefined;

  const initials =
    user?.firstName || user?.lastName
      ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase()
      : user?.name
      ? user.name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : "AX";

  useEffect(() => {
    const savedTheme = (localStorage.getItem("axiora-theme") as "dark" | "light" | null) || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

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

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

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
        <h1 className="topbar-title">{resolvedTitle}</h1>
      </div>

      <div className="topbar-right">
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

        <button
          onClick={toggleTheme}
          className="topbar-icon-btn"
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
          style={{ fontSize: "var(--text-xs)", display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 8px", width: "auto" }}
        >
          <AxioraLogoIcon size={14} color="var(--color-brand-primary)" strokeWidth={1.8} />
          <span style={{ fontWeight: 600 }}>{theme === "dark" ? "Dark" : "Light"}</span>
        </button>

        <div style={{ position: "relative" }} ref={popoverRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="topbar-icon-btn"
            id="notifications-btn"
            title="Notifications"
          >
            <BellIcon size={18} />
            {unreadCount > 0 && <span className="notification-dot"></span>}
          </button>

          {showNotifications && (
            <div className="topbar-notifications-popover">
              <div className="notifications-popover-header">
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                  <span style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="notifications-unread-badge">{unreadCount} new</span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="notifications-clear-btn">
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

        <Link href="/contact" className="topbar-icon-btn topbar-help-btn" id="help-btn" title="Help & Support">
          <HelpCircleIcon size={18} />
        </Link>

        <div style={{ position: "relative" }} ref={userMenuRef}>
          <button
            type="button"
            className="topbar-avatar"
            id="user-menu"
            title={user?.email || "Account"}
            onClick={() => setShowUserMenu((prev) => !prev)}
            style={{ cursor: "pointer", border: "none" }}
          >
            {initials}
          </button>

          {showUserMenu && (
            <div
              className="topbar-notifications-popover"
              style={{ width: 240, padding: "8px" }}
            >
              <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--color-surface-border)", marginBottom: 6 }}>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                  {user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user?.name || "Workspace User"}
                </div>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                  {user?.email || "Signed in"}
                </div>
                {user?.orgName && (
                  <div style={{ fontSize: "0.7rem", color: "var(--color-brand-primary)", marginTop: 2, fontWeight: 600 }}>
                    {user.orgName} · {user.role || "MEMBER"}
                  </div>
                )}
              </div>
              <Link
                href="/dashboard/settings"
                onClick={() => setShowUserMenu(false)}
                style={{
                  display: "block",
                  padding: "8px 10px",
                  borderRadius: 6,
                  fontSize: "var(--text-xs)",
                  color: "var(--color-text-secondary)",
                }}
              >
                Workspace Settings
              </Link>
              <Link
                href="/"
                onClick={() => setShowUserMenu(false)}
                style={{
                  display: "block",
                  padding: "8px 10px",
                  borderRadius: 6,
                  fontSize: "var(--text-xs)",
                  color: "var(--color-text-secondary)",
                }}
              >
                Public Website
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "8px 10px",
                  borderRadius: 6,
                  fontSize: "var(--text-xs)",
                  color: "var(--color-danger-text)",
                  cursor: "pointer",
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
