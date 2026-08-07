import React from "react";

interface SkeletonProps {
  height?: number | string;
  width?: number | string;
  borderRadius?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ height = 20, width = "100%", borderRadius, className = "", style }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        height,
        width,
        borderRadius: borderRadius || "var(--radius-md)",
        ...style,
      }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div
      style={{
        padding: "var(--space-5)",
        borderRadius: "var(--radius-xl)",
        background: "var(--color-bg-secondary)",
        border: "1px solid var(--color-surface-border)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Skeleton width="40%" height={16} />
        <Skeleton width={24} height={24} borderRadius="50%" />
      </div>
      <Skeleton width="60%" height={28} />
      <Skeleton width="30%" height={14} />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "var(--space-4)",
        borderBottom: "1px solid var(--color-surface-border)",
        gap: "var(--space-4)",
      }}
    >
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <Skeleton width="40%" height={16} />
        <Skeleton width="70%" height={12} />
      </div>
      <Skeleton width={80} height={24} borderRadius={12} />
    </div>
  );
}

export function KanbanColumnSkeleton() {
  return (
    <div
      style={{
        padding: "var(--space-4)",
        borderRadius: "var(--radius-xl)",
        background: "var(--color-bg-secondary)",
        border: "1px solid var(--color-surface-border)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
        minHeight: 380,
      }}
    >
      <Skeleton width="50%" height={20} style={{ marginBottom: "var(--space-3)" }} />
      <Skeleton width="100%" height={90} borderRadius="var(--radius-lg)" />
      <Skeleton width="100%" height={90} borderRadius="var(--radius-lg)" />
      <Skeleton width="100%" height={90} borderRadius="var(--radius-lg)" />
    </div>
  );
}
