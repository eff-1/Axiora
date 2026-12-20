import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export const metadata: Metadata = {
  title: "Pricing & Launch Access | Axiora",
  description: "Launch access details, included modules, and frequently asked questions for Axiora.",
};

const included = [
  "Multi-tenant organization workspace with Owner, Admin, Member, and Viewer roles",
  "CRM & Customer Directory with status segmentation and lifetime value tracking",
  "Finance & Invoicing with Stripe Checkout integration and webhook settlement",
  "HR & Staff directory, Projects & Tasks, Calendar, and Inventory management",
  "Unified Support Inbox and Event-driven Workflow Automation",
  "Role-scoped AI Assistant with human approval gate on all write actions",
];

const faqs = [
  {
    q: "How do I start using Axiora today?",
    a: "Create an organization workspace at /register. Your account is provisioned immediately with Owner permissions and an empty, honest workspace ready for your data.",
  },
  {
    q: "Are there per-module add-ons or separate subscriptions?",
    a: "No. During Launch Access, all eight operational modules and the AI Assistant are included inside one workspace.",
  },
  {
    q: "Can we restrict financial data to specific team members?",
    a: "Yes. Invoices, revenue analytics, and financial AI tools are restricted to Admin and Owner roles.",
  },
  {
    q: "Does the AI Assistant modify records automatically?",
    a: "No. Read tools query your organization's live data, while any write operation (email, customer creation, task creation, invoice update) produces a proposal card that waits for explicit human approval.",
  },
  {
    q: "How does online invoice payment work?",
    a: "When Stripe keys are configured for your workspace, you can generate a Stripe Checkout link from any pending invoice. Settled payments update the invoice status and customer LTV automatically.",
  },
  {
    q: "How do we request guided onboarding?",
    a: "Use the Contact page to reach our team for multi-department rollout planning or environment setup.",
  },
];

export default function PricingPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />

      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "56ch" }}>
              <div className="ax-kicker">LAUNCH ACCESS</div>
              <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.8vw, 4.25rem)" }}>
                One complete workspace during launch.
              </h1>
              <p className="ax-prose" style={{ marginTop: 20 }}>
                Axiora is currently in Launch Access. Provision a full organization workspace with every operational module included, or contact our team for guided deployment.
              </p>
              <div className="ax-hero-actions">
                <Link href="/register" className="ax-btn ax-btn-moss">
                  Get started
                </Link>
                <Link href="/contact" className="ax-btn ax-btn-outline">
                  Contact team
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="ax-band-alt">
          <div className="ax-wrap">
            <div className="ax-split" style={{ alignItems: "start" }}>
              <div>
                <div className="ax-kicker">INCLUDED IN EVERY WORKSPACE</div>
                <h2 className="ax-title-lg">Everything required to run operations.</h2>
              </div>
              <div style={{ borderTop: "1px solid var(--border)" }}>
                {included.map((item) => (
                  <div
                    key={item}
                    style={{
                      padding: "16px 0",
                      borderBottom: "1px solid var(--border)",
                      fontSize: "0.95rem",
                      color: "var(--ink)",
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "46ch", marginBottom: 40 }}>
              <div className="ax-kicker">FREQUENTLY ASKED QUESTIONS</div>
              <h2 className="ax-title-lg">Common questions.</h2>
            </div>

            <div className="ax-solutions-list">
              {faqs.map((f) => (
                <div key={f.q} className="ax-solution-item">
                  <h3 className="ax-serif" style={{ fontSize: "1.2rem" }}>
                    {f.q}
                  </h3>
                  <p className="ax-prose">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
