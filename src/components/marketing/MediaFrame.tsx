"use client";

import { useState } from "react";

interface MediaFrameProps {
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  aspectRatio?: string;
  priority?: boolean;
}

export function MediaFrame({
  type,
  src,
  poster,
  alt,
  aspectRatio = "16 / 10",
  priority = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="ax-module-frame"
        style={{
          aspectRatio,
          backgroundColor: "#EEEAE0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
        role="img"
        aria-label={alt}
      >
        <span className="ax-mono" style={{ fontSize: "0.75rem", color: "#7C776C" }}>
          {alt}
        </span>
      </div>
    );
  }

  if (type === "video") {
    return (
      <div className="ax-module-frame" style={{ aspectRatio, position: "relative" }}>
        <video
          src={src}
          poster={poster}
          preload="metadata"
          playsInline
          muted
          loop
          autoPlay
          onError={() => setFailed(true)}
          aria-label={alt}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      </div>
    );
  }

  return (
    <div className="ax-module-frame" style={{ aspectRatio, position: "relative" }}>
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        onError={() => setFailed(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
      />
    </div>
  );
}
