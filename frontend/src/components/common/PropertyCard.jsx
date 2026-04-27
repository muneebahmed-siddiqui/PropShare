import { useState } from "react";
import { Link } from "react-router-dom";
import Badge from "./Badge";
import ProgressBar from "./ProgressBar";
import { formatEth } from "@/utils/formatters";
import { PROPERTY_GRADIENTS } from "@/utils/constants";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function PropertyCard({ property, index = 0 }) {
  const [hovered, setHovered] = useState(false);
  const gradient = PROPERTY_GRADIENTS[index % PROPERTY_GRADIENTS.length];

  return (
    <Link
      to={`/property/${property.propertyId}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="block no-underline"
      style={{
        background: "#080D1A",
        clipPath: clipCorner(14),
        cursor: "pointer", position: "relative", overflow: "hidden",
        transition: "all 0.3s cubic-bezier(.4,0,.2,1)",
        transform: hovered ? "translateY(-6px) scale(1.01)" : "translateY(0) scale(1)",
        boxShadow: hovered
          ? "0 0 0 1px rgba(0,245,255,0.55), 0 0 30px rgba(0,245,255,0.12), 0 20px 60px rgba(0,0,0,0.6), inset 0 0 30px rgba(0,245,255,0.02)"
          : "0 0 0 1px rgba(0,245,255,0.1), 0 4px 20px rgba(0,0,0,0.4)",
        textDecoration: "none",
      }}
    >
      {/* Scanline overlay */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5,
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 3px)",
      }} />

      {/* Corner decorations on hover */}
      {hovered && <>
        <div style={{ position: "absolute", top: 0, left: 0, width: 14, height: 14, borderTop: "2px solid #00F5FF", borderLeft: "2px solid #00F5FF", zIndex: 10, filter: "drop-shadow(0 0 6px #00F5FF)" }} />
        <div style={{ position: "absolute", top: 0, right: 0, width: 14, height: 14, borderTop: "2px solid #00F5FF", borderRight: "2px solid #00F5FF", zIndex: 10, filter: "drop-shadow(0 0 6px #00F5FF)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, width: 14, height: 14, borderBottom: "2px solid #00F5FF", borderLeft: "2px solid #00F5FF", zIndex: 10, filter: "drop-shadow(0 0 6px #00F5FF)" }} />
        <div style={{ position: "absolute", bottom: 0, right: 0, width: 14, height: 14, borderBottom: "2px solid #00F5FF", borderRight: "2px solid #00F5FF", zIndex: 10, filter: "drop-shadow(0 0 6px #00F5FF)" }} />
      </>}

      {/* Image area */}
      <div style={{ height: 170, position: "relative", overflow: "hidden", background: gradient }}>
        {/* Circuit grid */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }} />
        {property.images?.[0] && (
          <img
            src={property.images[0]}
            alt={property.title}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "overlay", opacity: 0.6 }}
          />
        )}
        {/* Holo shimmer on hover */}
        {hovered && (
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at 30% 40%, rgba(0,245,255,0.15) 0%, transparent 60%)",
            animation: "shimmer 2s ease-in-out infinite",
          }} />
        )}
        {/* Scanning line on hover */}
        {hovered && (
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 2,
            background: "linear-gradient(90deg, transparent, #00F5FF, transparent)",
            animation: "scan 1.5s linear infinite",
            boxShadow: "0 0 10px #00F5FF",
          }} />
        )}
        <div style={{ position: "absolute", bottom: 10, left: 10, right: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{
            background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)",
            color: "#4A6080", fontSize: 9, letterSpacing: "0.1em",
            padding: "3px 8px", fontFamily: "'Share Tech Mono', monospace",
          }}>
            {property.location?.toUpperCase()}
          </span>
          <Badge status={property.status} />
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "14px 16px 16px" }}>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15,
          color: "#E2F0FF", marginBottom: 3,
          textShadow: hovered ? "0 0 20px rgba(0,245,255,0.35)" : "none",
          transition: "text-shadow 0.3s",
        }}>{property.title}</div>
        <div style={{ fontSize: 11, color: "#4A6080", marginBottom: 12, display: "flex", alignItems: "center", gap: 4, fontFamily: "'Share Tech Mono', monospace" }}>
          <span style={{ color: "#00F5FF", fontSize: 9 }}>◈</span> {property.location?.toUpperCase()}
        </div>

        <div style={{
          display: "flex", justifyContent: "space-between", marginBottom: 12,
          padding: "8px 0",
          borderTop: "1px solid rgba(0,245,255,0.07)",
          borderBottom: "1px solid rgba(0,245,255,0.07)",
        }}>
          <div>
            <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", marginBottom: 2 }}>PRICE/TOKEN</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>
              {formatEth(property.pricePerToken)} <span style={{ fontSize: 10, color: "#00F5FF" }}>ETH</span>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", marginBottom: 2 }}>TOTAL SUPPLY</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>
              {property.totalTokens.toLocaleString()}
            </div>
          </div>
        </div>

        <ProgressBar value={property.tokensSold} max={property.totalTokens} />
      </div>
    </Link>
  );
}
