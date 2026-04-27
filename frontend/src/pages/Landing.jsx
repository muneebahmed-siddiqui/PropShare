import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import StatCard from "@/components/common/StatCard";
import ProgressBar from "@/components/common/ProgressBar";
import Badge from "@/components/common/Badge";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

function NeonButton({ children, onClick, to, color = "#00F5FF", style = {} }) {
  const [hov, setHov] = useState(false);
  const Tag = to ? Link : "button";
  const extraProps = to ? { to } : { onClick };
  return (
    <Tag
      {...extraProps}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? color : `${color}22`,
        border: `1.5px solid ${color}`,
        clipPath: clipCorner(10),
        padding: "13px 28px", fontSize: 13, fontWeight: 700,
        color: hov ? "#050810" : color,
        cursor: "pointer", fontFamily: "'Share Tech Mono', monospace",
        letterSpacing: "0.08em", textDecoration: "none", display: "inline-block",
        boxShadow: hov ? `0 0 20px ${color}77, 0 0 40px ${color}33, inset 0 0 20px ${color}11` : `0 0 8px ${color}33`,
        transition: "all 0.2s cubic-bezier(.4,0,.2,1)",
        transform: hov ? "scale(1.03)" : "scale(1)",
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

export default function Landing() {
  const { connect, isConnected } = useWallet();
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 180);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { label: "TOTAL_PROPERTIES", value: "24", sub: "+3 THIS WEEK", icon: "⬡", accent: "#00F5FF" },
    { label: "VALUE_LOCKED", value: "$12.4M", sub: "↑ 18% MTD", icon: "◈", accent: "#00FF88" },
    { label: "ACTIVE_INVESTORS", value: "1,847", sub: "14 JURISDICTIONS", icon: "⬢", accent: "#CAFF00" },
    { label: "AVG_ANNUAL_YIELD", value: "9.1%", sub: "PAID IN ETH", icon: "▲", accent: "#7B2FFF" },
  ];

  const features = [
    { icon: "⬡", title: "FRACTIONAL OWNERSHIP", desc: "Buy as little as 1 token. Own prime real estate from 0.01 ETH.", color: "#00F5FF" },
    { icon: "⇄", title: "LIQUID SECONDARY MKT", desc: "Trade tokens 24/7. No lock-ups, no waiting.", color: "#00FF88" },
    { icon: "🔐", title: "ON-CHAIN SECURED", desc: "All records on Ethereum. Immutable and auditable.", color: "#CAFF00" },
    { icon: "◈", title: "REAL-TIME ANALYTICS", desc: "Portfolio performance, yields, and price history live.", color: "#7B2FFF" },
  ];

  const floatingCards = [
    { title: "Oceanfront Villa", loc: "MIAMI BEACH, FL", status: "FUNDING", hue: "180deg", sold: 780, total: 1000 },
    { title: "Manhattan Studio", loc: "NEW YORK, NY", status: "FUNDING", hue: "260deg", sold: 225, total: 500 },
    { title: "Malibu Beach House", loc: "MALIBU, CA", status: "FULLY_FUNDED", hue: "140deg", sold: 800, total: 800 },
  ];

  return (
    <div>
      {/* HERO */}
      <section style={{ position: "relative", minHeight: "90vh", display: "flex", alignItems: "center", overflow: "hidden" }}>
        {/* Animated grid */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          animation: "gridMove 12s linear infinite",
        }} />
        {/* Large orb */}
        <div style={{ position: "absolute", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,245,255,0.05) 0%, rgba(123,47,255,0.03) 40%, transparent 70%)", top: -200, right: -150, pointerEvents: "none", animation: "orbPulse 6s ease-in-out infinite" }} />
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,0,128,0.04) 0%, transparent 70%)", bottom: -100, left: -100, pointerEvents: "none", animation: "orbPulse 8s ease-in-out infinite reverse" }} />

        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "60px 24px", position: "relative", zIndex: 1, width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          {/* Left */}
          <div>
            {/* Status pill */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(0,245,255,0.06)", border: "1px solid rgba(0,245,255,0.2)", clipPath: clipCorner(10), padding: "6px 14px", marginBottom: 28 }}>
              <div style={{ width: 7, height: 7, background: "#00FF88", boxShadow: "0 0 8px #00FF88", animation: "blink 2s infinite" }} />
              <span style={{ fontSize: 10, color: "#00F5FF", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.14em" }}>LIVE // ETHEREUM SEPOLIA</span>
            </div>

            {/* Glitch title */}
            <div style={{ position: "relative", marginBottom: 22 }}>
              <h1 style={{
                fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(36px, 4.5vw, 60px)",
                fontWeight: 900, color: "#E2F0FF", lineHeight: 1.06, letterSpacing: "-0.03em",
                position: "relative",
                textShadow: glitch ? "3px 0 #FF0080, -3px 0 #00F5FF" : "none",
                transition: "text-shadow 0.05s",
              }}>
                OWN REAL ESTATE.<br />
                <span style={{
                  background: "linear-gradient(90deg, #00F5FF, #7B2FFF, #FF0080)",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  filter: glitch ? "blur(1px)" : "none",
                  display: "inline-block",
                  animation: "gradShift 4s linear infinite",
                }}>TRADE LIKE CRYPTO.</span>
              </h1>
              {/* Glitch shadow layers */}
              {glitch && <>
                <h1 aria-hidden="true" style={{
                  position: "absolute", top: 0, left: 2, fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: "clamp(36px, 4.5vw, 60px)", fontWeight: 900, color: "#FF0080",
                  lineHeight: 1.06, letterSpacing: "-0.03em", opacity: 0.25, pointerEvents: "none",
                  clipPath: "polygon(0 30%, 100% 30%, 100% 55%, 0 55%)",
                }}>OWN REAL ESTATE.<br />TRADE LIKE CRYPTO.</h1>
                <h1 aria-hidden="true" style={{
                  position: "absolute", top: 0, left: -2, fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: "clamp(36px, 4.5vw, 60px)", fontWeight: 900, color: "#00F5FF",
                  lineHeight: 1.06, letterSpacing: "-0.03em", opacity: 0.2, pointerEvents: "none",
                  clipPath: "polygon(0 60%, 100% 60%, 100% 78%, 0 78%)",
                }}>OWN REAL ESTATE.<br />TRADE LIKE CRYPTO.</h1>
              </>}
            </div>

            <p style={{ fontSize: 16, color: "#4A6080", lineHeight: 1.75, marginBottom: 36, maxWidth: 460, fontFamily: "Inter, sans-serif" }}>
              PropShare tokenizes real-world properties on Ethereum. Buy fractional ownership, earn rental yields, and trade tokens on our secondary market — <span style={{ color: "#00F5FF" }}>24/7, permissionless.</span>
            </p>

            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 36 }}>
              <NeonButton to="/marketplace" color="#00F5FF">▶ BROWSE_PROPERTIES</NeonButton>
              {!isConnected && (
                <NeonButton onClick={connect} color="#FF0080">CONNECT_WALLET</NeonButton>
              )}
            </div>

            {/* Trust row */}
            <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
              {["NON-CUSTODIAL", "AUDITED", "ERC-1155 TOKENS", "SEPOLIA LIVE"].map((t) => (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em" }}>
                  <span style={{ color: "#00F5FF", fontSize: 12 }}>✓</span>{t}
                </div>
              ))}
            </div>
          </div>

          {/* Right — floating cards */}
          <div style={{ position: "relative", height: 480 }} className="hidden lg:block">
            {floatingCards.map((card, i) => (
              <div key={i} style={{
                position: "absolute",
                top: [0, 130, 260][i],
                left: [40, 0, 65][i],
                width: i === 1 ? 310 : 270,
                zIndex: i === 1 ? 3 : i === 0 ? 2 : 1,
                opacity: i === 2 ? 0.65 : 1,
                animation: `float${i + 1} ${5 + i * 1.5}s ease-in-out infinite alternate`,
              }}>
                <div style={{
                  background: "#080D1A", clipPath: clipCorner(14), overflow: "hidden",
                  boxShadow: i === 1 ? "0 0 0 1px rgba(0,245,255,0.3), 0 24px 64px rgba(0,0,0,0.6)" : "0 0 0 1px rgba(0,245,255,0.1), 0 12px 32px rgba(0,0,0,0.4)",
                }}>
                  <div style={{ height: 100, background: `linear-gradient(135deg, hsl(${card.hue} 80% 8%), hsl(${card.hue} 70% 14%))`, position: "relative" }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                    <div style={{ position: "absolute", bottom: 8, right: 8 }}><Badge status={card.status} /></div>
                  </div>
                  <div style={{ padding: "12px 14px" }}>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13, color: "#E2F0FF" }}>{card.title}</div>
                    <div style={{ fontSize: 10, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", margin: "2px 0 8px" }}>
                      <span style={{ color: "#00F5FF", fontSize: 8 }}>◈</span> {card.loc}
                    </div>
                    <ProgressBar value={card.sold} max={card.total} />
                  </div>
                </div>
              </div>
            ))}
            {/* Decorative HUD lines */}
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.2 }}>
              <line x1="0" y1="100" x2="60" y2="100" stroke="#00F5FF" strokeWidth="1" />
              <line x1="0" y1="100" x2="0" y2="160" stroke="#00F5FF" strokeWidth="1" />
              <circle cx="0" cy="100" r="3" fill="#00F5FF" />
              <line x1="380" y1="10" x2="320" y2="10" stroke="#FF0080" strokeWidth="1" />
              <line x1="380" y1="10" x2="380" y2="70" stroke="#FF0080" strokeWidth="1" />
              <circle cx="380" cy="10" r="3" fill="#FF0080" />
            </svg>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120, background: "linear-gradient(to bottom, transparent, #050810)", pointerEvents: "none" }} />
      </section>

      {/* STATS */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px 80px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {stats.map((s) => <StatCard key={s.label} {...s} />)}
        </div>
      </section>

      {/* FEATURES */}
      <section style={{
        borderTop: "1px solid rgba(0,245,255,0.08)",
        borderBottom: "1px solid rgba(0,245,255,0.08)",
        background: "linear-gradient(180deg, rgba(0,245,255,0.02) 0%, transparent 100%)",
        padding: "80px 24px",
      }}>
        <div style={{ maxWidth: 1240, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 12 }}>// PROTOCOL_FEATURES</div>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 36, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.03em" }}>WHY PROPSHARE?</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
            {features.map((f) => (
              <div key={f.title} style={{
                background: "#080D1A", clipPath: clipCorner(12), padding: "26px 22px",
                border: "1px solid rgba(0,245,255,0.07)", position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle, ${f.color}0D 0%, transparent 70%)` }} />
                <div style={{ width: 44, height: 44, clipPath: clipCorner(8), background: `${f.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 16, border: `1px solid ${f.color}33` }}>{f.icon}</div>
                <h3 style={{ fontFamily: "'Share Tech Mono', monospace", fontWeight: 700, fontSize: 11, color: f.color, marginBottom: 10, letterSpacing: "0.1em" }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: "#4A6080", lineHeight: 1.65, fontFamily: "Inter, sans-serif" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 36 }}>
          <div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 6 }}>// FEATURED_ASSETS</div>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 30, fontWeight: 900, color: "#E2F0FF", letterSpacing: "-0.02em" }}>ACTIVE PROPERTIES</h2>
          </div>
          <NeonButton to="/marketplace" color="#00F5FF" style={{ fontSize: 11 }}>VIEW_ALL →</NeonButton>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
          {[
            { title: "Oceanfront Villa", loc: "MIAMI BEACH, FL", status: "FUNDING", hue: "180deg", price: "0.05 ETH", value: "$2.4M", sold: 780, total: 1000, apy: "9.2%", type: "RESIDENTIAL" },
            { title: "Manhattan Studio", loc: "NEW YORK, NY", status: "FUNDING", hue: "260deg", price: "0.12 ETH", value: "$1.8M", sold: 225, total: 500, apy: "7.8%", type: "COMMERCIAL" },
            { title: "Malibu Beach House", loc: "MALIBU, CA", status: "FULLY_FUNDED", hue: "140deg", price: "0.08 ETH", value: "$3.1M", sold: 800, total: 800, apy: "11.4%", type: "RESIDENTIAL" },
          ].map((p, i) => (
            <Link to="/marketplace" key={i} style={{
              background: "#080D1A", clipPath: clipCorner(14), overflow: "hidden",
              cursor: "pointer", textDecoration: "none",
              boxShadow: "0 0 0 1px rgba(0,245,255,0.1), 0 4px 20px rgba(0,0,0,0.4)",
              transition: "all 0.32s cubic-bezier(.4,0,.2,1)",
            }}>
              <div style={{ position: "relative", height: 170, background: `linear-gradient(135deg, hsl(${p.hue} 80% 8%), hsl(${p.hue} 70% 14%))`, overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,245,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.04) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                <div style={{ position: "absolute", top: 10, left: 10, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", color: "#CAFF00", fontSize: 11, fontWeight: 800, padding: "3px 10px", clipPath: clipCorner(6), fontFamily: "'Share Tech Mono', monospace", boxShadow: "0 0 12px rgba(202,255,0,0.27)", border: "1px solid rgba(202,255,0,0.2)" }}>{p.apy} APY</div>
                <div style={{ position: "absolute", top: 10, right: 10 }}><Badge status={p.status} /></div>
                <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", color: "#4A6080", fontSize: 9, letterSpacing: "0.1em", padding: "3px 8px", fontFamily: "'Share Tech Mono', monospace" }}>{p.type}</div>
              </div>
              <div style={{ padding: "14px 16px 16px" }}>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15, color: "#E2F0FF", marginBottom: 3 }}>{p.title}</div>
                <div style={{ fontSize: 11, color: "#4A6080", marginBottom: 12, display: "flex", alignItems: "center", gap: 4, fontFamily: "'Share Tech Mono', monospace" }}>
                  <span style={{ color: "#00F5FF", fontSize: 9 }}>◈</span> {p.loc}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, padding: "8px 0", borderTop: "1px solid rgba(0,245,255,0.07)", borderBottom: "1px solid rgba(0,245,255,0.07)" }}>
                  <div>
                    <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", marginBottom: 2 }}>PRICE/TOKEN</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{p.price}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 9, color: "#4A6080", fontFamily: "'Share Tech Mono', monospace", marginBottom: 2 }}>TOTAL VALUE</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#E2F0FF", fontFamily: "'Space Grotesk', sans-serif" }}>{p.value}</div>
                  </div>
                </div>
                <ProgressBar value={p.sold} max={p.total} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: 1240, margin: "0 auto 80px", padding: "0 24px" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(0,245,255,0.04) 0%, rgba(123,47,255,0.04) 100%)",
          clipPath: clipCorner(20), padding: "56px 48px", textAlign: "center", position: "relative", overflow: "hidden",
          border: "1px solid rgba(0,245,255,0.14)",
        }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "#00F5FF", letterSpacing: "0.2em", marginBottom: 14, position: "relative" }}>// INITIATE_SEQUENCE</div>
          <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, fontWeight: 900, color: "#E2F0FF", marginBottom: 14, position: "relative" }}>READY TO INVEST?</h2>
          <p style={{ fontSize: 15, color: "#4A6080", marginBottom: 32, position: "relative", fontFamily: "Inter, sans-serif" }}>Join 1,847 investors earning yield on tokenized real estate.</p>
          <NeonButton to="/marketplace" color="#00F5FF" style={{ fontSize: 14, padding: "14px 36px", position: "relative" }}>
            ENTER_MARKETPLACE →
          </NeonButton>
        </div>
      </section>
    </div>
  );
}
