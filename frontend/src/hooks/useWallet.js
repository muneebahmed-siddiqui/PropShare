import { useDispatch, useSelector } from "react-redux";
import { setWallet, setBalance, disconnectWallet } from "../store/slices/walletSlice";
import toast from "react-hot-toast";

// Both Hardhat local and Sepolia accepted
const HARDHAT_CHAIN_ID = "0x7a69";   // 31337
const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111

export function useWallet() {
  const dispatch = useDispatch();
  const wallet = useSelector((state) => state.wallet);

  const connect = async () => {
    if (!window.ethereum) {
      toast.error("Please install MetaMask!");
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const chainId = await window.ethereum.request({ method: "eth_chainId" });

      if (chainId !== HARDHAT_CHAIN_ID && chainId !== SEPOLIA_CHAIN_ID) {
        toast.error("Please switch to Hardhat Local or Sepolia in MetaMask");
        return;
      }

      dispatch(setWallet({ address: accounts[0], chainId }));
      toast.success("Wallet connected!");

      const balance = await window.ethereum.request({
        method: "eth_getBalance",
        params: [accounts[0], "latest"],
      });
      dispatch(setBalance(balance));
    } catch (err) {
      toast.error("Failed to connect wallet");
      console.error(err);
    }
  };

  const disconnect = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({
          method: "wallet_revokePermissions",
          params: [{ eth_accounts: {} }],
        });
      } catch (_) {
        // wallet_revokePermissions not supported in all providers — ignore
      }
    }
    dispatch(disconnectWallet());
    toast.success("Wallet disconnected");
  };

  return { ...wallet, connect, disconnect };
}