import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ProblemDiagram } from "@/components/marketing/ProblemDiagram";
import { PlatformBento } from "@/components/marketing/PlatformBento";
import { AiOversightFrame } from "@/components/marketing/AiOversightFrame";
import { AutomationFlowSvg } from "@/components/marketing/AutomationFlowSvg";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name} | The Business Operating System`,
  description: siteConfig.description,
};

const solutions = [
  {
    segment: "Startups",
    scenario:
      "Operate with a structured CRM, Stripe-ready invoicing, and project tracking from day one instead of assembling ten disconnected tools.",
  },
  {
    segment: "Agencies",
    scenario:
      "Connect client accounts directly to project milestones, task assignments, unified inbox threads, and recurring billing.",
  },
  {
    segment: "Service businesses",
    scenario:
      "Coordinate client scheduling, deliverables, and overdue-invoice follow-ups in one place so nothing slips between kickoff and payment.",
  },
  {
    segment: "Operations teams",
    scenario:
      "Monitor inventory thresholds, staff directories, event-driven workflows, and system audit logs from a single workspace.",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: siteConfig.description,
  };

  return (
    <div className="ax-editorial">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <MarketingNavbar />

      <main>
        {/* 1. Hero (~82vh, editorial photograph of team reviewing timeline at table) */}
        <section className="ax-hero-section">
          <div className="ax-wrap">
            <div className="ax-hero-grid">
              <div className="ax-hero-copy">
                <div className="ax-kicker ax-reveal">THE BUSINESS OPERATING SYSTEM</div>
                <h1 className="ax-display ax-reveal ax-reveal-delay-1">
                  Your entire business. One intelligent system.
                </h1>
                <p className="ax-prose ax-reveal ax-reveal-delay-2" style={{ marginTop: 20 }}>
                  Run customers, finances, people, projects, and operations from one connected workspace.
                  <span className="ax-hide-mobile"> Practical AI proposes actions under your approval.</span>
                </p>
                <div className="ax-hero-actions ax-reveal ax-reveal-delay-2">
                  <Link href="/register" className="ax-btn ax-btn-moss">
                    Get started
                  </Link>
                  <Link href="/product" className="ax-btn ax-btn-outline">
                    Explore the platform
                  </Link>
                </div>
              </div>

              <div className="ax-hero-media">
                <img
                  src="/media/section-people.jpg"
                  alt="Two team leads standing beside a table reviewing a project plan"
                  loading="eager"
                />
                <div className="ax-hero-scrim" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* 2. One-line Positioning Statement */}
        <section className="ax-statement-band">
          <div className="ax-wrap">
            <p className="ax-statement-text">
              One connected operating environment for customers, finance, people, projects, and execution.
            </p>
          </div>
        </section>

        {/* 3. The Problem: Editorial Split + SVG Topology Diagram */}
        <section className="ax-band-alt">
          <div className="ax-wrap">
            <div className="ax-split">
              <div>
                <div className="ax-kicker">THE FRAGMENTED STACK</div>
                <h2 className="ax-title-lg">
                  Your business shouldn&apos;t operate in disconnected pieces.
                </h2>
                <p className="ax-prose" style={{ marginTop: 18 }}>
                  Separate tools for CRM, invoicing, HR, and projects drop context at every handoff.
                </p>
                <p className="ax-prose ax-hide-mobile" style={{ marginTop: 14 }}>
                  Axiora stores every customer, invoice, task, employee, and conversation under one organization ledger, so every module reads and writes the same truth.
                </p>
              </div>

              <ProblemDiagram />
            </div>
          </div>
        </section>

        {/* 4. Platform: CSS-Built 12-Column Bento Composition */}
        <section className="ax-band-paper" id="platform">
          <div className="ax-wrap">
            <div style={{ maxWidth: "46ch", marginBottom: 40 }}>
              <div className="ax-kicker">THE PLATFORM</div>
              <h2 className="ax-title-lg">
                Eight operational modules built on one workspace.
              </h2>
            </div>

            <PlatformBento />
          </div>
        </section>

        {/* 5. Full-Bleed Still Band */}
        <section className="ax-fullbleed-band" aria-label="Financial oversight">
          <img
            src="/media/section-finance.jpg"
            alt="Executive reviewing and approving an invoice"
            loading="lazy"
          />
          <div className="ax-fullbleed-caption">
            <div className="ax-wrap">
              <div className="ax-mono" style={{ fontSize: "0.72rem", letterSpacing: "0.08em", marginBottom: 8 }}>
                FINANCE &amp; GOVERNANCE
              </div>
              <h2 className="ax-serif" style={{ fontSize: "clamp(1.65rem, 3vw, 2.5rem)", color: "#F6F3EC", maxWidth: "28ch" }}>
                Every invoice, payment, and approval recorded in one ledger.
              </h2>
            </div>
          </div>
        </section>

        {/* 6. Deep Ink AI Section */}
        <section className="ax-band-ink" id="ai">
          <div className="ax-wrap">
            <div className="ax-ai-split">
              <div>
                <div className="ax-kicker" style={{ color: "#C2502D" }}>
                  AI WITH HUMAN OVERSIGHT
                </div>
                <h2 className="ax-title-lg">
                  Intelligence built into the way your business works.
                </h2>
                <p className="ax-prose" style={{ marginTop: 18 }}>
                  Axiora queries live workspace records to surface overdue invoices and operational bottlenecks.
                </p>
                <p className="ax-prose ax-hide-mobile" style={{ marginTop: 14 }}>
                  Consequential actions, such as sending payment reminders or updating records, never execute silently. They queue for explicit human approval.
                </p>
              </div>

              <AiOversightFrame />
            </div>
          </div>
        </section>

        {/* 7. Automation: Horizontal SVG Flow */}
        <section className="ax-band-alt">
          <div className="ax-wrap">
            <div style={{ maxWidth: "48ch", marginBottom: 32 }}>
              <div className="ax-kicker">WORKFLOW AUTOMATION</div>
              <h2 className="ax-title-lg">Make routine work happen automatically.</h2>
              <p className="ax-prose ax-hide-mobile" style={{ marginTop: 14 }}>
                Connect workspace events like an overdue invoice, new customer registration, or low stock threshold to auditable notifications and follow-up actions.
              </p>
            </div>

            <AutomationFlowSvg />
          </div>
        </section>

        {/* 8. Full-Bleed Video Band */}
        <section className="ax-fullbleed-band" aria-label="Operations in motion">
          <video
            src="/media/band-operations.mp4"
            poster="/media/section-warehouse.jpg"
            preload="metadata"
            playsInline
            muted
            loop
            autoPlay
            aria-label="Operations staff scanning inventory package"
          />
          <div className="ax-fullbleed-caption">
            <div className="ax-wrap">
              <div className="ax-mono" style={{ fontSize: "0.72rem", letterSpacing: "0.08em", marginBottom: 8 }}>
                INVENTORY &amp; EXECUTION
              </div>
              <h2 className="ax-serif" style={{ fontSize: "clamp(1.65rem, 3vw, 2.5rem)", color: "#F6F3EC", maxWidth: "28ch" }}>
                Connect physical stock, delivery schedules, and billing in real time.
              </h2>
            </div>
          </div>
        </section>

        {/* 9. Solutions: Typographic List */}
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "44ch", marginBottom: 36 }}>
              <div className="ax-kicker">SOLUTIONS</div>
              <h2 className="ax-title-lg">Designed for how teams actually run.</h2>
            </div>

            <div className="ax-solutions-list">
              {solutions.map((item) => (
                <div key={item.segment} className="ax-solution-item">
                  <h3 className="ax-title-md" style={{ fontSize: "1.45rem" }}>
                    {item.segment}
                  </h3>
                  <p className="ax-prose">{item.scenario}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Security & Control */}
        <section className="ax-band-alt" id="security">
          <div className="ax-wrap">
            <div style={{ maxWidth: "48ch" }}>
              <div className="ax-kicker">SECURITY &amp; CONTROL</div>
              <h2 className="ax-title-lg">Governance built into the data model.</h2>
              <p className="ax-prose" style={{ marginTop: 14 }}>
                Every operational record in Axiora is scoped by organization, gated by role, and logged for review.
              </p>
            </div>

            <div className="ax-security-list">
              <div>
                <div className="ax-mono" style={{ fontSize: "0.75rem", color: "var(--moss)", marginBottom: 6 }}>
                  USER ROLES · OWNER / ADMIN / MEMBER / VIEWER
                </div>
                <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 6 }}>
                  Role-based workspace access
                </h3>
                <p className="ax-prose-sm">
                  User accounts carry explicit organization roles stored in PostgreSQL and attached to authenticated sessions.
                </p>
              </div>

              <div>
                <div className="ax-mono" style={{ fontSize: "0.75rem", color: "var(--moss)", marginBottom: 6 }}>
                  MULTI-TENANT ISOLATION · ORGID SCOPING
                </div>
                <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 6 }}>
                  Organization-level separation
                </h3>
                <p className="ax-prose-sm">
                  Customers, invoices, employees, projects, inventory, and AI conversations are partitioned by organization ID across API queries.
                </p>
              </div>

              <div>
                <div className="ax-mono" style={{ fontSize: "0.75rem", color: "var(--moss)", marginBottom: 6 }}>
                  APPROVAL GATE · /API/AI/APPROVE-ACTION
                </div>
                <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 6 }}>
                  Human approval for AI actions
                </h3>
                <p className="ax-prose-sm">
                  AI-suggested actions require explicit user confirmation before executing outbound communications or state changes.
                </p>
              </div>

              <div>
                <div className="ax-mono" style={{ fontSize: "0.75rem", color: "var(--moss)", marginBottom: 6 }}>
                  TRACEABILITY · AUDITLOG
                </div>
                <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 6 }}>
                  Operational audit trail
                </h3>
                <p className="ax-prose-sm">
                  System events, invoice settlements, and workflow executions are recorded with actor and timestamp visibility.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Final CTA */}
        <section className="ax-band-paper" style={{ borderBottom: "none", padding: "96px 0" }}>
          <div className="ax-wrap">
            <div style={{ maxWidth: "44ch" }}>
              <h2 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.8vw, 4.25rem)" }}>
                Bring your business into one system.
              </h2>
              <div style={{ marginTop: 28 }}>
                <Link href="/register" className="ax-btn ax-btn-moss">
                  Get started with Axiora
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
