const mongoose = require("mongoose");
const Driver = require("../models/Driver");
const Schedule = require("../models/Schedule");

// GET all drivers
const getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });

    res.status(200).json({ drivers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET one driver
const getDriver = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid driver ID" });
    }

    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }

    res.status(200).json({ driver });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE driver
const createDriver = async (req, res) => {
  try {
    const { name, licenseNumber, phone, email } = req.body;

    if (!name || !licenseNumber || !phone || !email) {
      return res.status(400).json({
        message: "Name, license number, phone, and email are required",
      });
    }

    const driver = await Driver.create({
      name,
      licenseNumber,
      phone,
      email,
    });

    res.status(201).json({ driver });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "License number or email already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: error.message });
  }
};

// UPDATE driver
const updateDriver = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid driver ID" });
    }

    const allowedFields = [
      "name",
      "licenseNumber",
      "phone",
      "email",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }

    res.status(200).json({ driver });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "License number or email already exists",
      });
    }

    res.status(400).json({ message: error.message });
  }
};

// DELETE driver
const deleteDriver = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid driver ID" });
    }

    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }

    const scheduleExists = await Schedule.exists({
      driverId: driver._id,
      status: { $in: ["scheduled", "active"] },
    });

    if (scheduleExists) {
      return res.status(400).json({
        message: "Cannot delete a driver with active or scheduled assignments",
      });
    }

    await driver.deleteOne();

    res.status(200).json({
      message: "Driver deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDrivers,
  getDriver,
  createDriver,
  updateDriver,
  deleteDriver,
};