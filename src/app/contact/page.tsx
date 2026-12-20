"use client";

import { useState } from "react";
import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { siteConfig } from "@/config/site";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="ax-editorial">
      <MarketingNavbar />
      <main>
        <section className="ax-band-paper">
          <div className="ax-wrap">
            <div className="ax-split" style={{ alignItems: "start" }}>
              <div>
                <div className="ax-kicker">CONTACT</div>
                <h1 className="ax-display" style={{ fontSize: "clamp(2.25rem, 4.2vw, 3.5rem)" }}>
                  Reach the Axiora team.
                </h1>
                <p className="ax-prose" style={{ marginTop: 18 }}>
                  For workspace onboarding, Stripe billing configuration, or technical support, send a note here or write directly to{" "}
                  <a href={`mailto:${siteConfig.supportEmail}`} className="ax-mono" style={{ color: "var(--moss)" }}>
                    {siteConfig.supportEmail}
                  </a>
                  .
                </p>
                <div className="ax-hero-actions">
                  <Link href="/register" className="ax-btn ax-btn-moss">
                    Create workspace
                  </Link>
                  <Link href="/docs" className="ax-btn ax-btn-outline">
                    Workspace guide
                  </Link>
                </div>
              </div>

              <div className="ax-auth-box" style={{ maxWidth: "100%" }}>
                {submitted ? (
                  <div>
                    <h2 className="ax-serif" style={{ fontSize: "1.35rem", marginBottom: 8 }}>
                      Message prepared
                    </h2>
                    <p className="ax-prose-sm">
                      Thank you, {name}. You can also send your inquiry directly to{" "}
                      <a
                        href={`mailto:${siteConfig.supportEmail}?subject=${encodeURIComponent(`Axiora Inquiry from ${name}`)}&body=${encodeURIComponent(message)}`}
                        style={{ color: "var(--moss)", fontWeight: 500 }}
                      >
                        {siteConfig.supportEmail}
                      </a>
                      .
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="ax-field">
                      <label className="ax-field-label" htmlFor="contact-name">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        className="ax-field-input"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                      />
                    </div>
                    <div className="ax-field">
                      <label className="ax-field-label" htmlFor="contact-email">
                        Work email
                      </label>
                      <input
                        id="contact-email"
                        className="ax-field-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                      />
                    </div>
                    <div className="ax-field">
                      <label className="ax-field-label" htmlFor="contact-message">
                        How can we help?
                      </label>
                      <textarea
                        id="contact-message"
                        className="ax-field-input"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us about your team and operational setup..."
                        style={{ minHeight: 110, resize: "vertical" }}
                      />
                    </div>
                    <button type="submit" className="ax-btn ax-btn-moss" style={{ width: "100%" }}>
                      Send message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
