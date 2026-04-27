import { useState } from "react";
import { useContract } from "../../hooks/useContract";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import { etherscanTx } from "../../utils/formatters";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function SellTokensModal({ propertyId, ownedTokens, onClose, onSuccess }) {
  const { getWriteContract } = useContract();
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    width: "100%", background: "#050810",
    border: "1px solid rgba(0,245,255,0.12)",
    clipPath: clipCorner(8),
    padding: "12px 14px", fontSize: 13,
    color: "#E2F0FF", outline: "none", boxSizing: "border-box",
    fontFamily: "Inter, sans-serif",
    transition: "border-color 0.2s",
  };

  const handleSell = async () => {
    if (!amount || parseInt(amount) <= 0) return toast.error("Enter a valid amount");
    if (parseInt(amount) > ownedTokens) return toast.error("You don't own that many tokens");
    if (!price || parseFloat(price) <= 0) return toast.error("Enter a valid price");

    setLoading(true);
    try {
      const contract = await getWriteContract();
      const priceWei = ethers.parseEther(price);
      const tx = await contract.listTokensForSale(propertyId, parseInt(amount), priceWei);

      toast.loading("Listing tokens...", { id: "sell" });
      const receipt = await tx.wait();
      toast.dismiss("sell");

      toast.success(
        <span>
          Tokens listed for sale!{" "}
          <a href={etherscanTx(receipt.hash)} target="_blank" rel="noreferrer" style={{ color: "#00F5FF", textDecoration: "underline" }}>
            View on Etherscan
          </a>
        </span>
      );

      onSuccess?.();
      onClose();
    } catch (err) {
      toast.dismiss("sell");
      if (err.code === "ACTION_REJECTED") {
        toast.error("Transaction cancelled");
      } else {
        toast.error(err.reason || "Failed to list tokens");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 24 }}>
      <div style={{
        background: "#080D1A",
        border: "1px solid rgba(0,245,255,0.15)",
        clipPath: clipCorner(18),
        padding: 28, maxWidth: 440, width: "100%",
        boxShadow: "0 0 40px rgba(0,245,255,0.08), 0 24px 64px rgba(0,0,0,0.6)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 6 }}>// SELL_TOKENS</div>
            <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20, color: "#E2F0FF" }}>List for Sale</h3>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#4A6080", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>

        <p style={{ fontSize: 12, color: "#4A6080", marginBottom: 24, fontFamily: "'Share Tech Mono', monospace" }}>
          You own <span style={{ color: "#E2F0FF", fontWeight: 700 }}>{ownedTokens}</span> tokens for Property #{propertyId}
        </p>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 9, color: "#4A6080", display: "block", marginBottom: 7, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>AMOUNT_TO_SELL</label>
          <input type="number" min="1" max={ownedTokens} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 5" style={inputStyle} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 9, color: "#4A6080", display: "block", marginBottom: 7, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>PRICE_PER_TOKEN (ETH)</label>
          <input type="number" step="0.001" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 0.015" style={inputStyle} />
        </div>

        {amount && price && (
          <div style={{ background: "#050810", clipPath: clipCorner(10), padding: 16, marginBottom: 24, border: "1px solid rgba(0,245,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700 }}>
              <span style={{ color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>TOTAL_RECEIVE</span>
              <span style={{ color: "#00FF88", fontFamily: "'Space Grotesk', sans-serif", textShadow: "0 0 12px #00FF88" }}>{(parseFloat(amount || 0) * parseFloat(price || 0)).toFixed(4)} ETH</span>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onClose} style={{
            flex: 1, background: "transparent", border: "1px solid rgba(0,245,255,0.1)",
            clipPath: clipCorner(10), padding: "13px", fontSize: 12,
            color: "#4A6080", cursor: "pointer", transition: "all 0.2s",
            fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
          }}>CANCEL</button>
          <button onClick={handleSell} disabled={loading} style={{
            flex: 1,
            background: loading ? "#0C1220" : "rgba(0,245,255,0.13)",
            border: `1.5px solid ${loading ? "rgba(0,245,255,0.15)" : "#00F5FF"}`,
            clipPath: clipCorner(10), padding: "13px", fontSize: 12, fontWeight: 700,
            color: loading ? "#4A6080" : "#00F5FF", cursor: loading ? "wait" : "pointer",
            transition: "all 0.2s",
            fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
            boxShadow: loading ? "none" : "0 0 16px rgba(0,245,255,0.2)",
          }}>
            {loading ? "PROCESSING..." : "LIST_FOR_SALE"}
          </button>
        </div>
      </div>
    </div>
  );
}
