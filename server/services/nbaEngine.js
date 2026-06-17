const { generateJSON } = require("./gemini");

/**
 * Recommend the Next Best Action after an AI response.
 * Returns: { action, reasoning, suggestedScript, priority }
 */
async function recommendNextBestAction({ customerId, profile, currentIssue, lastSentiment, attempts, channel }) {
  const prompt = `You are an AI operations coach. Given the state below, recommend ONE next best action for the support team.

CONTEXT
- customerId: ${customerId}
- channel: ${channel}
- current issue: ${currentIssue}
- last sentiment: ${JSON.stringify(lastSentiment || {})}
- attempts so far: ${attempts}
- open issues: ${profile?.openIssues?.join("; ") || "none"}
- churn risk hint: ${profile?.churnRisk ?? "unknown"}
- memory summary: ${profile?.summary || "(none)"}

Return STRICT JSON:
{
  "action": "escalate" | "compensate" | "troubleshoot" | "upsell" | "follow_up",
  "reasoning": "1-2 sentences",
  "suggestedScript": "<= 240 char message the agent could send",
  "priority": "high" | "medium" | "low"
}`;
  try {
    return await generateJSON(prompt);
  } catch (err) {
    console.error("[nba] failed", err.message);
    return {
      action: "follow_up",
      reasoning: "Fallback: NBA engine unavailable.",
      suggestedScript: "I'll check in with you shortly to make sure this is resolved.",
      priority: "low",
    };
  }
}

module.exports = { recommendNextBestAction };
