import React from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 32, className = "" }: BrandLogoProps) {
  return (
    <span
      className={`fs-brand-logo-wrap ${className}`.trim()}
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(6, Math.round(size * 0.24)),
        backgroundColor: "#FFFFFF",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <img
        src="/logo.png"
        alt=""
        width={size}
        height={size}
        style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
        draggable={false}
      />
    </span>
  );
}
