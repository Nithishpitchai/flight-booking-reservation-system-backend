const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.Mixed, // ✅ Accept both ObjectId or string ("guest")
      ref: "User",
      required: false,
    },
    flight: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Flight",
      required: true,
    },
    passengers: [
      {
        name: String,
        age: Number,
        gender: String,
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
    },
    bookingStatus: {
      type: String,
      default: "Confirmed",
    },
    paymentStatus: {
      type: String,
      default: "Pending",
    },
  },
  { timestamps: true }
);

// ✅ Only auto-populate if user is an ObjectId
function autoPopulateFields(next) {
  this.populate({
    path: "flight",
  });
  next();
}

bookingSchema.pre("find", autoPopulateFields);
bookingSchema.pre("findOne", autoPopulateFields);
bookingSchema.pre("findById", autoPopulateFields);

module.exports = mongoose.model("Booking", bookingSchema);
