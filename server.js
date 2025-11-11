// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config({ path: '../.env' });
const app = express();

// ===== Middleware =====
// CORS and JSON parser for normal routes
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json()); // important: JSON parser for non-webhook requests

// ===== Import Routes & Controllers =====
const userRoutes = require('./routes/userRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const flightRoutes = require('./routes/flightRoutes');
const paymentRoutes = require('./routes/paymentRoutes'); // normal payment routes
const paymentController = require('./controllers/paymentController'); // for webhook handler

// ===== Mount Routes (normal) =====
app.use('/api/auth', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/flights', flightRoutes);

// ===== Stripe Webhook (needs raw body) =====
// Mount raw parser only for the webhook endpoint so Stripe signatures will work.
// This MUST be before mounting the normal /api/payments JSON routes.
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }), // raw body for Stripe
  paymentController.webhook
);

// ===== Normal payments routes (create-checkout-session, history, etc.) =====
// Use express.json() specifically for these routes (redundant since app.use(express.json()) exists,
// but kept here to be explicit and self-documenting)
app.use('/api/payments', express.json(), paymentRoutes);

// ===== Default Route =====
app.get('/', (req, res) => {
  res.send('✅ Flight Booking API is running...');
});

// ===== Global Error Handler =====
app.use((err, req, res, next) => {
  console.error('❌ Global Error:', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
});

// ===== Database Connection =====
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// ===== Server + Socket.io =====
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});

io.on('connection', (socket) => {
  console.log('🟢 Socket connected:', socket.id);
  socket.on('disconnect', () => console.log('🔴 Socket disconnected:', socket.id));
});

// ===== Handle Unhandled Rejections =====
process.on('unhandledRejection', (err) => {
  console.error('🚨 Unhandled Rejection:', err.message);
});

// ===== Start Server =====
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
