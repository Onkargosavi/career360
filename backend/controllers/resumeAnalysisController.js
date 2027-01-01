const Resume = require('../models/Resume');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Career = require('../models/Career');
const CareerSkill = require('../models/CareerSkill');
const geminiService = require('../services/geminiService');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/resume-analysis/analyze
const analyzeMyResume = asyncHandler(async (req, res, next) => {
  const { resumeId, careerId } = req.body;
  const targetCareerId = careerId || req.user.selectedCareer;

  const resume = resumeId
    ? await Resume.findOne({ _id: resumeId, user: req.user._id })
    : await Resume.findOne({ user: req.user._id }).sort({ createdAt: -1 });

  if (!resume) {
    return next(new AppError('Please upload a PDF resume first.', 404));
  }

  let career = null;
  let requiredSkills = [];
  if (targetCareerId) {
    career = await Career.findById(targetCareerId);
    const cs = await CareerSkill.find({ career: targetCareerId }).populate('skill', 'name');
    requiredSkills = cs.filter((c) => c.skill).map((c) => c.skill.name);
  }

  const aiResult = await geminiService.analyzeResume({
    userId: req.user._id,
    resumeText: resume.extractedText,
    targetCareerName: career ? career.name : 'Software & Tech Roles',
    requiredCareerSkills: requiredSkills,
  });

  const analysis = await ResumeAnalysis.create({
    user: req.user._id,
    resume: resume._id,
    career: career ? career._id : null,
    overallScore: Math.min(100, Math.max(0, Math.round(aiResult.overallScore || 0))),
    extractedProfile: aiResult.extractedProfile || {},
    strengths: aiResult.strengths || [],
    weaknesses: aiResult.weaknesses || [],
    missingInformation: aiResult.missingInformation || [],
    missingSkillsForCareer: aiResult.missingSkillsForCareer || [],
    formattingSuggestions: aiResult.formattingSuggestions || [],
    projectSuggestions: aiResult.projectSuggestions || [],
    improvementRecommendations: aiResult.improvementRecommendations || [],
    careerSpecificFeedback: aiResult.careerSpecificFeedback || '',
  });

  await createNotification({
    userId: req.user._id,
    type: 'resume_analysis',
    title: 'Resume Analysis Complete',
    message: `Your resume scored ${analysis.overallScore}/100. View detailed feedback and improvement suggestions.`,
    link: `/resume-report/${analysis._id}`,
  });

  res.status(201).json({ success: true, analysis });
});

// POST /api/resume-analysis/:id/match-job
// Transparent backend matching algorithm comparing resume text & extracted skills against job description
const matchJobDescription = asyncHandler(async (req, res, next) => {
  const { jobTitle = 'Target Role', jobDescription, requiredSkills = [] } = req.body;
  if (!jobDescription || jobDescription.trim().length < 20) {
    return next(new AppError('Please provide a job description (at least 20 characters).', 400));
  }

  const analysis = await ResumeAnalysis.findOne({ _id: req.params.id, user: req.user._id }).populate('resume');
  if (!analysis) {
    return next(new AppError('Resume analysis not found.', 404));
  }

  const resumeTextLower = (analysis.resume?.extractedText || '').toLowerCase();
  const resumeSkills = [
    ...(analysis.extractedProfile?.technicalSkills || []),
    ...(analysis.extractedProfile?.softSkills || []),
  ].map((s) => s.toLowerCase());

  // Extract keywords from requiredSkills or common tech tokens in jobDescription
  const commonKeywords = [
    'javascript', 'typescript', 'react', 'node.js', 'node', 'express', 'mongodb', 'sql', 'postgresql',
    'python', 'java', 'c++', 'html', 'css', 'tailwind', 'git', 'docker', 'kubernetes', 'aws', 'azure',
    'rest api', 'graphql', 'redis', 'testing', 'jest', 'ci/cd', 'linux', 'figma', 'pandas', 'numpy',
    'machine learning', 'tensorflow', 'pytorch', 'power bi', 'tableau', 'excel', 'cybersecurity',
  ];

  const jdLower = jobDescription.toLowerCase();
  const jdSkillsSet = new Set(requiredSkills.map((s) => s.toLowerCase().trim()).filter(Boolean));
  for (const kw of commonKeywords) {
    if (jdLower.includes(kw)) jdSkillsSet.add(kw);
  }

  const targetSkills = Array.from(jdSkillsSet);
  const matchingSkills = [];
  const missingSkills = [];

  for (const skill of targetSkills) {
    const inResumeSkills = resumeSkills.some((rs) => rs.includes(skill) || skill.includes(rs));
    const inResumeText = resumeTextLower.includes(skill);
    if (inResumeSkills || inResumeText) {
      matchingSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchPercentage =
    targetSkills.length > 0 ? Math.round((matchingSkills.length / targetSkills.length) * 100) : 50;

  const relevantExperience = [
    ...(analysis.extractedProfile?.projects || []),
    ...(analysis.extractedProfile?.internships || []),
    ...(analysis.extractedProfile?.workExperience || []),
  ].slice(0, 4);

  const suggestedImprovements =
    missingSkills.length > 0
      ? [
          `Add projects or coursework demonstrating: ${missingSkills.slice(0, 5).join(', ')}.`,
          'Mirror exact keywords from the job description in your skills and project bullets.',
        ]
      : ['Your resume already covers the key technical terms in this job description. Quantify your project impact!'];

  const entry = {
    jobTitle,
    jobDescriptionSnippet: jobDescription.slice(0, 200),
    matchPercentage,
    matchingSkills,
    missingSkills,
    relevantExperience,
    suggestedImprovements,
    analyzedAt: new Date(),
  };

  analysis.jobMatchHistory.unshift(entry);
  await analysis.save();

  res.json({ success: true, jobMatch: entry, analysis });
});

// GET /api/resume-analysis
const getMyAnalyses = asyncHandler(async (req, res) => {
  const analyses = await ResumeAnalysis.find({ user: req.user._id })
    .populate('resume', 'originalFileName createdAt')
    .populate('career', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, analyses });
});

// GET /api/resume-analysis/:id
const getAnalysisById = asyncHandler(async (req, res, next) => {
  const analysis = await ResumeAnalysis.findOne({ _id: req.params.id, user: req.user._id })
    .populate('resume', 'originalFileName fileSize createdAt')
    .populate('career', 'name category');
  if (!analysis) {
    return next(new AppError('Resume analysis report not found.', 404));
  }
  res.json({ success: true, analysis });
});

module.exports = { analyzeMyResume, matchJobDescription, getMyAnalyses, getAnalysisById };
