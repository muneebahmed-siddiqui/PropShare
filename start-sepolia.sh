#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────
# PropShare — Sepolia Testnet Launcher
# Compiles contracts, deploys to Sepolia, resets MongoDB,
# starts backend and frontend. Live on Sepolia testnet.
# ─────────────────────────────────────────────────────────────────────
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BLOCKCHAIN_DIR="$ROOT_DIR/blockchain"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

# Colors
GREEN='\033[0;32m'; CYAN='\033[0;36m'; YELLOW='\033[1;33m'
RED='\033[0;31m'; BOLD='\033[1m'; NC='\033[0m'

PIDS=()

cleanup() {
  echo -e "\n${YELLOW}Shutting down all services...${NC}"
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null && wait "$pid" 2>/dev/null
  done
  echo -e "${GREEN}All services stopped.${NC}"
  exit 0
}
trap cleanup SIGINT SIGTERM

echo -e "${BOLD}${CYAN}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║            PropShare — Sepolia Testnet Launcher             ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# ── 0. Validate Sepolia env vars ────────────────────────────────────
echo -e "${CYAN}[0/7] Validating Sepolia configuration...${NC}"

# Load blockchain .env
if [ -f "$BLOCKCHAIN_DIR/.env" ]; then
  export $(grep -v '^#' "$BLOCKCHAIN_DIR/.env" | xargs)
fi

if [ -z "$SEPOLIA_RPC_URL" ]; then
  echo -e "${RED}  ERROR: SEPOLIA_RPC_URL not set in blockchain/.env${NC}"
  echo "  Add: SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY"
  exit 1
fi

if [ -z "$SEPOLIA_PRIVATE_KEY" ]; then
  echo -e "${RED}  ERROR: SEPOLIA_PRIVATE_KEY not set in blockchain/.env${NC}"
  echo "  Add: SEPOLIA_PRIVATE_KEY=0xYOUR_PRIVATE_KEY"
  exit 1
fi

# Derive deployer address from private key
DEPLOYER=$(cd "$BLOCKCHAIN_DIR" && node -e "
  const { ethers } = require('ethers');
  const wallet = new ethers.Wallet(process.env.SEPOLIA_PRIVATE_KEY);
  console.log(wallet.address);
" 2>/dev/null)

echo -e "  Deployer wallet: ${BOLD}$DEPLOYER${NC}"

# Check Sepolia ETH balance
BALANCE=$(cd "$BLOCKCHAIN_DIR" && node -e "
  const { ethers } = require('ethers');
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  provider.getBalance('$DEPLOYER').then(b => console.log(ethers.formatEther(b))).catch(() => console.log('ERROR'));
" 2>/dev/null)

if [ "$BALANCE" = "ERROR" ]; then
  echo -e "${RED}  ERROR: Cannot connect to Sepolia RPC. Check SEPOLIA_RPC_URL.${NC}"
  exit 1
fi

echo -e "  Sepolia ETH balance: ${BOLD}$BALANCE ETH${NC}"

BALANCE_CHECK=$(cd "$BLOCKCHAIN_DIR" && node -e "console.log(parseFloat('$BALANCE') < 0.01 ? 'LOW' : 'OK')" 2>/dev/null)
if [ "$BALANCE_CHECK" = "LOW" ]; then
  echo -e "${RED}  WARNING: Balance too low for deployment. Get Sepolia ETH from a faucet.${NC}"
  echo "  Recommended faucets:"
  echo "    https://cloud.google.com/application/web3/faucet/ethereum/sepolia"
  echo "    https://www.alchemy.com/faucets/ethereum-sepolia"
  exit 1
fi

echo -e "${GREEN}  Sepolia configuration valid.${NC}"

# ── 1. Install dependencies if needed ───────────────────────────────
echo -e "${CYAN}[1/7] Checking dependencies...${NC}"
for dir in "$BLOCKCHAIN_DIR" "$BACKEND_DIR" "$FRONTEND_DIR"; do
  if [ ! -d "$dir/node_modules" ]; then
    echo -e "  Installing $(basename $dir) dependencies..."
    (cd "$dir" && npm install)
  fi
done
echo -e "${GREEN}  Dependencies ready.${NC}"

# ── 2. Compile smart contracts ──────────────────────────────────────
echo -e "${CYAN}[2/7] Compiling smart contracts...${NC}"
(cd "$BLOCKCHAIN_DIR" && npx hardhat compile)
echo -e "${GREEN}  Contracts compiled.${NC}"

# ── 3. Deploy contract to Sepolia ───────────────────────────────────
echo -e "${CYAN}[3/7] Deploying contract to Sepolia testnet...${NC}"
echo -e "  ${YELLOW}This will cost real Sepolia ETH for gas. Deploying...${NC}"

DEPLOY_OUTPUT=$(cd "$BLOCKCHAIN_DIR" && npx hardhat run scripts/deploy.js --network sepolia 2>&1)
echo "$DEPLOY_OUTPUT"

CONTRACT_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oP 'deployed to: \K0x[a-fA-F0-9]+')

if [ -z "$CONTRACT_ADDRESS" ]; then
  echo -e "${RED}  Deployment failed — could not extract contract address.${NC}"
  echo "$DEPLOY_OUTPUT"
  exit 1
fi
echo -e "${GREEN}  Contract deployed to Sepolia: $CONTRACT_ADDRESS${NC}"

# ── 4. Update backend .env for Sepolia ──────────────────────────────
echo -e "${CYAN}[4/7] Configuring backend for Sepolia network...${NC}"

# Point RPC_URL to the Sepolia RPC (deploy script already updated CONTRACT_ADDRESS)
if grep -q "^RPC_URL=" "$BACKEND_DIR/.env"; then
  sed -i "s|^RPC_URL=.*|RPC_URL=$SEPOLIA_RPC_URL|" "$BACKEND_DIR/.env"
else
  echo "RPC_URL=$SEPOLIA_RPC_URL" >> "$BACKEND_DIR/.env"
fi
echo -e "${GREEN}  Backend .env updated (RPC_URL → Sepolia).${NC}"

# ── 5. Reset MongoDB ───────────────────────────────────────────────
echo -e "${CYAN}[5/7] Resetting MongoDB for fresh deployment...${NC}"
(cd "$BACKEND_DIR" && node src/scripts/resetDb.js)
echo -e "${GREEN}  MongoDB reset complete.${NC}"

# ── 6. Start backend ───────────────────────────────────────────────
echo -e "${CYAN}[6/7] Starting backend...${NC}"
(cd "$BACKEND_DIR" && npm run dev) &
BACKEND_PID=$!
PIDS+=($BACKEND_PID)
echo -e "${GREEN}  Backend starting (PID $BACKEND_PID)...${NC}"
sleep 3

# ── 7. Start frontend ──────────────────────────────────────────────
echo -e "${CYAN}[7/7] Starting frontend...${NC}"
(cd "$FRONTEND_DIR" && npm run dev) &
FRONTEND_PID=$!
PIDS+=($FRONTEND_PID)
echo -e "${GREEN}  Frontend starting (PID $FRONTEND_PID)...${NC}"
sleep 3

# ── Summary ─────────────────────────────────────────────────────────
# Check remaining balance after deployment
REMAINING=$(cd "$BLOCKCHAIN_DIR" && node -e "
  const { ethers } = require('ethers');
  const provider = new ethers.JsonRpcProvider('$SEPOLIA_RPC_URL');
  provider.getBalance('$DEPLOYER').then(b => console.log(ethers.formatEther(b))).catch(() => console.log('N/A'));
" 2>/dev/null)

echo ""
echo -e "${BOLD}${GREEN}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║              PropShare — SEPOLIA — Running                  ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║                                                            ║"
echo "║  Network:        Sepolia Testnet (Chain ID 11155111)        ║"
echo "║                                                            ║"
printf "║  Contract:       %-40s  ║\n" "$CONTRACT_ADDRESS"
printf "║  Deployer/Admin: %-40s  ║\n" "$DEPLOYER"
printf "║  Admin Balance:  %-40s  ║\n" "$REMAINING ETH"
echo "║                                                            ║"
echo "║  Frontend:       http://localhost:3000                      ║"
echo "║  Backend API:    http://localhost:5000                      ║"
echo "║                                                            ║"
printf "║  Etherscan:      %-40s  ║\n" "https://sepolia.etherscan.io/address/$CONTRACT_ADDRESS"
echo "║                                                            ║"
echo "║  MetaMask:  Switch to 'Sepolia test network'               ║"
echo "║             Chain ID: 11155111                              ║"
echo "║                                                            ║"
echo "║  Gas Fees:  Each user pays their own gas from their        ║"
echo "║             connected MetaMask wallet.                      ║"
echo "║             The deployer wallet is admin only.              ║"
echo "║                                                            ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  Press Ctrl+C to stop all services                         ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

wait
