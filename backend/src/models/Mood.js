const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mood: {
      type: String,
      enum: ['HAPPY', 'CALM', 'CONTENT', 'NEUTRAL', 'SAD', 'ANXIOUS', 'STRESSED'],
      required: true,
    },
    score: {
      type: Number,
      min: 1,
      max: 10,
      required: true,
    },
    note: {
      type: String,
      default: '',
    },
    triggers: [{
      type: String,
    }],
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
moodSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Mood', moodSchema);
