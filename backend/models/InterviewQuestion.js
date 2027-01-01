const mongoose = require('mongoose');

const interviewQuestionSchema = new mongoose.Schema(
  {
    // Optional: belongs to a live mock interview session, OR is part of the admin question bank (when interview is null)
    interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', default: null },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null },
    roleTitle: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: ['Technical', 'HR', 'Behavioral', 'Scenario-based'],
      default: 'Technical',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    questionText: { type: String, required: true, trim: true },
    expectedKeyPoints: [{ type: String }],
    topic: { type: String, default: '' },
    orderIndex: { type: Number, default: 0 },
    source: { type: String, enum: ['ai', 'admin'], default: 'admin' },
    isBankQuestion: { type: Boolean, default: false },
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ interview: 1, orderIndex: 1 });
interviewQuestionSchema.index({ isBankQuestion: 1, category: 1, difficulty: 1 });

module.exports = mongoose.model('InterviewQuestion', interviewQuestionSchema);
