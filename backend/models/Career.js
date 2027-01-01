const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Career name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Career category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Career description is required'],
    },
    requiredEducation: {
      type: String,
      default: 'Bachelor degree in Computer Science, Engineering, or equivalent practical portfolio',
    },
    dailyResponsibilities: [{ type: String, trim: true }],
    softSkills: [{ type: String, trim: true }],
    toolsAndTechnologies: [{ type: String, trim: true }],
    exampleProjects: [
      {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true },
        difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
      },
    ],
    roadmapOverview: [
      {
        stage: { type: Number, required: true },
        title: { type: String, required: true },
        topics: [{ type: String }],
      },
    ],
    relevantJobRoles: [{ type: String, trim: true }],
    averageSalaryRange: { type: String, default: '' },
    demandLevel: {
      type: String,
      enum: ['High', 'Very High', 'Moderate', 'Emerging'],
      default: 'High',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

careerSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Career', careerSchema);
