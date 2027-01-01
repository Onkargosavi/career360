const Interview = require('../models/Interview');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewAnswer = require('../models/InterviewAnswer');
const Career = require('../models/Career');
const geminiService = require('../services/geminiService');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/interviews/start
const startInterview = asyncHandler(async (req, res, next) => {
  const { careerId, roleTitle, difficulty = 'Beginner', category = 'Technical', totalQuestions = 5, useBank = false } = req.body;
  const count = Math.min(10, Math.max(2, Number(totalQuestions) || 5));

  let resolvedRole = roleTitle;
  let career = null;
  if (careerId) {
    career = await Career.findById(careerId);
    if (career && !resolvedRole) resolvedRole = career.name;
  }
  if (!resolvedRole) {
    return next(new AppError('Please provide a role title or select a career.', 400));
  }

  let generatedQuestions = [];
  let source = 'ai';

  if (useBank) {
    const bankQuestions = await InterviewQuestion.find({
      isBankQuestion: true,
      category,
      difficulty,
    }).limit(count);
    if (bankQuestions.length === 0) {
      return next(new AppError('No question bank items found for this category and difficulty.', 404));
    }
    generatedQuestions = bankQuestions.map((q) => ({
      questionText: q.questionText,
      topic: q.topic,
      expectedKeyPoints: q.expectedKeyPoints,
    }));
    source = 'admin';
  } else {
    generatedQuestions = await geminiService.generateInterviewQuestions({
      userId: req.user._id,
      roleTitle: resolvedRole,
      difficulty,
      category,
      count,
    });
  }

  const interview = await Interview.create({
    user: req.user._id,
    career: career ? career._id : null,
    roleTitle: resolvedRole,
    difficulty,
    category,
    totalQuestions: generatedQuestions.length,
    status: 'in_progress',
  });

  const questionDocs = await InterviewQuestion.insertMany(
    generatedQuestions.map((q, idx) => ({
      interview: interview._id,
      career: career ? career._id : null,
      roleTitle: resolvedRole,
      category,
      difficulty,
      questionText: q.questionText,
      topic: q.topic || category,
      expectedKeyPoints: Array.isArray(q.expectedKeyPoints) ? q.expectedKeyPoints : [],
      orderIndex: idx,
      source,
      isBankQuestion: false,
    }))
  );

  // Strip expectedKeyPoints from response during active interview
  const safeQuestions = questionDocs.map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    topic: q.topic,
    orderIndex: q.orderIndex,
    category: q.category,
    difficulty: q.difficulty,
  }));

  res.status(201).json({
    success: true,
    interview,
    questions: safeQuestions,
  });
});

// POST /api/interviews/:id/answer
const submitAnswer = asyncHandler(async (req, res, next) => {
  const { questionId, answerText } = req.body;
  if (!answerText || answerText.trim().length < 5) {
    return next(new AppError('Please provide a meaningful answer before submitting.', 400));
  }

  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) {
    return next(new AppError('Interview session not found.', 404));
  }
  if (interview.status === 'completed') {
    return next(new AppError('This interview session is already completed.', 400));
  }

  const question = await InterviewQuestion.findOne({ _id: questionId, interview: interview._id });
  if (!question) {
    return next(new AppError('Interview question not found.', 404));
  }

  const existing = await InterviewAnswer.findOne({ interview: interview._id, question: question._id });
  if (existing) {
    return res.json({ success: true, answer: existing, duplicate: true });
  }

  const aiEval = await geminiService.evaluateInterviewAnswer({
    userId: req.user._id,
    roleTitle: interview.roleTitle,
    questionText: question.questionText,
    expectedKeyPoints: question.expectedKeyPoints,
    answerText,
  });

  const score = Math.min(100, Math.max(0, Math.round(aiEval.score || 0)));

  const answer = await InterviewAnswer.create({
    interview: interview._id,
    question: question._id,
    user: req.user._id,
    answerText: answerText.trim(),
    score,
    evaluation: {
      technicalCorrectness: aiEval.technicalCorrectness || 0,
      conceptUnderstanding: aiEval.conceptUnderstanding || 0,
      completeness: aiEval.completeness || 0,
      clarity: aiEval.clarity || 0,
      relevance: aiEval.relevance || 0,
      explanationQuality: aiEval.explanationQuality || 0,
      feedback: aiEval.feedback || '',
      missingConcepts: aiEval.missingConcepts || [],
      idealAnswerOutline: aiEval.idealAnswerOutline || '',
    },
  });

  interview.answeredCount = await InterviewAnswer.countDocuments({ interview: interview._id });
  await interview.save();

  res.status(201).json({ success: true, answer, answeredCount: interview.answeredCount });
});

// POST /api/interviews/:id/finish
const finishInterview = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) {
    return next(new AppError('Interview session not found.', 404));
  }

  const answers = await InterviewAnswer.find({ interview: interview._id }).populate('question', 'questionText topic');
  if (answers.length === 0) {
    return next(new AppError('Please answer at least one question before finishing the interview.', 400));
  }

  const totalScore = Math.round(answers.reduce((s, a) => s + a.score, 0) / answers.length);
  const strongAnswers = answers.filter((a) => a.score >= 75).map((a) => a.question?.questionText || 'Question');
  const weakAnswers = answers.filter((a) => a.score < 60).map((a) => a.question?.questionText || 'Question');
  const missingConcepts = [...new Set(answers.flatMap((a) => a.evaluation?.missingConcepts || []))].slice(0, 8);
  const recommendedTopics = [...new Set(answers.filter((a) => a.score < 70).map((a) => a.question?.topic).filter(Boolean))];

  interview.status = 'completed';
  interview.totalScore = totalScore;
  interview.completedAt = new Date();
  interview.report = {
    overallFeedback:
      totalScore >= 75
        ? 'Strong performance! Your answers were clear and covered key technical concepts.'
        : totalScore >= 55
        ? 'Solid foundation, though several answers could include deeper technical details and examples.'
        : 'Keep practicing! Focus on structuring your answers and revising the missing concepts listed below.',
    strongAnswers,
    weakAnswers,
    missingConcepts,
    suggestedImprovements: [
      'Structure technical answers with: definition, how it works, trade-offs, and a concrete example.',
      ...missingConcepts.slice(0, 3).map((c) => `Review concept: ${c}`),
    ],
    recommendedTopicsToRevise: recommendedTopics,
  };
  await interview.save();

  await createNotification({
    userId: req.user._id,
    type: 'interview_feedback',
    title: `Mock Interview Complete: ${interview.roleTitle}`,
    message: `Final score: ${totalScore}/100. Note: AI mock scores are practice indicators, not guarantees of real interview outcomes.`,
    link: `/interview-report/${interview._id}`,
  });

  res.json({ success: true, interview, answers });
});

// GET /api/interviews
const getMyInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, interviews });
});

// GET /api/interviews/:id
const getInterviewById = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) {
    return next(new AppError('Interview not found.', 404));
  }

  const questions = await InterviewQuestion.find({ interview: interview._id }).sort({ orderIndex: 1 });
  const answers = await InterviewAnswer.find({ interview: interview._id }).populate('question', 'questionText topic orderIndex');

  res.json({ success: true, interview, questions, answers });
});

module.exports = {
  startInterview,
  submitAnswer,
  finishInterview,
  getMyInterviews,
  getInterviewById,
};
