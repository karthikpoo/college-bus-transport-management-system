const express = require("express");
const router = express.Router();

const {
  getRoutes,
  createRoute,
  getRoute,
  updateRoute,
  deleteRoute,
  getRouteStops,
  createStop,
  updateStop,
  deleteStop,
} = require("../controllers/routeController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only route management
router.get("/", protect, authorize("admin"), getRoutes);
router.post("/", protect, authorize("admin"), createRoute);
router.get("/:id", protect, authorize("admin"), getRoute);
router.put("/:id", protect, authorize("admin"), updateRoute);
router.delete("/:id", protect, authorize("admin"), deleteRoute);

// Admin-only stop management
router.get("/:routeId/stops", protect, authorize("admin"), getRouteStops);
router.post("/:routeId/stops", protect, authorize("admin"), createStop);
router.put("/stops/:id", protect, authorize("admin"), updateStop);
router.delete("/stops/:id", protect, authorize("admin"), deleteStop);

module.exports = router;