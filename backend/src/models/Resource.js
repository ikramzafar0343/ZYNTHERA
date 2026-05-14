const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['Meditation', 'Sleep', 'Focus', 'Anxiety', 'Work-Life', 'Self-Care', 'Therapy', 'Mindfulness', 'Wellness', 'Workplace'],
      required: true,
    },
    type: {
      type: String,
      enum: ['Video', 'Article', 'Podcast', 'Course'],
      required: true,
    },
    duration: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      default: '',
    },
    url: {
      type: String,
      default: '',
    },
    author: {
      type: String,
      default: 'AI Assistant',
    },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Review'],
      default: 'Draft',
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

resourceSchema.index({ status: 1, category: 1, type: 1, createdAt: -1 });
resourceSchema.index({ status: 1, views: -1 });

module.exports = mongoose.model('Resource', resourceSchema);
