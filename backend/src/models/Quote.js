const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  author: {
    type: String,
    default: 'Unknown',
  },
  category: {
    type: String,
    enum: ['INSPIRATIONAL', 'MINDFULNESS', 'MOTIVATIONAL', 'WELLNESS'],
    default: 'WELLNESS',
  }
});

module.exports = mongoose.model('Quote', quoteSchema);
