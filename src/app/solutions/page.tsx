import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export const metadata: Metadata = {
  title: "Solutions | Axiora",
  description: "How startups, agencies, service businesses, and operations teams run on Axiora.",
};

const segments = [
  {
    name: "Startups",
    headline: "One operating system from day one.",
    copy: "Early-stage teams often accumulate separate tools for CRM, invoicing, and task tracking before they have dedicated operations staff. Axiora consolidates those workflows into one workspace with clear receivables and project visibility.",
  },
  {
    name: "Agencies",
    headline: "Keep client accounts, delivery, and billing in sync.",
    copy: "Every client record in Axiora connects directly to their project milestones, Unified Inbox threads, and issued invoices, eliminating the gap between account management and finance.",
  },
  {
    name: "Service businesses",
    headline: "Stay ahead of scheduling and receivables.",
    copy: "Coordinate appointments on the workspace calendar, track work in progress, and let AI Finance surface overdue invoices with draft follow-ups ready for your approval.",
  },
  {
    name: "Operations teams",
    headline: "Auditability, inventory, and automation together.",
    copy: "Monitor stock thresholds, manage staff directories and role permissions, and automate routine workspace notifications with full audit trail visibility.",
  },
];

export default function SolutionsPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />

      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "56ch" }}>
              <div className="ax-kicker">SOLUTIONS</div>
              <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.8vw, 4.25rem)" }}>
                Built for teams that value operational clarity.
              </h1>
              <p className="ax-prose" style={{ marginTop: 20 }}>
                Practical workflows for growing organizations that want one coherent workspace rather than a patchwork of point tools.
              </p>
            </div>
          </div>
        </section>

        <section className="ax-band-alt">
          <div className="ax-wrap">
            <div className="ax-solutions-list">
              {segments.map((seg) => (
                <div key={seg.name} className="ax-solution-item">
                  <div>
                    <div className="ax-mono" style={{ fontSize: "0.75rem", color: "var(--moss)", marginBottom: 6 }}>
                      ENVIRONMENT
                    </div>
                    <h2 className="ax-title-md" style={{ fontSize: "1.5rem" }}>
                      {seg.name}
                    </h2>
                  </div>
                  <div>
                    <h3 className="ax-serif" style={{ fontSize: "1.35rem", marginBottom: 8 }}>
                      {seg.headline}
                    </h3>
                    <p className="ax-prose">{seg.copy}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 48 }}>
              <Link href="/register" className="ax-btn ax-btn-moss">
                Create your workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
