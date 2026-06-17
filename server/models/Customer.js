const mongoose = require("mongoose");

const ChannelSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["web", "whatsapp", "email", "call", "social"], required: true },
    channelUserId: { type: String, required: true },
  },
  { _id: false }
);

const CustomerSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, unique: true, index: true },
    name: String,
    email: { type: String, index: true },
    phone: String,
    channels: [ChannelSchema],
    preferences: { type: Object, default: {} },
    churnRisk: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", CustomerSchema);
