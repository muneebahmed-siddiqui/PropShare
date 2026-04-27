import { ethers } from "ethers";
import { CONTRACT_ADDRESS, ABI } from "@/utils/constants";

export function useContract() {
  const getReadContract = () => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
  };

  const getWriteContract = async () => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  };

  return { getReadContract, getWriteContract };
}