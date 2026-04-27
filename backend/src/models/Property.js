const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
  propertyId: { type: Number, required: true, unique: true, index: true },
  seller: { type: String, required: true, lowercase: true, index: true },
  owner: { type: String, lowercase: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  images: [{ type: String }],
  metadataURI: { type: String, required: true },
  totalTokens: { type: Number, required: true },
  pricePerToken: { type: String, required: true }, // Wei as string
  pricePerTokenUSD: { type: Number },
  tokensSold: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["LISTED", "FUNDING", "FULLY_FUNDED", "REMOVED"],
    default: "LISTED",
    index: true,
  },
  txHash: { type: String, required: true },
  blockNumber: { type: Number },
  createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model("Property", propertySchema);