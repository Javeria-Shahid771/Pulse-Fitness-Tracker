const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    avatar: { type: String, default: '' }, // base64 data URL
    bio: { type: String, default: '', maxlength: 240 },
    age: Number,
    gender: { type: String, enum: ['', 'male', 'female', 'other'], default: '' },
    height: Number, // cm
    goals: {
      weeklyWorkouts: { type: Number, default: 4 },
      dailyCalories: { type: Number, default: 2200 },
      targetWeight: Number // kg
    },
    preferences: {
      units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
      theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
      notifications: {
        workouts: { type: Boolean, default: true },
        goals: { type: Boolean, default: true },
        social: { type: Boolean, default: true },
        reminders: { type: Boolean, default: true }
      }
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
