import { useState } from "react";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function StatCard({ label, value, sub, icon, accent }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: "#080D1A",
        clipPath: clipCorner(12),
        padding: "20px 22px",
        border: `1px solid ${hov ? accent + "55" : "rgba(0,245,255,0.08)"}`,
        boxShadow: hov ? `0 0 24px ${accent}22, 0 0 0 1px ${accent}33` : "none",
        transition: "all 0.3s",
        display: "flex", alignItems: "center", gap: 16,
        position: "relative", overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", bottom: 0, right: 0, width: 60, height: 60,
        background: `radial-gradient(circle, ${accent}11 0%, transparent 70%)`,
        pointerEvents: "none",
      }} />
      <div style={{
        width: 42, height: 42, clipPath: clipCorner(8),
        background: `${accent}15`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18, flexShrink: 0,
        border: `1px solid ${accent}33`,
        boxShadow: hov ? `0 0 16px ${accent}44, inset 0 0 16px ${accent}11` : "none",
        transition: "box-shadow 0.3s",
      }}>{icon}</div>
      <div>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 800,
          color: "#E2F0FF", lineHeight: 1,
          textShadow: hov ? `0 0 20px ${accent}88` : "none",
          transition: "text-shadow 0.3s",
        }}>{value}</div>
        <div style={{ fontSize: 11, color: "#4A6080", marginTop: 4, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.04em" }}>{label}</div>
        {sub && <div style={{ fontSize: 10, color: accent, marginTop: 2, fontWeight: 600, fontFamily: "'Share Tech Mono', monospace" }}>{sub}</div>}
      </div>
    </div>
  );
}
