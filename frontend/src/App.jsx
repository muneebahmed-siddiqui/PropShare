import { Routes, Route } from "react-router-dom";
import Navbar from "@/components/common/Navbar";
import Ticker from "@/components/common/Ticker";
import Landing from "@/pages/Landing";
import Marketplace from "@/pages/Marketplace";
import PropertyPage from "@/pages/PropertyPage";
import ListProperty from "@/pages/ListProperty";
import Dashboard from "@/pages/Dashboard";
import SecondaryMarket from "@/pages/SecondaryMarket";
import Admin from "@/pages/Admin";
import CyberCursor from "@/components/common/CyberCursor";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

function Footer() {
  return (
    <footer style={{ borderTop: "1px solid rgba(0,245,255,0.06)", padding: "28px 24px", marginTop: 60 }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 30, height: 30,
            clipPath: clipCorner(8),
            background: "linear-gradient(135deg, rgba(0,245,255,0.2), rgba(123,47,255,0.2))",
            border: "1.5px solid rgba(0,245,255,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, fontWeight: 900, color: "#00F5FF",
            fontFamily: "'Share Tech Mono', monospace",
            boxShadow: "0 0 12px rgba(0,245,255,0.2)",
          }}>PS</div>
          <div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 14, color: "#E2F0FF" }}>PropShare</div>
            <div style={{ fontSize: 9, color: "rgba(0,245,255,0.4)", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.14em" }}>RWA PROTOCOL // SEPOLIA TESTNET</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 28 }}>
          {["DOCS", "CONTRACT", "AUDIT", "GITHUB"].map((l) => (
            <span key={l} style={{ fontSize: 10, color: "#2A4060", cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em", transition: "color 0.2s" }}
              onMouseEnter={(e) => e.target.style.color = "#00F5FF"}
              onMouseLeave={(e) => e.target.style.color = "#2A4060"}
            >{l}</span>
          ))}
        </div>
        <div style={{ fontSize: 10, color: "#1A2840", fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em" }}>
          &copy; 2026 PROPSHARE PROTOCOL
        </div>
      </div>
      <div style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(0,245,255,0.2), rgba(123,47,255,0.2), transparent)", marginTop: 24, maxWidth: 1240, margin: "24px auto 0" }} />
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Custom cursor */}
      <CyberCursor />
      {/* Scanlines overlay */}
      <div className="scanlines" />
      {/* CRT vignette */}
      <div className="vignette" />

      <div style={{ position: "relative", zIndex: 2 }}>
        <Navbar />
        <Ticker />
        <main className="animate-fade-in">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/property/:propertyId" element={<PropertyPage />} />
            <Route path="/list" element={<ListProperty />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/secondary-market" element={<SecondaryMarket />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}
