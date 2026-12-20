import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export const metadata: Metadata = {
  title: "About | Axiora",
  description: "About Axiora and our approach to unified business operations.",
};

export default function AboutPage() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />
      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap" style={{ maxWidth: "68ch" }}>
            <div className="ax-kicker">ABOUT AXIORA</div>
            <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.5vw, 4rem)" }}>
              Software built for operational coherence.
            </h1>
            <p className="ax-prose" style={{ marginTop: 24 }}>
              Axiora was created around a straightforward observation: businesses do not fail from a lack of software. They slow down because their core systems do not share the same context.
            </p>
            <p className="ax-prose" style={{ marginTop: 16 }}>
              By uniting CRM, finance, HR, projects, inventory, support, and automation on a single organization data model, Axiora gives teams a calmer, more accurate operating environment augmented by AI that respects human oversight.
            </p>
            <div style={{ marginTop: 32 }}>
              <Link href="/product" className="ax-btn ax-btn-moss">
                Explore the platform
              </Link>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
