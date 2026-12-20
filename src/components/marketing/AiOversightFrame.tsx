"use client";

import { useState } from "react";

export function AiOversightFrame() {
  const [decision, setDecision] = useState<"pending" | "approved" | "dismissed">("pending");

  return (
    <div className="ax-ai-surface">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span className="ax-mono" style={{ fontSize: "0.75rem", color: "#B8B2A4" }}>
          AI FINANCE · ACTION PROPOSAL
        </span>
        <span
          className="ax-mono"
          style={{
            fontSize: "0.72rem",
            padding: "3px 8px",
            borderRadius: 4,
            border: "1px solid #3B382F",
            color: decision === "approved" ? "#9AC4A9" : decision === "dismissed" ? "#9A9488" : "#E8997D",
          }}
        >
          {decision === "pending" ? "AWAITING APPROVAL" : decision === "approved" ? "APPROVED BY OWNER" : "DISMISSED"}
        </span>
      </div>

      <div className="ax-ai-row">
        <div className="ax-mono" style={{ fontSize: "0.72rem", color: "#8A8477", marginBottom: 6 }}>
          OBSERVATION
        </div>
        <div style={{ fontSize: "0.95rem", color: "#F6F3EC", lineHeight: 1.55 }}>
          Invoice <span className="ax-mono">#INV-2026-014</span> ($4,800.00) for Oakwood Consulting is 14 days past its due date. Previous invoices settled within 48 hours of a reminder.
        </div>
      </div>

      <div className="ax-ai-row">
        <div className="ax-mono" style={{ fontSize: "0.72rem", color: "#8A8477", marginBottom: 6 }}>
          PROPOSED ACTION
        </div>
        <div style={{ fontSize: "0.9rem", color: "#D6D1C4", lineHeight: 1.55 }}>
          Send a payment reminder email with the active Stripe Checkout link and log the follow-up in the customer timeline.
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingTop: 18, flexWrap: "wrap" }}>
        <span className="ax-mono" style={{ fontSize: "0.72rem", color: "#8A8477" }}>
          POST /api/ai/approve-action
        </span>

        <div style={{ display: "flex", gap: 10 }}>
          {decision === "pending" ? (
            <>
              <button
                type="button"
                onClick={() => setDecision("dismissed")}
                className="ax-btn"
                style={{
                  minHeight: 40,
                  padding: "0 16px",
                  background: "transparent",
                  border: "1px solid #3B382F",
                  color: "#D6D1C4",
                }}
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => setDecision("approved")}
                className="ax-btn ax-btn-moss"
                style={{ minHeight: 40, padding: "0 18px" }}
              >
                Approve &amp; Execute
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setDecision("pending")}
              className="ax-btn"
              style={{
                minHeight: 40,
                padding: "0 14px",
                background: "transparent",
                border: "1px solid #3B382F",
                color: "#B8B2A4",
              }}
            >
              Reset preview
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
