const mongoose = require('mongoose');

const projectBriefSchema = new mongoose.Schema(
  {
    projectOverview: { type: String, default: '' },
    projectObjectives: [{ type: String }],
    confirmedRequirements: [{ type: String }],
    unclearRequirements: [{ type: String }],
    missingInformation: [{ type: String }],
    deliverables: [{ type: String }],
    constraints: [{ type: String }],
    responsibilities: [{ type: String }],
    dependencies: [{ type: String }],
    risksAndImpacts: [{ type: String }],
    clarificationQuestions: [{ type: String }],
    definitionOfDone: [{ type: String }],
    customNotes: { type: String, default: '' },
    lastEditedAt: { type: Date, default: null },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [2, 'Project title must be at least 2 characters'],
      maxlength: [160, 'Project title cannot exceed 160 characters'],
    },
    clientName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Client',
    },
    originalRequest: {
      type: String,
      required: [true, 'Client request text is required'],
      trim: true,
      minlength: [10, 'Client request must be at least 10 characters'],
    },
    projectStatus: {
      type: String,
      enum: ['draft', 'analyzed', 'in_review', 'brief_finalized'],
      default: 'draft',
    },
    latestAnalysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Analysis',
      default: null,
    },
    projectBrief: {
      type: projectBriefSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

projectSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
