#!/usr/bin/env python3
"""PropShare — Local Network Launcher

Compiles contracts, starts Hardhat node, deploys, resets MongoDB,
starts backend and frontend. Everything on localhost.
"""

import os
import re
import signal
import subprocess
import sys
import time
import urllib.request
import json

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


def run(cmd, cwd=None, capture=False):
    kwargs = dict(cwd=cwd, shell=True)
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


# ── Banner ──────────────────────────────────────────────────────────────
print(f"{BOLD}{CYAN}")
print("+" + "=" * 60 + "+")
print("|            PropShare — Local Network Launcher             |")
print("+" + "=" * 60 + "+")
print(NC)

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

# ── 3. Start Hardhat local node in background ─────────────────────────
print(f"{CYAN}[3/7] Starting Hardhat local node...{NC}")
hardhat_proc = start_background("npx hardhat node", cwd=BLOCKCHAIN_DIR)
print(f"  Waiting for Hardhat node to be ready...")

ready = False
for i in range(30):
    try:
        req = urllib.request.Request(
            "http://127.0.0.1:8545",
            data=json.dumps({"jsonrpc": "2.0", "method": "eth_blockNumber", "params": [], "id": 1}).encode(),
            headers={"Content-Type": "application/json"},
        )
        urllib.request.urlopen(req, timeout=2)
        ready = True
        break
    except Exception:
        time.sleep(1)

if not ready:
    print(f"{RED}  Hardhat node failed to start after 30s.{NC}")
    cleanup()

print(f"{GREEN}  Hardhat node running (PID {hardhat_proc.pid}).{NC}")

# ── 4. Deploy contract to localhost ────────────────────────────────────
print(f"{CYAN}[4/7] Deploying contract to localhost...{NC}")
result = run("npx hardhat run scripts/deploy.js --network localhost", cwd=BLOCKCHAIN_DIR, capture=True)
deploy_output = result.stdout or ""
print(deploy_output)

contract_match = re.search(r"deployed to: (0x[a-fA-F0-9]+)", deploy_output)
deployer_match = re.search(r"Deploying with account: (0x[a-fA-F0-9]+)", deploy_output)

contract_address = contract_match.group(1) if contract_match else None
deployer = deployer_match.group(1) if deployer_match else None

if not contract_address:
    print(f"{RED}  Deployment failed — could not extract contract address.{NC}")
    cleanup()

print(f"{GREEN}  Contract deployed to: {contract_address}{NC}")

# ── 5. Update backend .env for local network ──────────────────────────
print(f"{CYAN}[5/7] Configuring backend for local network...{NC}")
backend_env = os.path.join(BACKEND_DIR, ".env")
update_env_var(backend_env, "RPC_URL", "http://localhost:8545")
print(f"{GREEN}  Backend .env updated (RPC_URL=http://localhost:8545).{NC}")

# ── 6. Reset MongoDB & start backend ──────────────────────────────────
print(f"{CYAN}[6/7] Resetting MongoDB & starting backend...{NC}")
run("node src/scripts/resetDb.js", cwd=BACKEND_DIR)
print(f"{GREEN}  MongoDB reset complete.{NC}")

backend_proc = start_background("npm run dev", cwd=BACKEND_DIR)
print(f"{GREEN}  Backend starting (PID {backend_proc.pid})...{NC}")
time.sleep(3)

# ── 7. Start frontend ─────────────────────────────────────────────────
print(f"{CYAN}[7/7] Starting frontend...{NC}")
frontend_proc = start_background("npm run dev", cwd=FRONTEND_DIR)
print(f"{GREEN}  Frontend starting (PID {frontend_proc.pid})...{NC}")
time.sleep(3)

# ── Summary ────────────────────────────────────────────────────────────
print(f"\n{BOLD}{GREEN}")
print("+" + "=" * 60 + "+")
print("|                 PropShare — LOCAL — Running                |")
print("+" + "=" * 60 + "+")
print("|                                                           |")
print("|  Network:        Hardhat Localhost (Chain ID 31337)       |")
print("|                                                           |")
print(f"|  Contract:       {contract_address or 'N/A':<42}|")
print(f"|  Deployer/Admin: {deployer or 'N/A':<42}|")
print("|                                                           |")
print("|  Frontend:       http://localhost:3000                     |")
print("|  Backend API:    http://localhost:5000                     |")
print("|  Hardhat Node:   http://localhost:8545                     |")
print("|                                                           |")
print("|  MetaMask:  Switch to 'Hardhat' network (localhost:8545)  |")
print("|             Chain ID: 31337                                |")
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
