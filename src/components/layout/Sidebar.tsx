"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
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
  XIcon
} from "@/components/ui/icons";

const navSections = [
  {
    label: "Main",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: DashboardIcon, badge: null },
      { name: "AI Assistant", href: "/dashboard/ai", icon: SparklesIcon, badge: null },
    ],
  },
  {
    label: "Business",
    items: [
      { name: "Customers", href: "/dashboard/customers", icon: UsersIcon, badge: null },
      { name: "Calendar", href: "/dashboard/calendar", icon: CalendarIcon, badge: null },
      { name: "Invoices", href: "/dashboard/invoices", icon: FileTextIcon, badge: null },
      { name: "HR & Staff", href: "/dashboard/hr", icon: UsersIcon, badge: null },
      { name: "Inbox", href: "/dashboard/inbox", icon: InboxIcon, badge: "3" },
    ],
  },
  {
    label: "Operations",
    items: [
      { name: "Workflows", href: "/dashboard/workflows", icon: ZapIcon, badge: "NEW" },
      { name: "Automation", href: "/dashboard/automation", icon: ZapIcon, badge: null },
      { name: "Analytics", href: "/dashboard/analytics", icon: BarChartIcon, badge: null },
      { name: "Projects", href: "/dashboard/projects", icon: FolderKanbanIcon, badge: null },
      { name: "Tasks", href: "/dashboard/tasks", icon: ClipboardListIcon, badge: null },
      { name: "Inventory", href: "/dashboard/inventory", icon: FolderKanbanIcon, badge: null },
    ],
  },
  {
    label: "System",
    items: [
      { name: "Integrations", href: "/dashboard/integrations", icon: ZapIcon, badge: null },
      { name: "Settings", href: "/dashboard/settings", icon: SettingsIcon, badge: null },
      { name: "Audit Logs", href: "/dashboard/audit", icon: ClipboardListIcon, badge: null },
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

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <AxioraLogoIcon size={20} color="#020617" />
        </div>
        <span className="sidebar-brand">Axiora</span>

        {/* Mobile close button */}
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

      <nav className="sidebar-nav">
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
                    <Icon size={18} color={isActive ? "#00BFA6" : "currentColor"} />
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
