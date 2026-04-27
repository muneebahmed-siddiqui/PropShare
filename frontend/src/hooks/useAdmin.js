import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useContract } from "./useContract";

export function useAdmin() {
  const { address, isConnected } = useSelector((state) => state.wallet);
  const { getReadContract } = useContract();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      if (!isConnected || !address) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      try {
        const contract = getReadContract();
        const owner = await contract.owner();
        setIsAdmin(owner.toLowerCase() === address.toLowerCase());
      } catch (err) {
        console.error("Admin check failed:", err);
        setIsAdmin(false);
      }
      setLoading(false);
    };
    check();
  }, [address, isConnected]);

  return { isAdmin, loading };
}
