import Link from "next/link";
import { AxioraLogoIcon } from "@/components/ui/icons";

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="ax-footer">
      <div className="ax-wrap">
        <div className="ax-footer-grid">
          <div>
            <Link href="/" className="ax-wordmark" style={{ marginBottom: 14 }}>
              <AxioraLogoIcon size={22} color="#2F4A3A" strokeWidth={1.8} />
              <span className="ax-wordmark-text">Axiora</span>
            </Link>
            <p className="ax-prose-sm" style={{ marginTop: 14, maxWidth: "30ch" }}>
              The Business Operating System. Customers, finance, people, projects, and operational intelligence in one connected workspace.
            </p>
          </div>

          <div>
            <div className="ax-footer-heading">Product</div>
            <ul className="ax-footer-list">
              <li><Link href="/product">Overview</Link></li>
              <li><Link href="/product#crm">CRM</Link></li>
              <li><Link href="/product#finance">Finance</Link></li>
              <li><Link href="/product#hr">HR &amp; Staff</Link></li>
              <li><Link href="/product#projects">Projects</Link></li>
              <li><Link href="/product#automation">Automation</Link></li>
            </ul>
          </div>

          <div>
            <div className="ax-footer-heading">Company</div>
            <ul className="ax-footer-list">
              <li><Link href="/about">About</Link></li>
              <li><Link href="/solutions">Solutions</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <div className="ax-footer-heading">Resources</div>
            <ul className="ax-footer-list">
              <li><Link href="/docs">Documentation</Link></li>
              <li><Link href="/#security">Security &amp; Control</Link></li>
              <li><Link href="/login">Sign in</Link></li>
              <li><Link href="/register">Get started</Link></li>
            </ul>
          </div>

          <div>
            <div className="ax-footer-heading">Legal</div>
            <ul className="ax-footer-list">
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="ax-footer-bottom">
          <span>&copy; {year} Axiora. All rights reserved.</span>
          <span className="ax-mono" style={{ fontSize: "0.75rem" }}>
            F6F3EC · BUSINESS OPERATING SYSTEM
          </span>
        </div>
      </div>
    </footer>
  );
}
