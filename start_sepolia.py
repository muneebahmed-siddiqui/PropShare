#!/usr/bin/env python3
"""PropShare — Sepolia Testnet Launcher

Compiles contracts, deploys to Sepolia, resets MongoDB,
starts backend and frontend. Live on Sepolia testnet.
"""

import os
import re
import signal
import subprocess
import sys
import time

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BLOCKCHAIN_DIR = os.path.join(ROOT_DIR, "blockchain")
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

GREEN = "\033[0;32m"
CYAN = "\033[0;36m"
YELLOW = "\033[1;33m"
RED = "\033[0;31m"
BOLD = "\033[1m"
NC = "\033[0m"

processes = []


def cleanup(signum=None, frame=None):
    print(f"\n{YELLOW}Shutting down all services...{NC}")
    for p in processes:
        try:
            p.terminate()
            p.wait(timeout=5)
        except Exception:
            try:
                p.kill()
            except Exception:
                pass
    print(f"{GREEN}All services stopped.{NC}")
    sys.exit(0)


signal.signal(signal.SIGINT, cleanup)
signal.signal(signal.SIGTERM, cleanup)


def run(cmd, cwd=None, capture=False, env=None):
    kwargs = dict(cwd=cwd, shell=True)
    if env:
        full_env = os.environ.copy()
        full_env.update(env)
        kwargs["env"] = full_env
    if capture:
        kwargs["stdout"] = subprocess.PIPE
        kwargs["stderr"] = subprocess.STDOUT
        kwargs["text"] = True
    result = subprocess.run(cmd, **kwargs)
    if result.returncode != 0 and not capture:
        print(f"{RED}Command failed: {cmd}{NC}")
        sys.exit(1)
    return result


def start_background(cmd, cwd=None):
    p = subprocess.Popen(cmd, cwd=cwd, shell=True)
    processes.append(p)
    return p


def read_env(env_path):
    env = {}
    if not os.path.isfile(env_path):
        return env
    with open(env_path, "r") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                key, val = line.split("=", 1)
                env[key.strip()] = val.strip()
    return env


def update_env_var(env_path, key, value):
    lines = []
    found = False
    if os.path.isfile(env_path):
        with open(env_path, "r") as f:
            lines = f.readlines()
    new_lines = []
    for line in lines:
        if line.strip().startswith(f"{key}="):
            new_lines.append(f"{key}={value}\n")
            found = True
        else:
            new_lines.append(line)
    if not found:
        new_lines.append(f"{key}={value}\n")
    with open(env_path, "w") as f:
        f.writelines(new_lines)


def node_eval(script, cwd=None):
    result = subprocess.run(
        f'node -e "{script}"',
        cwd=cwd, shell=True, capture_output=True, text=True
    )
    return result.stdout.strip() if result.returncode == 0 else None


# ── Banner ──────────────────────────────────────────────────────────────
print(f"{BOLD}{CYAN}")
print("+" + "=" * 60 + "+")
print("|            PropShare — Sepolia Testnet Launcher            |")
print("+" + "=" * 60 + "+")
print(NC)

# ── 0. Validate Sepolia env vars ───────────────────────────────────────
print(f"{CYAN}[0/7] Validating Sepolia configuration...{NC}")

blockchain_env = read_env(os.path.join(BLOCKCHAIN_DIR, ".env"))

sepolia_rpc = blockchain_env.get("SEPOLIA_RPC_URL", "")
sepolia_key = blockchain_env.get("SEPOLIA_PRIVATE_KEY", "")

if not sepolia_rpc:
    print(f"{RED}  ERROR: SEPOLIA_RPC_URL not set in blockchain/.env{NC}")
    print("  Add: SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY")
    sys.exit(1)

if not sepolia_key:
    print(f"{RED}  ERROR: SEPOLIA_PRIVATE_KEY not set in blockchain/.env{NC}")
    print("  Add: SEPOLIA_PRIVATE_KEY=0xYOUR_PRIVATE_KEY")
    sys.exit(1)

os.environ["SEPOLIA_RPC_URL"] = sepolia_rpc
os.environ["SEPOLIA_PRIVATE_KEY"] = sepolia_key

deployer = node_eval(
    "const {ethers}=require('ethers');"
    "const w=new ethers.Wallet(process.env.SEPOLIA_PRIVATE_KEY);"
    "console.log(w.address);",
    cwd=BLOCKCHAIN_DIR,
)

if not deployer:
    print(f"{RED}  ERROR: Could not derive deployer address from private key.{NC}")
    sys.exit(1)

print(f"  Deployer wallet: {BOLD}{deployer}{NC}")

balance = node_eval(
    "const {ethers}=require('ethers');"
    f"const p=new ethers.JsonRpcProvider('{sepolia_rpc}');"
    f"p.getBalance('{deployer}').then(b=>console.log(ethers.formatEther(b))).catch(()=>console.log('ERROR'));",
    cwd=BLOCKCHAIN_DIR,
)

if not balance or balance == "ERROR":
    print(f"{RED}  ERROR: Cannot connect to Sepolia RPC. Check SEPOLIA_RPC_URL.{NC}")
    sys.exit(1)

print(f"  Sepolia ETH balance: {BOLD}{balance} ETH{NC}")

try:
    if float(balance) < 0.01:
        print(f"{RED}  WARNING: Balance too low for deployment. Get Sepolia ETH from a faucet.{NC}")
        print("  Recommended faucets:")
        print("    https://cloud.google.com/application/web3/faucet/ethereum/sepolia")
        print("    https://www.alchemy.com/faucets/ethereum-sepolia")
        sys.exit(1)
except ValueError:
    print(f"{RED}  WARNING: Could not parse balance: {balance}{NC}")
    sys.exit(1)

print(f"{GREEN}  Sepolia configuration valid.{NC}")

# ── 1. Install dependencies if needed ──────────────────────────────────
print(f"{CYAN}[1/7] Checking dependencies...{NC}")
for d in [BLOCKCHAIN_DIR, BACKEND_DIR, FRONTEND_DIR]:
    if not os.path.isdir(os.path.join(d, "node_modules")):
        print(f"  Installing {os.path.basename(d)} dependencies...")
        run("npm install", cwd=d)
print(f"{GREEN}  Dependencies ready.{NC}")

# ── 2. Compile smart contracts ─────────────────────────────────────────
print(f"{CYAN}[2/7] Compiling smart contracts...{NC}")
run("npx hardhat compile", cwd=BLOCKCHAIN_DIR)
print(f"{GREEN}  Contracts compiled.{NC}")

# ── 3. Deploy contract to Sepolia ──────────────────────────────────────
print(f"{CYAN}[3/7] Deploying contract to Sepolia testnet...{NC}")
print(f"  {YELLOW}This will cost real Sepolia ETH for gas. Deploying...{NC}")

result = run("npx hardhat run scripts/deploy.js --network sepolia", cwd=BLOCKCHAIN_DIR, capture=True)
deploy_output = result.stdout or ""
print(deploy_output)

contract_match = re.search(r"deployed to: (0x[a-fA-F0-9]+)", deploy_output)
contract_address = contract_match.group(1) if contract_match else None

if not contract_address:
    print(f"{RED}  Deployment failed — could not extract contract address.{NC}")
    print(deploy_output)
    sys.exit(1)

print(f"{GREEN}  Contract deployed to Sepolia: {contract_address}{NC}")

# ── 4. Update backend .env for Sepolia ─────────────────────────────────
print(f"{CYAN}[4/7] Configuring backend for Sepolia network...{NC}")
backend_env_path = os.path.join(BACKEND_DIR, ".env")
update_env_var(backend_env_path, "RPC_URL", sepolia_rpc)
print(f"{GREEN}  Backend .env updated (RPC_URL -> Sepolia).{NC}")

# ── 5. Reset MongoDB ──────────────────────────────────────────────────
print(f"{CYAN}[5/7] Resetting MongoDB for fresh deployment...{NC}")
run("node src/scripts/resetDb.js", cwd=BACKEND_DIR)
print(f"{GREEN}  MongoDB reset complete.{NC}")

# ── 6. Start backend ──────────────────────────────────────────────────
print(f"{CYAN}[6/7] Starting backend...{NC}")
backend_proc = start_background("npm run dev", cwd=BACKEND_DIR)
print(f"{GREEN}  Backend starting (PID {backend_proc.pid})...{NC}")
time.sleep(3)

# ── 7. Start frontend ─────────────────────────────────────────────────
print(f"{CYAN}[7/7] Starting frontend...{NC}")
frontend_proc = start_background("npm run dev", cwd=FRONTEND_DIR)
print(f"{GREEN}  Frontend starting (PID {frontend_proc.pid})...{NC}")
time.sleep(3)

# ── Summary ────────────────────────────────────────────────────────────
remaining = node_eval(
    "const {ethers}=require('ethers');"
    f"const p=new ethers.JsonRpcProvider('{sepolia_rpc}');"
    f"p.getBalance('{deployer}').then(b=>console.log(ethers.formatEther(b))).catch(()=>console.log('N/A'));",
    cwd=BLOCKCHAIN_DIR,
) or "N/A"

etherscan = f"https://sepolia.etherscan.io/address/{contract_address}"

print(f"\n{BOLD}{GREEN}")
print("+" + "=" * 60 + "+")
print("|              PropShare — SEPOLIA — Running                 |")
print("+" + "=" * 60 + "+")
print("|                                                           |")
print("|  Network:        Sepolia Testnet (Chain ID 11155111)      |")
print("|                                                           |")
print(f"|  Contract:       {contract_address:<42}|")
print(f"|  Deployer/Admin: {deployer:<42}|")
print(f"|  Admin Balance:  {remaining + ' ETH':<42}|")
print("|                                                           |")
print("|  Frontend:       http://localhost:3000                     |")
print("|  Backend API:    http://localhost:5000                     |")
print("|                                                           |")
print(f"|  Etherscan:      {etherscan[:42]:<42}|")
print("|                                                           |")
print("|  MetaMask:  Switch to 'Sepolia test network'              |")
print("|             Chain ID: 11155111                             |")
print("|                                                           |")
print("|  Gas Fees:  Each user pays their own gas from their       |")
print("|             connected MetaMask wallet.                     |")
print("|             The deployer wallet is admin only.             |")
print("|                                                           |")
print("+" + "=" * 60 + "+")
print("|  Press Ctrl+C to stop all services                        |")
print("+" + "=" * 60 + "+")
print(NC)

try:
    while True:
        for p in processes:
            if p.poll() is not None:
                print(f"{RED}Process {p.pid} exited unexpectedly.{NC}")
        time.sleep(2)
except KeyboardInterrupt:
    cleanup()
