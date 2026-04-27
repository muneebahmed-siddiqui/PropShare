import { useState } from "react";
import { useWallet } from "../hooks/useWallet";
import { useAdmin } from "../hooks/useAdmin";
import { useContract } from "../hooks/useContract";
import { useGetAdminStatsQuery, useGetAdminPropertiesQuery, useRemovePropertyMutation } from "../store/api/apiSlice";
import { shortenAddress, formatEth } from "../utils/formatters";
import { STATUS_CONFIG } from "../utils/constants";
import Badge from "../components/common/Badge";
import toast from "react-hot-toast";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function Admin() {
  const { address, isConnected, connect } = useWallet();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const { getWriteContract } = useContract();

  if (!isConnected) {
    return (
      <div style={{ maxWidth: 480, margin: "100px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16, filter: "drop-shadow(0 0 16px #FF0080)" }}>🔒</div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#FF0080", letterSpacing: "0.18em", marginBottom: 12 }}>// ADMIN_ACCESS</div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 900, color: "#E2F0FF", marginBottom: 12 }}>ADMIN PANEL</h2>
        <p style={{ color: "#4A6080", marginBottom: 28 }}>Connect your admin wallet to access the control panel.</p>
        <button onClick={connect} style={{
          background: "rgba(0,245,255,0.13)", border: "1.5px solid #00F5FF",
          clipPath: clipCorner(10), padding: "12px 32px", fontSize: 13, fontWeight: 700,
          color: "#00F5FF", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: "0.08em", boxShadow: "0 0 20px rgba(0,245,255,0.2)",
        }}>CONNECT_WALLET</button>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ color: "#4A6080", padding: "40px 0", textAlign: "center", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>VERIFYING_ADMIN_ACCESS...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ maxWidth: 480, margin: "100px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16, filter: "drop-shadow(0 0 16px #FF0080)" }}>⛔</div>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#FF0080", letterSpacing: "0.18em", marginBottom: 12 }}>// ACCESS_DENIED</div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 900, color: "#FF0080", marginBottom: 12 }}>UNAUTHORIZED</h2>
        <p style={{ color: "#4A6080", marginBottom: 8 }}>This page is restricted to the contract admin.</p>
        <p style={{ color: "#2A3A50", fontSize: 12, fontFamily: "'Share Tech Mono', monospace" }}>{shortenAddress(address)}</p>
      </div>
    );
  }

  return <AdminDashboard address={address} getWriteContract={getWriteContract} />;
}

function AdminDashboard({ address, getWriteContract }) {
  const { data: statsData, isLoading: statsLoading, refetch: refetchStats } = useGetAdminStatsQuery(address);
  const { data: propsData, isLoading: propsLoading, refetch: refetchProps } = useGetAdminPropertiesQuery(address);
  const [removeProperty] = useRemovePropertyMutation();
  const [pauseLoading, setPauseLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const stats = statsData?.stats || {};
  const properties = propsData?.properties || [];

  const handlePauseToggle = async () => {
    setPauseLoading(true);
    try {
      const contract = await getWriteContract();
      const tx = stats.paused ? await contract.unpause() : await contract.pause();
      toast.loading("Waiting for confirmation...", { id: "pause" });
      await tx.wait();
      toast.success(stats.paused ? "Contract unpaused" : "Contract paused", { id: "pause" });
      refetchStats();
    } catch (err) {
      console.error(err);
      toast.error(err.reason || "Transaction failed", { id: "pause" });
    }
    setPauseLoading(false);
  };

  const handleRemove = async (propertyId) => {
    if (removingId) return;
    setRemovingId(propertyId);
    try {
      const contract = await getWriteContract();
      const tx = await contract.removeProperty(propertyId);
      toast.loading("Removing property...", { id: `remove-${propertyId}` });
      await tx.wait();
      await removeProperty({ propertyId, wallet: address }).unwrap();
      toast.success(`Property #${propertyId} removed`, { id: `remove-${propertyId}` });
      refetchStats();
    } catch (err) {
      console.error(err);
      toast.error(err.reason || "Failed to remove property", { id: `remove-${propertyId}` });
    }
    setRemovingId(null);
  };

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 36 }}>
        <div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#FF0080", letterSpacing: "0.2em", marginBottom: 8 }}>// ADMIN_CONTROL_PANEL</div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.03em" }}>ADMIN</h1>
          <div style={{ fontSize: 10, color: "#00FF88", display: "flex", alignItems: "center", gap: 7, marginTop: 8, fontFamily: "'Share Tech Mono', monospace" }}>
            <div style={{ width: 7, height: 7, background: "#00FF88", borderRadius: "50%", boxShadow: "0 0 8px #00FF88", animation: "blink 2s infinite" }} />
            ADMIN: <span style={{ color: "#4A6080" }}>{shortenAddress(address)}</span>
          </div>
        </div>
      </div>

      {/* Paused Banner */}
      {stats.paused && (
        <div style={{
          background: "rgba(202,255,0,0.06)", border: "1px solid rgba(202,255,0,0.2)",
          clipPath: clipCorner(10), padding: "14px 20px", marginBottom: 24,
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <span style={{ fontSize: 16, color: "#CAFF00" }}>⚠</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#CAFF00", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em" }}>CONTRACT_PAUSED — ALL TRANSACTIONS DISABLED</span>
        </div>
      )}

      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
        <StatBox label="TOTAL_PROPERTIES" value={statsLoading ? "—" : stats.totalProperties} />
        <StatBox label="TOTAL_TOKENS" value={statsLoading ? "—" : stats.totalTokens} />
        <StatBox
          label="CONTRACT_STATUS"
          value={statsLoading ? "—" : stats.paused ? "PAUSED" : "ACTIVE"}
          valueColor={stats.paused ? "#CAFF00" : "#00FF88"}
        />
      </div>

      {/* Pause/Unpause */}
      <div style={{ marginBottom: 32 }}>
        <button
          onClick={handlePauseToggle}
          disabled={pauseLoading || statsLoading}
          style={{
            background: stats.paused ? "rgba(0,255,136,0.1)" : "rgba(202,255,0,0.08)",
            border: `1.5px solid ${stats.paused ? "#00FF88" : "#CAFF00"}`,
            clipPath: clipCorner(10), padding: "12px 28px",
            fontSize: 12, fontWeight: 700,
            color: stats.paused ? "#00FF88" : "#CAFF00",
            cursor: pauseLoading ? "not-allowed" : "pointer",
            fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
            opacity: pauseLoading ? 0.6 : 1, transition: "all 0.2s",
            boxShadow: `0 0 16px ${stats.paused ? "rgba(0,255,136,0.2)" : "rgba(202,255,0,0.15)"}`,
          }}
        >
          {pauseLoading ? "PROCESSING..." : stats.paused ? "UNPAUSE_CONTRACT" : "PAUSE_CONTRACT"}
        </button>
      </div>

      {/* Properties Table */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 16 }}>// ALL_PROPERTIES</div>
      </div>

      {propsLoading ? (
        <div style={{ color: "#4A6080", padding: "40px 0", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>LOADING_PROPERTIES...</div>
      ) : !properties.length ? (
        <div style={{ textAlign: "center", padding: "70px 0" }}>
          <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
          <div style={{ fontSize: 12, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>NO_PROPERTIES_FOUND</div>
        </div>
      ) : (
        <div style={{ background: "#080D1A", border: "1px solid rgba(0,245,255,0.1)", clipPath: clipCorner(16), overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px 2fr 1fr 1fr 1fr 100px", padding: "13px 24px", borderBottom: "1px solid rgba(0,245,255,0.08)", background: "rgba(0,245,255,0.03)" }}>
            {["ID", "PROPERTY", "TOKENS", "SOLD", "STATUS", "ACTION"].map((h) => (
              <div key={h} style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.12em" }}>{h}</div>
            ))}
          </div>
          {properties.map((prop, i) => (
            <div key={prop.propertyId} style={{
              display: "grid", gridTemplateColumns: "60px 2fr 1fr 1fr 1fr 100px", padding: "16px 24px", alignItems: "center",
              borderBottom: i < properties.length - 1 ? "1px solid rgba(0,245,255,0.04)" : "none",
              opacity: prop.status === "REMOVED" ? 0.5 : 1,
            }}>
              <div style={{ fontSize: 13, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace" }}>#{prop.propertyId}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.title}</div>
                <div style={{ fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace" }}>{prop.location?.toUpperCase()}</div>
              </div>
              <div style={{ fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.totalTokens}</div>
              <div style={{ fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{prop.tokensSold}</div>
              <div><Badge status={prop.status} /></div>
              <div>
                {prop.status !== "REMOVED" && (
                  <button
                    onClick={() => handleRemove(prop.propertyId)}
                    disabled={removingId === prop.propertyId}
                    style={{
                      background: "rgba(255,0,128,0.08)", border: "1px solid rgba(255,0,128,0.25)",
                      clipPath: clipCorner(6), padding: "6px 12px", fontSize: 10, fontWeight: 700,
                      color: "#FF0080", cursor: removingId === prop.propertyId ? "not-allowed" : "pointer",
                      opacity: removingId === prop.propertyId ? 0.5 : 1, whiteSpace: "nowrap",
                      fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em",
                    }}
                  >
                    {removingId === prop.propertyId ? "REMOVING..." : "REMOVE"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, valueColor = "#E2F0FF" }) {
  return (
    <div style={{
      background: "#080D1A", border: "1px solid rgba(0,245,255,0.08)",
      clipPath: clipCorner(12), padding: 20,
    }}>
      <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: valueColor, fontFamily: "'Space Grotesk', sans-serif" }}>{value}</div>
    </div>
  );
}
