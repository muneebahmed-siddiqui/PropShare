import { network } from "hardhat";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function updateEnvFile(filePath, key, value) {
  let content = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const regex = new RegExp(`^${key}=.*$`, "m");
  if (regex.test(content)) {
    content = content.replace(regex, `${key}=${value}`);
  } else {
    content = content.trimEnd() + `\n${key}=${value}\n`;
  }
  fs.writeFileSync(filePath, content);
}

async function main() {
  const connection = await network.connect();

  console.log("Deploying PropShareMarketplace...");

  const [deployer] = await connection.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const Factory = await connection.ethers.getContractFactory("PropShareMarketplace", deployer);
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("PropShareMarketplace deployed to:", address);

  // Auto-update backend .env
  const backendEnv = path.resolve(__dirname, "../../backend/.env");
  updateEnvFile(backendEnv, "CONTRACT_ADDRESS", address);
  console.log("Updated backend/.env CONTRACT_ADDRESS =", address);

  // Auto-update frontend .env
  const frontendEnv = path.resolve(__dirname, "../../frontend/.env");
  updateEnvFile(frontendEnv, "VITE_CONTRACT_ADDRESS", address);
  console.log("Updated frontend/.env VITE_CONTRACT_ADDRESS =", address);

  console.log("\nDone! Restart your backend and frontend servers.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
