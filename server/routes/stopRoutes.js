const express = require("express");
const router = express.Router();

const {
 
} = require("../controllers/routeController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only stop management


module.exports = router;