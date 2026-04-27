const { ethers } = require("ethers");
const { CONTRACT_ADDRESS, CONTRACT_ABI, RPC_URL } = require("../config/constants");

const adminAuth = async (req, res, next) => {
  try {
    const walletAddress = req.headers["x-wallet-address"];

    if (!walletAddress) {
      return res.status(401).json({ success: false, error: "Wallet address required" });
    }

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    const adminAddress = await contract.owner();

    if (walletAddress.toLowerCase() !== adminAddress.toLowerCase()) {
      return res.status(403).json({ success: false, error: "Not authorized — admin only" });
    }

    req.adminAddress = adminAddress;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = adminAuth;
