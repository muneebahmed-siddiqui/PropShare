const express = require("express");
const router = express.Router();
const Property = require("../models/Property");
const { ethers } = require("ethers");
const { CONTRACT_ADDRESS, CONTRACT_ABI, RPC_URL } = require("../config/constants");

function getContract() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

// GET /api/users/:wallet/investments — Token ownership for properties the user didn't list
router.get("/:wallet/investments", async (req, res, next) => {
  try {
    const wallet = req.params.wallet.toLowerCase();
    const contract = getContract();

    const allProperties = await Property.find({ status: { $ne: "REMOVED" } });

    const investments = [];
    for (const prop of allProperties) {
      const balance = await contract.getTokenBalance(wallet, prop.propertyId);
      const tokenBalance = Number(balance);
      if (tokenBalance > 0 && prop.seller.toLowerCase() !== wallet) {
        investments.push({
          property: prop,
          tokenBalance,
          currentValueWei: (BigInt(prop.pricePerToken) * BigInt(tokenBalance)).toString(),
        });
      }
    }

    res.json({ success: true, investments });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:wallet/properties — Properties listed by user that are fully funded
router.get("/:wallet/properties", async (req, res, next) => {
  try {
    const wallet = req.params.wallet.toLowerCase();

    const properties = await Property.find({
      seller: wallet,
      status: "FULLY_FUNDED",
    });

    res.json({ success: true, properties: properties.map((p) => p.toObject()) });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:wallet/listings — Properties listed by user that are not yet fully funded
router.get("/:wallet/listings", async (req, res, next) => {
  try {
    const wallet = req.params.wallet.toLowerCase();

    const listings = await Property.find({
      seller: wallet,
      status: { $in: ["LISTED", "FUNDING"] },
    });

    res.json({ success: true, listings: listings.map((p) => p.toObject()) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
