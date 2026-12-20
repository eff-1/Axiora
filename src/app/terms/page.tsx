import type { Metadata } from "next";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service | Axiora",
  description: "Axiora Terms of Service for workspace organizations and users.",
};

export default function TermsPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />
      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap" style={{ maxWidth: "64ch" }}>
            <div className="ax-kicker">LEGAL</div>
            <h1 className="ax-title-lg" style={{ marginBottom: 24 }}>
              Terms of Service
            </h1>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <p className="ax-prose">
                By creating or accessing an Axiora workspace, you agree to use the platform in compliance with applicable laws and to safeguard your organization&apos;s credentials and role permissions.
              </p>
              <p className="ax-prose">
                Workspace administrators are responsible for managing user access, reviewing AI-proposed actions before approval, and maintaining accurate billing and customer records.
              </p>
              <p className="ax-prose">
                For support or legal inquiries, contact{" "}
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
