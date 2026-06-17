const router = require("express").Router();
const ctrl = require("../controllers/customerController");
const { requireAuth } = require("../middleware/auth");
router.post("/", requireAuth(["agent", "admin"]), ctrl.upsert);
router.get("/:id", requireAuth(["agent", "admin"]), ctrl.get);
router.get("/:id/memory", requireAuth(["agent", "admin"]), ctrl.getMemory);
router.get("/:id/interactions", requireAuth(["agent", "admin"]), ctrl.getInteractions);
module.exports = router;
