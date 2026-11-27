const express = require("express");
const router = express.Router();

const {
  getStudents,
  createStudent,
  getMyStudent,
} = require("../controllers/studentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Only logged-in students can access their own profile
router.get("/me", protect, authorize("student"), getMyStudent);

// Only admins can view and create student profiles
router.get("/", protect, authorize("admin"), getStudents);
router.post("/", protect, authorize("admin"), createStudent);

module.exports = router;