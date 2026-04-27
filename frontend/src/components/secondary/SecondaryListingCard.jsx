import Badge from "@/components/common/Badge";
import { formatEth, shortenAddress } from "@/utils/formatters";
import { PROPERTY_GRADIENTS } from "@/utils/constants";

export default function SecondaryListingCard({ listing, index = 0, onBuy }) {
  const gradient = PROPERTY_GRADIENTS[index % PROPERTY_GRADIENTS.length];

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all"
      style={{
        background: "var(--bg-card)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="h-24 relative" style={{ background: gradient }}>
        <div className="absolute bottom-2.5 right-2.5">
          <Badge status={listing.status || "FUNDING"} />
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-['Space_Grotesk'] font-bold text-[15px] mb-0.5" style={{ color: "var(--text-primary)" }}>
          {listing.propertyTitle || `Property #${listing.propertyId}`}
        </h3>
        <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
          Seller: {shortenAddress(listing.seller)}
        </p>

        <div className="space-y-2 text-sm mb-5">
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Tokens</span>
            <span className="font-semibold">{listing.amount}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Price/token</span>
            <span className="font-bold">{formatEth(listing.pricePerToken)} ETH</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--text-muted)" }}>Total cost</span>
            <span className="font-bold" style={{ color: "var(--accent)" }}>
              {formatEth((BigInt(listing.pricePerToken) * BigInt(listing.amount)).toString())} ETH
            </span>
          </div>
        </div>

        <button
          onClick={() => onBuy?.(listing)}
          className="w-full rounded-lg py-2.5 text-xs font-semibold cursor-pointer transition-all"
          style={{
            background: "rgba(99,102,241,0.12)",
            border: "1px solid rgba(99,102,241,0.25)",
            color: "var(--primary-light)",
          }}
        >
          Buy Tokens
        </button>
      </div>
    </div>
  );
}