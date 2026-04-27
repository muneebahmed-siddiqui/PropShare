import { useState, useEffect, useCallback } from "react";
import { useWallet } from "../../hooks/useWallet";
import { useContract } from "../../hooks/useContract";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import { formatEth, etherscanTx } from "../../utils/formatters";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function BuyTokensForm({ property, onSuccess }) {
  const { isConnected, connect } = useWallet();
  const { getWriteContract, getReadContract } = useContract();
  const [tokens, setTokens] = useState(1);
  const [loading, setLoading] = useState(false);
  const [lastTxHash, setLastTxHash] = useState(null);
  const [contractAvailable, setContractAvailable] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchAvailable = useCallback(async () => {
    try {
      const contract = getReadContract();
      const bal = await contract.getAvailableTokens(property.propertyId);
      setContractAvailable(Number(bal));
    } catch (e) {
      // fallback to DB value
    }
  }, [property.propertyId]);

  useEffect(() => {
    fetchAvailable();
  }, [fetchAvailable, refreshKey]);

  const available = contractAvailable !== null
    ? contractAvailable
    : (property.availableTokens || (property.totalTokens - property.tokensSold));
  const totalCostWei = BigInt(property.pricePerToken) * BigInt(tokens);
  const totalDisplay = formatEth(totalCostWei.toString());

  const handleBuy = async () => {
    if (!isConnected) return connect();
    if (tokens <= 0 || tokens > available) return toast.error("Invalid amount");

    setLoading(true);
    try {
      const contract = await getWriteContract();
      const tx = await contract.buyTokens(property.propertyId, tokens, { value: totalCostWei });

      toast.loading("Transaction pending...", { id: "buy" });
      const receipt = await tx.wait();
      toast.dismiss("buy");

      toast.success(
        <span>
          Purchased {tokens} tokens!{" "}
          <a href={etherscanTx(receipt.hash)} target="_blank" rel="noreferrer" style={{ color: "#00F5FF", textDecoration: "underline" }}>
            View on Etherscan
          </a>
        </span>
      );

      setLastTxHash(receipt.hash);
      setRefreshKey((k) => k + 1);
      setTokens(1);
      onSuccess?.();
    } catch (err) {
      toast.dismiss("buy");
      if (err.code === "ACTION_REJECTED") {
        toast.error("Transaction cancelled");
      } else {
        toast.error(err.reason || "Purchase failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: "#080D1A",
      clipPath: clipCorner(16),
      padding: 26, height: "fit-content", position: "sticky", top: 80,
      border: "1px solid rgba(0,245,255,0.14)",
      boxShadow: "0 0 30px rgba(0,245,255,0.05), inset 0 0 30px rgba(0,245,255,0.02)",
    }}>
      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 20 }}>// BUY_TOKENS</div>

      {/* Token amount input */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <label style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>TOKEN_QUANTITY</label>
          <button onClick={() => setTokens(available)} style={{
            fontSize: 9, color: "#00F5FF", background: "rgba(0,245,255,0.08)",
            border: "1px solid rgba(0,245,255,0.2)", clipPath: clipCorner(4),
            padding: "2px 8px", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace",
          }}>MAX</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", background: "#050810", border: "1px solid rgba(0,245,255,0.2)", clipPath: clipCorner(10), overflow: "hidden" }}>
          <button onClick={() => setTokens(Math.max(1, tokens - 1))} style={{ padding: "11px 16px", background: "transparent", border: "none", color: "#00F5FF", cursor: "pointer", fontSize: 18, fontFamily: "'Share Tech Mono', monospace" }}>−</button>
          <input type="number" value={tokens} min={1} max={available} onChange={(e) => setTokens(Math.max(1, Math.min(available, parseInt(e.target.value) || 1)))} style={{ flex: 1, background: "transparent", border: "none", color: "#E2F0FF", fontSize: 18, fontWeight: 700, textAlign: "center", outline: "none", fontFamily: "'Space Grotesk', sans-serif" }} />
          <button onClick={() => setTokens(Math.min(available, tokens + 1))} style={{ padding: "11px 16px", background: "transparent", border: "none", color: "#00F5FF", cursor: "pointer", fontSize: 18, fontFamily: "'Share Tech Mono', monospace" }}>+</button>
        </div>
      </div>

      {/* Cost breakdown */}
      <div style={{ background: "#050810", clipPath: clipCorner(10), padding: 16, marginBottom: 18, border: "1px solid rgba(0,245,255,0.06)" }}>
        {[
          ["PRICE_PER_TOKEN", `${formatEth(property.pricePerToken)} ETH`],
          ["QUANTITY", `× ${tokens}`],
          ["AVAILABLE", `${available} tokens`],
        ].map(([l, v]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 11, fontFamily: "'Share Tech Mono', monospace" }}>
            <span style={{ color: "#4A6080" }}>{l}</span><span style={{ color: "#E2F0FF" }}>{v}</span>
          </div>
        ))}
        <div style={{ height: 1, background: "rgba(0,245,255,0.08)", margin: "12px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
          <span style={{ color: "#4A6080", fontSize: 12 }}>TOTAL</span>
          <span style={{ color: "#00F5FF", fontSize: 16, textShadow: "0 0 12px #00F5FF" }}>{totalDisplay} ETH</span>
        </div>
      </div>

      {lastTxHash && available > 0 && (
        <div style={{ textAlign: "center", padding: 14, background: "rgba(0,255,136,0.07)", clipPath: clipCorner(10), border: "1px solid rgba(0,255,136,0.25)", marginBottom: 14 }}>
          <div style={{ color: "#00FF88", fontWeight: 700, fontSize: 13, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>TX_CONFIRMED</div>
          <div style={{ color: "#4A6080", fontSize: 11, marginTop: 4, fontFamily: "'Share Tech Mono', monospace" }}>Tokens are in your dashboard</div>
        </div>
      )}

      <button onClick={handleBuy} disabled={loading || available === 0} style={{
        width: "100%",
        background: loading ? "#0C1220" : available === 0 ? "#0C1220" : "rgba(0,245,255,0.13)",
        border: `1.5px solid ${loading || available === 0 ? "rgba(0,245,255,0.15)" : "#00F5FF"}`,
        clipPath: clipCorner(10),
        padding: 14, fontSize: 13, fontWeight: 700,
        color: loading || available === 0 ? "#4A6080" : "#00F5FF",
        cursor: loading || available === 0 ? "not-allowed" : "pointer",
        fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
        boxShadow: loading || available === 0 ? "none" : "0 0 20px rgba(0,245,255,0.2), 0 0 40px rgba(0,245,255,0.1)",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        transition: "all 0.2s",
      }}>
        {loading ? "PROCESSING..." : !isConnected ? "CONNECT_WALLET" : available === 0 ? "ALL_TOKENS_SOLD" : `BUY ${tokens} TOKEN${tokens > 1 ? "S" : ""} · ${totalDisplay} ETH`}
      </button>

      {available === 0 && lastTxHash && (
        <div style={{ textAlign: "center", padding: 16, background: "rgba(0,255,136,0.07)", clipPath: clipCorner(12), border: "1px solid rgba(0,255,136,0.25)", marginTop: 14 }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
          <div style={{ color: "#00FF88", fontWeight: 700, fontSize: 14, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>ALL_TOKENS_OWNED</div>
          <div style={{ color: "#4A6080", fontSize: 11, marginTop: 5, fontFamily: "'Share Tech Mono', monospace" }}>This property is in your portfolio</div>
        </div>
      )}

      <p style={{ fontSize: 10, color: "#4A6080", textAlign: "center", marginTop: 14, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em" }}>
        SECURED BY ETHEREUM SMART CONTRACT
      </p>
    </div>
  );
}
