import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("PropShareMarketplace", function () {
  let contract, owner, seller, buyer, buyer2;
  const METADATA_URI = "https://example.com/metadata/1.json";
  const TOTAL_TOKENS = 100;
  const PRICE_PER_TOKEN = ethers.parseEther("0.01");

  beforeEach(async function () {
    [owner, seller, buyer, buyer2] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("PropShareMarketplace");
    contract = await Factory.deploy();
    await contract.waitForDeployment();
  });

  describe("List Property", function () {
    it("should list a property and mint tokens", async function () {
      const tx = await contract.connect(seller).listProperty(METADATA_URI, TOTAL_TOKENS, PRICE_PER_TOKEN);
      await tx.wait();

      const prop = await contract.getProperty(1);
      expect(prop.seller).to.equal(seller.address);
      expect(prop.totalTokens).to.equal(BigInt(TOTAL_TOKENS));
      expect(prop.tokensSold).to.equal(0n);

      const balance = await contract.balanceOf(seller.address, 1);
      expect(balance).to.equal(BigInt(TOTAL_TOKENS));
    });

    it("should reject zero tokens", async function () {
      await expect(
        contract.connect(seller).listProperty(METADATA_URI, 0, PRICE_PER_TOKEN)
      ).to.be.revertedWith("Tokens must be > 0");
    });
  });

  describe("Buy Tokens (Primary)", function () {
    beforeEach(async function () {
      await contract.connect(seller).listProperty(METADATA_URI, TOTAL_TOKENS, PRICE_PER_TOKEN);
    });

    it("should allow buying tokens", async function () {
      const amount = 10;
      const totalCost = PRICE_PER_TOKEN * BigInt(amount);

      await contract.connect(buyer).buyTokens(1, amount, { value: totalCost });

      const buyerBalance = await contract.balanceOf(buyer.address, 1);
      expect(buyerBalance).to.equal(BigInt(amount));

      const prop = await contract.getProperty(1);
      expect(prop.tokensSold).to.equal(BigInt(amount));
      expect(prop.status).to.equal(1n);
    });

    it("should reject incorrect ETH amount", async function () {
      await expect(
        contract.connect(buyer).buyTokens(1, 10, { value: ethers.parseEther("0.05") })
      ).to.be.revertedWith("Incorrect ETH sent");
    });

    it("should allow buying ALL tokens at once", async function () {
      const totalCost = PRICE_PER_TOKEN * BigInt(TOTAL_TOKENS);
      await contract.connect(buyer).buyTokens(1, TOTAL_TOKENS, { value: totalCost });

      const buyerBalance = await contract.balanceOf(buyer.address, 1);
      expect(buyerBalance).to.equal(BigInt(TOTAL_TOKENS));

      const sellerBalance = await contract.balanceOf(seller.address, 1);
      expect(sellerBalance).to.equal(0n);

      const prop = await contract.getProperty(1);
      expect(prop.tokensSold).to.equal(BigInt(TOTAL_TOKENS));
      expect(prop.status).to.equal(2n); // FULLY_FUNDED
    });

    it("should allow buying tokens in multiple transactions", async function () {
      const cost1 = PRICE_PER_TOKEN * BigInt(30);
      await contract.connect(buyer).buyTokens(1, 30, { value: cost1 });

      const cost2 = PRICE_PER_TOKEN * BigInt(70);
      await contract.connect(buyer).buyTokens(1, 70, { value: cost2 });

      const buyerBalance = await contract.balanceOf(buyer.address, 1);
      expect(buyerBalance).to.equal(BigInt(TOTAL_TOKENS));

      const prop = await contract.getProperty(1);
      expect(prop.status).to.equal(2n); // FULLY_FUNDED
    });

    it("should reject buying more tokens than available", async function () {
      const cost = PRICE_PER_TOKEN * BigInt(TOTAL_TOKENS + 1);
      await expect(
        contract.connect(buyer).buyTokens(1, TOTAL_TOKENS + 1, { value: cost })
      ).to.be.revertedWith("Not enough tokens available");
    });
  });

  describe("Secondary Market", function () {
    beforeEach(async function () {
      await contract.connect(seller).listProperty(METADATA_URI, TOTAL_TOKENS, PRICE_PER_TOKEN);
      const cost = PRICE_PER_TOKEN * BigInt(20);
      await contract.connect(buyer).buyTokens(1, 20, { value: cost });
    });

    it("should list tokens on secondary market", async function () {
      const newPrice = ethers.parseEther("0.02");
      await contract.connect(buyer).listTokensForSale(1, 5, newPrice);

      const listing = await contract.getSecondaryListing(1);
      expect(listing.seller).to.equal(buyer.address);
      expect(listing.amount).to.equal(5n);
    });

    it("should allow buying from secondary market", async function () {
      const newPrice = ethers.parseEther("0.02");
      await contract.connect(buyer).listTokensForSale(1, 5, newPrice);

      const totalCost = newPrice * BigInt(3);
      await contract.connect(buyer2).buyListedTokens(1, 3, { value: totalCost });

      const buyer2Balance = await contract.balanceOf(buyer2.address, 1);
      expect(buyer2Balance).to.equal(3n);
    });

    it("should allow cancelling a listing", async function () {
      const newPrice = ethers.parseEther("0.02");
      await contract.connect(buyer).listTokensForSale(1, 5, newPrice);

      await contract.connect(buyer).cancelListing(1);

      const listing = await contract.getSecondaryListing(1);
      expect(listing.isActive).to.equal(false);

      const balance = await contract.balanceOf(buyer.address, 1);
      expect(balance).to.equal(20n);
    });
  });

  describe("Admin", function () {
    it("should allow admin to pause and unpause", async function () {
      await contract.pause();
      await expect(
        contract.connect(seller).listProperty(METADATA_URI, 100, PRICE_PER_TOKEN)
      ).to.be.revert(ethers);

      await contract.unpause();
      await contract.connect(seller).listProperty(METADATA_URI, 100, PRICE_PER_TOKEN);
    });

    it("should allow admin to remove a property", async function () {
      await contract.connect(seller).listProperty(METADATA_URI, 100, PRICE_PER_TOKEN);
      await contract.removeProperty(1);
      const prop = await contract.getProperty(1);
      expect(prop.status).to.equal(3n);
    });
  });
});