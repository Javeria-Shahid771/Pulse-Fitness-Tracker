const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, default: Date.now },
    weight: Number, // kg
    bodyFat: Number, // %
    measurements: {
      chest: Number,
      waist: Number,
      hips: Number,
      arms: Number,
      thighs: Number
    }, // cm
    metrics: [
      {
        _id: false,
        name: { type: String, trim: true },
        value: Number,
        unit: { type: String, default: '' }
      }
    ],
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Progress', progressSchema);
