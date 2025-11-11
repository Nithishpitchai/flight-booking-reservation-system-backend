// ✅ Load environment variables first
require('dotenv').config({ path: '../.env' });
const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY); // ✅ must match .env exactly
const Payment = require('../models/Payment');

// ✅ Create Stripe Checkout Session
exports.createCheckoutSession = async (req, res) => {
  const { amount, userId, bookingId } = req.body;

  try {
    // ✅ Validate input
    if (!amount || !userId || !bookingId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // ✅ Ensure Stripe key exists
    if (!process.env.STRIPE_SECRET_KEY) {
      console.error('❌ Missing STRIPE_SECRET_KEY in .env file');
      return res.status(500).json({ error: 'Stripe configuration error' });
    }

    console.log('✅ Stripe Key Loaded:', process.env.STRIPE_SECRET_KEY ? 'Yes' : 'No');

    // ✅ Create a Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'Flight Booking' },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: 'http://localhost:3000/dashboard',
      cancel_url: 'http://localhost:3000/payment',
      metadata: { userId, bookingId },
    });

    // ✅ Save pending payment in MongoDB
    const payment = new Payment({
      user: userId,
      bookingId,
      amount,
      stripeSessionId: session.id,
      paymentStatus: 'pending',
    });
    await payment.save();

    // ✅ Return session URL
    return res.status(200).json({ url: session.url });
  } catch (error) {
    console.error('❌ Stripe Checkout Error:', error.message);
    return res.status(500).json({ error: 'Payment session creation failed' });
  }
};

// ✅ Stripe Webhook to Update Payment Status
exports.webhook = async (req, res) => {
  const event = req.body;

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;

      await Payment.findOneAndUpdate(
        { stripeSessionId: session.id },
        { paymentStatus: 'completed' }
      );
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('❌ Webhook Error:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }
};
