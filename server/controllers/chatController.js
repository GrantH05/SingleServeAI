const Interaction = require("../models/Interaction");
const Customer = require("../models/Customer");
const MemoryProfile = require("../models/MemoryProfile");
const { generateResponse } = require("../services/contextEngine");
const { recommendNextBestAction } = require("../services/nbaEngine");
const { classifySentiment, recordSentiment } = require("../services/sentimentService");
const { updateMemoryFromInteraction } = require("../services/memoryService");
const { generateHandoff } = require("../services/handoffService");
const { emitToSession, emitToAgents } = require("../services/realtime");
const AgentHandoff = require("../models/AgentHandoff");
/**
 * POST /api/chat/message
 * body: { customerId, channel, sessionId, message, channelUserId? }
 */
exports.message = async (req, res, next) => {
  try {
    const { customerId, channel, sessionId, message, channelUserId } = req.body;
    if (!customerId || !channel || !sessionId || !message) {
      return res.status(400).json({ error: "customerId, channel, sessionId, message required" });
    }

    // Ensure customer record + channel link exists
    await Customer.updateOne(
      { customerId },
      {
        $setOnInsert: { customerId },
        ...(channelUserId
          ? { $addToSet: { channels: { type: channel, channelUserId } } }
          : {}),
      },
      { upsert: true }
    );

    // 1. Sentiment of the customer's message (fast, awaited so we can pass it to NBA)
    const sentiment = await classifySentiment(message);
    recordSentiment(customerId, sentiment).catch((e) => console.error("[sentiment]", e));

    // 2. Find or create the active interaction for this session
    let interaction = await Interaction.findOne({ sessionId, status: { $ne: "resolved" } });
    if (!interaction) {
      interaction = await Interaction.create({ customerId, channel, sessionId, messages: [], status: "open" });
    }

    interaction.messages.push({ role: "user", content: message, sentiment });

    // 3. Generate AI reply with full RAG context
    const { reply, contextUsed } = await generateResponse(customerId, message, channel);
    interaction.messages.push({ role: "ai", content: reply });
    await interaction.save();

    // 4. NBA recommendation
    // 4. NBA recommendation
const profile = await MemoryProfile.findOne({ customerId });

const nba = await recommendNextBestAction({
  customerId,
  profile,
  currentIssue: message,
  lastSentiment: sentiment,
  attempts: interaction.messages.filter((m) => m.role === "ai").length,
  channel,
});

// Auto-escalate when NBA recommends escalation
try {
  const action =
    nba?.action ||
    nba?.recommendedAction ||
    nba?.type ||
    "";

  if (
    typeof action === "string" &&
    action.toLowerCase().includes("escalate") &&
    interaction.status !== "escalated"
  ) {
    // avoid duplicate handoffs
    const existingHandoff = await AgentHandoff.findOne({
      interactionId: interaction._id,
      status: { $in: ["pending", "claimed"] },
    });

    if (!existingHandoff) {
      interaction.status = "escalated";
      await interaction.save();

      const handoff = await generateHandoff(interaction);

      emitToAgents("handoff:new", {
        handoffId: handoff._id,
        interactionId: interaction._id,
        customerId: interaction.customerId,
      });

      console.log(
        `[handoff] auto-escalated interaction ${interaction._id}`
      );
    }
  }
} catch (err) {
  console.error("[auto-escalation]", err);
}

    // 5. Async memory update (fire-and-forget — never block the response)
    updateMemoryFromInteraction(customerId, interaction).catch((e) =>
      console.error("[memory] async update failed", e)
    );

    // 6. Realtime push to anyone watching this session
    emitToSession(sessionId, "chat:message", { reply, sentiment, nba });

    res.json({
      interactionId: interaction._id,
      reply,
      sentiment,
      nba,
      contextUsed,
    });
  } catch (e) { next(e); }
};

/**
 * POST /api/chat/escalate
 * body: { interactionId }
 */
exports.escalate = async (req, res, next) => {
  try {
    const { interactionId } = req.body;
    const interaction = await Interaction.findById(interactionId);
    if (!interaction) return res.status(404).json({ error: "interaction not found" });
    interaction.status = "escalated";
    await interaction.save();
    const handoff = await generateHandoff(interaction);
    emitToSession(interaction.sessionId, "chat:escalated", { handoffId: handoff._id });
    res.json(handoff);
  } catch (e) { next(e); }
};

/**
 * GET /api/chat/session/:sessionId
 */
exports.getSession = async (req, res, next) => {
  try {
    const interaction = await Interaction.findOne({ sessionId: req.params.sessionId }).select("-embedding");
    res.json(interaction || null);
  } catch (e) { next(e); }
};
