const mongoose = require("mongoose");

const AnalyticsSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, index: true },
    channel: { type: String, enum: ["web", "whatsapp", "email", "call", "social", "all"], default: "all" },
    FCR: Number,           // First Contact Resolution %
    AHT: Number,           // Average Handle Time (seconds)
    CSAT: Number,          // 0-100
    NPS: Number,           // -100 to 100
    channelSwitchRate: Number,
    customerEffortScore: Number,
    totalInteractions: Number,
  },
  { timestamps: true }
);

AnalyticsSchema.index({ date: 1, channel: 1 }, { unique: true });

module.exports = mongoose.model("Analytics", AnalyticsSchema);
