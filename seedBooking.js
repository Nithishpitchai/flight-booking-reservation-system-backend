require('dotenv').config();
const mongoose = require('mongoose');
const Booking  = require('./models/Booking');
const Flight   = require('./models/Flight');
const User     = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  // 1. create a dummy flight (or pick an existing flight ID)
  const flight = await Flight.create({
    airline: 'Demo Air',
    flightNumber: 'DA101',
    origin: 'New York',
    destination: 'London',
    departureTime: new Date(Date.now() + 7*24*60*60*1000),
    seats: 150,
    price: 450
  });

  // 2. pick an existing user (or create one)
  const user = await User.findOne();             // first user in DB

  // 3. create a booking
  const booking = await Booking.create({
    user:       user._id,
    flight:     flight._id,
    passengers: [{ name: 'John Tester' }],
    totalPrice: 450
  });

  console.log('✔️  Seeded booking:', booking._id);
  process.exit(0);
})();


