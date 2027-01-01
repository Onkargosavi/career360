const User = require('../models/User');
const Career = require('../models/Career');
const Skill = require('../models/Skill');
const CareerSkill = require('../models/CareerSkill');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const LearningResource = require('../models/LearningResource');
const Job = require('../models/Job');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Interview = require('../models/Interview');
const InterviewQuestion = require('../models/InterviewQuestion');
const AIUsageLog = require('../models/AIUsageLog');
const slugify = require('../utils/slugify');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// --- PLATFORM ANALYTICS ---
const getPlatformAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    activeStudents,
    totalCareers,
    totalSkills,
    totalQuizzes,
    totalQuizAttempts,
    totalResumeAnalyses,
    totalInterviews,
    totalJobs,
    careerDistribution,
    aiUsageCount,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', isActive: true }),
    Career.countDocuments({ isActive: true }),
    Skill.countDocuments({ isActive: true }),
    Quiz.countDocuments(),
    QuizAttempt.countDocuments(),
    ResumeAnalysis.countDocuments(),
    Interview.countDocuments(),
    Job.countDocuments({ isActive: true }),
    User.aggregate([
      { $match: { role: 'student', selectedCareer: { $ne: null } } },
      { $group: { _id: '$selectedCareer', count: { $sum: 1 } } },
      { $lookup: { from: 'careers', localField: '_id', foreignField: '_id', as: 'career' } },
      { $unwind: '$career' },
      { $project: { careerName: '$career.name', count: 1 } },
      { $sort: { count: -1 } },
    ]),
    AIUsageLog.countDocuments({ status: 'success' }),
  ]);

  res.json({
    success: true,
    analytics: {
      totalStudents,
      activeStudents,
      totalCareers,
      totalSkills,
      totalQuizzes,
      totalQuizAttempts,
      totalResumeAnalyses,
      totalInterviews,
      totalJobs,
      aiUsageCount,
      careerDistribution,
    },
  });
});

// --- USER MANAGEMENT ---
const getStudents = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'student' };
  if (search && search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { email: { $regex: search.trim(), $options: 'i' } },
    ];
  }
  const students = await User.find(filter)
    .populate('selectedCareer', 'name category')
    .sort({ createdAt: -1 });
  res.json({ success: true, students });
});

const toggleStudentActive = asyncHandler(async (req, res, next) => {
  const student = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!student) return next(new AppError('Student not found.', 404));
  student.isActive = !student.isActive;
  await student.save({ validateBeforeSave: false });
  res.json({ success: true, student });
});

// --- CAREER MANAGEMENT ---
const getAllCareersAdmin = asyncHandler(async (_req, res) => {
  const careers = await Career.find().sort({ createdAt: -1 });
  res.json({ success: true, careers });
});

const createCareer = asyncHandler(async (req, res) => {
  const payload = { ...req.body, slug: slugify(req.body.name) };
  const career = await Career.create(payload);
  res.status(201).json({ success: true, career });
});

const updateCareer = asyncHandler(async (req, res, next) => {
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const career = await Career.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!career) return next(new AppError('Career not found.', 404));
  res.json({ success: true, career });
});

const deleteCareer = asyncHandler(async (req, res, next) => {
  const career = await Career.findByIdAndDelete(req.params.id);
  if (!career) return next(new AppError('Career not found.', 404));
  await CareerSkill.deleteMany({ career: career._id });
  res.json({ success: true, message: 'Career deleted.' });
});

// --- SKILL MANAGEMENT ---
const createSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.create({ ...req.body, slug: slugify(req.body.name) });
  res.status(201).json({ success: true, skill });
});

const updateSkill = asyncHandler(async (req, res, next) => {
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const skill = await Skill.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!skill) return next(new AppError('Skill not found.', 404));
  res.json({ success: true, skill });
});

const mapSkillToCareer = asyncHandler(async (req, res) => {
  const { careerId, skillId, importance = 'must_have', requiredProficiency = 'Intermediate', orderIndex = 0 } = req.body;
  const mapping = await CareerSkill.findOneAndUpdate(
    { career: careerId, skill: skillId },
    { importance, requiredProficiency, orderIndex },
    { upsert: true, new: true, runValidators: true }
  ).populate('skill', 'name');
  res.status(201).json({ success: true, mapping });
});

const unmapSkillFromCareer = asyncHandler(async (req, res, next) => {
  const removed = await CareerSkill.findByIdAndDelete(req.params.mappingId);
  if (!removed) return next(new AppError('Mapping not found.', 404));
  res.json({ success: true, message: 'Skill unmapped from career.' });
});

// --- QUIZ MANAGEMENT ---
const getAllQuizzesAdmin = asyncHandler(async (_req, res) => {
  const quizzes = await Quiz.find()
    .populate('skill', 'name')
    .populate('career', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, quizzes });
});

const createQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.create({ ...req.body, source: 'admin', createdBy: req.user._id });
  res.status(201).json({ success: true, quiz });
});

const updateQuiz = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return next(new AppError('Quiz not found.', 404));
  Object.assign(quiz, req.body);
  await quiz.save();
  res.json({ success: true, quiz });
});

const deleteQuiz = asyncHandler(async (req, res, next) => {
  const quiz = await Quiz.findByIdAndDelete(req.params.id);
  if (!quiz) return next(new AppError('Quiz not found.', 404));
  res.json({ success: true, message: 'Quiz deleted.' });
});

// --- LEARNING RESOURCE MANAGEMENT ---
const createResource = asyncHandler(async (req, res) => {
  const resource = await LearningResource.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, resource });
});

const updateResource = asyncHandler(async (req, res, next) => {
  const resource = await LearningResource.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!resource) return next(new AppError('Resource not found.', 404));
  res.json({ success: true, resource });
});

const deleteResource = asyncHandler(async (req, res, next) => {
  const resource = await LearningResource.findByIdAndDelete(req.params.id);
  if (!resource) return next(new AppError('Resource not found.', 404));
  res.json({ success: true, message: 'Resource deleted.' });
});

// --- JOB MANAGEMENT ---
const getAllJobsAdmin = asyncHandler(async (_req, res) => {
  const jobs = await Job.find().populate('career', 'name').sort({ createdAt: -1 });
  res.json({ success: true, jobs });
});

const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, job });
});

const updateJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!job) return next(new AppError('Job not found.', 404));
  res.json({ success: true, job });
});

const deleteJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) return next(new AppError('Job not found.', 404));
  res.json({ success: true, message: 'Job deleted.' });
});

// --- INTERVIEW QUESTION BANK MANAGEMENT ---
const getInterviewBank = asyncHandler(async (_req, res) => {
  const questions = await InterviewQuestion.find({ isBankQuestion: true })
    .populate('career', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, questions });
});

const createInterviewQuestion = asyncHandler(async (req, res) => {
  const q = await InterviewQuestion.create({ ...req.body, isBankQuestion: true, source: 'admin' });
  res.status(201).json({ success: true, question: q });
});

const deleteInterviewQuestion = asyncHandler(async (req, res, next) => {
  const q = await InterviewQuestion.findOneAndDelete({ _id: req.params.id, isBankQuestion: true });
  if (!q) return next(new AppError('Question not found.', 404));
  res.json({ success: true, message: 'Interview question deleted.' });
});

module.exports = {
  getPlatformAnalytics,
  getStudents,
  toggleStudentActive,
  getAllCareersAdmin,
  createCareer,
  updateCareer,
  deleteCareer,
  createSkill,
  updateSkill,
  mapSkillToCareer,
  unmapSkillFromCareer,
  getAllQuizzesAdmin,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  createResource,
  updateResource,
  deleteResource,
  getAllJobsAdmin,
  createJob,
  updateJob,
  deleteJob,
  getInterviewBank,
  createInterviewQuestion,
  deleteInterviewQuestion,
};
