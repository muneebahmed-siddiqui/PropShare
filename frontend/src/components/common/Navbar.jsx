import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { useAdmin } from "@/hooks/useAdmin";
import { shortenAddress } from "@/utils/formatters";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function Navbar() {
  const { address, isConnected, connect, disconnect } = useWallet();
  const { isAdmin } = useAdmin();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { path: "/marketplace", label: "MARKET" },
    { path: "/secondary-market", label: "TRADE" },
    { path: "/list", label: "LIST" },
    ...(isConnected ? [{ path: "/dashboard", label: "PORTFOLIO" }] : []),
    ...(isAdmin ? [{ path: "/admin", label: "ADMIN" }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: scrolled ? "rgba(5,8,16,0.95)" : "rgba(5,8,16,0.7)",
      backdropFilter: "blur(20px)",
      borderBottom: `1px solid ${scrolled ? "rgba(0,245,255,0.15)" : "transparent"}`,
      transition: "all 0.3s",
    }}>
      {/* Top neon line */}
      <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #00F5FF, #7B2FFF, #FF0080, transparent)", opacity: 0.6 }} />

      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", userSelect: "none", textDecoration: "none" }}>
          <div style={{
            width: 34, height: 34, clipPath: clipCorner(8),
            background: "linear-gradient(135deg, rgba(0,245,255,0.2), rgba(123,47,255,0.2))",
            border: "1.5px solid rgba(0,245,255,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, fontSize: 12, color: "#00F5FF",
            boxShadow: "0 0 16px rgba(0,245,255,0.3), inset 0 0 16px rgba(0,245,255,0.07)",
            fontFamily: "'Share Tech Mono', monospace",
          }}>PS</div>
          <div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 17, color: "#E2F0FF", letterSpacing: "-0.02em", lineHeight: 1 }}>PropShare</div>
            <div style={{ fontSize: 8, color: "#00F5FF", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.18em", lineHeight: 1.2 }}>RWA PROTOCOL</div>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 2 }} className="hidden md:flex">
          {links.map((l) => {
            const active = isActive(l.path);
            return (
              <Link key={l.path} to={l.path} style={{
                background: active ? "rgba(0,245,255,0.1)" : "transparent",
                border: `1px solid ${active ? "rgba(0,245,255,0.27)" : "transparent"}`,
                padding: "6px 14px", fontSize: 11, fontWeight: 700,
                color: active ? "#00F5FF" : "#4A6080",
                cursor: "pointer", transition: "all 0.2s", textDecoration: "none",
                fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em",
                clipPath: active ? clipCorner(7) : "none",
                boxShadow: active ? "0 0 12px rgba(0,245,255,0.2)" : "none",
                textShadow: active ? "0 0 10px #00F5FF" : "none",
              }}>{l.label}</Link>
            );
          })}
        </div>

        {/* Wallet + Mobile Toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {isConnected ? (
            <>
              <div style={{
                display: "flex", alignItems: "center", gap: 7,
                background: "rgba(0,255,136,0.07)",
                border: "1px solid rgba(0,255,136,0.25)",
                padding: "6px 14px", clipPath: clipCorner(8),
              }}>
                <div style={{ width: 7, height: 7, background: "#00FF88", borderRadius: "50%", boxShadow: "0 0 8px #00FF88", animation: "blink 2s infinite" }} />
                <span style={{ fontSize: 11, color: "#00FF88", fontFamily: "'Share Tech Mono', monospace" }}>{shortenAddress(address)}</span>
              </div>
              <button onClick={disconnect} style={{
                background: "transparent", border: "1px solid rgba(255,0,128,0.27)",
                padding: "6px 12px", fontSize: 10, color: "#FF0080", cursor: "pointer",
                fontFamily: "'Share Tech Mono', monospace", clipPath: clipCorner(6),
                transition: "all 0.2s",
              }}>DISCONNECT</button>
            </>
          ) : (
            <button onClick={connect} style={{
              background: "rgba(0,245,255,0.13)", border: "1.5px solid #00F5FF",
              clipPath: clipCorner(10),
              padding: "11px 24px", fontSize: 13, fontWeight: 700,
              color: "#00F5FF", cursor: "pointer",
              fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.08em",
              boxShadow: "0 0 8px rgba(0,245,255,0.2)",
              transition: "all 0.2s",
            }}>CONNECT_WALLET</button>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden"
            style={{ background: "transparent", border: "none", color: "#4A6080", cursor: "pointer", marginLeft: 8, padding: 4 }}
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden" style={{ borderTop: "1px solid rgba(0,245,255,0.06)", padding: "12px 24px", background: "rgba(5,8,16,0.98)" }}>
          {links.map((l) => (
            <Link key={l.path} to={l.path} onClick={() => setMobileOpen(false)} style={{
              display: "block", padding: "10px 0", fontSize: 12,
              color: isActive(l.path) ? "#00F5FF" : "#4A6080",
              textDecoration: "none", fontFamily: "'Share Tech Mono', monospace",
              letterSpacing: "0.1em",
            }}>{l.label}</Link>
          ))}
        </div>
      )}
    </nav>
  );
}
