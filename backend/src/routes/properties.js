const express = require("express");
const router = express.Router();
const Property = require("../models/Property");
const SecondaryListing = require("../models/SecondaryListing");
const { ethers } = require("ethers");
const { CONTRACT_ADDRESS, CONTRACT_ABI, RPC_URL } = require("../config/constants");

// GET /api/properties — List all properties with filters
router.get("/", async (req, res, next) => {
  try {
    const {
      status,
      sort = "createdAt",
      order = "desc",
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    if (status) {
      filter.status = status;
    } else {
      filter.status = { $nin: ["REMOVED", "FULLY_FUNDED"] };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortObj = { [sort]: order === "desc" ? -1 : 1 };

    const [properties, total] = await Promise.all([
      Property.find(filter).sort(sortObj).skip(skip).limit(parseInt(limit)),
      Property.countDocuments(filter),
    ]);

    res.json({
      success: true,
      properties,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/properties/all-active — All non-removed properties (for secondary market)
router.get("/all-active", async (req, res, next) => {
  try {
    const properties = await Property.find({ status: { $ne: "REMOVED" } }).sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (err) {
    next(err);
  }
});

// GET /api/properties/:propertyId — Single property
router.get("/:propertyId", async (req, res, next) => {
  try {
    const property = await Property.findOne({
      propertyId: parseInt(req.params.propertyId),
    });

    if (!property) {
      return res.status(404).json({ success: false, error: "Property not found" });
    }

    const activeListings = await SecondaryListing.find({
      propertyId: parseInt(req.params.propertyId),
      isActive: true,
    });
    const secondaryListedTokens = activeListings.reduce((sum, l) => sum + l.amount, 0);

    const result = property.toObject();
    result.availableTokens = result.totalTokens - result.tokensSold;
    result.fundingProgress = ((result.tokensSold / result.totalTokens) * 100).toFixed(2);
    result.secondaryListedTokens = secondaryListedTokens;

    res.json({ success: true, property: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/properties — Create property record (called by frontend after tx)
router.post("/", async (req, res, next) => {
  try {
    const {
      propertyId, seller, title, description, location,
      images, metadataURI, totalTokens, pricePerToken,
      pricePerTokenUSD, txHash, blockNumber,
    } = req.body;

    if (!propertyId || !seller || !title || !totalTokens || !pricePerToken || !txHash) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    const property = await Property.findOneAndUpdate(
      { propertyId },
      {
        propertyId, seller: seller.toLowerCase(), owner: seller.toLowerCase(),
        title, description, location, images, metadataURI, totalTokens,
        pricePerToken, pricePerTokenUSD, txHash, blockNumber,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    res.status(201).json({ success: true, property });
  } catch (err) {
    next(err);
  }
});

// GET /api/properties/:propertyId/owners — All current token holders
router.get("/:propertyId/owners", async (req, res, next) => {
  try {
    const propertyId = parseInt(req.params.propertyId);
    const property = await Property.findOne({ propertyId });
    if (!property) {
      return res.status(404).json({ success: false, error: "Property not found" });
    }

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

    const filter = contract.filters.TransferSingle();
    const events = await contract.queryFilter(filter);

    const addresses = new Set();
    for (const event of events) {
      if (Number(event.args.id) !== propertyId) continue;
      const from = event.args.from.toLowerCase();
      const to = event.args.to.toLowerCase();
      if (from !== ethers.ZeroAddress) addresses.add(from);
      if (to !== ethers.ZeroAddress) addresses.add(to);
    }
    addresses.delete(CONTRACT_ADDRESS.toLowerCase());

    const owners = [];
    for (const addr of addresses) {
      const balance = await contract.getTokenBalance(addr, propertyId);
      const tokenBalance = Number(balance);
      if (tokenBalance > 0) {
        owners.push({ address: addr, tokenBalance });
      }
    }

    owners.sort((a, b) => b.tokenBalance - a.tokenBalance);
    res.json({ success: true, owners, totalTokens: property.totalTokens });
  } catch (err) {
    next(err);
  }
});

// GET /api/properties/:propertyId/listings — Secondary listings for a property
router.get("/:propertyId/listings", async (req, res, next) => {
  try {
    const listings = await SecondaryListing.find({
      propertyId: parseInt(req.params.propertyId),
      isActive: true,
    });
    res.json({ success: true, listings });
  } catch (err) {
    next(err);
  }
});

module.exports = router;