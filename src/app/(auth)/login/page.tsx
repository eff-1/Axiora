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
    <div className="ax-editorial ax-auth-page">
      <header className="ax-auth-header">
        <Link href="/" className="ax-wordmark">
          <AxioraLogoIcon size={22} color="#2F4A3A" strokeWidth={1.8} />
          <span className="ax-wordmark-text">Axiora</span>
        </Link>
        <Link href="/register" className="ax-btn ax-btn-outline" style={{ minHeight: 38, padding: "0 14px" }}>
          Get started
        </Link>
      </header>

      <main className="ax-auth-body">
        <div className="ax-auth-box">
          <h1 className="ax-title-md" style={{ fontSize: "1.75rem" }}>
            Sign in to Axiora
          </h1>
          <p className="ax-prose-sm" style={{ marginTop: 6, marginBottom: 24 }}>
            Enter your work credentials to access your organization workspace.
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
            <div className="ax-field">
              <label className="ax-field-label" htmlFor="login-email">
                Work email
              </label>
              <input
                className="ax-field-input"
                id="login-email"
                name="email"
                type="email"
                placeholder="name@company.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="ax-field">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label className="ax-field-label" htmlFor="login-password">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  style={{ fontSize: "0.78rem", color: "#2F4A3A", fontWeight: 500 }}
                >
                  Forgot password?
                </Link>
              </div>
              <input
                className="ax-field-input"
                id="login-password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22 }}>
              <input type="checkbox" id="remember-me" defaultChecked style={{ accentColor: "#2F4A3A" }} />
              <label htmlFor="remember-me" style={{ fontSize: "0.8125rem", color: "#5B574D", cursor: "pointer" }}>
                Keep me signed in on this device
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ax-btn ax-btn-moss"
              style={{ width: "100%", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: "0.8125rem", color: "#5B574D", marginTop: 22 }}>
            Need a workspace?{" "}
            <Link href="/register" style={{ color: "#2F4A3A", fontWeight: 500 }}>
              Create organization
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
