const router = require("express").Router();
const ctrl = require("../controllers/adminController");
const { requireAuth } = require("../middleware/auth");
router.get("/handoffs", requireAuth(["agent", "admin"]), ctrl.listHandoffs);
router.post("/agent/handoff/:interactionId", requireAuth(["agent", "admin"]), ctrl.claimHandoff);
router.get("/audit-log", requireAuth(["admin"]), ctrl.listAuditLog);
module.exports = router;
