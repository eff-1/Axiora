import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export const metadata: Metadata = {
  title: "Product | Axiora",
  description:
    "Explore the modules inside Axiora: CRM, Finance & Invoicing, HR & Staff, Projects, Inventory, Support Inbox, Automation, and Analytics.",
};

const modules = [
  {
    id: "crm",
    code: "01 · CRM",
    name: "Customers & CRM",
    description:
      "Maintain a unified directory of leads and active accounts with lifetime value, contact details, and linked invoices and conversations.",
    detail: "Status segmentation (LEAD, ACTIVE, INACTIVE, CHURNED) with live LTV updates on payment settlement.",
  },
  {
    id: "finance",
    code: "02 · FINANCE",
    name: "Finance & Invoicing",
    description:
      "Create customer invoices, track pending and overdue receivables, and collect payments online with Stripe Checkout.",
    detail: "Webhook settlement updates invoice status, increments customer LTV, and sends payment receipts.",
  },
  {
    id: "hr",
    code: "03 · HR",
    name: "HR & Staff Directory",
    description:
      "Manage employee records, departments, titles, and workspace role assignments from one structured directory.",
    detail: "Connected to organization roles (OWNER, ADMIN, MEMBER, VIEWER) and task assignments.",
  },
  {
    id: "projects",
    code: "04 · PROJECTS",
    name: "Projects & Tasks",
    description:
      "Track active client and internal projects alongside individual tasks, deadlines, and completion progress.",
    detail: "Real-time task status counts feed directly into executive analytics and AI operational briefings.",
  },
  {
    id: "inventory",
    code: "05 · INVENTORY",
    name: "Inventory Management",
    description:
      "Track SKUs, stock quantities, unit pricing, and reorder thresholds inside the same workspace as your orders.",
    detail: "Low-stock visibility prevents fulfillment bottlenecks before they impact customer delivery.",
  },
  {
    id: "support",
    code: "06 · SUPPORT",
    name: "Unified Support Inbox",
    description:
      "Manage customer conversations with full CRM and billing context right beside each message thread.",
    detail: "AI Support can draft replies grounded in actual customer records, pending human review.",
  },
  {
    id: "automation",
    code: "07 · AUTOMATION",
    name: "Workflows & Automation",
    description:
      "Connect operational events across modules to automated notifications, follow-ups, and multi-step sequences.",
    detail: "Every execution is logged in the organization audit trail with actor and timestamp.",
  },
  {
    id: "analytics",
    code: "08 · ANALYTICS",
    name: "Analytics & AI Intelligence",
    description:
      "Inspect collected revenue, outstanding receivables, customer retention, and task completion alongside AI recommendations.",
    detail: "Backed by live PostgreSQL aggregations in /api/analytics/summary.",
  },
];

export default function ProductPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />

      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "56ch" }}>
              <div className="ax-kicker">PLATFORM ARCHITECTURE</div>
              <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.8vw, 4.25rem)" }}>
                Eight operational modules on one shared ledger.
              </h1>
              <p className="ax-prose" style={{ marginTop: 20 }}>
                Instead of stitching together separate SaaS subscriptions, Axiora gives every department access to the same organization data model.
              </p>
              <div className="ax-hero-actions">
                <Link href="/register" className="ax-btn ax-btn-moss">
                  Get started
                </Link>
                <Link href="/solutions" className="ax-btn ax-btn-outline">
                  See solutions
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="ax-band-alt">
          <div className="ax-wrap">
            <div className="ax-solutions-list">
              {modules.map((mod) => (
                <article key={mod.id} id={mod.id} className="ax-solution-item">
                  <div>
                    <div className="ax-mono" style={{ fontSize: "0.75rem", color: "var(--moss)", marginBottom: 6 }}>
                      {mod.code}
                    </div>
                    <h2 className="ax-title-md" style={{ fontSize: "1.5rem" }}>
                      {mod.name}
                    </h2>
                  </div>
                  <div>
                    <p className="ax-prose">{mod.description}</p>
                    <p className="ax-mono" style={{ fontSize: "0.8rem", color: "var(--ink-secondary)", marginTop: 10 }}>
                      {mod.detail}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
