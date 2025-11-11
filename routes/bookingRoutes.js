const express = require("express");
const router = express.Router();

// ✅ Import controller functions correctly
const {
  createBooking,
  getUserBookings,
  cancelBooking,
} = require("../controllers/bookingController");

// ⚠️ Temporarily disable auth for testing
// const { protect } = require("../middleware/authMiddleware");

// ✅ Create a new booking
router.post("/", createBooking);

// ✅ Get user bookings
router.get("/mybookings", getUserBookings);

// ✅ Cancel a booking
router.delete("/:id", cancelBooking);

module.exports = router;