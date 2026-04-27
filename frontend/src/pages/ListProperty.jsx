import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";
import { useCreatePropertyMutation } from "../store/api/apiSlice";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import { etherscanTx } from "../utils/formatters";
import ImageUploader from "../components/listing/ImageUploader";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function ListProperty() {
  const { address, isConnected, connect } = useWallet();
  const { getWriteContract } = useContract();
  const [createProperty] = useCreatePropertyMutation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", location: "", type: "Residential", tokens: "", price: "", desc: "" });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const inputStyle = {
    width: "100%", background: "#050810",
    border: "1px solid rgba(0,245,255,0.12)",
    clipPath: clipCorner(8),
    padding: "11px 14px", fontSize: 13,
    color: "#E2F0FF", outline: "none", boxSizing: "border-box",
    fontFamily: "Inter, sans-serif",
    transition: "border-color 0.2s",
  };

  const labelStyle = {
    fontSize: 9, color: "#4A6080", display: "block",
    marginBottom: 7, fontFamily: "'Share Tech Mono', monospace",
    letterSpacing: "0.1em",
  };

  const handleSubmit = async () => {
    if (!form.title || !form.desc || !form.location) return toast.error("Fill in all fields");
    if (parseInt(form.tokens) <= 0) return toast.error("Tokens must be > 0");
    if (parseFloat(form.price) <= 0) return toast.error("Price must be > 0");

    setLoading(true);
    try {
      const contract = await getWriteContract();
      const priceWei = ethers.parseEther(form.price);

      const metadataURI = JSON.stringify({
        title: form.title,
        description: form.desc,
        location: form.location,
        type: form.type,
        images: images,
      });

      const tx = await contract.listProperty(metadataURI, parseInt(form.tokens), priceWei);
      toast.loading("Transaction pending...", { id: "tx" });
      const receipt = await tx.wait();
      toast.dismiss("tx");
      if (receipt.status === 0) throw new Error("Transaction reverted on-chain");

      const event = receipt.logs.find((log) => {
        try { return contract.interface.parseLog(log)?.name === "PropertyListed"; }
        catch { return false; }
      });
      if (!event) throw new Error("PropertyListed event not found — check contract address and network");
      const parsedEvent = contract.interface.parseLog(event);
      const propertyId = Number(parsedEvent.args[0]);

      await createProperty({
        propertyId,
        seller: address,
        title: form.title,
        description: form.desc,
        location: form.location,
        images: images,
        metadataURI,
        totalTokens: parseInt(form.tokens),
        pricePerToken: priceWei.toString(),
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      });

      toast.success(
        <span>
          Property listed!{" "}
          <a href={etherscanTx(receipt.hash)} target="_blank" rel="noreferrer" style={{ color: "#00F5FF", textDecoration: "underline" }}>
            View on Etherscan
          </a>
        </span>
      );

      try {
        const approveTx = await contract.setApprovalForAll(await contract.getAddress(), true);
        await approveTx.wait();
      } catch (approvalErr) {
        console.warn("setApprovalForAll failed (buyers may need manual approval):", approvalErr);
      }

      navigate(`/property/${propertyId}`);
    } catch (err) {
      console.error(err);
      if (err.code === "ACTION_REJECTED") {
        toast.error("Transaction cancelled by user");
      } else {
        toast.error(err.reason || "Failed to list property");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div style={{ maxWidth: 480, margin: "100px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16, filter: "drop-shadow(0 0 16px #00F5FF)" }}>🔐</div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 12 }}>// ACCESS_DENIED</div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 900, color: "#E2F0FF", marginBottom: 12 }}>WALLET REQUIRED</h2>
        <p style={{ color: "#4A6080", marginBottom: 28, fontFamily: "Inter, sans-serif" }}>Connect your MetaMask wallet to list a property on-chain.</p>
        <button onClick={connect} style={{
          background: "rgba(0,245,255,0.13)", border: "1.5px solid #00F5FF",
          clipPath: clipCorner(10), padding: "12px 32px", fontSize: 13, fontWeight: 700,
          color: "#00F5FF", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: "0.08em", boxShadow: "0 0 20px rgba(0,245,255,0.2)",
        }}>CONNECT_WALLET</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 8 }}>// LIST_PROPERTY</div>
      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.03em", marginBottom: 8 }}>TOKENIZE ASSET</h1>
      <p style={{ color: "#4A6080", marginBottom: 40, fontFamily: "Inter, sans-serif" }}>Submit your property to the blockchain. Open to fractional investors worldwide.</p>

      <div style={{ background: "#080D1A", clipPath: clipCorner(18), padding: 36, border: "1px solid rgba(0,245,255,0.12)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
          <div><label style={labelStyle}>PROPERTY_TITLE</label><input style={inputStyle} placeholder="e.g. Ocean View Villa" value={form.title} onChange={(e) => set("title", e.target.value)} /></div>
          <div><label style={labelStyle}>LOCATION</label><input style={inputStyle} placeholder="City, Country" value={form.location} onChange={(e) => set("location", e.target.value)} /></div>
          <div><label style={labelStyle}>ASSET_TYPE</label>
            <select style={inputStyle} value={form.type} onChange={(e) => set("type", e.target.value)}>
              {["Residential", "Commercial", "Industrial", "Hospitality"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label style={labelStyle}>TOTAL_TOKENS</label><input style={inputStyle} type="number" placeholder="e.g. 1000" value={form.tokens} onChange={(e) => set("tokens", e.target.value)} /></div>
          <div><label style={labelStyle}>PRICE_PER_TOKEN (ETH)</label><input style={inputStyle} type="number" step="0.001" placeholder="e.g. 0.05" value={form.price} onChange={(e) => set("price", e.target.value)} /></div>
          <div style={{ gridColumn: "1 / -1" }}>
            <ImageUploader images={images} setImages={setImages} />
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>DESCRIPTION</label>
          <textarea style={{ ...inputStyle, minHeight: 90, resize: "vertical" }} placeholder="Describe the property, location, investment potential..." value={form.desc} onChange={(e) => set("desc", e.target.value)} />
        </div>

        {/* Summary */}
        {form.tokens && form.price && (
          <div style={{ background: "#050810", clipPath: clipCorner(10), padding: 16, marginBottom: 20, border: "1px solid rgba(0,245,255,0.06)" }}>
            {[
              ["TOTAL_TOKENS", parseInt(form.tokens).toLocaleString()],
              ["PRICE_PER_TOKEN", `${form.price} ETH`],
            ].map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 11, fontFamily: "'Share Tech Mono', monospace" }}>
                <span style={{ color: "#4A6080" }}>{l}</span><span style={{ color: "#E2F0FF" }}>{v}</span>
              </div>
            ))}
            <div style={{ height: 1, background: "rgba(0,245,255,0.08)", margin: "12px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
              <span style={{ color: "#4A6080", fontSize: 12 }}>TOTAL_VALUE</span>
              <span style={{ color: "#00F5FF", fontSize: 16, textShadow: "0 0 12px #00F5FF" }}>{(parseInt(form.tokens || 0) * parseFloat(form.price || 0)).toFixed(4)} ETH</span>
            </div>
          </div>
        )}

        <div style={{ background: "rgba(202,255,0,0.06)", border: "1px solid rgba(202,255,0,0.2)", clipPath: clipCorner(8), padding: "12px 16px", marginBottom: 24, fontSize: 11, color: "#CAFF00", fontFamily: "'Share Tech Mono', monospace" }}>
          ⚠ GAS REQUIRED // Ensure MetaMask is on Sepolia Testnet
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{
          width: "100%",
          background: loading ? "#0C1220" : "rgba(0,245,255,0.13)",
          border: `1.5px solid ${loading ? "rgba(0,245,255,0.15)" : "#00F5FF"}`,
          clipPath: clipCorner(10),
          padding: 15, fontSize: 13, fontWeight: 700,
          color: loading ? "#4A6080" : "#00F5FF",
          cursor: loading ? "wait" : "pointer",
          fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
          boxShadow: loading ? "none" : "0 0 20px rgba(0,245,255,0.2), 0 0 40px rgba(0,245,255,0.1)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.2s",
        }}>
          {loading && (
            <svg style={{ animation: "spin 1s linear infinite" }} width="16" height="16" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
              <path fill="currentColor" opacity="0.75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {loading ? "SUBMITTING_TO_BLOCKCHAIN..." : "SUBMIT_TO_BLOCKCHAIN →"}
        </button>
      </div>
    </div>
  );
}
