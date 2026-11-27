const mongoose = require("mongoose");

const Allocation = require("../models/Allocation");
const Student = require("../models/Student");
const Bus = require("../models/Bus");
const Route = require("../models/Route");
const Stop = require("../models/Stop");
const Schedule = require("../models/Schedule");

// Create allocation
const createAllocation = async (req, res) => {
  try {
    const { studentId, busId, routeId, stopId, scheduleId } = req.body;

    if (!studentId || !busId || !routeId || !stopId) {
      return res.status(400).json({
        message: "Student, bus, route and stop are required",
      });
    }

    const ids = [studentId, busId, routeId, stopId];

    if (
      ids.some((id) => !mongoose.Types.ObjectId.isValid(id)) ||
      (scheduleId && !mongoose.Types.ObjectId.isValid(scheduleId))
    ) {
      return res.status(400).json({
        message: "One or more provided IDs are invalid",
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const bus = await Bus.findById(busId);

    if (!bus || !["available", "active"].includes(bus.status)) {
      return res.status(400).json({
        message: "Bus not found or unavailable",
      });
    }

    const route = await Route.findById(routeId);

    if (!route || !route.isActive) {
      return res.status(404).json({
        message: "Active route not found",
      });
    }

    const stop = await Stop.findById(stopId);

    if (!stop || String(stop.routeId) !== String(routeId)) {
      return res.status(400).json({
        message: "Selected stop does not belong to the selected route",
      });
    }

    if (scheduleId) {
      const schedule = await Schedule.findById(scheduleId);

      if (
        !schedule ||
        String(schedule.routeId) !== String(routeId) ||
        String(schedule.busId) !== String(busId) ||
        !["scheduled", "active"].includes(schedule.status)
      ) {
        return res.status(400).json({
          message: "Invalid or unavailable schedule for the selected bus and route",
        });
      }
    }

    const existingAllocation = await Allocation.findOne({
      studentId,
      status: "active",
    });

    if (existingAllocation) {
      return res.status(409).json({
        message: "Student already has an active allocation",
      });
    }

    const allocationCount = await Allocation.countDocuments({
      busId,
      status: "active",
    });

    if (allocationCount >= bus.capacity) {
      return res.status(400).json({
        message: "Bus capacity is full",
      });
    }

    const allocation = await Allocation.create({
      studentId,
      busId,
      routeId,
      stopId,
      scheduleId: scheduleId || undefined,
    });

    return res.status(201).json({
      message: "Student allocated successfully",
      allocation,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Duplicate allocation record",
      });
    }

    return res.status(500).json({
      message: "Failed to create allocation",
    });
  }
};

// Get all allocations
const getAllocations = async (req, res) => {
  try {
    const allocations = await Allocation.find()
      .populate("studentId", "studentId name department year phone")
      .populate("busId")
      .populate("routeId")
      .populate("stopId")
      .populate("scheduleId")
      .sort({ createdAt: -1 });

    return res.status(200).json({ allocations });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch allocations",
    });
  }
};

// Get logged-in student's allocation
const getMyAllocation = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: "Authentication required. Please log in.",
      });
    }

    const student = await Student.findOne({
      userId: req.user._id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const allocations = await Allocation.find({
      studentId: student._id,
      status: "active",
    })
      .populate("busId")
      .populate("routeId")
      .populate("stopId")
      .populate("scheduleId")
      .sort({ createdAt: -1 });

    return res.status(200).json({ allocations });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch student allocations",
    });
  }
};

// Cancel allocation
const cancelAllocation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid allocation ID",
      });
    }

    const allocation = await Allocation.findById(req.params.id);

    if (!allocation) {
      return res.status(404).json({
        message: "Allocation not found",
      });
    }

    if (allocation.status === "cancelled") {
      return res.status(400).json({
        message: "Allocation is already cancelled",
      });
    }

    allocation.status = "cancelled";
    await allocation.save();

    return res.status(200).json({
      message: "Allocation cancelled successfully",
      allocation,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to cancel allocation",
    });
  }
};

module.exports = {
  createAllocation,
  getAllocations,
  getMyAllocation,
  cancelAllocation,
};