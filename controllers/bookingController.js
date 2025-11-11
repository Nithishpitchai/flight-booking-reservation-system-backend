const Booking = require("../models/Booking");
const Flight = require("../models/Flight");

// =============================
// ✅ Create a new booking
// =============================
exports.createBooking = async (req, res) => {
  try {
    const { flightId, passengers, totalPrice } = req.body;
    const userId = req.user ? req.user.id : "guest"; // ✅ works fine with Mixed

    if (!flightId || !Array.isArray(passengers) || passengers.length === 0 || !totalPrice) {
      return res.status(400).json({
        success: false,
        error: "flightId, passengers, and totalPrice are required.",
      });
    }

    const flight = await Flight.findById(flightId);
    if (!flight) {
      return res.status(404).json({ success: false, error: "Flight not found." });
    }

    const booking = await Booking.create({
      user: userId,
      flight: flightId,
      passengers,
      totalPrice,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      booking,
    });
  } catch (err) {
    console.error("❌ Booking creation error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// =============================
// ✅ Get all bookings for user (or guest)
// =============================
exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : "guest";

    const bookings = await Booking.find({ user: userId })
      .populate("flight")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err) {
    console.error("❌ Get bookings error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// =============================
// ✅ Cancel a booking
// =============================
exports.cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user ? req.user.id : "guest";

    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking) {
      return res.status(404).json({ success: false, error: "Booking not found." });
    }

    booking.bookingStatus = "Cancelled";
    booking.paymentStatus = "Cancelled";
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
      booking,
    });
  } catch (err) {
    console.error("❌ Cancel booking error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};
