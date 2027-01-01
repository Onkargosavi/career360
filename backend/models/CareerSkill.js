const mongoose = require('mongoose');

const careerSkillSchema = new mongoose.Schema(
  {
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    importance: {
      type: String,
      enum: ['must_have', 'important', 'additional'],
      default: 'must_have',
    },
    requiredProficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    orderIndex: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

careerSkillSchema.index({ career: 1, skill: 1 }, { unique: true });
careerSkillSchema.index({ career: 1, importance: 1 });

module.exports = mongoose.model('CareerSkill', careerSkillSchema);
