const router = require("express").Router();
const ctrl = require("../controllers/chatController");
const { geminiLimiter } = require("../middleware/rateLimit");
// Public chat endpoint (customer-facing widget). Add a per-customer signed
// token in production; left open here so the demo widget can call it.
router.post("/message", geminiLimiter, ctrl.message);
router.post("/escalate", geminiLimiter, ctrl.escalate);
router.get("/session/:sessionId", ctrl.getSession);
module.exports = router;
