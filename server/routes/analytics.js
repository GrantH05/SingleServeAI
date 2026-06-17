const router = require("express").Router();
const ctrl = require("../controllers/analyticsController");
const { requireAuth } = require("../middleware/auth");
router.get("/dashboard", requireAuth(["agent", "admin"]), ctrl.dashboard);
router.get("/churn-risk", requireAuth(["agent", "admin"]), ctrl.churnRisk);
router.get("/channel-patterns", requireAuth(["agent", "admin"]), ctrl.channelPatterns);
module.exports = router;
