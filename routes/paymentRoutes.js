const express = require('express');
const router = express.Router();
const { createCheckoutSession, webhook } = require('../controllers/paymentController');
const Payment = require('../models/Payment');

// ✅ Create Stripe Checkout session
router.post('/create-checkout-session', createCheckoutSession);

// ✅ Stripe webhook (Stripe will call this)
router.post('/webhook', express.raw({ type: 'application/json' }), webhook);

// ✅ Get all payments (for testing or admin)
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find();
    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get a single payment by ID
router.get('/:id', async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.status(200).json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
