export function AutomationFlowSvg() {
  return (
    <div className="ax-flow-frame">
      <div className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--ink-muted)", marginBottom: 18 }}>
        EVENT-DRIVEN WORKFLOW · TRIGGER → CONDITION → ACTION
      </div>
      <svg
        viewBox="0 0 920 150"
        width="100%"
        role="img"
        aria-label="Horizontal workflow showing trigger invoice overdue, condition check customer tier, and action notify owner and queue reminder"
        style={{ display: "block", minWidth: 640, height: "auto" }}
      >
        {/* Connectors */}
        <line x1="270" y1="75" x2="325" y2="75" stroke="#5B574D" strokeWidth="1.4" />
        <polygon points="325,70 335,75 325,80" fill="#5B574D" />

        <line x1="595" y1="75" x2="650" y2="75" stroke="#5B574D" strokeWidth="1.4" />
        <polygon points="650,70 660,75 650,80" fill="#5B574D" />

        {/* Node 1: Trigger */}
        <rect x="10" y="20" width="260" height="110" rx="6" fill="#F6F3EC" stroke="#DDD8CB" />
        <text x="28" y="46" fill="#2F4A3A" fontFamily="var(--font-mono), monospace" fontSize="10.5">
          01 · TRIGGER
        </text>
        <text x="28" y="72" fill="#14130F" fontFamily="var(--font-sans), sans-serif" fontSize="15" fontWeight="500">
          invoice.overdue
        </text>
        <text x="28" y="96" fill="#5B574D" fontFamily="var(--font-sans), sans-serif" fontSize="12">
          Emitted when due date passes
        </text>

        {/* Node 2: Condition */}
        <rect x="335" y="20" width="260" height="110" rx="6" fill="#F6F3EC" stroke="#DDD8CB" />
        <text x="353" y="46" fill="#2F4A3A" fontFamily="var(--font-mono), monospace" fontSize="10.5">
          02 · CONDITION
        </text>
        <text x="353" y="72" fill="#14130F" fontFamily="var(--font-sans), sans-serif" fontSize="15" fontWeight="500">
          status == &quot;OVERDUE&quot;
        </text>
        <text x="353" y="96" fill="#5B574D" fontFamily="var(--font-sans), sans-serif" fontSize="12">
          Checks customer account &amp; balance
        </text>

        {/* Node 3: Action */}
        <rect x="660" y="20" width="250" height="110" rx="6" fill="#2F4A3A" />
        <text x="678" y="46" fill="#D3DCD5" fontFamily="var(--font-mono), monospace" fontSize="10.5">
          03 · ACTION
        </text>
        <text x="678" y="72" fill="#F6F3EC" fontFamily="var(--font-sans), sans-serif" fontSize="15" fontWeight="500">
          Notify &amp; log audit entry
        </text>
        <text x="678" y="96" fill="#D3DCD5" fontFamily="var(--font-sans), sans-serif" fontSize="12">
          Queues follow-up in workspace
        </text>
      </svg>
    </div>
  );
}
