const mongoose = require('mongoose');
const Flight = require('../models/Flight');

// ✅ Create a new flight (Fixed)
exports.createFlight = async (req, res) => {
  try {
    const {
      airline,
      flightNumber,
      origin,
      destination,
      departureTime,
      arrivalTime,
      price,
      totalSeats,
      availableSeats,
      status,
    } = req.body;

    // ✅ Validation
    if (
      !airline ||
      !flightNumber ||
      !origin ||
      !destination ||
      !departureTime ||
      !arrivalTime ||
      !price ||
      !totalSeats
    ) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    // ✅ Auto-fill availableSeats and status if missing
    const flight = new Flight({
      airline,
      flightNumber,
      origin,
      destination,
      departureTime,
      arrivalTime,
      price,
      totalSeats,
      availableSeats: availableSeats ?? totalSeats,
      status: status || 'Scheduled',
    });

    await flight.save();

    res.status(201).json({ success: true, data: flight });
  } catch (error) {
    console.error('❌ Global Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Get Flight by ID
exports.getFlightById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid flight ID format' });
    }

    const flight = await Flight.findById(id);
    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({ success: true, data: flight });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Get Flight Status by ID
exports.getFlightStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid flight ID format' });
    }

    const flight = await Flight.findById(id);
    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({
      success: true,
      flightNumber: flight.flightNumber,
      status: flight.status || 'Scheduled',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Update Flight by ID
exports.updateFlight = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid flight ID format' });
    }

    const flight = await Flight.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({ success: true, data: flight });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Delete Flight by ID
exports.deleteFlight = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid flight ID format' });
    }

    const flight = await Flight.findByIdAndDelete(id);
    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({ success: true, message: 'Flight deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
