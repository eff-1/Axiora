import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export const metadata: Metadata = {
  title: "Documentation & Resources | Axiora",
  description: "Getting started with your Axiora workspace, modules, roles, and AI approval controls.",
};

const guides = [
  {
    title: "Workspace setup & organization onboarding",
    body: "Register an account at /register to provision a new Organization tenant with Owner permissions. Additional team members inherit role-based access (OWNER, ADMIN, MEMBER, VIEWER).",
  },
  {
    title: "CRM & Finance integration",
    body: "Customers created in CRM link directly to Invoices. Recording a payment or completing a Stripe Checkout session automatically updates invoice status, customer lifetime value, and audit logs.",
  },
  {
    title: "AI Assistant & human approval",
    body: "The AI Assistant reads workspace context across customers, invoices, and projects. Any consequential action is routed through /api/ai/approve-action and waits for explicit user confirmation.",
  },
  {
    title: "Keyboard navigation",
    body: "Inside the authenticated workspace, press Cmd+K (or Ctrl+K) to open the global command palette and jump directly to any module.",
  },
];

export default function DocsPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />
      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div style={{ maxWidth: "56ch", marginBottom: 48 }}>
              <div className="ax-kicker">RESOURCES &amp; DOCUMENTATION</div>
              <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.5vw, 4rem)" }}>
                Workspace guide.
              </h1>
              <p className="ax-prose" style={{ marginTop: 18 }}>
                Core concepts for operating your organization inside Axiora.
              </p>
            </div>

            <div className="ax-solutions-list">
              {guides.map((g) => (
                <div key={g.title} className="ax-solution-item">
                  <h2 className="ax-title-md" style={{ fontSize: "1.3rem" }}>
                    {g.title}
                  </h2>
                  <p className="ax-prose">{g.body}</p>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 40, display: "flex", gap: 12 }}>
              <Link href="/register" className="ax-btn ax-btn-moss">
                Create workspace
              </Link>
              <Link href="/contact" className="ax-btn ax-btn-outline">
                Contact support
              </Link>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
