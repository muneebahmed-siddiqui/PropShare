import { STATUS_CONFIG } from "@/utils/constants";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function Badge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.LISTED;
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        padding: "3px 9px", fontSize: 9, fontWeight: 800, letterSpacing: "0.12em",
        color: cfg.color, background: cfg.bg,
        clipPath: clipCorner(5),
        border: `1px solid ${cfg.color}44`,
        fontFamily: "'Share Tech Mono', monospace",
      }}
    >
      <span
        style={{
          width: 5, height: 5, background: cfg.color, display: "inline-block",
          boxShadow: `0 0 6px ${cfg.color}, 0 0 12px ${cfg.color}`,
          animation: "blink 1.8s ease-in-out infinite",
        }}
      />
      {cfg.label}
    </span>
  );
}
