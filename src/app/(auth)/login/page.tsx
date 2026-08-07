"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { AxioraLogoIcon } from "@/components/ui/icons";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password.");
        setLoading(false);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("An error occurred during authentication.");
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

          <h1 className="auth-heading">Sign in to Axiora</h1>
          <p className="auth-subheading">
            Enter your credentials to access your Business Operating System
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
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Work Email
              </label>
              <input
                className="form-input"
                id="login-email"
                name="email"
                type="email"
                placeholder="ariyo@haftech.com"
                defaultValue="ariyo@haftech.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <input
                className="form-input"
                id="login-password"
                name="password"
                type="password"
                placeholder="••••••••"
                defaultValue="password123"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="form-row">
              <label className="form-checkbox">
                <input type="checkbox" id="remember-me" defaultChecked />
                Remember session
              </label>
              <Link href="/forgot-password" className="form-link">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg btn-full"
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <div className="auth-divider">or authenticate with</div>

            <div className="auth-social-row">
              <button type="button" className="auth-social-btn">
                <span>Google Workspace</span>
              </button>
              <button type="button" className="auth-social-btn">
                <span>Microsoft Entra</span>
              </button>
            </div>
          </form>
        </div>

        <p className="auth-footer">
          Don&apos;t have an organization workspace?{" "}
          <Link href="/register" className="form-link">
            Create workspace
          </Link>
        </p>
      </div>
    </div>
  );
}
