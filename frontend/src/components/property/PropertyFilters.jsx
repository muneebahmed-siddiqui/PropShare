export default function PropertyFilters({ filter, setFilter }) {
  const filters = ["ALL", "LISTED", "FUNDING", "FULLY_FUNDED"];

  return (
    <div
      className="flex gap-2 rounded-xl p-1.5"
      style={{ background: "var(--bg-card)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      {filters.map((f) => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          className="rounded-lg px-4 py-[7px] text-xs font-semibold cursor-pointer transition-all border-none"
          style={{
            background: filter === f ? "var(--primary)" : "transparent",
            color: filter === f ? "#fff" : "var(--text-muted)",
          }}
        >
          {f === "ALL" ? "All Properties" : f.replace("_", " ")}
        </button>
      ))}
    </div>
  );
}