const mongoose = require('mongoose');

const citizenSchema = new mongoose.Schema(
  {
    age: { type: Number, required: true, min: 0, max: 120 },
    monthlyIncome: { type: Number, required: true, min: 0 },
    occupation: { type: String, required: true, trim: true },
    location: {
      state: { type: String, required: true, trim: true },
      district: { type: String, required: true, trim: true },
    },
    category: { type: String, required: true, trim: true },
    ownsLand: { type: Boolean, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Citizen', citizenSchema);
