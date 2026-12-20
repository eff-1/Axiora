export function ProblemDiagram() {
  return (
    <div className="ax-diagram-frame">
      <div className="ax-mono" style={{ fontSize: "0.72rem", color: "var(--ink-muted)", marginBottom: 16 }}>
        SYSTEM TOPOLOGY · ONE ORGANIZATION LEDGER
      </div>

      <svg
        viewBox="0 0 560 360"
        width="100%"
        role="img"
        aria-label="Diagram showing CRM, Finance, HR, Projects, Inventory, Support, Automation, and AI connected to one Axiora workspace ledger"
        style={{ display: "block", height: "auto" }}
      >
        {/* Connecting hairlines */}
        <g stroke="#C5BFB0" strokeWidth="1.2">
          <line x1="130" y1="62" x2="280" y2="180" />
          <line x1="430" y1="62" x2="280" y2="180" />
          <line x1="90" y1="145" x2="280" y2="180" />
          <line x1="470" y1="145" x2="280" y2="180" />
          <line x1="90" y1="225" x2="280" y2="180" />
          <line x1="470" y1="225" x2="280" y2="180" />
          <line x1="130" y1="305" x2="280" y2="180" />
          <line x1="430" y1="305" x2="280" y2="180" />
        </g>

        {/* Central Hub */}
        <rect x="200" y="150" width="160" height="60" rx="6" fill="#2F4A3A" />
        <text
          x="280"
          y="177"
          textAnchor="middle"
          fill="#F6F3EC"
          fontFamily="var(--font-mono), monospace"
          fontSize="11"
          letterSpacing="1"
        >
          AXIORA CORE
        </text>
        <text
          x="280"
          y="194"
          textAnchor="middle"
          fill="#D3DCD5"
          fontFamily="var(--font-mono), monospace"
          fontSize="9.5"
        >
          SHARED TENANT LEDGER
        </text>

        {/* Peripheral Nodes */}
        {[
          { x: 40, y: 40, label: "CRM · ACCOUNTS" },
          { x: 350, y: 40, label: "FINANCE · INVOICES" },
          { x: 16, y: 124, label: "HR · STAFF" },
          { x: 384, y: 124, label: "PROJECTS · TASKS" },
          { x: 16, y: 204, label: "INVENTORY · SKU" },
          { x: 384, y: 204, label: "SUPPORT · INBOX" },
          { x: 40, y: 284, label: "AUTOMATION" },
          { x: 350, y: 284, label: "AI · OVERSIGHT" },
        ].map((node) => (
          <g key={node.label}>
            <rect
              x={node.x}
              y={node.y}
              width="160"
              height="40"
              rx="6"
              fill="#F6F3EC"
              stroke="#DDD8CB"
              strokeWidth="1"
            />
            <text
              x={node.x + 80}
              y={node.y + 24}
              textAnchor="middle"
              fill="#14130F"
              fontFamily="var(--font-mono), monospace"
              fontSize="10.5"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
