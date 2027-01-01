const mongoose = require('mongoose');

const learningResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    url: {
      type: String,
      required: [true, 'Resource URL is required'],
      trim: true,
      match: [/^https?:\/\/.+/, 'Resource URL must start with http:// or https://'],
    },
    resourceType: {
      type: String,
      enum: [
        'Official Documentation',
        'YouTube Tutorial',
        'Free Course',
        'Article',
        'Practice Website',
        'Coding Challenge',
        'Project Tutorial',
      ],
      required: true,
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

learningResourceSchema.index({ skill: 1, difficulty: 1 });
learningResourceSchema.index({ career: 1, isActive: 1 });

module.exports = mongoose.model('LearningResource', learningResourceSchema);
