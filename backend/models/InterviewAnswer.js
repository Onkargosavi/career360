const mongoose = require('mongoose');

const interviewAnswerSchema = new mongoose.Schema(
  {
    interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewQuestion', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answerText: { type: String, required: true },
    score: { type: Number, min: 0, max: 100, default: 0 },
    evaluation: {
      technicalCorrectness: { type: Number, min: 0, max: 10, default: 0 },
      conceptUnderstanding: { type: Number, min: 0, max: 10, default: 0 },
      completeness: { type: Number, min: 0, max: 10, default: 0 },
      clarity: { type: Number, min: 0, max: 10, default: 0 },
      relevance: { type: Number, min: 0, max: 10, default: 0 },
      explanationQuality: { type: Number, min: 0, max: 10, default: 0 },
      feedback: { type: String, default: '' },
      missingConcepts: [{ type: String }],
      idealAnswerOutline: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

interviewAnswerSchema.index({ interview: 1, question: 1 }, { unique: true });
interviewAnswerSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('InterviewAnswer', interviewAnswerSchema);
