const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true },
    questionType: {
      type: String,
      enum: ['mcq', 'multi_select', 'true_false', 'scenario'],
      default: 'mcq',
    },
    options: [{ type: String, required: true }],
    // Stored as array of option indices (0-based) or exact option strings; we'll store 0-based indices for unambiguous evaluation
    correctOptionIndices: [{ type: Number, required: true }],
    explanation: { type: String, default: '' },
    topic: { type: String, default: '' },
    marks: { type: Number, default: 1, min: 1 },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null },
    careerCategory: { type: String, default: '' },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      required: true,
    },
    instructions: {
      type: String,
      default: 'Read each question carefully. Select the best answer(s) and submit before the timer ends.',
    },
    questions: [questionSchema],
    totalMarks: { type: Number, default: 0 },
    timeLimitMinutes: { type: Number, default: 15, min: 1, max: 180 },
    passingPercentage: { type: Number, default: 60, min: 1, max: 100 },
    source: {
      type: String,
      enum: ['admin', 'ai'],
      default: 'admin',
    },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

quizSchema.index({ skill: 1, difficulty: 1, isPublished: 1 });
quizSchema.index({ career: 1, isPublished: 1 });

quizSchema.pre('save', function (next) {
  this.totalMarks = this.questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);
