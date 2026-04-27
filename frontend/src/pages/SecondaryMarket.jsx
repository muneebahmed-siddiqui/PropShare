import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useContract } from "../hooks/useContract";
import { useWallet } from "../hooks/useWallet";
import { useGetUserInvestmentsQuery, useGetUserPropertiesQuery, apiSlice } from "../store/api/apiSlice";
import { formatEth, shortenAddress, etherscanTx } from "../utils/formatters";
import { PROPERTY_GRADIENTS } from "../utils/constants";
import Badge from "../components/common/Badge";
import SellTokensModal from "../components/secondary/SellTokensModal";
import toast from "react-hot-toast";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function SecondaryMarket() {
  const dispatch = useDispatch();
  const { getWriteContract } = useContract();
  const { isConnected, address } = useWallet();
  const { data: investmentsData } = useGetUserInvestmentsQuery(address, { skip: !address });
  const { data: propertiesData } = useGetUserPropertiesQuery(address, { skip: !address });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sellModal, setSellModal] = useState(null);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch("/api/properties/all-active");
        const data = await res.json();
        const allListings = [];

        for (const prop of data.properties) {
          const res2 = await fetch(`/api/properties/${prop.propertyId}/listings`);
          const data2 = await res2.json();
          if (data2.listings?.length) {
            allListings.push(
              ...data2.listings.map((l) => ({ ...l, propertyTitle: prop.title, propertyLocation: prop.location }))
            );
          }
        }
        setListings(allListings);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const handleBuy = async (listing) => {
    if (!isConnected) return toast.error("Connect wallet first");
    try {
      const contract = await getWriteContract();
      const totalCost = BigInt(listing.pricePerToken) * BigInt(listing.amount);

      const tx = await contract.buyListedTokens(listing.listingId, listing.amount, { value: totalCost });
      toast.loading("Transaction pending...", { id: "buyListing" });
      const receipt = await tx.wait();
      toast.dismiss("buyListing");

      toast.success(
        <span>
          Purchase complete!{" "}
          <a href={etherscanTx(receipt.hash)} target="_blank" rel="noreferrer" style={{ color: "#00F5FF", textDecoration: "underline" }}>
            View on Etherscan
          </a>
        </span>
      );

      setListings((prev) => prev.filter((l) => l.listingId !== listing.listingId));
      dispatch(apiSlice.util.invalidateTags(["UserInvestments", "UserProperties", "UserListings", "Properties"]));
    } catch (err) {
      toast.dismiss("buyListing");
      if (err.code === "ACTION_REJECTED") {
        toast.error("Transaction cancelled");
      } else {
        toast.error(err.reason || "Purchase failed");
      }
    }
  };

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 8 }}>// SECONDARY_MARKET</div>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.03em" }}>TRADE TOKENS</h1>
        <p style={{ color: "#4A6080", fontSize: 13, marginTop: 8, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em" }}>P2P token trading with on-chain settlement.</p>
      </div>

      {/* Your tokens available to sell */}
      {isConnected && (() => {
        const allTokens = [];
        const seen = new Set();
        if (investmentsData?.investments) {
          for (const inv of investmentsData.investments) {
            seen.add(inv.property.propertyId);
            allTokens.push({ property: inv.property, tokenBalance: inv.tokenBalance });
          }
        }
        if (propertiesData?.properties) {
          for (const prop of propertiesData.properties) {
            if (!seen.has(prop.propertyId) && prop.userTokenBalance > 0) {
              seen.add(prop.propertyId);
              allTokens.push({ property: prop, tokenBalance: prop.userTokenBalance });
            }
          }
        }
        if (allTokens.length === 0) return null;
        return (
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 16 }}>// YOUR_TOKENS</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
              {allTokens.map((item, i) => {
                const gradient = PROPERTY_GRADIENTS[i % PROPERTY_GRADIENTS.length];
                return (
                  <div key={item.property.propertyId} style={{ background: "#080D1A", border: "1px solid rgba(0,245,255,0.08)", clipPath: clipCorner(12), padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 40, height: 40, clipPath: clipCorner(8), background: gradient, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#E2F0FF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.property.title}</div>
                      <div style={{ fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace" }}>{item.tokenBalance} tokens</div>
                    </div>
                    <button onClick={() => setSellModal({ propertyId: item.property.propertyId, ownedTokens: item.tokenBalance })} style={{
                      background: "rgba(255,0,128,0.08)", border: "1px solid rgba(255,0,128,0.25)",
                      clipPath: clipCorner(6), padding: "6px 12px", fontSize: 10, fontWeight: 700,
                      color: "#FF0080", cursor: "pointer", whiteSpace: "nowrap",
                      fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em",
                    }}>SELL</button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {loading && <div style={{ color: "#4A6080", padding: "40px 0", fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>LOADING_LISTINGS...</div>}

      {!loading && listings.length === 0 && (
        <div style={{ textAlign: "center", padding: "70px 0" }}>
          <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
          <div style={{ fontSize: 12, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>NO_ACTIVE_LISTINGS</div>
        </div>
      )}

      {listings.length > 0 && (
        <div style={{ background: "#080D1A", clipPath: clipCorner(16), border: "1px solid rgba(0,245,255,0.12)", overflow: "hidden" }}>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 150px", padding: "13px 24px", borderBottom: "1px solid rgba(0,245,255,0.08)", background: "rgba(0,245,255,0.03)" }}>
            {["ASSET", "TOKENS", "PRICE/TOKEN", "TOTAL_COST", "ACTION"].map((h) => (
              <div key={h} style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.12em" }}>{h}</div>
            ))}
          </div>
          {listings.map((l, i) => {
            const gradient = PROPERTY_GRADIENTS[i % PROPERTY_GRADIENTS.length];
            const totalCost = BigInt(l.pricePerToken) * BigInt(l.amount);
            return (
              <div key={l.listingId}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 150px",
                  padding: "16px 24px", alignItems: "center",
                  borderBottom: i < listings.length - 1 ? "1px solid rgba(0,245,255,0.04)" : "none",
                  background: hovered === i ? "rgba(0,245,255,0.03)" : "transparent",
                  transition: "background 0.2s", cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 40, height: 40, clipPath: clipCorner(8), background: gradient, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{l.propertyTitle || `Property #${l.propertyId}`}</div>
                    <div style={{ fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace" }}>Seller: {shortenAddress(l.seller)}</div>
                  </div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{l.amount}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{formatEth(l.pricePerToken)} <span style={{ fontSize: 10, color: "#00F5FF" }}>ETH</span></div>
                <div style={{ fontSize: 12, color: "#00FF88", fontWeight: 700, fontFamily: "'Share Tech Mono', monospace" }}>{formatEth(totalCost.toString())} ETH</div>
                <button onClick={() => handleBuy(l)} style={{
                  background: "rgba(0,245,255,0.1)", border: "1px solid rgba(0,245,255,0.3)",
                  clipPath: clipCorner(8), padding: "7px 14px", fontSize: 10, fontWeight: 700,
                  color: "#00F5FF", cursor: "pointer", transition: "all 0.2s",
                  fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em",
                  boxShadow: "0 0 8px rgba(0,245,255,0.15)",
                }}>BUY →</button>
              </div>
            );
          })}
        </div>
      )}

      {sellModal && (
        <SellTokensModal
          propertyId={sellModal.propertyId}
          ownedTokens={sellModal.ownedTokens}
          onClose={() => setSellModal(null)}
          onSuccess={() => {
            setSellModal(null);
            dispatch(apiSlice.util.invalidateTags(["UserInvestments", "UserProperties", "UserListings"]));
            setLoading(true);
            fetch("/api/properties/all-active").then(r => r.json()).then(async (data) => {
              const allListings = [];
              for (const prop of data.properties) {
                const res2 = await fetch(`/api/properties/${prop.propertyId}/listings`);
                const data2 = await res2.json();
                if (data2.listings?.length) {
                  allListings.push(...data2.listings.map((l) => ({ ...l, propertyTitle: prop.title, propertyLocation: prop.location })));
                }
              }
              setListings(allListings);
              setLoading(false);
            });
          }}
        />
      )}
    </div>
  );
}
