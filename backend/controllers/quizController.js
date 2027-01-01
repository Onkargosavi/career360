const Quiz = require('../models/Quiz');
const Skill = require('../models/Skill');
const Career = require('../models/Career');
const geminiService = require('../services/geminiService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/quizzes
const getQuizzes = asyncHandler(async (req, res) => {
  const { careerId, skillId, difficulty } = req.query;
  const filter = { isPublished: true };
  if (careerId) filter.career = careerId;
  if (skillId) filter.skill = skillId;
  if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;

  // Never send correctOptionIndices or explanations in list view
  const quizzes = await Quiz.find(filter)
    .select('-questions.correctOptionIndices -questions.explanation')
    .populate('skill', 'name category')
    .populate('career', 'name category')
    .sort({ createdAt: -1 });

  res.json({ success: true, quizzes });
});

// GET /api/quizzes/:id/take
// Security: Strips correct answers and explanations before submission
const getQuizForTaking = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, isPublished: true })
    .select('-questions.correctOptionIndices -questions.explanation')
    .populate('skill', 'name')
    .populate('career', 'name');

  if (!quiz) {
    return next(new AppError('Quiz not found.', 404));
  }

  res.json({ success: true, quiz });
});

// POST /api/quizzes/generate-ai
const generateAIQuiz = asyncHandler(async (req, res, next) => {
  const { skillId, careerId, difficulty = 'Beginner', count = 5 } = req.body;

  const skill = await Skill.findById(skillId);
  if (!skill) {
    return next(new AppError('Skill not found.', 404));
  }

  let career = null;
  if (careerId) {
    career = await Career.findById(careerId);
  }

  const aiQuiz = await geminiService.generateSkillQuiz({
    userId: req.user._id,
    skillName: skill.name,
    difficulty,
    count: Math.min(10, Math.max(3, Number(count) || 5)),
  });

  const savedQuiz = await Quiz.create({
    title: aiQuiz.title,
    career: career ? career._id : null,
    careerCategory: career ? career.category : '',
    skill: skill._id,
    difficulty,
    questions: aiQuiz.questions,
    timeLimitMinutes: Math.max(5, aiQuiz.questions.length * 2),
    passingPercentage: 60,
    source: 'ai',
    isPublished: true,
    createdBy: req.user._id,
  });

  // Return sanitized version (without correct answers!)
  const sanitized = await Quiz.findById(savedQuiz._id)
    .select('-questions.correctOptionIndices -questions.explanation')
    .populate('skill', 'name')
    .populate('career', 'name');

  res.status(201).json({ success: true, quiz: sanitized });
});

module.exports = { getQuizzes, getQuizForTaking, generateAIQuiz };
