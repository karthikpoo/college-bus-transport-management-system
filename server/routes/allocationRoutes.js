const express = require("express");
const router = express.Router();

const {
  createAllocation,
  getAllocations,
  getMyAllocation,
  cancelAllocation,
} = require("../controllers/allocationController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Only logged-in students can view their own allocation
router.get("/me", protect, authorize("student"), getMyAllocation);

// Only admins can manage student allocations
router.post("/", protect, authorize("admin"), createAllocation);
router.get("/", protect, authorize("admin"), getAllocations);
router.put("/:id/cancel", protect, authorize("admin"), cancelAllocation);

module.exports = router;