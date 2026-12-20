import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export default function NotFound() {
  return (
    <div className="ax-editorial">
      <MarketingNavbar />
      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap" style={{ maxWidth: "56ch" }}>
            <div className="ax-kicker">404 · PAGE NOT FOUND</div>
            <h1 className="ax-display" style={{ fontSize: "clamp(2.5rem, 4.5vw, 3.75rem)" }}>
              This page does not exist.
            </h1>
            <p className="ax-prose" style={{ marginTop: 18 }}>
              The route you requested could not be found. Return to the home page or open your workspace.
            </p>
            <div className="ax-hero-actions">
              <Link href="/" className="ax-btn ax-btn-moss">
                Back to home
              </Link>
              <Link href="/dashboard" className="ax-btn ax-btn-outline">
                Open workspace
              </Link>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
