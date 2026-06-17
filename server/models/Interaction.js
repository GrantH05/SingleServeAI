const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "agent", "ai"], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    sentiment: {
      score: Number,
      label: { type: String, enum: ["positive", "neutral", "negative", "frustrated"] },
    },
  },
  { _id: false }
);

const InteractionSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, index: true },
    channel: { type: String, enum: ["web", "whatsapp", "email", "call", "social"], required: true },
    sessionId: { type: String, required: true, index: true },
    messages: [MessageSchema],
    status: { type: String, enum: ["open", "resolved", "escalated"], default: "open", index: true },
    issueCategory: String,
    resolutionSummary: String,
    // 768-dim Gemini text-embedding-004 vector
    embedding: { type: [Number], default: undefined },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Interaction", InteractionSchema);
