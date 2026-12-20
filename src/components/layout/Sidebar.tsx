"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  AxioraLogoIcon,
  DashboardIcon,
  SparklesIcon,
  UsersIcon,
  CalendarIcon,
  FileTextIcon,
  InboxIcon,
  ZapIcon,
  BarChartIcon,
  FolderKanbanIcon,
  ClipboardListIcon,
  SettingsIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "@/components/ui/icons";

const navSections = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", href: "/dashboard", icon: DashboardIcon, badge: null },
      { name: "AI Assistant", href: "/dashboard/ai", icon: AxioraLogoIcon, badge: null },
    ],
  },
  {
    label: "Business",
    items: [
      { name: "Customers", href: "/dashboard/customers", icon: UsersIcon, badge: null },
      { name: "Calendar", href: "/dashboard/calendar", icon: CalendarIcon, badge: null },
      { name: "Invoices", href: "/dashboard/invoices", icon: FileTextIcon, badge: null },
      { name: "HR & Staff", href: "/dashboard/hr", icon: UsersIcon, badge: null },
      { name: "Inbox", href: "/dashboard/inbox", icon: InboxIcon, badge: null },
    ],
  },
  {
    label: "Operations",
    items: [
      { name: "Projects", href: "/dashboard/projects", icon: FolderKanbanIcon, badge: null },
      { name: "Tasks", href: "/dashboard/tasks", icon: ClipboardListIcon, badge: null },
      { name: "Workflows", href: "/dashboard/workflows", icon: ZapIcon, badge: null },
      { name: "Automation", href: "/dashboard/automation", icon: ZapIcon, badge: null },
      { name: "Inventory", href: "/dashboard/inventory", icon: FolderKanbanIcon, badge: null },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { name: "Analytics", href: "/dashboard/analytics", icon: BarChartIcon, badge: null },
      { name: "Audit Logs", href: "/dashboard/audit", icon: ClipboardListIcon, badge: null },
    ],
  },
  {
    label: "Administration",
    items: [
      { name: "Integrations", href: "/dashboard/integrations", icon: ZapIcon, badge: null },
      { name: "Settings", href: "/dashboard/settings", icon: SettingsIcon, badge: null },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const orgName = (session?.user as { orgName?: string } | undefined)?.orgName || "Workspace";

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-header">
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", color: "inherit", textDecoration: "none", minWidth: 0 }}>
          <div className="sidebar-logo" style={{ background: "transparent", border: "1px solid var(--color-surface-border)", borderRadius: 6 }}>
            <AxioraLogoIcon size={18} color="var(--color-brand-primary)" strokeWidth={1.8} />
          </div>
          <div style={{ minWidth: 0 }}>
            <span className="sidebar-brand" style={{ display: "block", lineHeight: 1.1, fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 400 }}>Axiora</span>
            {!collapsed && (
              <span style={{ fontSize: "0.7rem", color: "var(--color-text-tertiary)", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {orgName}
              </span>
            )}
          </div>
        </Link>

        {onMobileClose && (
          <button
            className="sidebar-mobile-close"
            onClick={onMobileClose}
            aria-label="Close menu"
          >
            <XIcon size={20} />
          </button>
        )}
      </div>

      <nav className="sidebar-nav" aria-label="Workspace navigation">
        {navSections.map((section) => (
          <div className="sidebar-section" key={section.label}>
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-link ${isActive ? "active" : ""}`}
                  onClick={onMobileClose}
                >
                  <span className="sidebar-link-icon">
                    <Icon size={16} strokeWidth={1.5} color={isActive ? "var(--color-brand-primary)" : "currentColor"} />
                  </span>
                  <span className="sidebar-link-text">{item.name}</span>
                  {item.badge && (
                    <span className="sidebar-link-badge">{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-collapse-btn" onClick={onToggle} aria-label="Toggle Sidebar">
          {collapsed ? <ChevronRightIcon size={18} /> : <ChevronLeftIcon size={18} />}
        </button>
      </div>
    </aside>
  );
}
