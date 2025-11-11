const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Flight = require('../models/Flight');

// ✅ Search Flights (MUST come before dynamic :id routes)
router.get('/search', async (req, res, next) => {
  try {
    const { origin, destination, date } = req.query;

    if (!origin || !destination || !date) {
      return res.status(400).json({
        success: false,
        error: 'origin, destination, and date are required',
      });
    }

    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);

    const flights = await Flight.find({
      origin,
      destination,
      departureTime: { $gte: start, $lt: end },
    });

    res.status(200).json({ success: true, flights });
  } catch (err) {
    next(err);
  }
});

// ✅ Get All Flights
router.get('/', async (req, res, next) => {
  try {
    const flights = await Flight.find();
    res.status(200).json({ success: true, flights });
  } catch (err) {
    next(err);
  }
});

// ✅ Create a New Flight
router.post('/', async (req, res, next) => {
  try {
    const {
      flightNumber,
      airline,
      origin,
      destination,
      departureTime,
      arrivalTime,
      price,
      totalSeats,
      availableSeats,
      status,
    } = req.body;

    if (
      !flightNumber ||
      !airline ||
      !origin ||
      !destination ||
      !departureTime ||
      !arrivalTime ||
      !price ||
      !totalSeats
    ) {
      return res
        .status(400)
        .json({ success: false, error: 'All fields are required' });
    }

    const flight = await Flight.create({
      flightNumber,
      airline,
      origin,
      destination,
      departureTime,
      arrivalTime,
      price,
      totalSeats,
      availableSeats: availableSeats || totalSeats,
      status: status || 'Scheduled',
    });

    res.status(201).json({ success: true, flight });
  } catch (err) {
    next(err);
  }
});

// ✅ Get Single Flight by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid flight ID' });
    }

    const flight = await Flight.findById(id);
    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({ success: true, flight });
  } catch (err) {
    next(err);
  }
});

// ✅ Get Flight Status by ID
router.get('/:id/status', async (req, res, next) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({
      success: true,
      flightNumber: flight.flightNumber,
      status: flight.status || 'On Time',
    });
  } catch (err) {
    next(err);
  }
});

// ✅ Update Flight by ID
router.put('/:id', async (req, res, next) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({ success: true, flight });
  } catch (err) {
    next(err);
  }
});

// ✅ Delete Flight by ID
router.delete('/:id', async (req, res, next) => {
  try {
    const flight = await Flight.findByIdAndDelete(req.params.id);
    if (!flight) {
      return res.status(404).json({ success: false, error: 'Flight not found' });
    }

    res.status(200).json({ success: true, message: 'Flight deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
