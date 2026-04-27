export default function EmptyState({ icon = "◈", title, description, action }) {
  return (
    <div style={{ textAlign: "center", padding: "70px 0" }}>
      <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>{icon}</div>
      <h3 style={{
        fontFamily: "'Share Tech Mono', monospace", fontWeight: 700, fontSize: 12,
        color: "#4A6080", marginBottom: 8, letterSpacing: "0.1em",
      }}>
        {title}
      </h3>
      <p style={{ fontSize: 13, color: "#2A3A50", marginBottom: 12 }}>
        {description}
      </p>
      {action}
    </div>
  );
}
