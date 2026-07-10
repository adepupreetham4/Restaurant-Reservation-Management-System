const mongoose = require('mongoose');

const TableSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: [true, 'Please add a table number'],
      unique: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Please add table seating capacity'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Table', TableSchema);
