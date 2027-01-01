const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const UserSkill = require('../models/UserSkill');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const determineSkillStatus = ({ highestScore, difficulty, practicalCompleted }) => {
  if (highestScore >= 85 && (difficulty === 'Advanced' || difficulty === 'Intermediate') && practicalCompleted) {
    return 'Mastered';
  }
  if (highestScore >= 90 && difficulty === 'Advanced') {
    return 'Mastered';
  }
  if (highestScore >= 80 && difficulty === 'Intermediate') {
    return 'Advanced';
  }
  if (highestScore >= 70) {
    return 'Intermediate';
  }
  if (highestScore >= 45) {
    return 'Learning';
  }
  return 'Beginner';
};

// POST /api/quiz-attempts
const submitQuizAttempt = asyncHandler(async (req, res, next) => {
  const { quizId, answers = [], timeTakenSeconds = 0, submissionId } = req.body;

  if (submissionId) {
    const existing = await QuizAttempt.findOne({ user: req.user._id, submissionId });
    if (existing) {
      return res.json({ success: true, attempt: existing, duplicate: true });
    }
  }

  const quiz = await Quiz.findById(quizId).populate('skill', 'name');
  if (!quiz) {
    return next(new AppError('Quiz not found.', 404));
  }

  const answerMap = new Map();
  for (const a of answers) {
    answerMap.set(String(a.questionId), Array.isArray(a.selectedIndices) ? a.selectedIndices.map(Number) : []);
  }

  let correctCount = 0;
  let marksObtained = 0;
  const weakTopicsSet = new Set();
  const evaluatedAnswers = [];
  const questionDetails = [];

  for (const q of quiz.questions) {
    const selected = [...new Set(answerMap.get(String(q._id)) || [])].sort((a, b) => a - b);
    const expected = [...q.correctOptionIndices].sort((a, b) => a - b);

    const isCorrect =
      selected.length === expected.length && selected.every((val, idx) => val === expected[idx]);

    const qMarks = isCorrect ? q.marks || 1 : 0;
    if (isCorrect) {
      correctCount += 1;
      marksObtained += qMarks;
    } else if (q.topic) {
      weakTopicsSet.add(q.topic);
    }

    evaluatedAnswers.push({
      questionId: q._id,
      selectedIndices: selected,
      isCorrect,
      marksObtained: qMarks,
    });

    questionDetails.push({
      questionId: q._id,
      questionText: q.questionText,
      options: q.options,
      selectedIndices: selected,
      correctOptionIndices: q.correctOptionIndices,
      isCorrect,
      explanation: q.explanation,
      topic: q.topic,
    });
  }

  const totalQuestions = quiz.questions.length;
  const totalMarks = quiz.totalMarks || totalQuestions;
  const percentage = totalMarks > 0 ? Math.round((marksObtained / totalMarks) * 100) : 0;
  const passed = percentage >= (quiz.passingPercentage || 60);

  // Update UserSkill
  let userSkill = await UserSkill.findOne({ user: req.user._id, skill: quiz.skill._id });
  if (!userSkill) {
    userSkill = new UserSkill({
      user: req.user._id,
      skill: quiz.skill._id,
    });
  }

  userSkill.latestQuizScore = percentage;
  userSkill.highestQuizScore = Math.max(userSkill.highestQuizScore || 0, percentage);
  userSkill.attemptsCount = (userSkill.attemptsCount || 0) + 1;
  userSkill.lastAssessedAt = new Date();
  userSkill.status = determineSkillStatus({
    highestScore: userSkill.highestQuizScore,
    difficulty: quiz.difficulty,
    practicalCompleted: userSkill.practicalCompleted,
  });
  await userSkill.save();

  const attempt = await QuizAttempt.create({
    user: req.user._id,
    quiz: quiz._id,
    skill: quiz.skill._id,
    difficulty: quiz.difficulty,
    answers: evaluatedAnswers,
    totalQuestions,
    correctCount,
    incorrectCount: totalQuestions - correctCount,
    marksObtained,
    totalMarks,
    percentage,
    passed,
    timeTakenSeconds,
    weakTopics: Array.from(weakTopicsSet),
    proficiencyAwarded: userSkill.status,
    submissionId: submissionId || undefined,
  });

  await createNotification({
    userId: req.user._id,
    type: userSkill.status === 'Mastered' ? 'skill_mastery' : 'quiz_result',
    title:
      userSkill.status === 'Mastered'
        ? `Skill Mastered: ${quiz.skill.name}!`
        : `Quiz Completed: ${quiz.skill.name} (${percentage}%)`,
    message: `You scored ${percentage}% (${correctCount}/${totalQuestions}). Current proficiency: ${userSkill.status}.`,
    link: `/quiz-results/${attempt._id}`,
  });

  res.status(201).json({
    success: true,
    attempt,
    questionDetails,
    userSkill,
  });
});

// GET /api/quiz-attempts
const getAttemptHistory = asyncHandler(async (req, res) => {
  const attempts = await QuizAttempt.find({ user: req.user._id })
    .populate('quiz', 'title difficulty passingPercentage')
    .populate('skill', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, attempts });
});

// GET /api/quiz-attempts/:id
const getAttemptById = asyncHandler(async (req, res, next) => {
  const attempt = await QuizAttempt.findOne({ _id: req.params.id, user: req.user._id })
    .populate('quiz')
    .populate('skill', 'name');

  if (!attempt) {
    return next(new AppError('Quiz attempt not found.', 404));
  }

  const answerMap = new Map(attempt.answers.map((a) => [String(a.questionId), a]));
  const questionDetails = (attempt.quiz?.questions || []).map((q) => {
    const ans = answerMap.get(String(q._id));
    return {
      questionId: q._id,
      questionText: q.questionText,
      options: q.options,
      selectedIndices: ans?.selectedIndices || [],
      correctOptionIndices: q.correctOptionIndices,
      isCorrect: ans?.isCorrect || false,
      explanation: q.explanation,
      topic: q.topic,
    };
  });

  res.json({ success: true, attempt, questionDetails });
});

module.exports = { submitQuizAttempt, getAttemptHistory, getAttemptById };
