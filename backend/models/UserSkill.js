const mongoose = require('mongoose');

const userSkillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    status: {
      type: String,
      enum: ['Not Started', 'Beginner', 'Learning', 'Intermediate', 'Advanced', 'Mastered'],
      default: 'Not Started',
    },
    highestQuizScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    latestQuizScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    attemptsCount: {
      type: Number,
      default: 0,
    },
    practicalCompleted: {
      type: Boolean,
      default: false,
    },
    lastAssessedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSkillSchema.index({ user: 1, skill: 1 }, { unique: true });
userSkillSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('UserSkill', userSkillSchema);
