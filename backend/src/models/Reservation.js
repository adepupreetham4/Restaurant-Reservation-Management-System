const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: [true, 'Please add a reservation date'],
    },
    timeSlot: {
      type: String, // e.g. "12:00 PM - 02:00 PM"
      required: [true, 'Please add a reservation time slot'],
    },
    guests: {
      type: Number,
      required: [true, 'Please add number of guests'],
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
  },
  {
    timestamps: true,
  }
);

// To avoid duplicate reservations easily in MongoDB
ReservationSchema.index({ table: 1, date: 1, timeSlot: 1, status: 1 });

module.exports = mongoose.model('Reservation', ReservationSchema);
