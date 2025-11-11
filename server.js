// server.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');

// Load .env only in non-production (Render sets env vars)
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const app = express();

// ===== Import Routes & Controllers =====
const userRoutes = require('./routes/userRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const flightRoutes = require('./routes/flightRoutes');
const paymentRoutes = require('./routes/paymentRoutes'); // normal payment routes
const paymentController = require('./controllers/paymentController'); // for webhook handler

// ===== Stripe webhook (raw body) - MUST be registered BEFORE express.json() =====
// Use raw body only for the Stripe webhook route
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  paymentController.webhook
);

// ===== Middleware =====
// CORS - allow origin from env (set CLIENT_URL in Netlify) or fallback to '*'
const clientOrigin = process.env.CLIENT_URL || '*';
app.use(cors({ origin: clientOrigin, methods: ['GET', 'POST', 'PUT', 'DELETE'], credentials: true }));

// JSON parser for all non-webhook routes
app.use(express.json());

// ===== Mount Routes (normal) =====
app.use('/api/auth', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/flights', flightRoutes);

// Mount normal payments routes (these will use express.json())
app.use('/api/payments', paymentRoutes);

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
  .connect(process.env.MONGO_URI, { /* optional options */ })
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// ===== Server + Socket.io =====
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: clientOrigin, methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});

io.on('connection', (socket) => {
  console.log('🟢 Socket connected:', socket.id);
  socket.on('disconnect', () => console.log('🔴 Socket disconnected:', socket.id));
});

// ===== Handle Uncaught Exceptions & Unhandled Rejections =====
process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err);
  process.exit(1); // optional: exit and let a process manager restart, Render will restart it
});

process.on('unhandledRejection', (err) => {
  console.error('🚨 Unhandled Rejection:', err);
});

// ===== Start Server =====
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});