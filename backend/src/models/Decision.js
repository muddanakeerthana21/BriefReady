const mongoose = require('mongoose');

const decisionSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requirementId: { type: String, default: '' },
    requirementTitle: { type: String, default: '' },
    oldValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
    previousStatus: { type: String, default: '' },
    newStatus: { type: String, default: '' },
    decisionStatus: {
      type: String,
      enum: ['confirmed', 'modified', 'rejected', 'resolved', 'approved_assumption'],
      default: 'modified',
    },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

decisionSchema.index({ projectId: 1, createdAt: -1 });

module.exports = mongoose.model('Decision', decisionSchema);
