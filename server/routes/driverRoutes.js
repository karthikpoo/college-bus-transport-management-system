const express = require("express");
const router = express.Router();

const {
  getDrivers,
  getDriver,
  createDriver,
  updateDriver,
  deleteDriver,
} = require("../controllers/driverController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only driver management
router.get("/", protect, authorize("admin"), getDrivers);
router.get("/:id", protect, authorize("admin"), getDriver);
router.post("/", protect, authorize("admin"), createDriver);
router.put("/:id", protect, authorize("admin"), updateDriver);
router.delete("/:id", protect, authorize("admin"), deleteDriver);

module.exports = router;