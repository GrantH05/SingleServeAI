const mongoose = require("mongoose");

const SentimentPointSchema = new mongoose.Schema(
  { score: Number, label: String, at: { type: Date, default: Date.now } },
  { _id: false }
);

const MemoryProfileSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, unique: true, index: true },
    summary: { type: String, default: "" },
    openIssues: { type: [String], default: [] },
    resolvedIssues: { type: [String], default: [] },
    sentimentTrend: { type: [SentimentPointSchema], default: [] },
    purchaseHistory: { type: [Object], default: [] },
    communicationStyle: { type: String, default: "" },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MemoryProfile", MemoryProfileSchema);
