const express = require("express");
const router = express.Router();
const { ethers } = require("ethers");
const Property = require("../models/Property");
const SecondaryListing = require("../models/SecondaryListing");
const { CONTRACT_ADDRESS, CONTRACT_ABI, RPC_URL } = require("../config/constants");
const adminAuth = require("../middleware/adminAuth");

router.use(adminAuth);

// GET /api/admin/stats
router.get("/stats", async (req, res, next) => {
  try {
    const [totalProperties, aggregation] = await Promise.all([
      Property.countDocuments(),
      Property.aggregate([
        {
          $group: {
            _id: null,
            totalTokens: { $sum: "$totalTokens" },
            totalVolume: {
              $sum: {
                $multiply: [
                  "$tokensSold",
                  { $toDouble: "$pricePerToken" },
                ],
              },
            },
          },
        },
      ]),
    ]);

    const stats = aggregation[0] || { totalTokens: 0, totalVolume: 0 };

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    const paused = await contract.paused();

    res.json({
      success: true,
      stats: {
        totalProperties,
        totalTokens: stats.totalTokens,
        totalVolumeWei: stats.totalVolume.toString(),
        paused,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/properties — all properties including REMOVED
router.get("/properties", async (req, res, next) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/properties/:propertyId/remove
router.put("/properties/:propertyId/remove", async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findOne({ propertyId: parseInt(propertyId) });
    if (!property) {
      return res.status(404).json({ success: false, error: "Property not found" });
    }
    if (property.status === "REMOVED") {
      return res.status(400).json({ success: false, error: "Property already removed" });
    }

    await Property.findOneAndUpdate(
      { propertyId: parseInt(propertyId) },
      { status: "REMOVED" }
    );

    res.json({ success: true, message: `Property ${propertyId} removed` });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/pause
router.post("/pause", async (req, res, next) => {
  try {
    res.json({ success: true, message: "Pause request acknowledged" });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/unpause
router.post("/unpause", async (req, res, next) => {
  try {
    res.json({ success: true, message: "Unpause request acknowledged" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
