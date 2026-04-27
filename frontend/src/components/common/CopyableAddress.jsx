import { useState } from "react";
import { shortenAddress, etherscanAddress } from "../../utils/formatters";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function CopyableAddress({ address }) {
  const [showFull, setShowFull] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ position: "relative" }}>
      <div
        style={{ display: "flex", alignItems: "center", gap: 6 }}
        onMouseEnter={() => setShowFull(true)}
        onMouseLeave={() => setShowFull(false)}
      >
        <a
          href={etherscanAddress(address)}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: 14, fontWeight: 700, color: "#00F5FF", textDecoration: "none", fontFamily: "'Share Tech Mono', monospace" }}
          title={address}
        >
          {shortenAddress(address)}
        </a>
        <button
          onClick={handleCopy}
          style={{
            background: "rgba(0,245,255,0.08)",
            border: "1px solid rgba(0,245,255,0.15)",
            clipPath: clipCorner(4),
            padding: "3px 6px",
            cursor: "pointer",
            color: copied ? "#00FF88" : "#4A6080",
            fontSize: 11,
            display: "flex",
            alignItems: "center",
            gap: 3,
          }}
          title="Copy address"
        >
          {copied ? "✓" : "⧉"}
        </button>
      </div>
      {showFull && (
        <div style={{
          position: "absolute", top: "100%", left: 0, marginTop: 4,
          background: "#080D1A",
          border: "1px solid rgba(0,245,255,0.2)",
          clipPath: clipCorner(8),
          padding: "8px 12px", fontSize: 11,
          color: "#E2F0FF", fontFamily: "'Share Tech Mono', monospace",
          zIndex: 20, boxShadow: "0 0 20px rgba(0,245,255,0.1), 0 8px 24px rgba(0,0,0,0.5)",
          wordBreak: "break-all", maxWidth: 360,
        }}>
          {address}
        </div>
      )}
    </div>
  );
}
