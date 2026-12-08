const mongoose = require('mongoose');

const scenarioSchema = new mongoose.Schema(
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
    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Analysis',
      required: true,
      index: true,
    },
    scenarioName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    changedDecision: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    affectedRequirements: [{ type: String }],
    dependencyChanges: [{ type: String }],
    additionalTasks: [{ type: String }],
    testingImpact: [{ type: String }],
    potentialImpacts: [{ type: String }],
    scopeComparison: { type: mongoose.Schema.Types.Mixed, default: {} },
    basedOnRules: [{ type: String }],
  },
  { timestamps: true }
);

scenarioSchema.index({ projectId: 1, createdAt: -1 });

module.exports = mongoose.model('Scenario', scenarioSchema);
