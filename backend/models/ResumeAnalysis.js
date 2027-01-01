const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null },
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    extractedProfile: {
      name: { type: String, default: '' },
      contactInfo: { type: String, default: '' },
      education: [{ type: String }],
      technicalSkills: [{ type: String }],
      softSkills: [{ type: String }],
      projects: [{ type: String }],
      internships: [{ type: String }],
      workExperience: [{ type: String }],
      certifications: [{ type: String }],
    },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    missingInformation: [{ type: String }],
    missingSkillsForCareer: [{ type: String }],
    formattingSuggestions: [{ type: String }],
    projectSuggestions: [{ type: String }],
    improvementRecommendations: [{ type: String }],
    careerSpecificFeedback: { type: String, default: '' },
    jobMatchHistory: [
      {
        jobTitle: { type: String },
        jobDescriptionSnippet: { type: String },
        matchPercentage: { type: Number, min: 0, max: 100 },
        matchingSkills: [{ type: String }],
        missingSkills: [{ type: String }],
        relevantExperience: [{ type: String }],
        suggestedImprovements: [{ type: String }],
        analyzedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

resumeAnalysisSchema.index({ user: 1, createdAt: -1 });
resumeAnalysisSchema.index({ resume: 1 });

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
