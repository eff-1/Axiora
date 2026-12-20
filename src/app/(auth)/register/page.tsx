"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { AxioraLogoIcon } from "@/components/ui/icons";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const company = formData.get("company") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const registerRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          company: company.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await registerRes.json();

      if (!registerRes.ok) {
        setError(data.error || "Failed to create account.");
        setLoading(false);
        return;
      }

      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Account created. Please sign in manually.");
        setLoading(false);
      } else {
        router.push("/onboarding");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  }

  return (
    <div className="ax-editorial ax-auth-page">
      <header className="ax-auth-header">
        <Link href="/" className="ax-wordmark">
          <AxioraLogoIcon size={22} color="#2F4A3A" strokeWidth={1.8} />
          <span className="ax-wordmark-text">Axiora</span>
        </Link>
        <Link href="/login" className="ax-btn ax-btn-outline" style={{ minHeight: 38, padding: "0 14px" }}>
          Sign in
        </Link>
      </header>

      <main className="ax-auth-body">
        <div className="ax-auth-box" style={{ maxWidth: 480 }}>
          <h1 className="ax-title-md" style={{ fontSize: "1.75rem" }}>
            Create your workspace
          </h1>
          <p className="ax-prose-sm" style={{ marginTop: 6, marginBottom: 24 }}>
            Provision an organization workspace for your team.
          </p>

          {error && (
            <div
              role="alert"
              style={{
                padding: "10px 12px",
                borderRadius: 6,
                background: "#F7EAE5",
                border: "1px solid #DFB9AC",
                color: "#A53E1E",
                fontSize: "0.8125rem",
                marginBottom: 18,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
              <div className="ax-field">
                <label className="ax-field-label" htmlFor="register-first-name">
                  First name
                </label>
                <input
                  className="ax-field-input"
                  id="register-first-name"
                  name="firstName"
                  type="text"
                  placeholder="First name"
                  required
                  autoComplete="given-name"
                />
              </div>
              <div className="ax-field">
                <label className="ax-field-label" htmlFor="register-last-name">
                  Last name
                </label>
                <input
                  className="ax-field-input"
                  id="register-last-name"
                  name="lastName"
                  type="text"
                  placeholder="Last name"
                  required
                  autoComplete="family-name"
                />
              </div>
            </div>

            <div className="ax-field">
              <label className="ax-field-label" htmlFor="register-company">
                Organization name
              </label>
              <input
                className="ax-field-input"
                id="register-company"
                name="company"
                type="text"
                placeholder="Your company"
                required
                autoComplete="organization"
              />
            </div>

            <div className="ax-field">
              <label className="ax-field-label" htmlFor="register-email">
                Work email
              </label>
              <input
                className="ax-field-input"
                id="register-email"
                name="email"
                type="email"
                placeholder="you@company.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="ax-field">
              <label className="ax-field-label" htmlFor="register-password">
                Password
              </label>
              <input
                className="ax-field-input"
                id="register-password"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 22 }}>
              <input type="checkbox" id="terms" required style={{ marginTop: 4, accentColor: "#2F4A3A" }} />
              <label htmlFor="terms" style={{ fontSize: "0.8rem", color: "#5B574D", lineHeight: 1.45 }}>
                I agree to the{" "}
                <Link href="/terms" style={{ color: "#2F4A3A", fontWeight: 500 }}>
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" style={{ color: "#2F4A3A", fontWeight: 500 }}>
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ax-btn ax-btn-moss"
              style={{ width: "100%", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Creating workspace..." : "Create workspace"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: "0.8125rem", color: "#5B574D", marginTop: 22 }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#2F4A3A", fontWeight: 500 }}>
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
