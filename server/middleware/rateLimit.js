const rateLimit = require("express-rate-limit");

// Applied to all Gemini-calling endpoints
const geminiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "rate limit exceeded, slow down" },
});

module.exports = { geminiLimiter };
