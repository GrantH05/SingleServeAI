const MemoryProfile = require("../models/MemoryProfile");
const Customer = require("../models/Customer");
const { generateJSON } = require("./gemini");

/**
 * Classify a single customer message. Returns { score, label }.
 */
async function classifySentiment(message) {
  const prompt = `Classify the sentiment of this customer support message.
MESSAGE: """${message}"""
Return STRICT JSON: { "score": number between -1 and 1, "label": "positive" | "neutral" | "negative" | "frustrated" }`;
  try {
    return await generateJSON(prompt);
  } catch {
    return { score: 0, label: "neutral" };
  }
}

/**
 * Record sentiment to memory profile and recalc churn risk if 3 consecutive negatives.
 */
async function recordSentiment(customerId, sentiment) {
  const profile =
    (await MemoryProfile.findOne({ customerId })) ||
    new MemoryProfile({ customerId });

  profile.sentimentTrend.push({ score: sentiment.score, label: sentiment.label, at: new Date() });
  if (profile.sentimentTrend.length > 50) {
    profile.sentimentTrend = profile.sentimentTrend.slice(-50);
  }
  await profile.save();

  const last3 = profile.sentimentTrend.slice(-3);
  const allNegative =
    last3.length === 3 && last3.every((s) => s.label === "negative" || s.label === "frustrated");

  if (allNegative) {
    await recalcChurnRisk(customerId, profile);
  }
  return profile;
}

async function recalcChurnRisk(customerId, profile) {
  const last10 = profile.sentimentTrend.slice(-10);
  if (!last10.length) return;
  const avg = last10.reduce((a, s) => a + (s.score || 0), 0) / last10.length;
  // Map -1..1 onto 100..0 (more negative = higher risk)
  const risk = Math.round(Math.min(100, Math.max(0, (1 - (avg + 1) / 2) * 100)));
  await Customer.updateOne({ customerId }, { $set: { churnRisk: risk } });
}

module.exports = { classifySentiment, recordSentiment, recalcChurnRisk };
