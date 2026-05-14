const mongoose = require('mongoose');

const emotionAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    primaryEmotion: {
      type: String,
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
    },
    sentiment: {
      type: String,
      enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'],
      required: true,
    },
    stressLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'LOW',
    },
    wellnessScore: {
      type: Number,
      default: 0,
    },
    indicators: {
      anxiety: Number,
      depression: Number,
      stress: Number,
    },
    insights: [{
      type: String,
    }],
    recommendations: [{
      type: String,
    }],
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
emotionAnalysisSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('EmotionAnalysis', emotionAnalysisSchema);
