import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export const metadata: Metadata = {
  title: "AI Intelligence | Axiora",
  description: "How Axiora AI works: workspace-grounded read tools, role permissions, and human approval controls.",
};

export default function AiOverviewPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />

      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "56ch" }}>
              <div className="ax-kicker">AI ARCHITECTURE</div>
              <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.8vw, 4.25rem)" }}>
                Grounded in your records. Governed by your approval.
              </h1>
              <p className="ax-prose" style={{ marginTop: 20 }}>
                Axiora&apos;s AI Assistant is not a detached chat window. It executes read tools scoped to your organization and user role, and routes every write proposal through an explicit approval gate.
              </p>
              <div className="ax-hero-actions">
                <Link href="/register" className="ax-btn ax-btn-moss">
                  Try in workspace
                </Link>
                <Link href="/docs" className="ax-btn ax-btn-outline">
                  Read workspace guide
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="ax-band-alt">
          <div className="ax-wrap">
            <div className="ax-solutions-list">
              <div className="ax-solution-item">
                <h2 className="ax-title-md" style={{ fontSize: "1.4rem" }}>
                  What it can do
                </h2>
                <p className="ax-prose">
                  Query live CRM accounts, pending and overdue invoices, project task status, inventory levels, calendar events, and support inbox threads, and cite which module each figure came from.
                </p>
              </div>

              <div className="ax-solution-item">
                <h2 className="ax-title-md" style={{ fontSize: "1.4rem" }}>
                  How approvals work
                </h2>
                <p className="ax-prose">
                  When you ask the assistant to draft an email, create a customer, add a task, schedule an event, or update an invoice, it returns a structured proposal card. Nothing executes until you click Approve.
                </p>
              </div>

              <div className="ax-solution-item">
                <h2 className="ax-title-md" style={{ fontSize: "1.4rem" }}>
                  What it will not do
                </h2>
                <p className="ax-prose">
                  It does not invent metrics when your workspace is empty, bypass role permissions (such as exposing finance tools to non-admin roles), or execute silent background mutations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
