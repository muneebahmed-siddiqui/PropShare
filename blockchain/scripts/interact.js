import { network } from "hardhat";
import { ethers } from "ethers";

async function main() {
  const { ethers: hEthers } = await network.connect();

  // Get signers (Hardhat gives you 20 test accounts)
  const signers = await hEthers.getSigners();
  const admin = signers[0];
  const seller = signers[1];
  const buyer = signers[2];
  const buyer2 = signers[3];

  // Deploy contract
  console.log("========================================");
  console.log("  DEPLOYING CONTRACT");
  console.log("========================================");
  const Factory = await hEthers.getContractFactory("PropShareMarketplace", admin);
  const contract = await Factory.deploy();
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();
  console.log("Contract deployed to:", contractAddress);
  console.log("Admin:", admin.address);
  console.log("Seller:", seller.address);
  console.log("Buyer:", buyer.address);
  console.log("Buyer2:", buyer2.address);

  // ─────────────────────────────────────
  //  1. LIST A PROPERTY
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  1. LIST PROPERTY");
  console.log("========================================");

  const metadata = JSON.stringify({
    title: "Luxury Apartment Dubai",
    description: "2BR apartment in Dubai Marina",
    location: "Dubai Marina, UAE",
    image: "https://example.com/dubai.jpg",
  });
  const totalTokens = 100;
  const pricePerToken = ethers.parseEther("0.01"); // 0.01 ETH each

  const listTx = await contract.connect(seller).listProperty(metadata, totalTokens, pricePerToken);
  await listTx.wait();
  console.log("✅ Property #1 listed by seller");

  // Check property
  const prop = await contract.getProperty(1);
  console.log("   Title:", JSON.parse(prop.metadataURI).title);
  console.log("   Total Tokens:", prop.totalTokens.toString());
  console.log("   Price/Token:", ethers.formatEther(prop.pricePerToken), "ETH");
  console.log("   Status:", ["LISTED", "FUNDING", "FULLY_FUNDED", "REMOVED"][Number(prop.status)]);

  // Check seller token balance
  const sellerBalance = await contract.balanceOf(seller.address, 1);
  console.log("   Seller token balance:", sellerBalance.toString());

  // ─────────────────────────────────────
  //  2. APPROVE CONTRACT (required before buying)
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  2. SELLER APPROVES CONTRACT");
  console.log("========================================");

  const approveTx = await contract.connect(seller).setApprovalForAll(contractAddress, true);
  await approveTx.wait();
  console.log("✅ Seller approved contract to transfer tokens");

  // ─────────────────────────────────────
  //  3. BUY TOKENS (Primary Market)
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  3. BUY TOKENS (Primary Market)");
  console.log("========================================");

  const buyAmount = 20;
  const totalCost = pricePerToken * BigInt(buyAmount); // 0.2 ETH

  console.log(`   Buying ${buyAmount} tokens for ${ethers.formatEther(totalCost)} ETH...`);

  const buyTx = await contract.connect(buyer).buyTokens(1, buyAmount, { value: totalCost });
  await buyTx.wait();
  console.log("✅ Buyer purchased", buyAmount, "tokens");

  // Check balances after purchase
  const buyerBal = await contract.balanceOf(buyer.address, 1);
  const sellerBal = await contract.balanceOf(seller.address, 1);
  console.log("   Buyer token balance:", buyerBal.toString());
  console.log("   Seller token balance:", sellerBal.toString());

  // Check updated property
  const propAfter = await contract.getProperty(1);
  console.log("   Tokens sold:", propAfter.tokensSold.toString());
  console.log("   Status:", ["LISTED", "FUNDING", "FULLY_FUNDED", "REMOVED"][Number(propAfter.status)]);

  // Check available tokens
  const available = await contract.getAvailableTokens(1);
  console.log("   Available tokens:", available.toString());

  // ─────────────────────────────────────
  //  4. LIST TOKENS FOR SALE (Secondary Market)
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  4. LIST TOKENS ON SECONDARY MARKET");
  console.log("========================================");

  // Buyer approves contract first
  await contract.connect(buyer).setApprovalForAll(contractAddress, true);
  console.log("   Buyer approved contract");

  const sellAmount = 5;
  const sellPrice = ethers.parseEther("0.015"); // Higher than original

  const listSellTx = await contract.connect(buyer).listTokensForSale(1, sellAmount, sellPrice);
  await listSellTx.wait();
  console.log(`✅ Buyer listed ${sellAmount} tokens at ${ethers.formatEther(sellPrice)} ETH each`);

  // Check listing
  const listing = await contract.getSecondaryListing(1);
  console.log("   Listing ID:", listing.id.toString());
  console.log("   Seller:", listing.seller);
  console.log("   Amount:", listing.amount.toString());
  console.log("   Price/Token:", ethers.formatEther(listing.pricePerToken), "ETH");
  console.log("   Active:", listing.isActive);

  // Buyer's balance should decrease (tokens in escrow)
  const buyerBalAfterList = await contract.balanceOf(buyer.address, 1);
  console.log("   Buyer tokens after listing:", buyerBalAfterList.toString(), "(5 in escrow)");

  // ─────────────────────────────────────
  //  5. BUY FROM SECONDARY MARKET
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  5. BUY FROM SECONDARY MARKET");
  console.log("========================================");

  const buyFromSecondary = 3;
  const secondaryCost = sellPrice * BigInt(buyFromSecondary);

  console.log(`   Buyer2 buying ${buyFromSecondary} tokens for ${ethers.formatEther(secondaryCost)} ETH...`);

  const buySecTx = await contract.connect(buyer2).buyListedTokens(1, buyFromSecondary, { value: secondaryCost });
  await buySecTx.wait();
  console.log("✅ Buyer2 purchased", buyFromSecondary, "tokens from secondary market");

  const buyer2Bal = await contract.balanceOf(buyer2.address, 1);
  console.log("   Buyer2 token balance:", buyer2Bal.toString());

  // Check listing updated
  const listingAfter = await contract.getSecondaryListing(1);
  console.log("   Listing remaining:", listingAfter.amount.toString());
  console.log("   Listing active:", listingAfter.isActive);

  // ─────────────────────────────────────
  //  6. CANCEL REMAINING LISTING
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  6. CANCEL LISTING");
  console.log("========================================");

  const cancelTx = await contract.connect(buyer).cancelListing(1);
  await cancelTx.wait();
  console.log("✅ Buyer cancelled remaining listing");

  const listingCancelled = await contract.getSecondaryListing(1);
  console.log("   Listing active:", listingCancelled.isActive);

  const buyerBalFinal = await contract.balanceOf(buyer.address, 1);
  console.log("   Buyer tokens after cancel:", buyerBalFinal.toString(), "(got 2 back from escrow)");

  // ─────────────────────────────────────
  //  7. ADMIN FUNCTIONS
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  7. ADMIN FUNCTIONS");
  console.log("========================================");

  // Pause
  await contract.connect(admin).pause();
  console.log("✅ Contract PAUSED by admin");

  try {
    await contract.connect(seller).listProperty("test", 10, pricePerToken);
    console.log("   ❌ Should have failed!");
  } catch (err) {
    console.log("   ✅ Listing rejected while paused (as expected)");
  }

  // Unpause
  await contract.connect(admin).unpause();
  console.log("✅ Contract UNPAUSED by admin");

  // List another property to prove it works again
  const list2Tx = await contract.connect(seller).listProperty(
    JSON.stringify({ title: "Beach House Bali" }),
    50,
    ethers.parseEther("0.05")
  );
  await list2Tx.wait();
  console.log("✅ Property #2 listed after unpause");

  // Remove property
  await contract.connect(admin).removeProperty(2);
  console.log("✅ Property #2 removed by admin");

  const removedProp = await contract.getProperty(2);
  console.log("   Status:", ["LISTED", "FUNDING", "FULLY_FUNDED", "REMOVED"][Number(removedProp.status)]);

  // ─────────────────────────────────────
  //  8. VIEW FUNCTIONS SUMMARY
  // ─────────────────────────────────────
  console.log("\n========================================");
  console.log("  8. FINAL STATE SUMMARY");
  console.log("========================================");

  console.log("   Total properties created:", (await contract.propertyCounter()).toString());
  console.log("   Total listings created:", (await contract.listingCounter()).toString());

  console.log("\n   Token balances for Property #1:");
  console.log("   - Seller:", (await contract.getTokenBalance(seller.address, 1)).toString());
  console.log("   - Buyer:", (await contract.getTokenBalance(buyer.address, 1)).toString());
  console.log("   - Buyer2:", (await contract.getTokenBalance(buyer2.address, 1)).toString());

  const activeListings = await contract.getActiveListingsForProperty(1);
  console.log("   Active secondary listings for Property #1:", activeListings.length);

  console.log("\n========================================");
  console.log("  ✅ ALL INTERACTIONS COMPLETE!");
  console.log("========================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});