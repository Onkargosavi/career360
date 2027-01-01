const mongoose = require('mongoose');

const aiUsageLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    operation: {
      type: String,
      enum: [
        'recommendCareers',
        'generateCareerRoadmap',
        'analyzeSkillGaps',
        'generateSkillQuiz',
        'evaluateQuizExplanation',
        'analyzeResume',
        'generateInterviewQuestions',
        'evaluateInterviewAnswer',
        'explainJobMatch',
      ],
      required: true,
    },
    model: { type: String, required: true },
    status: {
      type: String,
      enum: ['success', 'error', 'cached', 'quota_exceeded'],
      default: 'success',
    },
    promptTokensEstimate: { type: Number, default: 0 },
    responseTokensEstimate: { type: Number, default: 0 },
    latencyMs: { type: Number, default: 0 },
    errorMessage: { type: String, default: '' },
  },
  { timestamps: true }
);

aiUsageLogSchema.index({ user: 1, createdAt: -1 });
aiUsageLogSchema.index({ operation: 1, status: 1 });

module.exports = mongoose.model('AIUsageLog', aiUsageLogSchema);
