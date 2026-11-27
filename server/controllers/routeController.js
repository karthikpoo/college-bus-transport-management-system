const mongoose = require("mongoose");

const Route = require("../models/Route");
const Stop = require("../models/Stop");
const Schedule = require("../models/Schedule");
const Allocation = require("../models/Allocation");

// GET all routes
const getRoutes = async (req, res) => {
  try {
    const routes = await Route.find().sort({ createdAt: -1 });

    res.status(200).json({ routes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE route
const createRoute = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Route name is required",
      });
    }

    const route = await Route.create({
      name,
      description,
    });

    res.status(201).json({ route });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET one route
const getRoute = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid route ID" });
    }

    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    res.status(200).json({ route });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE route
const updateRoute = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid route ID" });
    }

    const { name, description, isActive } = req.body;

    const route = await Route.findByIdAndUpdate(
      req.params.id,
      { name, description, isActive },
      { new: true, runValidators: true }
    );

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    res.status(200).json({ route });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE route
const deleteRoute = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid route ID" });
    }

    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    const [stops, schedules, allocations] = await Promise.all([
      Stop.exists({ routeId: route._id }),
      Schedule.exists({ routeId: route._id }),
      Allocation.exists({ routeId: route._id }),
    ]);

    if (stops || schedules || allocations) {
      return res.status(400).json({
        message:
          "Cannot delete a route that has stops, schedules, or allocations",
      });
    }

    await route.deleteOne();

    res.status(200).json({ message: "Route deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET stops belonging to a route
const getRouteStops = async (req, res) => {
  try {
    const { routeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(routeId)) {
      return res.status(400).json({ message: "Invalid route ID" });
    }

    const route = await Route.findById(routeId);

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    // Debugging information
    console.log("Database:", mongoose.connection.name);
    console.log("Collection:", Stop.collection.name);
    console.log("All stops:", await Stop.find({}).lean());

    const stops = await Stop.find({ routeId }).sort({ sequence: 1 });

    console.log("Selected Route ID:", routeId);
    console.log("Stops Found:", stops.length);

    res.status(200).json({ stops });
  } catch (error) {
    console.error("Get route stops error:", error);
    res.status(500).json({ message: error.message });
  }
};

// CREATE stop for a route
const createStop = async (req, res) => {
  try {
    const { routeId } = req.params;
    const { name, sequence, pickupTime } = req.body;

    if (!mongoose.Types.ObjectId.isValid(routeId)) {
      return res.status(400).json({ message: "Invalid route ID" });
    }

    if (
      !name ||
      !name.trim() ||
      !Number.isInteger(Number(sequence)) ||
      Number(sequence) < 1
    ) {
      return res.status(400).json({
        message: "Valid stop name and positive sequence are required",
      });
    }

    const route = await Route.findById(routeId);

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    const stop = await Stop.create({
      routeId,
      name,
      sequence: Number(sequence),
      pickupTime,
    });

    res.status(201).json({ stop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE stop
const updateStop = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid stop ID" });
    }

    const { name, sequence, pickupTime } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (sequence !== undefined) updates.sequence = sequence;
    if (pickupTime !== undefined) updates.pickupTime = pickupTime;

    const stop = await Stop.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!stop) {
      return res.status(404).json({ message: "Stop not found" });
    }

    res.status(200).json({ stop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE stop
const deleteStop = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid stop ID" });
    }

    const stop = await Stop.findById(req.params.id);

    if (!stop) {
      return res.status(404).json({ message: "Stop not found" });
    }

    const allocationExists = await Allocation.exists({
      stopId: stop._id,
    });

    if (allocationExists) {
      return res.status(400).json({
        message: "Cannot delete a stop that has allocations",
      });
    }

    await stop.deleteOne();

    res.status(200).json({ message: "Stop deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getRoutes,
  createRoute,
  getRoute,
  updateRoute,
  deleteRoute,
  getRouteStops,
  createStop,
  updateStop,
  deleteStop,
};