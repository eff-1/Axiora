import type { Metadata } from "next";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy | Axiora",
  description: "Axiora Privacy Policy and workspace data handling.",
};

export default function PrivacyPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />
      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap" style={{ maxWidth: "64ch" }}>
            <div className="ax-kicker">LEGAL</div>
            <h1 className="ax-title-lg" style={{ marginBottom: 24 }}>
              Privacy Policy
            </h1>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <p className="ax-prose">
                Axiora processes workspace data, including customer records, invoices, staff profiles, projects, and operational logs, solely to operate your organization&apos;s workspace.
              </p>
              <p className="ax-prose">
                Each organization&apos;s records are isolated by organization tenant identifiers and protected by authenticated user sessions and role-based permissions.
              </p>
              <p className="ax-prose">
                For questions regarding data handling or account removal, contact{" "}
                <span className="ax-mono" style={{ color: "var(--ink)" }}>{siteConfig.supportEmail}</span>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
