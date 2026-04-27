import ProgressBar from "@/components/common/ProgressBar";
import { formatEth } from "@/utils/formatters";

export default function FundingProgress({ property }) {
  const { tokensSold, totalTokens, pricePerToken } = property;
  const progress = ((tokensSold / totalTokens) * 100).toFixed(1);

  return (
    <div
      className="rounded-xl p-6"
      style={{ background: "var(--bg-card)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="flex justify-between text-sm mb-2">
        <span>
          {tokensSold} of {totalTokens} tokens sold
        </span>
        <span className="font-medium">{progress}%</span>
      </div>

      <ProgressBar value={tokensSold} max={totalTokens} />

      <div className="flex justify-between text-xs mt-3" style={{ color: "var(--text-muted)" }}>
        <span>
          {formatEth((BigInt(pricePerToken) * BigInt(tokensSold)).toString())} ETH raised
        </span>
        <span>
          Goal: {formatEth((BigInt(pricePerToken) * BigInt(totalTokens)).toString())} ETH
        </span>
      </div>
    </div>
  );
}