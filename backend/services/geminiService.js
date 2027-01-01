const { GoogleGenAI } = require('@google/genai');
const AIUsageLog = require('../models/AIUsageLog');
const AppError = require('../utils/AppError');

// Simple in-memory TTL cache for token-conscious repeat queries
const responseCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const getModelName = () => process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const getDailyLimit = () => parseInt(process.env.GEMINI_DAILY_LIMIT_PER_USER || '30', 10);

const getClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new AppError(
      'Gemini AI is not configured on the server (missing GEMINI_API_KEY). Please add your Google AI Studio key to backend/.env.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }
  return new GoogleGenAI({ apiKey: apiKey.trim() });
};

const checkDailyQuota = async (userId) => {
  if (!userId) return;
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const count = await AIUsageLog.countDocuments({
    user: userId,
    status: { $in: ['success'] },
    createdAt: { $gte: startOfDay },
  });

  if (count >= getDailyLimit()) {
    await AIUsageLog.create({
      user: userId,
      operation: 'recommendCareers',
      model: getModelName(),
      status: 'quota_exceeded',
      errorMessage: 'Daily AI request limit reached for user.',
    }).catch(() => {});

    throw new AppError(
      `Daily AI usage limit (${getDailyLimit()} requests/day) reached to stay within free-tier quota. Please try again tomorrow.`,
      429,
      'AI_DAILY_LIMIT_REACHED'
    );
  }
};

const parseJsonResponse = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    throw new AppError('AI returned an empty response. Please retry.', 502, 'AI_INVALID_RESPONSE');
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError('AI returned malformed JSON. Please retry.', 502, 'AI_MALFORMED_JSON');
  }
};

const callGemini = async ({ userId, operation, prompt, expectJson = true, cacheKey = null, timeoutMs = 30000 }) => {
  if (cacheKey && responseCache.has(cacheKey)) {
    const cached = responseCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
      if (userId) {
        await AIUsageLog.create({
          user: userId,
          operation,
          model: getModelName(),
          status: 'cached',
        }).catch(() => {});
      }
      return cached.data;
    }
    responseCache.delete(cacheKey);
  }

  await checkDailyQuota(userId);
  const ai = getClient();
  const model = getModelName();
  const startedAt = Date.now();

  try {
    const config = expectJson
      ? { responseMimeType: 'application/json', temperature: 0.4 }
      : { temperature: 0.5 };

    const apiPromise = ai.models.generateContent({
      model,
      contents: prompt,
      config,
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new AppError('AI request timed out. Please retry.', 504, 'AI_TIMEOUT')), timeoutMs)
    );

    const response = await Promise.race([apiPromise, timeoutPromise]);
    const text = response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const result = expectJson ? parseJsonResponse(text) : text.trim();

    if (userId) {
      await AIUsageLog.create({
        user: userId,
        operation,
        model,
        status: 'success',
        promptTokensEstimate: Math.ceil(prompt.length / 4),
        responseTokensEstimate: Math.ceil(text.length / 4),
        latencyMs: Date.now() - startedAt,
      }).catch(() => {});
    }

    if (cacheKey) {
      responseCache.set(cacheKey, { data: result, timestamp: Date.now() });
    }

    return result;
  } catch (err) {
    if (userId && err.code !== 'AI_DAILY_LIMIT_REACHED') {
      await AIUsageLog.create({
        user: userId,
        operation,
        model,
        status: 'error',
        latencyMs: Date.now() - startedAt,
        errorMessage: err.message,
      }).catch(() => {});
    }

    if (err instanceof AppError) throw err;

    const msg = String(err?.message || '');
    if (msg.includes('429') || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate')) {
      throw new AppError(
        'Gemini API free-tier rate limit or quota exceeded. Please wait a moment and try again.',
        429,
        'AI_RATE_LIMITED'
      );
    }
    if (msg.toLowerCase().includes('api key') || msg.includes('401') || msg.includes('403')) {
      throw new AppError(
        'Gemini API authentication failed. Please verify GEMINI_API_KEY in backend/.env.',
        502,
        'AI_AUTH_ERROR'
      );
    }
    throw new AppError(`AI service error: ${msg || 'Unable to process request'}`, 502, 'AI_ERROR');
  }
};

// 1. Recommend Careers
const recommendCareers = async ({ userId, answers, candidateCareers }) => {
  const prompt = `You are a career guidance assistant for students. Based on the student's questionnaire and the top matching career tracks below, explain why each track may be worth exploring. Do NOT claim certainty about a "perfect" career.
Student Profile: ${JSON.stringify(answers)}
Top Candidate Careers: ${JSON.stringify(candidateCareers.map((c) => ({ name: c.careerName, score: c.matchScore, category: c.category })))}

Return strict JSON:
{
  "recommendations": [
    {
      "careerName": "string",
      "explanation": "2-3 concise sentences explaining why this career aligns with their interests",
      "whyWorthExploring": ["reason 1", "reason 2"]
    }
  ]
}`;

  const data = await callGemini({ userId, operation: 'recommendCareers', prompt, expectJson: true });
  if (!Array.isArray(data?.recommendations)) {
    throw new AppError('AI career recommendation response had an invalid structure.', 502);
  }
  return data.recommendations;
};

// 2. Generate Career Roadmap
const generateCareerRoadmap = async ({ userId, careerName, missingSkills, weakSkills, masteredSkills, learningPreference }) => {
  const prompt = `Create a practical, personalized learning roadmap for a student targeting "${careerName}".
Mastered skills: ${JSON.stringify(masteredSkills)}
Needs improvement: ${JSON.stringify(weakSkills)}
Missing skills: ${JSON.stringify(missingSkills)}
Learning preference: ${learningPreference || 'mixed'}

Return strict JSON with 4 to 6 ordered stages prioritizing missing and weak skills first:
{
  "summary": "2 sentence personalized overview",
  "aiRecommendations": "2-3 actionable study tips tailored to their preference",
  "stages": [
    {
      "stageNumber": 1,
      "stageTitle": "string",
      "tasks": [
        {
          "topic": "string",
          "skillName": "matching skill name if applicable",
          "description": "what to learn and why",
          "priority": "High|Medium|Low",
          "estimatedHours": 6,
          "prerequisites": ["string"],
          "practicalTask": "hands-on mini task to verify understanding"
        }
      ]
    }
  ]
}`;

  const data = await callGemini({ userId, operation: 'generateCareerRoadmap', prompt, expectJson: true });
  if (!Array.isArray(data?.stages) || data.stages.length === 0) {
    throw new AppError('AI roadmap response did not contain valid stages.', 502);
  }
  return data;
};

// 3. Analyze Skill Gaps
const analyzeSkillGaps = async ({ userId, careerName, mastered, needsImprovement, notLearned }) => {
  const cacheKey = `gap:${careerName}:${mastered.join(',')}:${needsImprovement.join(',')}:${notLearned.join(',')}`;
  const prompt = `A student targeting "${careerName}" has the following verified database skill status:
Mastered: ${JSON.stringify(mastered)}
Needs Improvement: ${JSON.stringify(needsImprovement)}
Not Learned: ${JSON.stringify(notLearned)}

Do NOT invent scores. Provide concise, actionable guidance explaining the skill gaps and how to close them.
Return strict JSON:
{
  "summary": "2-3 sentence assessment of their current readiness",
  "priorityFocus": ["top 3 skills to tackle first and why"],
  "actionPlan": ["3 concrete study steps"]
}`;

  return callGemini({ userId, operation: 'analyzeSkillGaps', prompt, expectJson: true, cacheKey });
};

// 4. Generate Skill Quiz
const generateSkillQuiz = async ({ userId, skillName, difficulty, count = 5 }) => {
  const prompt = `Generate ${count} ${difficulty}-level technical quiz questions to assess "${skillName}".
Include a mix of single-choice (mcq), true_false, and scenario questions.
For mcq/scenario provide exactly 4 options. For true_false provide ["True", "False"].
correctOptionIndices must be an array containing the 0-based index of the correct option(s).

Return strict JSON:
{
  "title": "${skillName} - ${difficulty} AI Assessment",
  "questions": [
    {
      "questionText": "string",
      "questionType": "mcq|true_false|scenario",
      "options": ["opt1", "opt2", "opt3", "opt4"],
      "correctOptionIndices": [0],
      "explanation": "clear explanation of why the answer is correct",
      "topic": "sub-topic name",
      "marks": 1
    }
  ]
}`;

  const data = await callGemini({ userId, operation: 'generateSkillQuiz', prompt, expectJson: true });
  if (!Array.isArray(data?.questions) || data.questions.length === 0) {
    throw new AppError('AI failed to generate valid quiz questions.', 502);
  }

  // Validate every generated question
  const validatedQuestions = data.questions.map((q, idx) => {
    if (!q.questionText || !Array.isArray(q.options) || q.options.length < 2) {
      throw new AppError(`AI generated an invalid question at index ${idx}.`, 502);
    }
    if (!Array.isArray(q.correctOptionIndices) || q.correctOptionIndices.length === 0) {
      throw new AppError(`AI generated missing answer indices at index ${idx}.`, 502);
    }
    const validIndices = q.correctOptionIndices.every((i) => Number.isInteger(i) && i >= 0 && i < q.options.length);
    if (!validIndices) {
      throw new AppError(`AI generated out-of-range answer indices at index ${idx}.`, 502);
    }
    return {
      questionText: String(q.questionText).trim(),
      questionType: ['mcq', 'multi_select', 'true_false', 'scenario'].includes(q.questionType) ? q.questionType : 'mcq',
      options: q.options.map((o) => String(o)),
      correctOptionIndices: q.correctOptionIndices,
      explanation: String(q.explanation || 'Review the core concept for this topic.'),
      topic: String(q.topic || skillName),
      marks: Number(q.marks) > 0 ? Number(q.marks) : 1,
    };
  });

  return {
    title: data.title || `${skillName} - ${difficulty} AI Assessment`,
    questions: validatedQuestions,
  };
};

// 5. Evaluate Quiz Explanation
const evaluateQuizExplanation = async ({ userId, skillName, scorePercentage, weakTopics }) => {
  const prompt = `A student scored ${scorePercentage}% on a ${skillName} quiz. Weak topics: ${JSON.stringify(weakTopics)}.
Return strict JSON:
{
  "feedback": "2-3 concise sentences of constructive feedback",
  "nextSteps": ["2-3 specific topics or exercises to review"]
}`;
  return callGemini({ userId, operation: 'evaluateQuizExplanation', prompt, expectJson: true });
};

// 6. Analyze Resume
const analyzeResume = async ({ userId, resumeText, targetCareerName, requiredCareerSkills }) => {
  const truncatedText = resumeText.slice(0, 12000); // token-conscious cap
  const prompt = `Analyze the following student resume text for a "${targetCareerName || 'Software/Tech'}" role.
Required skills for target career: ${JSON.stringify(requiredCareerSkills || [])}
Do NOT invent any skills, projects, or experience not present in the resume text.

Resume Text:
"""
${truncatedText}
"""

Return strict JSON:
{
  "overallScore": 0,
  "extractedProfile": {
    "name": "string or empty",
    "contactInfo": "string or empty",
    "education": ["string"],
    "technicalSkills": ["string"],
    "softSkills": ["string"],
    "projects": ["string"],
    "internships": ["string"],
    "workExperience": ["string"],
    "certifications": ["string"]
  },
  "strengths": ["string"],
  "weaknesses": ["string"],
  "missingInformation": ["string"],
  "missingSkillsForCareer": ["string"],
  "formattingSuggestions": ["string"],
  "projectSuggestions": ["string"],
  "improvementRecommendations": ["string"],
  "careerSpecificFeedback": "2-3 sentences tailored to target career"
}`;

  const data = await callGemini({ userId, operation: 'analyzeResume', prompt, expectJson: true, timeoutMs: 40000 });
  if (typeof data?.overallScore !== 'number' || !data?.extractedProfile) {
    throw new AppError('AI resume analysis returned an incomplete structure.', 502);
  }
  return data;
};

// 7. Generate Interview Questions
const generateInterviewQuestions = async ({ userId, roleTitle, difficulty, category, count = 5 }) => {
  const prompt = `Generate ${count} ${difficulty} ${category} mock interview questions for the role "${roleTitle}".
Return strict JSON:
{
  "questions": [
    {
      "questionText": "string",
      "topic": "string",
      "expectedKeyPoints": ["key point 1", "key point 2", "key point 3"]
    }
  ]
}`;

  const data = await callGemini({ userId, operation: 'generateInterviewQuestions', prompt, expectJson: true });
  if (!Array.isArray(data?.questions) || data.questions.length === 0) {
    throw new AppError('AI failed to generate interview questions.', 502);
  }
  return data.questions;
};

// 8. Evaluate Interview Answer
const evaluateInterviewAnswer = async ({ userId, roleTitle, questionText, expectedKeyPoints, answerText }) => {
  const prompt = `Evaluate a candidate's answer for a "${roleTitle}" mock interview.
Question: "${questionText}"
Expected Key Points: ${JSON.stringify(expectedKeyPoints || [])}
Candidate Answer: "${answerText.slice(0, 4000)}"

Score each criterion from 0 to 10, and compute overall score 0 to 100.
Return strict JSON:
{
  "score": 0,
  "technicalCorrectness": 0,
  "conceptUnderstanding": 0,
  "completeness": 0,
  "clarity": 0,
  "relevance": 0,
  "explanationQuality": 0,
  "feedback": "constructive 2-3 sentence evaluation",
  "missingConcepts": ["string"],
  "idealAnswerOutline": "concise 2-3 sentence ideal answer summary"
}`;

  const data = await callGemini({ userId, operation: 'evaluateInterviewAnswer', prompt, expectJson: true });
  if (typeof data?.score !== 'number') {
    throw new AppError('AI interview evaluation returned an invalid score.', 502);
  }
  return data;
};

// 9. Explain Job Match
const explainJobMatch = async ({ userId, jobTitle, company, matchingSkills, missingSkills, matchPercentage }) => {
  const cacheKey = `jobmatch:${jobTitle}:${matchPercentage}:${matchingSkills.join(',')}:${missingSkills.join(',')}`;
  const prompt = `A student has a ${matchPercentage}% skill match for "${jobTitle}" at "${company}".
Matching skills: ${JSON.stringify(matchingSkills)}
Missing skills: ${JSON.stringify(missingSkills)}
Provide a brief, honest explanation (2-3 sentences) and 2 concrete preparation tips.
Return strict JSON:
{
  "explanation": "string",
  "tips": ["tip 1", "tip 2"]
}`;
  return callGemini({ userId, operation: 'explainJobMatch', prompt, expectJson: true, cacheKey });
};

module.exports = {
  getModelName,
  recommendCareers,
  generateCareerRoadmap,
  analyzeSkillGaps,
  generateSkillQuiz,
  evaluateQuizExplanation,
  analyzeResume,
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  explainJobMatch,
};
