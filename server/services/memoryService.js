const MemoryProfile = require("../models/MemoryProfile");
const Interaction = require("../models/Interaction");
const { generateText, embed } = require("./gemini");

/**
 * Update the rolling memory profile for a customer based on an interaction.
 * Fire-and-forget from request handlers to keep latency low.
 */
async function updateMemoryFromInteraction(customerId, interaction) {
  const profile =
    (await MemoryProfile.findOne({ customerId })) ||
    new MemoryProfile({ customerId });

  const transcript = interaction.messages
    .map((m) => `[${m.role}] ${m.content}`)
    .join("\n");

  const prompt = `You maintain a rolling customer-memory profile for a support agent.
EXISTING PROFILE:
${JSON.stringify(
  {
    summary: profile.summary,
    openIssues: profile.openIssues,
    resolvedIssues: profile.resolvedIssues,
    communicationStyle: profile.communicationStyle,
  },
  null,
  2
)}

NEW INTERACTION (channel: ${interaction.channel}, status: ${interaction.status}):
${transcript}

Return STRICT JSON with this shape:
{
  "summary": "<= 600 char rolling narrative about this customer",
  "openIssues": ["..."],
  "resolvedIssues": ["..."],
  "communicationStyle": "short label (e.g. 'concise, prefers bullets')"
}`;

  let updated;
  try {
    const raw = await generateText(prompt, { json: true });
    updated = JSON.parse(raw);
  } catch (err) {
    console.error("[memory] failed to update", err.message);
    return null;
  }

  profile.summary = updated.summary ?? profile.summary;
  profile.openIssues = updated.openIssues ?? profile.openIssues;
  profile.resolvedIssues = updated.resolvedIssues ?? profile.resolvedIssues;
  profile.communicationStyle = updated.communicationStyle ?? profile.communicationStyle;
  profile.lastUpdated = new Date();
  await profile.save();

  // Embed the interaction for vector search
  try {
    const vec = await embed(transcript.slice(0, 6000));
    interaction.embedding = vec;
    await interaction.save();
  } catch (err) {
    console.error("[memory] embedding failed", err.message);
  }

  return profile;
}

/**
 * Returns structured RAG context for an upcoming Gemini call.
 * Graceful degradation: vector search empty -> summary only.
 */
async function getCustomerContext(customerId, queryText) {
  const profile = await MemoryProfile.findOne({ customerId });

  let relevant = [];
  if (queryText) {
    try {
      const queryVec = await embed(queryText);
      relevant = await Interaction.aggregate([
        {
          $vectorSearch: {
            index: "interactions_vector",
            path: "embedding",
            queryVector: queryVec,
            numCandidates: 50,
            limit: 5,
            filter: { customerId },
          },
        },
        {
          $project: {
            _id: 1,
            channel: 1,
            status: 1,
            resolutionSummary: 1,
            messages: { $slice: ["$messages", -6] },
            score: { $meta: "vectorSearchScore" },
          },
        },
      ]);
    } catch (err) {
      console.warn("[rag] vector search unavailable, falling back to summary", err.message);
    }
  }

  return {
    profile: profile?.toObject() || null,
    relevantInteractions: relevant,
  };
}

module.exports = { updateMemoryFromInteraction, getCustomerContext };
