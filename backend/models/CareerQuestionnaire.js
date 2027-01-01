const mongoose = require('mongoose');

const careerQuestionnaireSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    answers: {
      educationalBackground: { type: String, required: true },
      technicalInterests: [{ type: String }],
      preferredWorkType: { type: String, required: true },
      programmingInterest: { type: Number, min: 1, max: 5, required: true },
      analyticalInterest: { type: Number, min: 1, max: 5, required: true },
      designInterest: { type: Number, min: 1, max: 5, required: true },
      problemSolvingInterest: { type: Number, min: 1, max: 5, required: true },
      existingSkills: [{ type: String }],
      learningPreference: { type: String, default: 'mixed' },
      careerGoals: { type: String, required: true },
    },
    recommendations: [
      {
        career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' },
        careerName: { type: String, required: true },
        matchScore: { type: Number, min: 0, max: 100 },
        explanation: { type: String, default: '' },
        whyWorthExploring: [{ type: String }],
      },
    ],
    aiGeneratedExplanation: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

careerQuestionnaireSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('CareerQuestionnaire', careerQuestionnaireSchema);
