const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Analysis',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    externalId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    status: {
      type: String,
      enum: ['confirmed', 'unclear', 'missing'],
      required: true,
    },
    evidence: { type: String, default: '' },
    confidence: { type: Number, default: 0.85, min: 0, max: 1 },
    sourceType: {
      type: String,
      enum: ['explicit_client', 'ai_interpretation', 'developer_assumption', 'client_confirmed'],
      default: 'explicit_client',
    },
    approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

requirementSchema.index({ analysisId: 1, status: 1 });

module.exports = mongoose.model('Requirement', requirementSchema);
