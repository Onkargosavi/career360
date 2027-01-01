const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Hybrid',
    },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null },
    description: { type: String, required: true },
    requiredSkills: [{ type: String, trim: true }],
    experienceLevel: {
      type: String,
      enum: ['Fresher', '0-1 Years', '1-3 Years', '3+ Years', 'Internship'],
      default: 'Fresher',
    },
    salaryRange: { type: String, default: '' },
    applicationUrl: {
      type: String,
      required: true,
      trim: true,
      match: [/^https?:\/\/.+/, 'Application URL must start with http:// or https://'],
    },
    applicationDeadline: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

jobSchema.index({ career: 1, isActive: 1 });
jobSchema.index({ experienceLevel: 1, isActive: 1 });

module.exports = mongoose.model('Job', jobSchema);
