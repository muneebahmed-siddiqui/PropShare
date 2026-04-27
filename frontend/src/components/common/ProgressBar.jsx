export default function ProgressBar({ value, max }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const isFull = pct === 100;
  const color = isFull ? "#00FF88" : "#00F5FF";

  return (
    <div>
      <div style={{
        display: "flex", justifyContent: "space-between", marginBottom: 5,
        fontSize: 10, color: "#4A6080",
        fontFamily: "'Share Tech Mono', monospace",
      }}>
        <span>{value.toLocaleString()} / {max.toLocaleString()} TOKENS OWNED</span>
        <span style={{ color, fontWeight: 700 }}>{pct}%</span>
      </div>
      <div style={{ height: 3, background: "rgba(0,245,255,0.08)", position: "relative", overflow: "hidden" }}>
        <div style={{
          position: "absolute", inset: 0,
          background: "repeating-linear-gradient(90deg, transparent, transparent 3px, rgba(0,245,255,0.05) 3px, rgba(0,245,255,0.05) 4px)",
        }} />
        <div style={{
          height: "100%", width: `${pct}%`,
          background: isFull
            ? "linear-gradient(90deg, #00FF88, #00FFB3)"
            : "linear-gradient(90deg, #00F5FF, #7B2FFF)",
          boxShadow: `0 0 8px ${color}, 0 0 16px ${color}66`,
          transition: "width 1.2s cubic-bezier(.4,0,.2,1)",
          position: "relative",
        }}>
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 3, background: color, boxShadow: `0 0 10px ${color}` }} />
        </div>
      </div>
    </div>
  );
}
