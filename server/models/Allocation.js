const mongoose = require("mongoose");

const allocationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    busId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bus",
      required: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
      required: true,
    },
    stopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stop",
      required: true,
    },
    scheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Schedule",
      required: false,
    },
    status: {
      type: String,
      enum: ["active", "cancelled"],
      default: "active",
    },
    allocatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent multiple active allocations for the same student
allocationSchema.index(
  { studentId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
  }
);

module.exports = mongoose.model("Allocation", allocationSchema);