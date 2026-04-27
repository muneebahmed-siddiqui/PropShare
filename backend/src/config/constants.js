const path = require("path");
const fs = require("fs");

// Load ABI from the shared folder
const abiPath = path.join(__dirname, "../../../shared/abi/PropShareMarketplace.json");
const contractJson = JSON.parse(fs.readFileSync(abiPath, "utf8"));

module.exports = {
  CONTRACT_ADDRESS: process.env.CONTRACT_ADDRESS,
  CONTRACT_ABI: contractJson.abi,
  RPC_URL: process.env.RPC_URL || process.env.SEPOLIA_RPC_URL,
  SEPOLIA_RPC_URL: process.env.SEPOLIA_RPC_URL,
};