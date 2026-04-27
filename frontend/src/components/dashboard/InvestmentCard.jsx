import { Link } from "react-router-dom";
import Badge from "@/components/common/Badge";
import { formatEth } from "@/utils/formatters";
import { PROPERTY_GRADIENTS } from "@/utils/constants";

export default function InvestmentCard({ investment, index = 0, onSell }) {
  const { property, tokenBalance, currentValueWei } = investment;
  const gradient = PROPERTY_GRADIENTS[index % PROPERTY_GRADIENTS.length];

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "var(--bg-card)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="h-24 relative" style={{ background: gradient }}>
        <div className="absolute bottom-2.5 right-2.5">
          <Badge status={property.status} />
        </div>
      </div>
      <div className="p-5">
        <Link
          to={`/property/${property.propertyId}`}
          className="no-underline"
        >
          <div className="font-['Space_Grotesk'] font-bold text-[15px] mb-0.5" style={{ color: "var(--text-primary)" }}>
            {property.title}
          </div>
          <div className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
            {property.location}
          </div>
        </Link>

        <div className="flex justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-dim)" }}>
              Tokens Owned
            </div>
            <div className="text-lg font-extrabold font-['Space_Grotesk']" style={{ color: "var(--text-primary)" }}>
              {tokenBalance}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-dim)" }}>
              Value
            </div>
            <div className="text-lg font-extrabold font-['Space_Grotesk']" style={{ color: "var(--accent)" }}>
              {formatEth(currentValueWei)} ETH
            </div>
          </div>
        </div>

        {onSell && (
          <button
            onClick={() => onSell(property.propertyId, tokenBalance)}
            className="w-full mt-4 rounded-lg py-2 text-xs font-semibold cursor-pointer"
            style={{
              background: "rgba(245,158,11,0.12)",
              border: "1px solid rgba(245,158,11,0.25)",
              color: "var(--warning)",
            }}
          >
            Sell Tokens
          </button>
        )}
      </div>
    </div>
  );
}