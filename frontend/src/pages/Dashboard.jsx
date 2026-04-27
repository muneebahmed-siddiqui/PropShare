import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useWallet } from "../hooks/useWallet";
import { shortenAddress, formatEth } from "../utils/formatters";
import { useGetUserInvestmentsQuery, useGetUserPropertiesQuery, useGetUserListingsQuery, apiSlice } from "../store/api/apiSlice";
import { PROPERTY_GRADIENTS } from "../utils/constants";
import Badge from "../components/common/Badge";
import SellTokensModal from "../components/secondary/SellTokensModal";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function Dashboard() {
  const { address, isConnected, connect } = useWallet();
  const [tab, setTab] = useState("investments");

  if (!isConnected) {
    return (
      <div style={{ maxWidth: 480, margin: "100px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16, filter: "drop-shadow(0 0 16px #00F5FF)" }}>🔐</div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 12 }}>// AUTH_REQUIRED</div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 900, color: "#E2F0FF", marginBottom: 12 }}>YOUR PORTFOLIO</h2>
        <p style={{ color: "#4A6080", marginBottom: 28, fontFamily: "Inter, sans-serif" }}>Connect your wallet to view investments and trading history.</p>
        <button onClick={connect} style={{
          background: "rgba(0,245,255,0.13)", border: "1.5px solid #00F5FF",
          clipPath: clipCorner(10), padding: "12px 32px", fontSize: 13, fontWeight: 700,
          color: "#00F5FF", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: "0.08em", boxShadow: "0 0 20px rgba(0,245,255,0.2)",
        }}>CONNECT_WALLET</button>
      </div>
    );
  }

  const tabs = [
    { id: "investments", label: "INVESTMENTS" },
    { id: "properties", label: "MY_PROPERTIES" },
    { id: "listings", label: "ACTIVE_LISTINGS" },
  ];

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 8 }}>// USER_DASHBOARD</div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.03em" }}>PORTFOLIO</h1>
          <div style={{ fontSize: 10, color: "#00FF88", display: "flex", alignItems: "center", gap: 7, marginTop: 8, fontFamily: "'Share Tech Mono', monospace" }}>
            <div style={{ width: 7, height: 7, background: "#00FF88", borderRadius: "50%", boxShadow: "0 0 8px #00FF88", animation: "blink 2s infinite" }} />
            CONNECTED: <span style={{ color: "#4A6080" }}>{shortenAddress(address)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, background: "#080D1A", clipPath: clipCorner(10), padding: 5, width: "fit-content", marginBottom: 28, border: "1px solid rgba(0,245,255,0.12)" }}>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? "rgba(0,245,255,0.12)" : "transparent",
            border: tab === t.id ? "1px solid rgba(0,245,255,0.27)" : "1px solid transparent",
            clipPath: tab === t.id ? clipCorner(8) : "none",
            padding: "8px 18px", fontSize: 10, fontWeight: 700,
            color: tab === t.id ? "#00F5FF" : "#4A6080", cursor: "pointer",
            fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em",
            transition: "all 0.2s",
            boxShadow: tab === t.id ? "0 0 12px rgba(0,245,255,0.2)" : "none",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "investments" && <InvestmentsTab wallet={address} />}
      {tab === "properties" && <PropertiesTab wallet={address} />}
      {tab === "listings" && <ListingsTab wallet={address} />}
    </div>
  );
}

function InvestmentsTab({ wallet }) {
  const dispatch = useDispatch();
  const { data, isLoading, refetch } = useGetUserInvestmentsQuery(wallet);
  const [sellModal, setSellModal] = useState(null);

  if (isLoading) return <div style={{ color: "#4A6080", padding: "40px 0", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>LOADING_INVESTMENTS...</div>;

  if (!data?.investments?.length) {
    return (
      <div style={{ textAlign: "center", padding: "70px 0" }}>
        <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
        <div style={{ fontSize: 12, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 16 }}>NO_INVESTMENTS_FOUND</div>
        <Link to="/marketplace" style={{ fontSize: 12, color: "#00F5FF", textDecoration: "none", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em" }}>BROWSE_MARKETPLACE →</Link>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {data.investments.map((inv, i) => {
          const gradient = PROPERTY_GRADIENTS[i % PROPERTY_GRADIENTS.length];
          return (
            <div key={inv.property.propertyId} style={{ background: "#080D1A", clipPath: clipCorner(14), border: "1px solid rgba(0,245,255,0.08)", overflow: "hidden" }}>
              <div style={{ height: 90, background: gradient, position: "relative" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                <div style={{ position: "absolute", bottom: 8, right: 8 }}><Badge status={inv.property.status} /></div>
              </div>
              <div style={{ padding: 18 }}>
                <Link to={`/property/${inv.property.propertyId}`} style={{ textDecoration: "none" }}>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, color: "#E2F0FF", marginBottom: 2 }}>{inv.property.title}</div>
                  <div style={{ fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", marginBottom: 14 }}>{inv.property.location?.toUpperCase()}</div>
                </Link>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>TOKENS_OWNED</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{inv.tokenBalance}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>CURRENT_VALUE</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#00FF88", fontFamily: "'Space Grotesk', sans-serif", textShadow: "0 0 12px #00FF88" }}>{formatEth(inv.currentValueWei)} ETH</div>
                  </div>
                </div>
                <button onClick={() => setSellModal({ propertyId: inv.property.propertyId, ownedTokens: inv.tokenBalance })} style={{
                  width: "100%", background: "rgba(255,0,128,0.08)", border: "1px solid rgba(255,0,128,0.25)",
                  clipPath: clipCorner(8), padding: "8px", fontSize: 11, fontWeight: 700,
                  color: "#FF0080", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace",
                  letterSpacing: "0.08em", transition: "all 0.2s",
                }}>SELL_TOKENS</button>
              </div>
            </div>
          );
        })}
      </div>

      {sellModal && (
        <SellTokensModal
          propertyId={sellModal.propertyId}
          ownedTokens={sellModal.ownedTokens}
          onClose={() => setSellModal(null)}
          onSuccess={() => {
            refetch();
            dispatch(apiSlice.util.invalidateTags(["UserProperties", "UserListings"]));
          }}
        />
      )}
    </>
  );
}

function PropertiesTab({ wallet }) {
  const { data, isLoading } = useGetUserPropertiesQuery(wallet);

  if (isLoading) return <div style={{ color: "#4A6080", padding: "40px 0", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>LOADING...</div>;

  if (!data?.properties?.length) {
    return (
      <div style={{ textAlign: "center", padding: "70px 0" }}>
        <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
        <div style={{ fontSize: 12, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 16 }}>NO_PROPERTIES_FOUND</div>
        <Link to="/list" style={{ fontSize: 12, color: "#00F5FF", textDecoration: "none", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em" }}>LIST_PROPERTY →</Link>
      </div>
    );
  }

  return (
    <div style={{ background: "#080D1A", border: "1px solid rgba(0,245,255,0.1)", clipPath: clipCorner(16), overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", padding: "13px 24px", borderBottom: "1px solid rgba(0,245,255,0.08)", background: "rgba(0,245,255,0.03)" }}>
        {["PROPERTY", "TOTAL_TOKENS", "TOKENS_SOLD", "STATUS"].map((h) => (
          <div key={h} style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.12em" }}>{h}</div>
        ))}
      </div>
      {data.properties.map((prop, i) => (
        <div key={prop.propertyId} style={{
          display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", padding: "16px 24px", alignItems: "center",
          borderBottom: i < data.properties.length - 1 ? "1px solid rgba(0,245,255,0.04)" : "none",
        }}>
          <Link to={`/property/${prop.propertyId}`} style={{ fontWeight: 700, fontSize: 13, color: "#E2F0FF", textDecoration: "none", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.title}</Link>
          <div style={{ fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.totalTokens}</div>
          <div style={{ fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.tokensSold}</div>
          <div><Badge status={prop.status} /></div>
        </div>
      ))}
    </div>
  );
}

function ListingsTab({ wallet }) {
  const { data, isLoading } = useGetUserListingsQuery(wallet);

  if (isLoading) return <div style={{ color: "#4A6080", padding: "40px 0", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>LOADING...</div>;

  if (!data?.listings?.length) {
    return (
      <div style={{ textAlign: "center", padding: "70px 0" }}>
        <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
        <div style={{ fontSize: 12, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 16 }}>NO_ACTIVE_LISTINGS</div>
        <Link to="/list" style={{ fontSize: 12, color: "#00F5FF", textDecoration: "none", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em" }}>LIST_PROPERTY →</Link>
      </div>
    );
  }

  return (
    <div style={{ background: "#080D1A", border: "1px solid rgba(0,245,255,0.1)", clipPath: clipCorner(16), overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "13px 24px", borderBottom: "1px solid rgba(0,245,255,0.08)", background: "rgba(0,245,255,0.03)" }}>
        {["PROPERTY", "TOTAL_TOKENS", "TOKENS_SOLD", "AVAILABLE", "STATUS"].map((h) => (
          <div key={h} style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.12em" }}>{h}</div>
        ))}
      </div>
      {data.listings.map((prop, i) => (
        <div key={prop.propertyId} style={{
          display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "16px 24px", alignItems: "center",
          borderBottom: i < data.listings.length - 1 ? "1px solid rgba(0,245,255,0.04)" : "none",
        }}>
          <Link to={`/property/${prop.propertyId}`} style={{ fontWeight: 700, fontSize: 13, color: "#E2F0FF", textDecoration: "none", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.title}</Link>
          <div style={{ fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.totalTokens}</div>
          <div style={{ fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.tokensSold}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#00F5FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.totalTokens - prop.tokensSold}</div>
          <div><Badge status={prop.status} /></div>
        </div>
      ))}
    </div>
  );
}
