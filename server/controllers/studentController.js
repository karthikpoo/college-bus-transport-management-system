const Student = require("../models/Student");
const User = require("../models/User");
const mongoose = require("mongoose");

// Get all students
const getStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .select("-__v")
      .sort({ createdAt: -1 });

    return res.status(200).json({ students });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch students" });
  }
};

// Create student profile
const createStudent = async (req, res) => {
  try {
    const { userId, studentId, name, department, year, phone } = req.body;

    if (!userId || !studentId || !name || !department || !year) {
      return res.status(400).json({
        message: "User ID, student ID, name, department and year are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(userId);

    if (!user || user.role !== "student") {
      return res.status(404).json({
        message: "Student user account not found",
      });
    }

    const existingStudent = await Student.findOne({
      $or: [
        { userId },
        { studentId: studentId.trim() },
      ],
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "Student profile or student ID already exists",
      });
    }

    const student = await Student.create({
      userId,
      studentId: studentId.trim(),
      name: name.trim(),
      department: department.trim(),
      year: year.trim(),
      phone: phone ? phone.trim() : undefined,
    });

    return res.status(201).json({
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Student ID or user account already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to create student profile",
    });
  }
};

// Get logged-in student's profile
const getMyStudent = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: "Authentication required. Please log in.",
      });
    }

    const student = await Student.findOne({
      userId: req.user._id,
    }).select("-__v");

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    return res.status(200).json({ student });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch student profile",
    });
  }
};

module.exports = {
  getStudents,
  createStudent,
  getMyStudent,
};