import ContractABI from "./PropShareMarketplace.json";

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS || "0xYOUR_CONTRACT_ADDRESS";

export const ABI = ContractABI.abi;

export const SEPOLIA_CHAIN_ID = "0xaa36a7";

export const ETHERSCAN_BASE = "https://sepolia.etherscan.io";

export const STATUS_CONFIG = {
  LISTED: { label: "LISTED", color: "#00F5FF", bg: "rgba(0,245,255,0.1)" },
  FUNDING: { label: "FUNDING", color: "#CAFF00", bg: "rgba(202,255,0,0.1)" },
  FULLY_FUNDED: { label: "FUNDED", color: "#00FF88", bg: "rgba(0,255,136,0.1)" },
  REMOVED: { label: "REMOVED", color: "#FF0080", bg: "rgba(255,0,128,0.1)" },
};

export const PROPERTY_GRADIENTS = [
  "linear-gradient(135deg, hsl(180deg 80% 8%) 0%, hsl(180deg 70% 14%) 100%)",
  "linear-gradient(135deg, hsl(260deg 80% 8%) 0%, hsl(260deg 70% 14%) 100%)",
  "linear-gradient(135deg, hsl(140deg 80% 8%) 0%, hsl(140deg 70% 14%) 100%)",
  "linear-gradient(135deg, hsl(40deg 80% 8%) 0%, hsl(40deg 70% 14%) 100%)",
  "linear-gradient(135deg, hsl(290deg 80% 8%) 0%, hsl(290deg 70% 14%) 100%)",
  "linear-gradient(135deg, hsl(0deg 80% 8%) 0%, hsl(0deg 70% 14%) 100%)",
];