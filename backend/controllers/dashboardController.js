const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Interview = require('../models/Interview');
const Roadmap = require('../models/Roadmap');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const UserSkill = require('../models/UserSkill');
const { calculateCareerReadiness } = require('../services/readinessService');
const { computeGapData } = require('./skillAssessmentController');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard/student
const getStudentDashboard = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('selectedCareer', 'name slug category demandLevel');
  const readiness = await calculateCareerReadiness(user._id, user.selectedCareer?._id);

  const [quizAttempts, latestResumeAnalysis, latestInterview, roadmap, applicationsCount, unreadNotifications] =
    await Promise.all([
      QuizAttempt.find({ user: user._id }).populate('skill', 'name').sort({ createdAt: -1 }).limit(8),
      ResumeAnalysis.findOne({ user: user._id }).populate('resume', 'originalFileName').sort({ createdAt: -1 }),
      Interview.findOne({ user: user._id, status: 'completed' }).sort({ createdAt: -1 }),
      user.selectedCareer ? Roadmap.findOne({ user: user._id, career: user.selectedCareer._id }) : null,
      JobApplication.countDocuments({ user: user._id }),
      require('../models/Notification').countDocuments({ user: user._id, isRead: false }),
    ]);

  // Recommended jobs preview
  const jobFilter = { isActive: true };
  if (user.selectedCareer) jobFilter.career = user.selectedCareer._id;
  const recommendedJobs = await Job.find(jobFilter).sort({ createdAt: -1 }).limit(4);

  // Build recent activities timeline from actual records
  const activities = [];
  for (const q of quizAttempts.slice(0, 4)) {
    activities.push({
      type: 'quiz',
      title: `Quiz: ${q.skill?.name || 'Skill'} (${q.percentage}%)`,
      date: q.createdAt,
      link: `/quiz-results/${q._id}`,
    });
  }
  if (latestResumeAnalysis) {
    activities.push({
      type: 'resume',
      title: `Resume Analyzed (${latestResumeAnalysis.overallScore}/100)`,
      date: latestResumeAnalysis.createdAt,
      link: `/resume-report/${latestResumeAnalysis._id}`,
    });
  }
  if (latestInterview) {
    activities.push({
      type: 'interview',
      title: `Mock Interview: ${latestInterview.roleTitle} (${latestInterview.totalScore}/100)`,
      date: latestInterview.completedAt || latestInterview.createdAt,
      link: `/interview-report/${latestInterview._id}`,
    });
  }
  activities.sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json({
    success: true,
    dashboard: {
      student: {
        name: user.name,
        email: user.email,
        education: user.education,
        selectedCareer: user.selectedCareer,
      },
      readiness,
      quizPerformance: {
        totalAttempts: quizAttempts.length,
        averageScore:
          quizAttempts.length > 0
            ? Math.round(quizAttempts.reduce((s, a) => s + a.percentage, 0) / quizAttempts.length)
            : 0,
        recentAttempts: quizAttempts.slice(0, 5),
      },
      resumeStatus: latestResumeAnalysis
        ? {
            analyzed: true,
            score: latestResumeAnalysis.overallScore,
            fileName: latestResumeAnalysis.resume?.originalFileName,
            analysisId: latestResumeAnalysis._id,
            analyzedAt: latestResumeAnalysis.createdAt,
          }
        : { analyzed: false, score: 0 },
      latestInterview: latestInterview
        ? {
            _id: latestInterview._id,
            roleTitle: latestInterview.roleTitle,
            score: latestInterview.totalScore,
            completedAt: latestInterview.completedAt,
          }
        : null,
      roadmapProgress: roadmap
        ? {
            exists: true,
            totalTasks: roadmap.totalTasks,
            completedTasks: roadmap.completedTasks,
            progressPercentage: roadmap.progressPercentage,
          }
        : { exists: false, totalTasks: 0, completedTasks: 0, progressPercentage: 0 },
      recommendedJobs,
      applicationsCount,
      unreadNotifications,
      recentActivities: activities.slice(0, 6),
    },
  });
});

// GET /api/dashboard/progress-report
const getProgressReport = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('selectedCareer', 'name category');
  const readiness = await calculateCareerReadiness(user._id, user.selectedCareer?._id);

  const [userSkills, quizHistory, roadmap, resumeAnalyses, interviews, applications] = await Promise.all([
    UserSkill.find({ user: user._id }).populate('skill', 'name category difficulty'),
    QuizAttempt.find({ user: user._id }).populate('skill', 'name').populate('quiz', 'title difficulty').sort({ createdAt: 1 }),
    user.selectedCareer ? Roadmap.findOne({ user: user._id, career: user.selectedCareer._id }) : null,
    ResumeAnalysis.find({ user: user._id }).populate('resume', 'originalFileName').sort({ createdAt: -1 }),
    Interview.find({ user: user._id, status: 'completed' }).sort({ createdAt: -1 }),
    JobApplication.find({ user: user._id }).populate('job', 'title company').sort({ updatedAt: -1 }),
  ]);

  let gapSummary = null;
  if (user.selectedCareer) {
    gapSummary = await computeGapData(user._id, user.selectedCareer._id);
  }

  res.json({
    success: true,
    report: {
      generatedAt: new Date(),
      student: { name: user.name, email: user.email, selectedCareer: user.selectedCareer },
      readiness,
      gapSummary,
      userSkills,
      quizHistory,
      roadmap,
      resumeAnalyses,
      interviews,
      applications,
    },
  });
});

module.exports = { getStudentDashboard, getProgressReport };
