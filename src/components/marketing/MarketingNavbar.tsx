"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { AxioraLogoIcon, MenuIcon, XIcon } from "@/components/ui/icons";

const productLinks = [
  { title: "Platform Overview", desc: "How every operational module shares one data model", href: "/product" },
  { title: "CRM & Customers", desc: "Accounts, pipeline status, and lifetime value", href: "/product#crm" },
  { title: "Finance & Invoicing", desc: "Invoices, receivables, and Stripe settlement", href: "/product#finance" },
  { title: "HR & Staff", desc: "Employee directory, departments, and roles", href: "/product#hr" },
  { title: "Projects & Tasks", desc: "Deliverables, assignments, and schedules", href: "/product#projects" },
  { title: "Inventory", desc: "Stock levels, SKUs, and reorder thresholds", href: "/product#inventory" },
  { title: "Support Inbox", desc: "Customer threads with billing and CRM context", href: "/product#support" },
  { title: "Automation & Analytics", desc: "Event-driven workflows and live reporting", href: "/product#automation" },
];

export function MarketingNavbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="ax-header">
      <div className="ax-wrap">
        <div className="ax-header-inner">
          <Link href="/" className="ax-wordmark" aria-label="Axiora home">
            <AxioraLogoIcon size={24} color="#2F4A3A" strokeWidth={1.8} />
            <span className="ax-wordmark-text">Axiora</span>
          </Link>

          <nav className="ax-nav-center" aria-label="Primary">
            <div className="ax-mega-wrap" ref={megaRef}>
              <button
                type="button"
                className={`ax-nav-item ${pathname.startsWith("/product") ? "active" : ""}`}
                onClick={() => setMegaOpen((v) => !v)}
                aria-expanded={megaOpen}
              >
                Product
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {megaOpen && (
                <div className="ax-mega-menu" role="menu">
                  {productLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="ax-mega-link"
                      role="menuitem"
                      onClick={() => setMegaOpen(false)}
                    >
                      <div className="ax-mega-title">{item.title}</div>
                      <div className="ax-mega-desc">{item.desc}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/solutions" className={`ax-nav-item ${pathname.startsWith("/solutions") ? "active" : ""}`}>
              Solutions
            </Link>
            <Link href="/ai" className={`ax-nav-item ${pathname.startsWith("/ai") ? "active" : ""}`}>
              AI
            </Link>
            <Link href="/pricing" className={`ax-nav-item ${pathname.startsWith("/pricing") ? "active" : ""}`}>
              Pricing
            </Link>
            <Link href="/docs" className={`ax-nav-item ${pathname.startsWith("/docs") ? "active" : ""}`}>
              Resources
            </Link>
          </nav>

          <div className="ax-header-right">
            {session?.user ? (
              <>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/register" })}
                  className="ax-nav-item"
                >
                  Sign out
                </button>
                <Link href="/dashboard" className="ax-btn ax-btn-moss">
                  Open workspace
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="ax-nav-item">
                  Sign in
                </Link>
                <Link href="/register" className="ax-btn ax-btn-moss">
                  Get started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="ax-mobile-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <XIcon size={18} strokeWidth={1.5} /> : <MenuIcon size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <div className={`ax-mobile-panel ${mobileOpen ? "open" : ""}`}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 }}>
          <Link href="/product" className="ax-nav-item">Product</Link>
          <Link href="/solutions" className="ax-nav-item">Solutions</Link>
          <Link href="/ai" className="ax-nav-item">AI</Link>
          <Link href="/pricing" className="ax-nav-item">Pricing</Link>
          <Link href="/docs" className="ax-nav-item">Resources</Link>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
          {session?.user ? (
            <>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/register" })}
                className="ax-btn ax-btn-outline"
              >
                Sign out
              </button>
              <Link href="/dashboard" className="ax-btn ax-btn-moss">Open workspace</Link>
            </>
          ) : (
            <>
              <Link href="/login" className="ax-btn ax-btn-outline">Sign in</Link>
              <Link href="/register" className="ax-btn ax-btn-moss">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
