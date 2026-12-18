const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['workout', 'meal', 'goal'], default: 'workout' },
    time: { type: String, required: true }, // "HH:MM"
    days: [{ type: Number, min: 0, max: 6 }], // 0 = Sunday
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
