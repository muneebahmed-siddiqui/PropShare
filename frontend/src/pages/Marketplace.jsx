import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetPropertiesQuery } from "@/store/api/apiSlice";
import PropertyCard from "@/components/common/PropertyCard";
import { CardSkeleton } from "@/components/common/Skeleton";
import EmptyState from "@/components/common/EmptyState";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function Marketplace() {
  const [filter, setFilter] = useState("ALL");
  const { data, isLoading, error } = useGetPropertiesQuery(
    filter === "ALL" ? {} : { status: filter }
  );

  const filters = ["ALL", "LISTED", "FUNDING"];

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 8 }}>// PROPERTY_MARKETPLACE</div>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.03em" }}>MARKETPLACE</h1>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32, justifyContent: "space-between", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 4, background: "#080D1A", clipPath: clipCorner(10), padding: 5, border: "1px solid rgba(0,245,255,0.12)" }}>
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              background: filter === f ? "rgba(0,245,255,0.13)" : "transparent",
              border: filter === f ? "1px solid rgba(0,245,255,0.35)" : "1px solid transparent",
              clipPath: filter === f ? clipCorner(7) : "none",
              padding: "7px 14px", fontSize: 10, fontWeight: 700,
              color: filter === f ? "#00F5FF" : "#4A6080", cursor: "pointer",
              fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em",
              boxShadow: filter === f ? "0 0 12px rgba(0,245,255,0.2)" : "none",
              transition: "all 0.2s",
            }}>
              {f === "ALL" ? "ALL_ASSETS" : f.replace("_", " ")}
            </button>
          ))}
        </div>
        <Link to="/list" style={{
          background: "rgba(0,245,255,0.13)", border: "1.5px solid #00F5FF",
          clipPath: clipCorner(10), padding: "9px 18px", fontSize: 11, fontWeight: 700,
          color: "#00F5FF", cursor: "pointer", boxShadow: "0 0 12px rgba(0,245,255,0.2)",
          textDecoration: "none", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
          transition: "all 0.2s",
        }}>
          + LIST_PROPERTY
        </Link>
      </div>

      {/* Grid */}
      {isLoading && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
        </div>
      )}

      {error && (
        <p style={{ textAlign: "center", padding: "40px 0", color: "#FF0080", fontFamily: "'Share Tech Mono', monospace" }}>
          ERROR: Failed to load properties. Please try again.
        </p>
      )}

      {data?.properties?.length === 0 && (
        <EmptyState
          icon="◈"
          title="NO_PROPERTIES_FOUND"
          description="Be the first to tokenize a property on-chain."
          action={<Link to="/list" style={{ fontSize: 12, color: "#00F5FF", textDecoration: "none", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em" }}>LIST_PROPERTY →</Link>}
        />
      )}

      {data?.properties?.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
          {data.properties.map((prop, i) => (
            <PropertyCard key={prop.propertyId} property={prop} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
