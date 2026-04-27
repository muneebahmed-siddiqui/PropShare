const express = require("express");
const router = express.Router();
const axios = require("axios");

// Simple cache for ETH price
let ethPriceCache = { usd: 0, timestamp: 0 };
const CACHE_DURATION = 60 * 1000; // 60 seconds

// GET /api/eth-price
router.get("/eth-price", async (req, res, next) => {
  try {
    const now = Date.now();
    if (ethPriceCache.timestamp && now - ethPriceCache.timestamp < CACHE_DURATION) {
      return res.json({ success: true, ...ethPriceCache });
    }

    const { data } = await axios.get(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd"
    );

    ethPriceCache = {
      usd: data.ethereum.usd,
      timestamp: now,
    };

    res.json({ success: true, ...ethPriceCache });
  } catch (err) {
    // Return cached data if API fails
    if (ethPriceCache.usd) {
      return res.json({ success: true, ...ethPriceCache, cached: true });
    }
    next(err);
  }
});

module.exports = router;