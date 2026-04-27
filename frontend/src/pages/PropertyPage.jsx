import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useGetPropertyQuery, useGetPropertyListingsQuery, useGetPropertyOwnersQuery } from "../store/api/apiSlice";
import { apiSlice } from "../store/api/apiSlice";
import { useDispatch } from "react-redux";
import { useContract } from "../hooks/useContract";
import Skeleton from "../components/common/Skeleton";
import Badge from "../components/common/Badge";
import ProgressBar from "../components/common/ProgressBar";
import BuyTokensForm from "../components/property/BuyTokensForm";
import CopyableAddress from "../components/common/CopyableAddress";
import { formatEth, shortenAddress, etherscanAddress } from "../utils/formatters";
import { PROPERTY_GRADIENTS } from "../utils/constants";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function PropertyPage() {
  const { propertyId } = useParams();
  const dispatch = useDispatch();
  const { getReadContract } = useContract();
  const { data, isLoading, refetch } = useGetPropertyQuery(propertyId);
  const { data: listingsData } = useGetPropertyListingsQuery(propertyId);
  const { data: ownersData } = useGetPropertyOwnersQuery(propertyId);
  const [imgIdx, setImgIdx] = useState(0);
  const [liveAvailable, setLiveAvailable] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchLiveAvailable = useCallback(async () => {
    try {
      const contract = getReadContract();
      const bal = await contract.getAvailableTokens(parseInt(propertyId));
      setLiveAvailable(Number(bal));
    } catch (e) {
      // fallback to DB
    }
  }, [propertyId]);

  useEffect(() => {
    if (propertyId) fetchLiveAvailable();
  }, [fetchLiveAvailable, refreshKey]);

  if (isLoading) {
    return (
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
        <Skeleton className="h-[320px] w-full" />
        <div className="mt-7 space-y-3">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
    );
  }

  const prop = data?.property;
  if (!prop) return (
    <div style={{ textAlign: "center", padding: "100px 24px", color: "#4A6080" }}>
      <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
      <div style={{ fontSize: 12, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>PROPERTY_NOT_FOUND</div>
    </div>
  );

  const gradient = PROPERTY_GRADIENTS[(prop.propertyId - 1) % PROPERTY_GRADIENTS.length];
  const primaryAvailable = liveAvailable !== null ? liveAvailable : (prop.totalTokens - prop.tokensSold);
  const secondaryListed = prop.secondaryListedTokens || 0;
  const tokensHeld = prop.totalTokens - primaryAvailable - secondaryListed;

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
      <Link to="/marketplace" style={{ background: "transparent", border: "none", color: "#4A6080", cursor: "pointer", fontSize: 11, marginBottom: 24, display: "flex", alignItems: "center", gap: 6, textDecoration: "none", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em" }}>
        ← BACK_TO_MARKETPLACE
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 32 }}>
        {/* Left */}
        <div>
          {/* Hero image */}
          <div style={{ height: 320, clipPath: clipCorner(18), position: "relative", overflow: "hidden", marginBottom: 28, background: gradient }}>
            {prop.images?.length > 0 && (
              <img src={prop.images[imgIdx]} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "opacity 0.3s" }} />
            )}
            {prop.images?.length > 1 && (
              <>
                <button onClick={() => setImgIdx((prev) => (prev - 1 + prop.images.length) % prop.images.length)} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, background: "rgba(0,0,0,0.6)", border: "1px solid rgba(0,245,255,0.2)", color: "#00F5FF", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)", zIndex: 2, clipPath: clipCorner(6) }}>‹</button>
                <button onClick={() => setImgIdx((prev) => (prev + 1) % prop.images.length)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, background: "rgba(0,0,0,0.6)", border: "1px solid rgba(0,245,255,0.2)", color: "#00F5FF", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)", zIndex: 2, clipPath: clipCorner(6) }}>›</button>
                <div style={{ position: "absolute", bottom: 52, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6, zIndex: 2 }}>
                  {prop.images.map((_, i) => (
                    <button key={i} onClick={() => setImgIdx(i)} style={{ width: i === imgIdx ? 20 : 8, height: 4, background: i === imgIdx ? "#00F5FF" : "rgba(0,245,255,0.3)", border: "none", cursor: "pointer", transition: "all 0.2s", padding: 0, boxShadow: i === imgIdx ? "0 0 8px #00F5FF" : "none" }} />
                  ))}
                </div>
              </>
            )}
            {/* Grid overlay */}
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
            {/* Scan line */}
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, #00F5FF, transparent)", animation: "scan 2.5s linear infinite", boxShadow: "0 0 10px #00F5FF" }} />
            {/* Badges */}
            <div style={{ position: "absolute", bottom: 18, left: 18, display: "flex", gap: 10 }}>
              <Badge status={prop.status} />
            </div>
            {/* HUD corners */}
            {[{ v: "top", h: "left" }, { v: "top", h: "right" }, { v: "bottom", h: "left" }, { v: "bottom", h: "right" }].map(({ v, h }, i) => (
              <div key={i} style={{
                position: "absolute", [v]: 10, [h]: 10, width: 16, height: 16,
                borderTop: v === "top" ? "2px solid #00F5FF" : "none",
                borderBottom: v === "bottom" ? "2px solid #00F5FF" : "none",
                borderLeft: h === "left" ? "2px solid #00F5FF" : "none",
                borderRight: h === "right" ? "2px solid #00F5FF" : "none",
                opacity: 0.6,
              }} />
            ))}
          </div>

          {/* Title */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 28, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.02em" }}>{prop.title}</h1>
              <p style={{ fontSize: 11, color: "#4A6080", marginTop: 5, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em" }}>
                <span style={{ color: "#00F5FF" }}>◈</span> {prop.location?.toUpperCase()}
              </p>
            </div>
          </div>

          <div style={{ height: 1, background: "linear-gradient(90deg, rgba(0,245,255,0.2), transparent)", margin: "20px 0" }} />
          <ProgressBar value={tokensHeld} max={prop.totalTokens} />

          {/* Detail grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 24 }}>
            {[
              { label: "PRICE/TOKEN", value: `${formatEth(prop.pricePerToken)} ETH` },
              { label: "TOTAL_TOKENS", value: prop.totalTokens.toLocaleString() },
              { label: "AVAILABLE", value: (primaryAvailable + secondaryListed).toLocaleString() },
              { label: "STATUS", value: prop.status },
              { label: "TOKEN_STANDARD", value: "ERC-1155" },
            ].map((d) => (
              <div key={d.label} style={{ background: "#0C1220", clipPath: clipCorner(10), padding: "13px 15px", border: "1px solid rgba(0,245,255,0.06)" }}>
                <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 5 }}>{d.label}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{d.value}</div>
              </div>
            ))}
            <div style={{ background: "#0C1220", clipPath: clipCorner(10), padding: "13px 15px", border: "1px solid rgba(0,245,255,0.06)" }}>
              <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 5 }}>LISTED_BY</div>
              <CopyableAddress address={prop.seller} />
            </div>
            {prop.owner && prop.owner !== prop.seller && (
              <div style={{ background: "#0C1220", clipPath: clipCorner(10), padding: "13px 15px", border: "1px solid rgba(0,245,255,0.06)" }}>
                <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", marginBottom: 5 }}>OWNER</div>
                <CopyableAddress address={prop.owner} />
              </div>
            )}
          </div>

          {/* Token Owners */}
          {ownersData?.owners?.length > 0 && (
            <div style={{ marginTop: 28 }}>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 12 }}>// TOKEN_HOLDERS ({ownersData.owners.length})</div>
              <div style={{ background: "#080D1A", border: "1px solid rgba(0,245,255,0.1)", clipPath: clipCorner(14), overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", padding: "10px 20px", borderBottom: "1px solid rgba(0,245,255,0.08)", background: "rgba(0,245,255,0.03)" }}>
                  {["ADDRESS", "TOKENS", "OWNERSHIP"].map((h) => (
                    <div key={h} style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.12em" }}>{h}</div>
                  ))}
                </div>
                {ownersData.owners.map((owner, i) => {
                  const pct = ((owner.tokenBalance / prop.totalTokens) * 100).toFixed(1);
                  return (
                    <div key={owner.address} style={{
                      display: "grid", gridTemplateColumns: "2fr 1fr 1fr", padding: "12px 20px", alignItems: "center",
                      borderBottom: i < ownersData.owners.length - 1 ? "1px solid rgba(0,245,255,0.04)" : "none",
                    }}>
                      <CopyableAddress address={owner.address} />
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{owner.tokenBalance}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#00FF88", fontFamily: "'Share Tech Mono', monospace" }}>{pct}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Description */}
          {prop.description && (
            <div style={{ marginTop: 28 }}>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 12 }}>// PROPERTY_DETAILS</div>
              <p style={{ fontSize: 14, color: "#4A6080", lineHeight: 1.7 }}>{prop.description}</p>
            </div>
          )}

          {/* Secondary Listings */}
          {listingsData?.listings?.length > 0 && (
            <div style={{ marginTop: 36 }}>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.18em", marginBottom: 16 }}>// SECONDARY_LISTINGS</div>
              <div style={{ background: "#080D1A", border: "1px solid rgba(0,245,255,0.1)", clipPath: clipCorner(14), overflow: "hidden" }}>
                {listingsData.listings.map((listing, i) => (
                  <div key={listing.listingId} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "16px 20px",
                    borderBottom: i < listingsData.listings.length - 1 ? "1px solid rgba(0,245,255,0.04)" : "none",
                  }}>
                    <div>
                      <div style={{ fontSize: 13, color: "#E2F0FF", fontWeight: 600 }}>{listing.amount} tokens</div>
                      <div style={{ fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace" }}>by {shortenAddress(listing.seller)}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#E2F0FF" }}>{formatEth(listing.pricePerToken)} <span style={{ color: "#00F5FF", fontSize: 10 }}>ETH</span>/token</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right — Buy Panel */}
        <BuyTokensForm property={prop} onSuccess={() => {
          setRefreshKey((k) => k + 1);
          refetch();
          dispatch(apiSlice.util.invalidateTags(["Properties", "UserInvestments", "UserProperties", { type: "Property", id: propertyId }]));
          setTimeout(() => refetch(), 3000);
        }} />
      </div>
    </div>
  );
}
