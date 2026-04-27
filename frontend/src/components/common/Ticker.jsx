const tickerData = [
  ["ETH/USD", "$3,004.22", "▲2.1%", true],
  ["PROP-MIA", "0.054 ETH", "▲8.3%", true],
  ["PROP-NYC", "0.121 ETH", "▼1.2%", false],
  ["PROP-MAL", "0.080 ETH", "—", null],
  ["PROP-TYO", "0.031 ETH", "▲4.5%", true],
  ["PROP-DXB", "0.155 ETH", "▲12.1%", true],
  ["GAS", "14 gwei", "", null],
  ["BLOCK", "#21,447,891", "", null],
];

export default function Ticker() {
  const items = [...tickerData, ...tickerData, ...tickerData];

  return (
    <div
      style={{
        borderBottom: "1px solid rgba(0,245,255,0.08)",
        background: "rgba(0,0,0,0.5)",
        overflow: "hidden",
        height: 30,
        display: "flex",
        alignItems: "center",
        position: "relative",
      }}
    >
      {/* Fade edges */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 80, zIndex: 2, background: "linear-gradient(90deg, #050810 0%, transparent 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 80, zIndex: 2, background: "linear-gradient(90deg, transparent 0%, #050810 100%)", pointerEvents: "none" }} />

      <div
        style={{
          display: "flex",
          gap: 36,
          whiteSpace: "nowrap",
          animation: "ticker 32s linear infinite",
          alignItems: "center",
        }}
      >
        {items.map(([sym, price, chg, up], i) => (
          <span key={i} style={{ display: "inline-flex", gap: 10, alignItems: "center", fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}>
            <span style={{ color: "rgba(0,245,255,0.2)" }}>◆</span>
            <span style={{ color: "#2A4060", letterSpacing: "0.08em" }}>{sym}</span>
            <span style={{ color: "#94A3B8", fontWeight: 600 }}>{price}</span>
            {chg && (
              <span style={{
                color: up === true ? "#00FF88" : up === false ? "#FF0080" : "#4A6080",
                letterSpacing: "0.04em",
              }}>{chg}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
