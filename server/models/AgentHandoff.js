const mongoose = require("mongoose");

const AgentHandoffSchema = new mongoose.Schema(
  {
    interactionId: { type: mongoose.Schema.Types.ObjectId, ref: "Interaction", required: true, index: true },
    customerId: { type: String, required: true, index: true },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    handoffSummary: String,
    recommendedNextSteps: [String],
    sentimentAtHandoff: String,
    status: { type: String, enum: ["pending", "claimed", "closed"], default: "pending", index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AgentHandoff", AgentHandoffSchema);
