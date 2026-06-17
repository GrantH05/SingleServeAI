const AgentHandoff = require("../models/AgentHandoff");
const MemoryProfile = require("../models/MemoryProfile");
const { generateJSON } = require("./gemini");
const { emitToAgents } = require("./realtime");

async function generateHandoff(interaction) {
  const profile = await MemoryProfile.findOne({ customerId: interaction.customerId });

  const transcript = interaction.messages.map((m) => `[${m.role}] ${m.content}`).join("\n");
  const sentimentTail = profile?.sentimentTrend?.slice(-5) || [];

  const prompt = `Generate a structured handoff for a human agent picking up this escalation.

INTERACTION (channel: ${interaction.channel}):
${transcript}

CUSTOMER MEMORY:
- Summary: ${profile?.summary || "(none)"}
- Open issues: ${(profile?.openIssues || []).join("; ")}
- Recent sentiment: ${JSON.stringify(sentimentTail)}

Return STRICT JSON:
{
  "handoffSummary": "<= 500 chars: what happened, what was tried, where we are",
  "recommendedNextSteps": ["step 1", "step 2", "step 3"],
  "sentimentAtHandoff": "positive | neutral | negative | frustrated"
}`;

  let payload;
  try {
    payload = await generateJSON(prompt);
  } catch (err) {
    console.error("[handoff] gen failed", err.message);
    payload = {
      handoffSummary: "Escalation requested. AI summary unavailable; please review transcript.",
      recommendedNextSteps: ["Review transcript", "Greet customer", "Verify identity"],
      sentimentAtHandoff: "neutral",
    };
  }

  const handoff = await AgentHandoff.create({
    interactionId: interaction._id,
    customerId: interaction.customerId,
    handoffSummary: payload.handoffSummary,
    recommendedNextSteps: payload.recommendedNextSteps || [],
    sentimentAtHandoff: payload.sentimentAtHandoff || "neutral",
  });

  emitToAgents("handoff:new", {
    handoffId: handoff._id,
    interactionId: interaction._id,
    customerId: interaction.customerId,
    channel: interaction.channel,
    summary: handoff.handoffSummary,
    sentiment: handoff.sentimentAtHandoff,
    createdAt: handoff.createdAt,
  });

  return handoff;
}

module.exports = { generateHandoff };
