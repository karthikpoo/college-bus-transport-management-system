const Bus = require("../models/Bus");

// Create Bus
const createBus = async (req, res) => {
  try {
    const { busNumber, registrationNumber, capacity, status } = req.body;

    if (!busNumber || !registrationNumber || !capacity || capacity < 1) {
      return res.status(400).json({
        message: "Bus number, registration number and valid capacity are required",
      });
    }

    const bus = await Bus.create({
      busNumber,
      registrationNumber,
      capacity,
      status: status || "available",
    });

    res.status(201).json({
      message: "Bus created successfully",
      bus,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get All Buses
const getBuses = async (req, res) => {
  try {
    const buses = await Bus.find().sort({ createdAt: -1 });

    res.status(200).json({
      buses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBus, getBuses };