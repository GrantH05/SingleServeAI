const { generateText } = require("./gemini");
const { getCustomerContext } = require("./memoryService");

const BRAND = process.env.BRAND_NAME || "SinlgeServe";

/**
 * Generate a customer-facing response using RAG memory injection.
 */
async function generateResponse(customerId, newMessage, channel) {
  const { profile, relevantInteractions } = await getCustomerContext(customerId, newMessage);

  const memorySummary = profile?.summary || "(no prior memory)";
  const openIssues = profile?.openIssues?.join("; ") || "none";
  const sentimentTrend =
    profile?.sentimentTrend?.slice(-5).map((s) => `${s.label}(${s.score?.toFixed?.(2) ?? "?"})`).join(", ") ||
    "no data";
  const ragBlock =
    relevantInteractions
      .map(
        (i, idx) =>
          `#${idx + 1} [${i.channel}/${i.status}] ${i.resolutionSummary || ""}\n` +
          (i.messages || []).map((m) => `  [${m.role}] ${m.content}`).join("\n")
      )
      .join("\n\n") || "(no semantically similar past interactions found)";

  const system = `You are a support agent for ${BRAND}. You have full access to the customer's history.
NEVER ask the customer to repeat information you already have.
Respond in the customer's communication style: ${profile?.communicationStyle || "warm, concise"}.
Reply over channel: ${channel}.`;

  const prompt = `CUSTOMER MEMORY
- Summary: ${memorySummary}
- Open issues: ${openIssues}
- Recent sentiment trend: ${sentimentTrend}

RELEVANT PAST INTERACTIONS (RAG):
${ragBlock}

NEW CUSTOMER MESSAGE:
${newMessage}

Reply directly to the customer. Be specific, reference past context naturally, and propose a concrete next step.`;

  const reply = await generateText(prompt, { system });
  return { reply, contextUsed: { hadVectorHits: relevantInteractions.length > 0, profileExists: !!profile } };
}

module.exports = { generateResponse };
