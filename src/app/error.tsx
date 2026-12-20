"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="ax-editorial" style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}>
      <div className="ax-wrap" style={{ maxWidth: "56ch" }}>
        <div className="ax-kicker">APPLICATION ERROR</div>
        <h1 className="ax-title-lg">Something went wrong.</h1>
        <p className="ax-prose" style={{ marginTop: 14 }}>
          An unexpected error occurred while rendering this view. You can retry or return to the home page.
        </p>
        <div className="ax-hero-actions">
          <button type="button" onClick={() => reset()} className="ax-btn ax-btn-moss">
            Try again
          </button>
          <Link href="/" className="ax-btn ax-btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
