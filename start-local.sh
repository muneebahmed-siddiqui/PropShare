#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────
# PropShare — Local Network Launcher
# Compiles contracts, starts Hardhat node, deploys, resets MongoDB,
# starts backend and frontend. Everything on localhost.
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
echo "║              PropShare — Local Network Launcher             ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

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

# ── 3. Start Hardhat local node in background ──────────────────────
echo -e "${CYAN}[3/7] Starting Hardhat local node...${NC}"
(cd "$BLOCKCHAIN_DIR" && npx hardhat node) &
HARDHAT_PID=$!
PIDS+=($HARDHAT_PID)

echo -e "  Waiting for Hardhat node to be ready..."
for i in $(seq 1 30); do
  if curl -s -X POST -H "Content-Type: application/json" \
    --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
    http://127.0.0.1:8545 > /dev/null 2>&1; then
    echo -e "${GREEN}  Hardhat node running (PID $HARDHAT_PID).${NC}"
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo -e "${RED}  Hardhat node failed to start.${NC}"
    exit 1
  fi
  sleep 1
done

# ── 4. Deploy contract to localhost ─────────────────────────────────
echo -e "${CYAN}[4/7] Deploying contract to localhost...${NC}"
DEPLOY_OUTPUT=$(cd "$BLOCKCHAIN_DIR" && npx hardhat run scripts/deploy.js --network localhost 2>&1)
echo "$DEPLOY_OUTPUT"

CONTRACT_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oP 'deployed to: \K0x[a-fA-F0-9]+')
DEPLOYER=$(echo "$DEPLOY_OUTPUT" | grep -oP 'Deploying with account: \K0x[a-fA-F0-9]+')

if [ -z "$CONTRACT_ADDRESS" ]; then
  echo -e "${RED}  Deployment failed — could not extract contract address.${NC}"
  exit 1
fi
echo -e "${GREEN}  Contract deployed to: $CONTRACT_ADDRESS${NC}"

# ── 5. Update backend .env for local network ───────────────────────
echo -e "${CYAN}[5/7] Configuring backend for local network...${NC}"
# Ensure RPC_URL points to localhost (deploy script already updated CONTRACT_ADDRESS)
if grep -q "^RPC_URL=" "$BACKEND_DIR/.env"; then
  sed -i "s|^RPC_URL=.*|RPC_URL=http://localhost:8545|" "$BACKEND_DIR/.env"
else
  echo "RPC_URL=http://localhost:8545" >> "$BACKEND_DIR/.env"
fi
echo -e "${GREEN}  Backend .env updated (RPC_URL=http://localhost:8545).${NC}"

# ── 6. Reset MongoDB & start backend ───────────────────────────────
echo -e "${CYAN}[6/7] Resetting MongoDB & starting backend...${NC}"
(cd "$BACKEND_DIR" && node src/scripts/resetDb.js)
echo -e "${GREEN}  MongoDB reset complete.${NC}"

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
echo ""
echo -e "${BOLD}${GREEN}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                 PropShare — LOCAL — Running                 ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║                                                            ║"
echo "║  Network:        Hardhat Localhost (Chain ID 31337)         ║"
echo "║                                                            ║"
printf "║  Contract:       %-40s  ║\n" "$CONTRACT_ADDRESS"
printf "║  Deployer/Admin: %-40s  ║\n" "$DEPLOYER"
echo "║                                                            ║"
echo "║  Frontend:       http://localhost:3000                      ║"
echo "║  Backend API:    http://localhost:5000                      ║"
echo "║  Hardhat Node:   http://localhost:8545                      ║"
echo "║                                                            ║"
echo "║  MetaMask:  Switch to 'Hardhat' network (localhost:8545)    ║"
echo "║             Chain ID: 31337                                 ║"
echo "║                                                            ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  Press Ctrl+C to stop all services                         ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

wait
