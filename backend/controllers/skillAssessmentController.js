const Career = require('../models/Career');
const CareerSkill = require('../models/CareerSkill');
const UserSkill = require('../models/UserSkill');
const geminiService = require('../services/geminiService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const computeGapData = async (userId, careerId) => {
  const career = await Career.findById(careerId);
  if (!career) throw new AppError('Career not found.', 404);

  const careerSkills = await CareerSkill.find({ career: careerId })
    .populate('skill', 'name description difficulty category')
    .sort({ orderIndex: 1 });

  const userSkills = await UserSkill.find({ user: userId });
  const usMap = new Map(userSkills.map((u) => [String(u.skill), u]));

  const mastered = [];
  const needsImprovement = [];
  const notLearned = [];

  for (const cs of careerSkills) {
    if (!cs.skill) continue;
    const us = usMap.get(String(cs.skill._id));
    const entry = {
      skillId: cs.skill._id,
      name: cs.skill.name,
      importance: cs.importance,
      requiredProficiency: cs.requiredProficiency,
      currentStatus: us ? us.status : 'Not Started',
      highestQuizScore: us ? us.highestQuizScore : 0,
      latestQuizScore: us ? us.latestQuizScore : 0,
      attemptsCount: us ? us.attemptsCount : 0,
    };

    if (!us || us.status === 'Not Started') {
      notLearned.push(entry);
    } else if (us.status === 'Mastered' || us.status === 'Advanced') {
      mastered.push(entry);
    } else {
      needsImprovement.push(entry);
    }
  }

  const totalRequired = careerSkills.length;
  const coveragePercentage =
    totalRequired > 0
      ? Math.round(((mastered.length + needsImprovement.length * 0.5) / totalRequired) * 100)
      : 0;

  return {
    career: { _id: career._id, name: career.name, category: career.category },
    totalRequired,
    masteredCount: mastered.length,
    inProgressCount: needsImprovement.length,
    missingCount: notLearned.length,
    coveragePercentage,
    mastered,
    needsImprovement,
    notLearned,
  };
};

// GET /api/skill-assessment/gap
const getSkillGapAnalysis = asyncHandler(async (req, res, next) => {
  const careerId = req.query.careerId || req.user.selectedCareer;
  if (!careerId) {
    return next(new AppError('Please select a career first to view skill gap analysis.', 400));
  }
  const gapData = await computeGapData(req.user._id, careerId);
  res.json({ success: true, gapAnalysis: gapData });
});

// POST /api/skill-assessment/gap/explain
const explainSkillGapsAI = asyncHandler(async (req, res, next) => {
  const careerId = req.body.careerId || req.user.selectedCareer;
  if (!careerId) {
    return next(new AppError('Please select a career first.', 400));
  }
  const gapData = await computeGapData(req.user._id, careerId);
  const aiAdvice = await geminiService.analyzeSkillGaps({
    userId: req.user._id,
    careerName: gapData.career.name,
    mastered: gapData.mastered.map((s) => s.name),
    needsImprovement: gapData.needsImprovement.map((s) => `${s.name} (${s.highestQuizScore}%)`),
    notLearned: gapData.notLearned.map((s) => s.name),
  });

  res.json({ success: true, gapAnalysis: gapData, aiAdvice });
});

module.exports = { getSkillGapAnalysis, explainSkillGapsAI, computeGapData };
