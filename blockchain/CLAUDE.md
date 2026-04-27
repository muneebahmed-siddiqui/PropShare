# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Run all tests
npx hardhat test

# Run a single test file
npx hardhat test test/PropShareMarketplace.test.js

# Deploy locally via Hardhat Ignition
npx hardhat ignition deploy ignition/modules/Counter.ts

# Deploy to Sepolia testnet
PRIVATE_KEY=<key> npx hardhat run scripts/deploy.js --network sepolia
```

## Architecture

This is a **Hardhat 3** (beta) project using TypeScript config (`hardhat.config.ts`) with Mocha/Chai for testing and ethers.js v6.

### Smart Contract: `PropShareMarketplace.sol`

An ERC1155-based real estate tokenization marketplace with two market tiers:

**Primary Market**: Sellers call `listProperty()` to mint ERC1155 tokens representing fractional property shares. Buyers call `buyTokens()` with exact ETH payment (no refunds). Property status transitions: `LISTED → FUNDING → FULLY_FUNDED` as tokens sell.

**Secondary Market**: Token holders call `listTokensForSale()` which places tokens into contract escrow. Buyers call `buyListedTokens()` for atomic swap. Sellers cancel with `cancelListing()` to reclaim escrowed tokens.

**Key design decisions:**
- ERC1155 used for semi-fungible shares (each property is a token ID)
- Payments are ETH-only; exact payment is required (no change given)
- ETH sent to sellers via low-level `.call()` — check return value is asserted
- `ReentrancyGuard` is on secondary market but NOT on `buyTokens()` in primary market
- Admin (owner) can `pause()`/`unpause()` all operations and `removeProperty()`

### Compiler & Networks

- Solidity 0.8.28, two profiles: default (no optimizer) and `production` (optimizer, 200 runs)
- Sepolia testnet configured; requires `SEPOLIA_RPC_URL` and `PRIVATE_KEY` env vars
- Module system: ES Modules (`"type": "module"` in package.json)

### Generated Files

`types/ethers-contracts/` contains auto-generated TypeScript bindings from `npx hardhat compile` — do not edit manually.

The `ignition/modules/Counter.ts` is an unused placeholder template; actual deployment uses `scripts/deploy.js`.
