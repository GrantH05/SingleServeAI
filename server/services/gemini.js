const { GoogleGenerativeAI } = require("@google/generative-ai");

if (!process.env.GEMINI_API_KEY) {
  console.warn("[gemini] GEMINI_API_KEY not set — AI calls will fail");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "missing");

const textModel = () => genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });
const embedModel = () => genAI.getGenerativeModel({ model: "text-embedding-004" });

async function generateText(prompt, { json = false, system } = {}) {
  const model = genAI.getGenerativeModel({
    model: "gemini-3.1-flash-lite",
    systemInstruction: system,
    generationConfig: json ? { responseMimeType: "application/json" } : undefined,
  });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

async function generateJSON(prompt, { system } = {}) {
  const raw = await generateText(prompt, { json: true, system });
  try {
    return JSON.parse(raw);
  } catch {
    // best-effort: strip code fences
    const cleaned = raw.replace(/^```json|^```|```$/gim, "").trim();
    return JSON.parse(cleaned);
  }
}

async function embed(text) {
  const m = embedModel();
  const res = await m.embedContent(text);
  return res.embedding.values; // length 768
}

module.exports = { genAI, textModel, embedModel, generateText, generateJSON, embed };
