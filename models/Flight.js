const mongoose = require("mongoose");

const flightSchema = new mongoose.Schema(
  {
    airline: { type: String, required: true, trim: true },
    flightNumber: { type: String, required: true, unique: true, trim: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    departureTime: { type: Date, required: true },
    arrivalTime: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: {
      type: Number,
      min: [0, "Available seats cannot be negative"],
    },
    status: {
      type: String,
      enum: ["Scheduled", "Delayed", "Cancelled", "On Time"],
      default: "Scheduled",
    },
  },
  { timestamps: true }
);

// 🪄 Automatically set availableSeats = totalSeats when creating
flightSchema.pre("save", function (next) {
  if (this.isNew && this.availableSeats == null) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

module.exports = mongoose.model("Flight", flightSchema);