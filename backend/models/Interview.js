const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null },
    roleTitle: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    category: {
      type: String,
      enum: ['Technical', 'HR', 'Behavioral', 'Scenario-based'],
      default: 'Technical',
    },
    totalQuestions: { type: Number, required: true, min: 1, max: 15 },
    answeredCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    totalScore: { type: Number, min: 0, max: 100, default: 0 },
    report: {
      overallFeedback: { type: String, default: '' },
      strongAnswers: [{ type: String }],
      weakAnswers: [{ type: String }],
      missingConcepts: [{ type: String }],
      suggestedImprovements: [{ type: String }],
      recommendedTopicsToRevise: [{ type: String }],
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSchema.index({ user: 1, createdAt: -1 });
interviewSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
