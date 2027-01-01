const Career = require('../models/Career');
const CareerSkill = require('../models/CareerSkill');
const CareerQuestionnaire = require('../models/CareerQuestionnaire');
const geminiService = require('../services/geminiService');
const { createNotification } = require('../services/notificationService');
const asyncHandler = require('../utils/asyncHandler');

// Transparent heuristic scoring to rank careers based on student questionnaire
const scoreCareerForStudent = (career, skillsForCareer, answers) => {
  let score = 40; // baseline
  const cat = (career.category + ' ' + career.name).toLowerCase();

  const prog = Number(answers.programmingInterest || 3);
  const anal = Number(answers.analyticalInterest || 3);
  const des = Number(answers.designInterest || 3);
  const prob = Number(answers.problemSolvingInterest || 3);

  if (cat.includes('software') || cat.includes('mern') || cat.includes('web') || cat.includes('devops')) {
    score += prog * 6 + prob * 4;
  }
  if (cat.includes('data') || cat.includes('ai') || cat.includes('machine learning')) {
    score += anal * 7 + prog * 3 + prob * 3;
  }
  if (cat.includes('ui/ux') || cat.includes('design') || cat.includes('web')) {
    score += des * 7;
  }
  if (cat.includes('cybersecurity') || cat.includes('cloud')) {
    score += prob * 6 + anal * 3;
  }

  // Interest keyword matches
  const interests = (answers.technicalInterests || []).map((i) => i.toLowerCase());
  for (const interest of interests) {
    if (cat.includes(interest) || career.description.toLowerCase().includes(interest)) {
      score += 8;
    }
  }

  // Existing skill overlap
  const existing = new Set((answers.existingSkills || []).map((s) => s.toLowerCase().trim()));
  let overlap = 0;
  for (const cs of skillsForCareer) {
    if (cs.skill && existing.has(cs.skill.name.toLowerCase())) {
      overlap += 1;
    }
  }
  score += Math.min(15, overlap * 5);

  return Math.min(98, Math.max(25, Math.round(score)));
};

// POST /api/career-recommendations
const submitQuestionnaire = asyncHandler(async (req, res) => {
  const answers = req.body;
  const careers = await Career.find({ isActive: true });
  const allCareerSkills = await CareerSkill.find({}).populate('skill', 'name');

  const skillsMap = new Map();
  for (const cs of allCareerSkills) {
    const k = String(cs.career);
    if (!skillsMap.has(k)) skillsMap.set(k, []);
    skillsMap.get(k).push(cs);
  }

  const scored = careers
    .map((c) => ({
      career: c._id,
      careerName: c.name,
      category: c.category,
      matchScore: scoreCareerForStudent(c, skillsMap.get(String(c._id)) || [], answers),
      explanation: `Aligns with your interest ratings and background in ${answers.educationalBackground}.`,
      whyWorthExploring: [
        `Matches your ${answers.preferredWorkType} preference`,
        `Strong demand (${c.demandLevel}) with relevant entry roles`,
      ],
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);

  let aiGeneratedExplanation = false;
  let aiWarning = null;

  try {
    const aiRecs = await geminiService.recommendCareers({
      userId: req.user._id,
      answers,
      candidateCareers: scored,
    });

    for (const rec of scored) {
      const match = aiRecs.find((a) => a.careerName?.toLowerCase() === rec.careerName.toLowerCase());
      if (match) {
        rec.explanation = match.explanation || rec.explanation;
        if (Array.isArray(match.whyWorthExploring) && match.whyWorthExploring.length > 0) {
          rec.whyWorthExploring = match.whyWorthExploring;
        }
      }
    }
    aiGeneratedExplanation = true;
  } catch (err) {
    // Transparently inform the user if AI explanation wasn't available; deterministic ranking still works
    aiWarning = err.message;
  }

  const record = await CareerQuestionnaire.create({
    user: req.user._id,
    answers,
    recommendations: scored.map(({ career, careerName, matchScore, explanation, whyWorthExploring }) => ({
      career,
      careerName,
      matchScore,
      explanation,
      whyWorthExploring,
    })),
    aiGeneratedExplanation,
  });

  await createNotification({
    userId: req.user._id,
    type: 'career_recommendation',
    title: 'New Career Recommendations Ready',
    message: `Top suggested track to explore: ${scored[0]?.careerName || 'Explore Careers'}. Remember, the final choice is always yours.`,
    link: '/career-questionnaire',
  });

  res.status(201).json({
    success: true,
    disclaimer: 'These suggestions highlight careers worth exploring based on your inputs. You make the final decision.',
    aiGeneratedExplanation,
    aiWarning,
    record,
  });
});

// GET /api/career-recommendations/history
const getHistory = asyncHandler(async (req, res) => {
  const history = await CareerQuestionnaire.find({ user: req.user._id })
    .populate('recommendations.career', 'name slug category demandLevel')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({ success: true, history });
});

module.exports = { submitQuestionnaire, getHistory };
