const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const UserSkill = require('../models/UserSkill');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const geminiService = require('../services/geminiService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const computeJobMatch = (job, studentSkillNamesSet, selectedCareerId) => {
  const required = (job.requiredSkills || []).map((s) => s.trim()).filter(Boolean);
  const matchingSkills = [];
  const missingSkills = [];

  for (const reqSkill of required) {
    const lower = reqSkill.toLowerCase();
    const hasSkill = Array.from(studentSkillNamesSet).some((s) => s.includes(lower) || lower.includes(s));
    if (hasSkill) matchingSkills.push(reqSkill);
    else missingSkills.push(reqSkill);
  }

  let matchScore = required.length > 0 ? Math.round((matchingSkills.length / required.length) * 85) : 50;
  if (selectedCareerId && job.career && String(job.career._id || job.career) === String(selectedCareerId)) {
    matchScore = Math.min(100, matchScore + 15);
  }

  return { matchScore, matchingSkills, missingSkills };
};

const getStudentSkillSet = async (userId) => {
  const userSkills = await UserSkill.find({ user: userId, status: { $ne: 'Not Started' } }).populate('skill', 'name');
  const latestAnalysis = await ResumeAnalysis.findOne({ user: userId }).sort({ createdAt: -1 });

  const set = new Set();
  for (const us of userSkills) {
    if (us.skill?.name) set.add(us.skill.name.toLowerCase());
  }
  for (const rs of latestAnalysis?.extractedProfile?.technicalSkills || []) {
    set.add(rs.toLowerCase());
  }
  return set;
};

// GET /api/jobs
const getRecommendedJobs = asyncHandler(async (req, res) => {
  const { search, experienceLevel, workMode, careerId } = req.query;
  const filter = { isActive: true };
  if (experienceLevel && experienceLevel !== 'All') filter.experienceLevel = experienceLevel;
  if (workMode && workMode !== 'All') filter.workMode = workMode;
  if (careerId) filter.career = careerId;
  if (search && search.trim()) {
    filter.$or = [
      { title: { $regex: search.trim(), $options: 'i' } },
      { company: { $regex: search.trim(), $options: 'i' } },
      { location: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const jobs = await Job.find(filter).populate('career', 'name category').sort({ createdAt: -1 });
  const skillSet = await getStudentSkillSet(req.user._id);
  const saved = await SavedJob.find({ user: req.user._id }).select('job');
  const savedIds = new Set(saved.map((s) => String(s.job)));

  const matched = jobs
    .map((job) => {
      const match = computeJobMatch(job, skillSet, req.user.selectedCareer);
      return {
        ...job.toObject(),
        ...match,
        isSaved: savedIds.has(String(job._id)),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json({ success: true, jobs: matched });
});

// GET /api/jobs/saved
const getSavedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ user: req.user._id }).populate({
    path: 'job',
    populate: { path: 'career', select: 'name' },
  });
  res.json({ success: true, savedJobs: saved });
});

// GET /api/jobs/:id
const getJobById = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id).populate('career', 'name category');
  if (!job) return next(new AppError('Job listing not found.', 404));

  const skillSet = await getStudentSkillSet(req.user._id);
  const match = computeJobMatch(job, skillSet, req.user.selectedCareer);
  const isSaved = !!(await SavedJob.findOne({ user: req.user._id, job: job._id }));

  res.json({
    success: true,
    job: {
      ...job.toObject(),
      ...match,
      isSaved,
    },
  });
});

// POST /api/jobs/:id/explain
const explainMatchAI = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);
  if (!job) return next(new AppError('Job listing not found.', 404));

  const skillSet = await getStudentSkillSet(req.user._id);
  const match = computeJobMatch(job, skillSet, req.user.selectedCareer);

  const aiExplanation = await geminiService.explainJobMatch({
    userId: req.user._id,
    jobTitle: job.title,
    company: job.company,
    matchingSkills: match.matchingSkills,
    missingSkills: match.missingSkills,
    matchPercentage: match.matchScore,
  });

  res.json({ success: true, ...match, aiExplanation });
});

// POST /api/jobs/:id/save
const toggleSaveJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);
  if (!job) return next(new AppError('Job not found.', 404));

  const existing = await SavedJob.findOne({ user: req.user._id, job: job._id });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, saved: false });
  }
  await SavedJob.create({ user: req.user._id, job: job._id });
  res.json({ success: true, saved: true });
});

module.exports = { getRecommendedJobs, getSavedJobs, getJobById, explainMatchAI, toggleSaveJob };
