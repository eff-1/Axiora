"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AxioraLogoIcon } from "@/components/ui/icons";

const BUSINESS_TYPES = [
  "Software & Technology",
  "Agency & Creative Studio",
  "Consulting & Professional Services",
  "Retail & E-commerce",
  "Logistics & Operations",
  "Healthcare & Wellness",
  "Finance & Legal",
  "Other",
];

const CURRENCIES = ["USD", "EUR", "GBP", "NGN", "CAD", "AUD", "ZAR", "KES"];

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("UTC");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setTimezone(detected);
    } catch {
      // keep UTC fallback
    }

    fetch("/api/onboarding")
      .then((res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.success && data.organization) {
          setName(data.organization.name || "");
          setIndustry(data.organization.industry || "");
          if (data.organization.currency) setCurrency(data.organization.currency);
          if (data.organization.timezone) setTimezone(data.organization.timezone);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Organization name is required.");
      return;
    }
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          industry: industry.trim(),
          currency,
          timezone: timezone.trim() || "UTC",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save workspace details.");
        setSaving(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Connection error while saving workspace setup.");
      setSaving(false);
    }
  }

  return (
    <div className="ax-editorial ax-auth-page">
      <header className="ax-auth-header">
        <Link href="/" className="ax-wordmark">
          <AxioraLogoIcon size={22} color="#2F4A3A" strokeWidth={1.8} />
          <span className="ax-wordmark-text">Axiora</span>
        </Link>
        <Link href="/dashboard" className="ax-btn ax-btn-outline" style={{ minHeight: 38, padding: "0 14px" }}>
          Skip for now
        </Link>
      </header>

      <main className="ax-auth-body">
        <div className="ax-auth-box" style={{ maxWidth: 480 }}>
          <div className="ax-kicker" style={{ marginBottom: 8 }}>
            WORKSPACE SETUP
          </div>
          <h1 className="ax-title-md" style={{ fontSize: "1.75rem" }}>
            Configure your workspace
          </h1>
          <p className="ax-prose-sm" style={{ marginTop: 6, marginBottom: 24 }}>
            Confirm your organization details so invoices, dates, and records match your business.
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

          {loading ? (
            <p className="ax-prose-sm">Loading workspace...</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="ax-field">
                <label className="ax-field-label" htmlFor="onboard-name">
                  Organization name
                </label>
                <input
                  className="ax-field-input"
                  id="onboard-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your company"
                  required
                />
              </div>

              <div className="ax-field">
                <label className="ax-field-label" htmlFor="onboard-industry">
                  Business type
                </label>
                <select
                  className="ax-field-input"
                  id="onboard-industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                >
                  <option value="">Select business type</option>
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                <div className="ax-field">
                  <label className="ax-field-label" htmlFor="onboard-currency">
                    Base currency
                  </label>
                  <select
                    className="ax-field-input"
                    id="onboard-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    {CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ax-field">
                  <label className="ax-field-label" htmlFor="onboard-timezone">
                    Timezone
                  </label>
                  <input
                    className="ax-field-input"
                    id="onboard-timezone"
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    placeholder="UTC"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="ax-btn ax-btn-moss"
                style={{ width: "100%", marginTop: 8, opacity: saving ? 0.7 : 1 }}
              >
                {saving ? "Saving workspace..." : "Finish setup"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
