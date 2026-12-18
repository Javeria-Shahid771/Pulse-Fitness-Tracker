const mongoose = require('mongoose');

const supportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['help', 'bug', 'feedback'], default: 'help' },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5 },
    status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' },
    reply: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Support', supportSchema);
