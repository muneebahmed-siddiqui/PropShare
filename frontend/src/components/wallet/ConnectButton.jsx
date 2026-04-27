import { useWallet } from "@/hooks/useWallet";
import { shortenAddress } from "@/utils/formatters";

export default function ConnectButton() {
  const { address, isConnected, connect, disconnect } = useWallet();

  if (isConnected) {
    return (
      <div className="flex items-center gap-2.5">
        <div
          className="flex items-center gap-1.5 rounded-[10px] px-3 py-[7px]"
          style={{
            background: "rgba(16,185,129,0.12)",
            border: "1px solid rgba(16,185,129,0.25)",
          }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: "#10B981", boxShadow: "0 0 8px #10B981" }}
          />
          <span className="text-xs font-semibold font-mono" style={{ color: "#10B981" }}>
            {shortenAddress(address)}
          </span>
        </div>
        <button
          onClick={disconnect}
          className="rounded-lg px-3 py-[7px] text-xs cursor-pointer"
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "var(--text-muted)",
          }}
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      className="border-none rounded-[10px] px-[18px] py-[9px] text-[13px] font-semibold text-white cursor-pointer"
      style={{
        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
        boxShadow: "0 0 20px rgba(99,102,241,0.35)",
      }}
    >
      Connect Wallet
    </button>
  );
}