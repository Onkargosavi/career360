const CareerSkill = require('../models/CareerSkill');
const UserSkill = require('../models/UserSkill');
const Roadmap = require('../models/Roadmap');
const RoadmapTask = require('../models/RoadmapTask');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Interview = require('../models/Interview');

/**
 * Calculates a transparent Career Readiness Score (0-100) from actual DB records.
 * Breakdown:
 * - Technical skill mastery: 40%
 * - Practical projects: 20%
 * - Resume quality: 15%
 * - Mock interview performance: 15%
 * - Learning roadmap completion: 10%
 */
const calculateCareerReadiness = async (userId, selectedCareerId) => {
  let totalRequiredSkills = 0;
  let masteredCount = 0;
  let learningCount = 0;
  let missingCount = 0;
  let technicalSkillScore = 0;

  if (selectedCareerId) {
    const careerSkills = await CareerSkill.find({ career: selectedCareerId }).populate('skill');
    totalRequiredSkills = careerSkills.length;

    const userSkills = await UserSkill.find({ user: userId });
    const userSkillMap = new Map(userSkills.map((us) => [String(us.skill), us]));

    let skillPoints = 0;
    for (const cs of careerSkills) {
      const us = userSkillMap.get(String(cs.skill?._id || cs.skill));
      if (!us || us.status === 'Not Started') {
        missingCount += 1;
      } else if (us.status === 'Mastered') {
        masteredCount += 1;
        skillPoints += 100;
      } else if (us.status === 'Advanced') {
        masteredCount += 1;
        skillPoints += 90;
      } else if (us.status === 'Intermediate') {
        learningCount += 1;
        skillPoints += 70;
      } else if (us.status === 'Learning' || us.status === 'Beginner') {
        learningCount += 1;
        skillPoints += 40;
      }
    }

    if (totalRequiredSkills > 0) {
      technicalSkillScore = Math.round(skillPoints / totalRequiredSkills);
    }
  } else {
    const userSkills = await UserSkill.find({ user: userId });
    totalRequiredSkills = userSkills.length;
    masteredCount = userSkills.filter((u) => ['Mastered', 'Advanced'].includes(u.status)).length;
    learningCount = userSkills.filter((u) => ['Intermediate', 'Learning', 'Beginner'].includes(u.status)).length;
    if (totalRequiredSkills > 0) {
      technicalSkillScore = Math.round(
        userSkills.reduce((acc, u) => acc + (u.highestQuizScore || 0), 0) / totalRequiredSkills
      );
    }
  }

  // Roadmap & practical projects
  let roadmapProgress = 0;
  let practicalScore = 0;
  if (selectedCareerId) {
    const roadmap = await Roadmap.findOne({ user: userId, career: selectedCareerId });
    if (roadmap) {
      roadmapProgress = roadmap.progressPercentage || 0;
      const tasks = await RoadmapTask.find({ roadmap: roadmap._id });
      const tasksWithPractical = tasks.filter((t) => t.practicalTask && t.practicalTask.trim().length > 0);
      if (tasksWithPractical.length > 0) {
        const completedPractical = tasksWithPractical.filter((t) => t.status === 'completed').length;
        const evidenceBonus = tasksWithPractical.filter((t) => t.projectEvidenceUrl).length;
        practicalScore = Math.min(
          100,
          Math.round(((completedPractical + evidenceBonus * 0.25) / tasksWithPractical.length) * 100)
        );
      } else {
        practicalScore = roadmapProgress;
      }
    }
  }

  // Resume quality
  const latestResumeAnalysis = await ResumeAnalysis.findOne({ user: userId }).sort({ createdAt: -1 });
  const resumeScore = latestResumeAnalysis ? Math.min(100, Math.max(0, latestResumeAnalysis.overallScore || 0)) : 0;

  // Mock interview performance
  const completedInterviews = await Interview.find({ user: userId, status: 'completed' }).sort({ createdAt: -1 }).limit(5);
  const interviewScore =
    completedInterviews.length > 0
      ? Math.round(completedInterviews.reduce((s, i) => s + (i.totalScore || 0), 0) / completedInterviews.length)
      : 0;

  const weightedTotal = Math.round(
    technicalSkillScore * 0.4 +
      practicalScore * 0.2 +
      resumeScore * 0.15 +
      interviewScore * 0.15 +
      roadmapProgress * 0.1
  );

  const suggestions = [];
  if (!selectedCareerId) suggestions.push('Select a target career in Career Explorer to unlock personalized readiness tracking.');
  if (technicalSkillScore < 70) suggestions.push('Take skill quizzes to assess and improve your core technical skills.');
  if (practicalScore < 50) suggestions.push('Complete practical tasks in your Learning Roadmap and attach project links.');
  if (!latestResumeAnalysis) suggestions.push('Upload your PDF resume in the Resume Analyzer for AI feedback.');
  if (completedInterviews.length === 0) suggestions.push('Practice an AI Mock Interview to boost your interview readiness.');

  return {
    overallScore: Math.min(100, Math.max(0, weightedTotal)),
    disclaimer: 'Estimated preparation indicator based on your recorded platform activities, not a guarantee of employability.',
    breakdown: [
      { category: 'Technical Skill Mastery', weight: 40, score: technicalSkillScore, weighted: Math.round(technicalSkillScore * 0.4) },
      { category: 'Practical Projects', weight: 20, score: practicalScore, weighted: Math.round(practicalScore * 0.2) },
      { category: 'Resume Quality', weight: 15, score: resumeScore, weighted: Math.round(resumeScore * 0.15) },
      { category: 'Mock Interview Performance', weight: 15, score: interviewScore, weighted: Math.round(interviewScore * 0.15) },
      { category: 'Learning Roadmap Completion', weight: 10, score: roadmapProgress, weighted: Math.round(roadmapProgress * 0.1) },
    ],
    skillCounts: {
      totalRequiredSkills,
      masteredCount,
      learningCount,
      missingCount,
    },
    suggestions,
  };
};

module.exports = { calculateCareerReadiness };
