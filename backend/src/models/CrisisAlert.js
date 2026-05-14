const mongoose = require('mongoose');

const crisisAlertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    severity: {
      type: String,
      enum: ['CRITICAL', 'HIGH', 'MEDIUM'],
      required: true,
    },
    triggerReason: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'IN_REVIEW', 'RESOLVED', 'ESCALATED'],
      default: 'PENDING',
    },
    location: {
      type: String,
      default: 'Unknown',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    assignedAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    notes: [{
      text: String,
      author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      createdAt: { type: Date, default: Date.now }
    }],
  },
  {
    timestamps: true,
  }
);

crisisAlertSchema.index({ status: 1, createdAt: -1 });
crisisAlertSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('CrisisAlert', crisisAlertSchema);
