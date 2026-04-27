const { ethers } = require("ethers");
const { CONTRACT_ADDRESS, CONTRACT_ABI, RPC_URL } = require("../config/constants");
const Property = require("../models/Property");
const SecondaryListing = require("../models/SecondaryListing");

const POLL_INTERVAL_MS = 3000;

async function handlePropertyListed(log, contract) {
  const { propertyId, seller, totalTokens, pricePerToken, metadataURI } =
    log.args;
  console.log(`Event: PropertyListed #${propertyId}`);
  await Property.findOneAndUpdate(
    { propertyId: Number(propertyId) },
    {
      $setOnInsert: {
        propertyId: Number(propertyId),
        seller: seller.toLowerCase(),
        owner: seller.toLowerCase(),
        metadataURI,
        totalTokens: Number(totalTokens),
        pricePerToken: pricePerToken.toString(),
        txHash: log.transactionHash,
        blockNumber: log.blockNumber,
        title: "Untitled Property",
        description: "",
        location: "",
        images: [],
      },
    },
    { upsert: true, returnDocument: "after" }
  );
}

async function handleTokensPurchased(log) {
  const { propertyId, buyer, amount } = log.args;
  console.log(`Event: TokensPurchased #${propertyId} by ${buyer}`);
  const prop = await Property.findOne({ propertyId: Number(propertyId) });
  if (prop) {
    prop.tokensSold += Number(amount);
    if (prop.tokensSold >= prop.totalTokens) {
      prop.status = "FULLY_FUNDED";
      prop.owner = buyer.toLowerCase();
    } else if (prop.tokensSold > 0) {
      prop.status = "FUNDING";
    }
    await prop.save();
  }
}

async function handleTokensListedForSale(log) {
  const { listingId, propertyId, seller, amount, pricePerToken } = log.args;
  console.log(`Event: TokensListedForSale #${listingId}`);
  await SecondaryListing.findOneAndUpdate(
    { listingId: Number(listingId) },
    {
      listingId: Number(listingId),
      propertyId: Number(propertyId),
      seller: seller.toLowerCase(),
      amount: Number(amount),
      pricePerToken: pricePerToken.toString(),
      isActive: true,
      txHash: log.transactionHash,
    },
    { upsert: true, returnDocument: "after" }
  );
}

async function handleListingPurchased(log) {
  const { listingId, buyer, amount } = log.args;
  console.log(`Event: ListingPurchased #${listingId}`);
  const listing = await SecondaryListing.findOne({
    listingId: Number(listingId),
  });
  if (listing) {
    listing.amount -= Number(amount);
    if (listing.amount <= 0) {
      listing.isActive = false;
    }
    await listing.save();

    const prop = await Property.findOne({ propertyId: listing.propertyId });
    if (prop) {
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      const buyerBalance = await contract.getTokenBalance(buyer.toLowerCase(), prop.propertyId);
      if (Number(buyerBalance) === prop.totalTokens) {
        prop.owner = buyer.toLowerCase();
        await prop.save();
      }
    }
  }
}

async function handleListingCancelled(log) {
  const { listingId } = log.args;
  console.log(`Event: ListingCancelled #${listingId}`);
  await SecondaryListing.findOneAndUpdate(
    { listingId: Number(listingId) },
    { isActive: false }
  );
}

async function handlePropertyRemoved(log) {
  const { propertyId } = log.args;
  console.log(`Event: PropertyRemoved #${propertyId}`);
  await Property.findOneAndUpdate(
    { propertyId: Number(propertyId) },
    { status: "REMOVED" }
  );
}

const EVENT_HANDLERS = {
  PropertyListed: handlePropertyListed,
  TokensPurchased: handleTokensPurchased,
  TokensListedForSale: handleTokensListedForSale,
  ListingPurchased: handleListingPurchased,
  ListingCancelled: handleListingCancelled,
  PropertyRemoved: handlePropertyRemoved,
};

function startEventListener() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

  console.log("Event listener started — watching contract:", CONTRACT_ADDRESS);

  let lastBlock = 0;

  async function poll() {
    try {
      const currentBlock = await provider.getBlockNumber();
      if (currentBlock <= lastBlock) return;

      const fromBlock = lastBlock + 1;
      lastBlock = currentBlock;

      const events = await contract.queryFilter("*", fromBlock, currentBlock);

      for (const log of events) {
        const handler = EVENT_HANDLERS[log.fragment?.name];
        if (!handler) continue;
        try {
          await handler(log, contract);
        } catch (err) {
          console.error(`Error handling ${log.fragment.name}:`, err.message);
        }
      }
    } catch (err) {
      console.error("Event poll error:", err.message);
    }
  }

  provider.getBlockNumber().then((block) => {
    lastBlock = block;
    console.log(`Event listener polling from block ${block}`);
    setInterval(poll, POLL_INTERVAL_MS);
  }).catch((err) => {
    console.error("Failed to initialize event listener:", err.message);
  });
}

module.exports = startEventListener;
