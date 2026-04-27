export default function ListingPreview({ form }) {
  const totalValue = (parseInt(form.totalTokens || 0) * parseFloat(form.pricePerToken || 0)).toFixed(4);

  if (!form.title && !form.totalTokens) return null;

  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}
    >
      <h4 className="font-['Space_Grotesk'] font-bold text-sm mb-3" style={{ color: "var(--primary-light)" }}>
        Listing Preview
      </h4>
      <div className="space-y-2 text-sm">
        {form.title && (
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Title</span>
            <span>{form.title}</span>
          </div>
        )}
        {form.location && (
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Location</span>
            <span>{form.location}</span>
          </div>
        )}
        {form.totalTokens && (
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Tokens</span>
            <span>{form.totalTokens}</span>
          </div>
        )}
        {form.pricePerToken && (
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Price/token</span>
            <span>{form.pricePerToken} ETH</span>
          </div>
        )}
        {totalValue !== "0.0000" && (
          <>
            <div className="h-px my-2" style={{ background: "rgba(255,255,255,0.06)" }} />
            <div className="flex justify-between font-semibold">
              <span style={{ color: "var(--text-secondary)" }}>Total Value</span>
              <span style={{ color: "var(--accent)" }}>{totalValue} ETH</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}