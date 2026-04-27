const mongoose = require("mongoose");

const secondaryListingSchema = new mongoose.Schema({
  listingId: { type: Number, required: true, unique: true, index: true },
  propertyId: { type: Number, required: true, index: true },
  seller: { type: String, required: true, lowercase: true, index: true },
  amount: { type: Number, required: true },
  pricePerToken: { type: String, required: true },
  isActive: { type: Boolean, default: true, index: true },
  txHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("SecondaryListing", secondaryListingSchema);