const AgentHandoff = require("../models/AgentHandoff");
const Interaction = require("../models/Interaction");

exports.claimHandoff = async (req, res, next) => {
  try {
    const handoff = await AgentHandoff.findOneAndUpdate(
      { interactionId: req.params.interactionId, status: "pending" },
      { $set: { status: "claimed", agentId: req.user.sub } },
      { new: true }
    );
    if (!handoff) return res.status(404).json({ error: "no pending handoff" });
    res.json(handoff);
  } catch (e) { next(e); }
};

exports.listHandoffs = async (_req, res, next) => {
  try {
    const list = await AgentHandoff.find().sort({ createdAt: -1 }).limit(50);
    res.json(list);
  } catch (e) { next(e); }
};

exports.listAuditLog = async (_req, res, next) => {
  try {
    const recent = await Interaction.find()
      .sort({ updatedAt: -1 })
      .limit(50)
      .select("customerId channel status messages updatedAt");
    res.json(recent);
  } catch (e) { next(e); }
};
