const mongoose = require("mongoose");

const Schedule = require("../models/Schedule");
const Bus = require("../models/Bus");
const Route = require("../models/Route");
const Driver = require("../models/Driver");

// GET all schedules
const getSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find()
      .populate("busId", "busNumber registrationNumber")
      .populate("routeId", "name")
      .populate("driverId", "name phone licenseNumber")
      .sort({ createdAt: -1 });

    res.status(200).json({ schedules });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE schedule
const createSchedule = async (req, res) => {
  try {
    const {
      routeId,
      busId,
      driverId,
      day,
      departureTime,
      arrivalTime,
    } = req.body;

    if (
      !routeId ||
      !busId ||
      !driverId ||
      !day ||
      !departureTime ||
      !arrivalTime
    ) {
      return res.status(400).json({
        message: "All schedule fields are required",
      });
    }

    const ids = [routeId, busId, driverId];

    if (!ids.every((id) => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({
        message: "Invalid route, bus, or driver ID",
      });
    }

    const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (
      !timePattern.test(departureTime) ||
      !timePattern.test(arrivalTime)
    ) {
      return res.status(400).json({
        message: "Time must use HH:mm format",
      });
    }

    const toMinutes = (time) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    if (toMinutes(arrivalTime) <= toMinutes(departureTime)) {
      return res.status(400).json({
        message: "Arrival time must be later than departure time",
      });
    }

    const [bus, route, driver] = await Promise.all([
      Bus.findById(busId),
      Route.findById(routeId),
      Driver.findById(driverId),
    ]);

    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    if (!["available", "active"].includes(bus.status)) {
      return res.status(400).json({
        message: "Bus is not available for scheduling",
      });
    }

    if (!route || !route.isActive) {
      return res.status(400).json({
        message: "Route does not exist or is inactive",
      });
    }

    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }

    if (driver.status !== "available") {
      return res.status(400).json({
        message: "Driver is not available",
      });
    }

    // Check overlapping assignments for the same driver
    const existingSchedules = await Schedule.find({
      driverId,
      day,
      status: { $in: ["scheduled", "active"] },
    });

    const newStart = toMinutes(departureTime);
    const newEnd = toMinutes(arrivalTime);

    const hasOverlap = existingSchedules.some((schedule) => {
      const existingStart = toMinutes(schedule.departureTime);
      const existingEnd = toMinutes(schedule.arrivalTime);

      return newStart < existingEnd && newEnd > existingStart;
    });

    if (hasOverlap) {
      return res.status(400).json({
        message: "Driver already has an overlapping schedule on this day",
      });
    }

    const schedule = await Schedule.create({
      routeId,
      busId,
      driverId,
      day,
      departureTime,
      arrivalTime,
    });

    res.status(201).json({ schedule });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSchedules,
  createSchedule,
};