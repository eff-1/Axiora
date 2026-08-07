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
      // Call register API endpoint or server action
      const registerRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, company, email, password }),
      });

      const data = await registerRes.json();

      if (!registerRes.ok) {
        setError(data.error || "Failed to create account.");
        setLoading(false);
        return;
      }

      // Auto sign in after successful creation
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Account created! Please sign in manually.");
        setLoading(false);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-logo">
            <div className="auth-logo-icon">
              <AxioraLogoIcon size={24} color="#020617" />
            </div>
            <span className="auth-logo-text">Axiora</span>
          </div>

          <h1 className="auth-heading">Create your account</h1>
          <p className="auth-subheading">
            Start running your business on one intelligent platform
          </p>

          {error && (
            <div
              style={{
                padding: "var(--space-3)",
                borderRadius: "var(--radius-md)",
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#f87171",
                fontSize: "var(--text-xs)",
                marginBottom: "var(--space-4)",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
              <div className="form-group">
                <label className="form-label" htmlFor="register-first-name">
                  First name
                </label>
                <input
                  className="form-input"
                  id="register-first-name"
                  name="firstName"
                  type="text"
                  placeholder="Ariyo"
                  required
                  autoComplete="given-name"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-last-name">
                  Last name
                </label>
                <input
                  className="form-input"
                  id="register-last-name"
                  name="lastName"
                  type="text"
                  placeholder="Hafiz"
                  required
                  autoComplete="family-name"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-company">
                Company name
              </label>
              <input
                className="form-input"
                id="register-company"
                name="company"
                type="text"
                placeholder="HafTech"
                required
                autoComplete="organization"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-email">
                Work email
              </label>
              <input
                className="form-input"
                id="register-email"
                name="email"
                type="email"
                placeholder="you@company.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-password">
                Password
              </label>
              <input
                className="form-input"
                id="register-password"
                name="password"
                type="password"
                placeholder="Min. 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            <label className="form-checkbox">
              <input type="checkbox" id="terms" required />
              I agree to the Terms of Service and Privacy Policy
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg btn-full"
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

            <div className="auth-divider">or sign up with</div>

            <div className="auth-social-row">
              <button type="button" className="auth-social-btn">
                <span>Google</span>
              </button>
              <button type="button" className="auth-social-btn">
                <span>Microsoft</span>
              </button>
            </div>
          </form>
        </div>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link href="/login" className="form-link">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
