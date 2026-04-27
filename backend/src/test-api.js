// Run this AFTER:
// 1. Hardhat node is running:  cd blockchain && npx hardhat node
// 2. Backend is running:       cd backend && npm run dev
//
// Then run: node src/test-api.js

const BASE_URL = "http://localhost:5000/api";

// Helper to make requests
async function api(method, path, body = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

function logSection(title) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`  ${title}`);
  console.log("=".repeat(50));
}

function logResult(label, response) {
  const icon = response.status >= 200 && response.status < 300 ? "✅" : "❌";
  console.log(`\n${icon} ${label} (Status: ${response.status})`);
  console.log("   Response:", JSON.stringify(response.data, null, 2).split("\n").join("\n   "));
}

async function main() {
  console.log("=".repeat(50));
  console.log("  PROPSHARE BACKEND API TEST SCRIPT");
  console.log("=".repeat(50));

  // ─────────────────────────────────────
  //  1. HEALTH CHECK
  // ─────────────────────────────────────
  logSection("1. HEALTH CHECK");

  const health = await api("GET", "/health");
  logResult("GET /api/health", health);

  // ─────────────────────────────────────
  //  2. ETH PRICE
  // ─────────────────────────────────────
  logSection("2. ETH PRICE");

  const ethPrice = await api("GET", "/eth-price");
  logResult("GET /api/eth-price", ethPrice);

  // ─────────────────────────────────────
  //  3. GET PROPERTIES (should be empty)
  // ─────────────────────────────────────
  logSection("3. GET PROPERTIES (empty)");

  const propertiesEmpty = await api("GET", "/properties");
  logResult("GET /api/properties", propertiesEmpty);

  // ─────────────────────────────────────
  //  4. CREATE A PROPERTY
  // ─────────────────────────────────────
  logSection("4. CREATE PROPERTY");

  const newProperty = {
    propertyId: 1,
    seller: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
    title: "Luxury Apartment Dubai Marina",
    description: "Beautiful 2BR apartment with sea view in Dubai Marina. Premium location with access to beach, restaurants, and metro.",
    location: "Dubai Marina, UAE",
    images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800"],
    metadataURI: "https://example.com/metadata/1.json",
    totalTokens: 100,
    pricePerToken: "10000000000000000", // 0.01 ETH in wei
    pricePerTokenUSD: 25,
    txHash: "0xfake123456789abcdef",
    blockNumber: 1,
  };

  const created = await api("POST", "/properties", newProperty);
  logResult("POST /api/properties", created);

  // Create a second property
  const newProperty2 = {
    propertyId: 2,
    seller: "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
    title: "Beach Villa Bali",
    description: "Stunning 4BR beach villa in Bali with private pool and tropical garden.",
    location: "Seminyak, Bali",
    images: ["https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800"],
    metadataURI: "https://example.com/metadata/2.json",
    totalTokens: 200,
    pricePerToken: "50000000000000000", // 0.05 ETH in wei
    pricePerTokenUSD: 125,
    txHash: "0xfake987654321abcdef",
    blockNumber: 2,
  };

  const created2 = await api("POST", "/properties", newProperty2);
  logResult("POST /api/properties (Property #2)", created2);

  // ─────────────────────────────────────
  //  5. GET ALL PROPERTIES
  // ─────────────────────────────────────
  logSection("5. GET ALL PROPERTIES");

  const allProperties = await api("GET", "/properties");
  logResult("GET /api/properties", allProperties);
  console.log(`   Total properties: ${allProperties.data.total}`);

  // ─────────────────────────────────────
  //  6. GET PROPERTIES WITH FILTERS
  // ─────────────────────────────────────
  logSection("6. GET PROPERTIES WITH FILTERS");

  const filtered = await api("GET", "/properties?status=LISTED&sort=createdAt&order=desc&page=1&limit=5");
  logResult("GET /api/properties?status=LISTED&limit=5", filtered);

  // ─────────────────────────────────────
  //  7. GET SINGLE PROPERTY
  // ─────────────────────────────────────
  logSection("7. GET SINGLE PROPERTY");

  const single = await api("GET", "/properties/1");
  logResult("GET /api/properties/1", single);

  if (single.data.property) {
    console.log("   Computed fields:");
    console.log("   - Available Tokens:", single.data.property.availableTokens);
    console.log("   - Funding Progress:", single.data.property.fundingProgress + "%");
  }

  // ─────────────────────────────────────
  //  8. GET NONEXISTENT PROPERTY
  // ─────────────────────────────────────
  logSection("8. GET NONEXISTENT PROPERTY");

  const notFound = await api("GET", "/properties/999");
  logResult("GET /api/properties/999", notFound);

  // ─────────────────────────────────────
  //  9. GET SECONDARY LISTINGS FOR PROPERTY
  // ─────────────────────────────────────
  logSection("9. GET SECONDARY LISTINGS");

  const listings = await api("GET", "/properties/1/listings");
  logResult("GET /api/properties/1/listings", listings);

  // ─────────────────────────────────────
  //  10. USER ENDPOINTS
  // ─────────────────────────────────────
  logSection("10. USER ENDPOINTS");

  const sellerWallet = "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266";
  const buyerWallet = "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc";

  // Seller's properties
  const sellerProps = await api("GET", `/users/${sellerWallet}/properties`);
  logResult(`GET /api/users/${sellerWallet.slice(0, 10)}.../ properties`, sellerProps);
  console.log(`   Properties listed by seller: ${sellerProps.data.properties?.length || 0}`);

  // Buyer's listings
  const buyerListings = await api("GET", `/users/${buyerWallet}/listings`);
  logResult(`GET /api/users/${buyerWallet.slice(0, 10)}.../ listings`, buyerListings);
  console.log(`   Active listings by buyer: ${buyerListings.data.listings?.length || 0}`);

  // Buyer's investments (Note: this calls the blockchain, so it needs Hardhat running)
  console.log("\n⚠️  Investments endpoint calls the blockchain — needs Hardhat node running");
  try {
    const buyerInvestments = await api("GET", `/users/${buyerWallet}/investments`);
    logResult(`GET /api/users/${buyerWallet.slice(0, 10)}.../ investments`, buyerInvestments);
    console.log(`   Investments: ${buyerInvestments.data.investments?.length || 0}`);
  } catch (err) {
    console.log("   ❌ Failed — Is Hardhat node running?", err.message);
  }

  // ─────────────────────────────────────
  //  11. PAGINATION TEST
  // ─────────────────────────────────────
  logSection("11. PAGINATION TEST");

  const page1 = await api("GET", "/properties?page=1&limit=1");
  logResult("GET /api/properties?page=1&limit=1", page1);
  console.log(`   Page: ${page1.data.page}, Total Pages: ${page1.data.pages}`);

  const page2 = await api("GET", "/properties?page=2&limit=1");
  logResult("GET /api/properties?page=2&limit=1", page2);
  console.log(`   Page: ${page2.data.page}, Properties on page: ${page2.data.properties?.length}`);

  // ─────────────────────────────────────
  //  12. INVALID REQUESTS
  // ─────────────────────────────────────
  logSection("12. INVALID REQUESTS");

  // Missing required fields
  const badCreate = await api("POST", "/properties", { title: "Missing fields" });
  logResult("POST /api/properties (missing fields)", badCreate);

  // ─────────────────────────────────────
  //  SUMMARY
  // ─────────────────────────────────────
  logSection("✅ ALL API TESTS COMPLETE!");

  console.log(`
  Summary of endpoints tested:
  ────────────────────────────
  GET  /api/health                          → Health check
  GET  /api/eth-price                       → ETH price (CoinGecko)
  GET  /api/properties                      → List all properties
  GET  /api/properties?status=X&page=X      → Filtered + paginated
  GET  /api/properties/:id                  → Single property
  GET  /api/properties/:id/listings         → Secondary listings
  POST /api/properties                      → Create property
  GET  /api/users/:wallet/properties        → User's listed properties
  GET  /api/users/:wallet/investments       → User's investments
  GET  /api/users/:wallet/listings          → User's secondary listings

  Next Steps:
  ────────────────────────────
  1. Deploy contract on local Hardhat & run interact.js to create real data
  2. The event listener in backend will auto-sync blockchain events
  3. Then re-run this script to see real data flowing through
  `);
}

main().catch((error) => {
  console.error("Script failed:", error.message);
  process.exit(1);
});