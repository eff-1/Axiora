"use client";

import Link from "next/link";
import { useState } from "react";
import { AxioraLogoIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="ax-editorial ax-auth-page">
      <header className="ax-auth-header">
        <Link href="/" className="ax-wordmark">
          <AxioraLogoIcon size={22} color="#2F4A3A" strokeWidth={1.8} />
          <span className="ax-wordmark-text">Axiora</span>
        </Link>
        <Link href="/login" className="ax-btn ax-btn-outline" style={{ minHeight: 38, padding: "0 14px" }}>
          Back to sign in
        </Link>
      </header>

      <main className="ax-auth-body">
        <div className="ax-auth-box">
          <h1 className="ax-title-md" style={{ fontSize: "1.75rem" }}>
            Reset your password
          </h1>
          <p className="ax-prose-sm" style={{ marginTop: 6, marginBottom: 24 }}>
            Enter your work email to request a credential reset.
          </p>

          {submitted ? (
            <div
              style={{
                padding: 16,
                borderRadius: 6,
                background: "#EAECE6",
                border: "1px solid #C4CEC6",
                color: "#2F4A3A",
                fontSize: "0.875rem",
                lineHeight: 1.55,
              }}
            >
              If an account exists for <strong>{email}</strong>, contact your workspace administrator or{" "}
              <span className="ax-mono">{siteConfig.supportEmail}</span> to complete a password reset.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="ax-field">
                <label className="ax-field-label" htmlFor="reset-email">
                  Work email
                </label>
                <input
                  className="ax-field-input"
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                />
              </div>

              <button type="submit" className="ax-btn ax-btn-moss" style={{ width: "100%" }}>
                Request reset
              </button>
            </form>
          )}

          <p style={{ textAlign: "center", fontSize: "0.8125rem", color: "#5B574D", marginTop: 22 }}>
            Remember your password?{" "}
            <Link href="/login" style={{ color: "#2F4A3A", fontWeight: 500 }}>
              Back to sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
