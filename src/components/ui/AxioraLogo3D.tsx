import React from "react";

interface AxioraLogo3DProps {
  size?: number;
  compact?: boolean;
}

export const AxioraLogo3D: React.FC<AxioraLogo3DProps> = ({ size = 260, compact = false }) => {
  return (
    <div
      style={{
        position: "relative",
        width: compact ? 120 : size,
        height: compact ? 120 : size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto",
      }}
    >
      {/* Layer 1: Wide Smoky Teal Radial Aura */}
      <div
        style={{
          position: "absolute",
          inset: "-20%",
          borderRadius: "50%",
          background: "radial-gradient(circle at center, rgba(0, 191, 166, 0.28) 0%, rgba(0, 191, 166, 0.12) 45%, rgba(0, 191, 166, 0.02) 70%, transparent 85%)",
          filter: "blur(25px)",
          pointerEvents: "none",
        }}
      />

      {/* Layer 2: Core Pulsing Glow Orb */}
      <div
        style={{
          position: "absolute",
          width: "60%",
          height: "60%",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0, 230, 195, 0.45) 0%, rgba(0, 191, 166, 0.1) 65%, transparent 85%)",
          filter: "blur(18px)",
          animation: "pulseGlow 4s ease-in-out infinite alternate",
        }}
      />

      <svg
        width={compact ? 120 : size}
        height={compact ? 120 : size}
        viewBox="0 0 280 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: "relative", zIndex: 2 }}
      >
        <defs>
          {/* Main Teal Gradient for A Logo */}
          <linearGradient id="axioraGradientMain" x1="40" y1="40" x2="240" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00E6C3" />
            <stop offset="50%" stopColor="#00BFA6" />
            <stop offset="100%" stopColor="#00796B" />
          </linearGradient>

          {/* Glowing Ring Gradient */}
          <linearGradient id="ringGradient" x1="0" y1="0" x2="280" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(0, 230, 195, 0.7)" />
            <stop offset="50%" stopColor="rgba(0, 191, 166, 0.25)" />
            <stop offset="100%" stopColor="rgba(0, 191, 166, 0.03)" />
          </linearGradient>

          {/* Shadow filter */}
          <filter id="glowFilter" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbital Ring 1 */}
        <ellipse
          cx="140"
          cy="140"
          rx="125"
          ry="60"
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="1.8"
          transform="rotate(-25 140 140)"
          strokeDasharray="8 4 2 4"
        />

        {/* Orbital Ring 2 */}
        <ellipse
          cx="140"
          cy="140"
          rx="115"
          ry="75"
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="1.5"
          transform="rotate(35 140 140)"
        />

        {/* Orbital Ring 3 */}
        <ellipse
          cx="140"
          cy="140"
          rx="130"
          ry="45"
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="1.2"
          transform="rotate(-65 140 140)"
          strokeDasharray="4 4"
        />

        {/* Orbital Particle Nodes */}
        <circle cx="35" cy="115" r="4" fill="#00E6C3" filter="url(#glowFilter)" />
        <circle cx="245" cy="165" r="4.5" fill="#00E6C3" filter="url(#glowFilter)" />
        <circle cx="165" cy="30" r="3.5" fill="#00BFA6" />
        <circle cx="115" cy="250" r="3.5" fill="#00E6C3" />

        {/* 3D Glassmorphism Axiora "A" Logo */}
        <path
          d="M140 50 L205 195 H165 L140 135 L115 195 H75 L140 50 Z"
          fill="url(#axioraGradientMain)"
          filter="url(#glowFilter)"
        />

        {/* Inner Curved Fold Highlight */}
        <path
          d="M140 50 L205 195 H175 L140 100 Z"
          fill="rgba(255, 255, 255, 0.3)"
        />
      </svg>
    </div>
  );
};
