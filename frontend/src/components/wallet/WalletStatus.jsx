import { useWallet } from "@/hooks/useWallet";
import { shortenAddress } from "@/utils/formatters";

export default function WalletStatus() {
  const { address, isConnected } = useWallet();

  if (!isConnected) return null;

  return (
    <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--accent)" }}>
      <div
        className="w-[7px] h-[7px] rounded-full"
        style={{ background: "#10B981", boxShadow: "0 0 6px #10B981" }}
      />
      Connected:{" "}
      <span className="font-mono" style={{ color: "var(--text-secondary)" }}>
        {shortenAddress(address)}
      </span>
    </div>
  );
}