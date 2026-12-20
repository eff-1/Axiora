export function PlatformBento() {
  return (
    <div className="ax-bento">
      {/* Tile 1 (Wide): Finance & Invoicing Mini Table */}
      <div className="ax-bento-tile ax-bento-span-7">
        <div className="ax-bento-head">
          <span className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--moss)" }}>
            01 · FINANCE &amp; INVOICING
          </span>
          <span className="ax-mono ax-hide-mobile" style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
            STRIPE SETTLEMENT
          </span>
        </div>
        <h3 className="ax-serif" style={{ fontSize: "1.35rem", marginBottom: 6 }}>
          Invoices tied directly to customer accounts.
        </h3>
        <p className="ax-prose-sm ax-hide-mobile" style={{ marginBottom: 16 }}>
          Issue invoices, monitor overdue balances, and reconcile Stripe Checkout payments automatically.
        </p>

        <div className="ax-bento-table-wrap">
          <div className="ax-bento-table">
            <div className="ax-bento-table-row ax-bento-table-head ax-mono">
              <span>INVOICE</span>
              <span>ACCOUNT</span>
              <span>AMOUNT</span>
              <span>STATUS</span>
            </div>
            {[
              { num: "INV-2026-014", acct: "Oakwood Consulting", amt: "$4,800", st: "OVERDUE", tone: "#C2502D" },
              { num: "INV-2026-015", acct: "Northstar Logistics", amt: "$6,400", st: "PAID", tone: "#2F4A3A" },
              { num: "INV-2026-016", acct: "Meridian Health", amt: "$3,200", st: "PENDING", tone: "#5B574D" },
            ].map((row) => (
              <div key={row.num} className="ax-bento-table-row">
                <span className="ax-mono">{row.num}</span>
                <span style={{ color: "var(--ink)" }}>{row.acct}</span>
                <span className="ax-mono">{row.amt}</span>
                <span className="ax-mono" style={{ fontSize: "0.7rem", color: row.tone }}>
                  {row.st}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tile 2 (Narrow): CRM Directory */}
      <div className="ax-bento-tile ax-bento-span-5">
        <div className="ax-bento-head">
          <span className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--moss)" }}>
            02 · CRM &amp; ACCOUNTS
          </span>
        </div>
        <h3 className="ax-serif" style={{ fontSize: "1.35rem", marginBottom: 6 }}>
          Customer context &amp; lifetime value.
        </h3>
        <p className="ax-prose-sm ax-hide-mobile" style={{ marginBottom: 16 }}>
          Every lead and active account links to invoices and inbox threads.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { name: "Northstar Logistics", status: "ACTIVE", ltv: "$28,400" },
            { name: "Meridian Health", status: "ACTIVE", ltv: "$19,200" },
            { name: "Boreal Advisory", status: "LEAD", ltv: "$0" },
          ].map((c) => (
            <div
              key={c.name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                padding: "9px 12px",
                borderRadius: 6,
                border: "1px solid var(--border)",
                background: "#FAF8F3",
                fontSize: "0.8rem",
              }}
            >
              <span>{c.name}</span>
              <span className="ax-mono" style={{ fontSize: "0.74rem", color: "var(--ink-secondary)", whiteSpace: "nowrap" }}>
                {c.status} · {c.ltv}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tile 3: Projects & Tasks */}
      <div className="ax-bento-tile ax-bento-span-4">
        <div className="ax-bento-head">
          <span className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--moss)" }}>
            03 · PROJECTS &amp; TASKS
          </span>
        </div>
        <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 8 }}>
          Milestones &amp; task status.
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          {[
            { title: "Q4 Rollout", pct: "75%" },
            { title: "Client Onboarding", pct: "30%" },
            { title: "Ledger Audit", pct: "100%" },
          ].map((p) => (
            <div key={p.title} style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: 6, background: "#FAF8F3" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem" }}>
                <span>{p.title}</span>
                <span className="ax-mono" style={{ color: "var(--moss)" }}>{p.pct}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tile 4: HR & Inventory */}
      <div className="ax-bento-tile ax-bento-span-4">
        <div className="ax-bento-head">
          <span className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--moss)" }}>
            04 · HR &amp; INVENTORY
          </span>
        </div>
        <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 8 }}>
          Staff roles &amp; stock thresholds.
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "8px 10px", border: "1px solid var(--border)", borderRadius: 6, background: "#FAF8F3", fontSize: "0.78rem" }}>
            <span>Operations Team</span>
            <span className="ax-mono" style={{ color: "var(--ink-secondary)", whiteSpace: "nowrap" }}>ADMIN / MEMBER</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "8px 10px", border: "1px solid var(--border)", borderRadius: 6, background: "#FAF8F3", fontSize: "0.78rem" }}>
            <span>SKU-409 · Packaging</span>
            <span className="ax-mono" style={{ color: "#C2502D", whiteSpace: "nowrap" }}>LOW (4)</span>
          </div>
        </div>
      </div>

      {/* Tile 5: Support Inbox & Analytics */}
      <div className="ax-bento-tile ax-bento-span-4">
        <div className="ax-bento-head">
          <span className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--moss)" }}>
            05 · INBOX &amp; ANALYTICS
          </span>
        </div>
        <h3 className="ax-serif" style={{ fontSize: "1.25rem", marginBottom: 8 }}>
          Unified threads &amp; live metrics.
        </h3>
        <div style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 6, background: "#FAF8F3", marginTop: 12 }}>
          <div className="ax-mono" style={{ fontSize: "0.7rem", color: "var(--ink-muted)" }}>
            UNIFIED INBOX · EMAIL
          </div>
          <div style={{ fontSize: "0.8rem", marginTop: 4 }}>
            Customer inquiry linked to invoice #INV-2026-015 and active project timeline.
          </div>
        </div>
      </div>
    </div>
  );
}
