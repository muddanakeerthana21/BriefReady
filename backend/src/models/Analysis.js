const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema(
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
    projectDomain: { type: String, default: 'general_web' },
    summary: { type: String, default: '' },
    sentences: [{ type: String }],
    confirmedRequirements: { type: [mongoose.Schema.Types.Mixed], default: [] },
    unclearRequirements: { type: [mongoose.Schema.Types.Mixed], default: [] },
    missingRequirements: { type: [mongoose.Schema.Types.Mixed], default: [] },
    vagueTerms: { type: [mongoose.Schema.Types.Mixed], default: [] },
    deliverables: { type: [mongoose.Schema.Types.Mixed], default: [] },
    contradictions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    assumptions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    scopeAlerts: { type: [mongoose.Schema.Types.Mixed], default: [] },
    dependencyGraph: {
      type: mongoose.Schema.Types.Mixed,
      default: { nodes: [], edges: [], unresolvedIds: [] },
    },
    dominoChains: { type: [mongoose.Schema.Types.Mixed], default: [] },
    smartQuestions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    completeness: {
      type: mongoose.Schema.Types.Mixed,
      default: { score: 0, maxScore: 100 },
    },
    definitionOfDone: { type: [mongoose.Schema.Types.Mixed], default: [] },
    completenessScore: { type: Number, default: 0, min: 0, max: 100 },
    analysisSource: {
      type: String,
      enum: ['llm-hybrid', 'rule-based-fallback'],
      default: 'rule-based-fallback',
    },
    llmFallbackReason: { type: String, default: null },
  },
  { timestamps: true }
);

analysisSchema.index({ userId: 1, projectId: 1, createdAt: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
