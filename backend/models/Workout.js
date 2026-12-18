const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sets: { type: Number, default: 0 },
    reps: { type: Number, default: 0 },
    weight: { type: Number, default: 0 }, // kg
    notes: { type: String, default: '' }
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['strength', 'cardio', 'hiit', 'flexibility', 'sports', 'other'],
      default: 'strength'
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    date: { type: Date, default: Date.now },
    duration: { type: Number, default: 0 }, // minutes
    exercises: [exerciseSchema],
    notes: { type: String, default: '' },
    completed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workout', workoutSchema);
