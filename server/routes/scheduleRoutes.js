const express = require("express");
const router = express.Router();

const {
  getSchedules,
  createSchedule,
} = require("../controllers/scheduleController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only schedule management
router.get("/", protect, authorize("admin"), getSchedules);
router.post("/", protect, authorize("admin"), createSchedule);

module.exports = router;