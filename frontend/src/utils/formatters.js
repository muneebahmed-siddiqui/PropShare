import { ethers } from "ethers";

export function shortenAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatEth(weiString) {
  if (!weiString) return "0";
  return ethers.formatEther(weiString);
}

export function formatUSD(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function weiToUSD(weiString, ethPriceUSD) {
  if (!weiString || !ethPriceUSD) return "$0.00";
  const eth = parseFloat(ethers.formatEther(weiString));
  return formatUSD(eth * ethPriceUSD);
}

export function etherscanTx(hash) {
  return `https://sepolia.etherscan.io/tx/${hash}`;
}

export function etherscanAddress(address) {
  return `https://sepolia.etherscan.io/address/${address}`;
}