const Roadmap = require('../models/Roadmap');
const RoadmapTask = require('../models/RoadmapTask');
const Career = require('../models/Career');
const CareerSkill = require('../models/CareerSkill');
const UserSkill = require('../models/UserSkill');
const LearningResource = require('../models/LearningResource');
const geminiService = require('../services/geminiService');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const syncRoadmapProgress = async (roadmapId) => {
  const tasks = await RoadmapTask.find({ roadmap: roadmapId });
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return Roadmap.findByIdAndUpdate(
    roadmapId,
    { totalTasks, completedTasks, progressPercentage },
    { new: true }
  );
};

// GET /api/roadmaps/my
const getMyRoadmap = asyncHandler(async (req, res) => {
  const careerId = req.query.careerId || req.user.selectedCareer;
  if (!careerId) {
    return res.json({ success: true, roadmap: null, tasks: [] });
  }

  const roadmap = await Roadmap.findOne({ user: req.user._id, career: careerId }).populate('career', 'name category');
  if (!roadmap) {
    return res.json({ success: true, roadmap: null, tasks: [] });
  }

  const tasks = await RoadmapTask.find({ roadmap: roadmap._id })
    .populate('skill', 'name difficulty')
    .sort({ stageNumber: 1, orderIndex: 1 });

  res.json({ success: true, roadmap, tasks });
});

// POST /api/roadmaps/generate
// Supports mode: 'ai' (Gemini personalized) or 'structured' (from verified career-skill DB & prerequisites)
const generateRoadmap = asyncHandler(async (req, res, next) => {
  const careerId = req.body.careerId || req.user.selectedCareer;
  const mode = req.body.mode || 'structured';

  if (!careerId) {
    return next(new AppError('Please select a career before generating a roadmap.', 400));
  }

  const career = await Career.findById(careerId);
  if (!career) {
    return next(new AppError('Career not found.', 404));
  }

  const careerSkills = await CareerSkill.find({ career: career._id })
    .populate({ path: 'skill', populate: { path: 'prerequisites', select: 'name' } })
    .sort({ orderIndex: 1 });

  const userSkills = await UserSkill.find({ user: req.user._id });
  const usMap = new Map(userSkills.map((u) => [String(u.skill), u]));

  const masteredSkills = [];
  const weakSkills = [];
  const missingSkills = [];

  for (const cs of careerSkills) {
    if (!cs.skill) continue;
    const us = usMap.get(String(cs.skill._id));
    if (!us || us.status === 'Not Started') missingSkills.push(cs);
    else if (us.status === 'Mastered' || us.status === 'Advanced') masteredSkills.push(cs);
    else weakSkills.push(cs);
  }

  const resources = await LearningResource.find({ career: career._id, isActive: true });
  const resBySkill = new Map();
  for (const r of resources) {
    const k = String(r.skill);
    if (!resBySkill.has(k)) resBySkill.set(k, []);
    resBySkill.get(k).push({ title: r.title, url: r.url, type: r.resourceType });
  }

  let stagesToCreate = [];
  let summary = `Personalized ${career.name} learning roadmap prioritizing ${missingSkills.length} missing and ${weakSkills.length} in-progress skills.`;
  let aiRecommendations = 'Focus on one stage at a time, complete the practical task, and take the skill quiz to verify mastery.';

  if (mode === 'ai') {
    const aiData = await geminiService.generateCareerRoadmap({
      userId: req.user._id,
      careerName: career.name,
      missingSkills: missingSkills.map((c) => c.skill.name),
      weakSkills: weakSkills.map((c) => c.skill.name),
      masteredSkills: masteredSkills.map((c) => c.skill.name),
      learningPreference: req.user.learningPreferences?.style || 'mixed',
    });
    summary = aiData.summary || summary;
    aiRecommendations = aiData.aiRecommendations || aiRecommendations;
    stagesToCreate = aiData.stages;
  } else {
    // Build structured stages directly from CareerSkill priorities & Career roadmapOverview
    const skillByName = new Map(careerSkills.filter((c) => c.skill).map((c) => [c.skill.name.toLowerCase(), c]));
    const prioritized = [...missingSkills, ...weakSkills];
    const targetList = prioritized.length > 0 ? prioritized : careerSkills;

    const stageGroups = [
      { stageNumber: 1, stageTitle: 'Core Foundations (Must-Have Skills)', items: targetList.filter((c) => c.importance === 'must_have') },
      { stageNumber: 2, stageTitle: 'Key Technical Skills', items: targetList.filter((c) => c.importance === 'important') },
      { stageNumber: 3, stageTitle: 'Additional & Production Skills', items: targetList.filter((c) => c.importance === 'additional') },
    ].filter((g) => g.items.length > 0);

    stagesToCreate = stageGroups.map((g) => ({
      stageNumber: g.stageNumber,
      stageTitle: g.stageTitle,
      tasks: g.items.map((cs) => ({
        topic: cs.skill.name,
        skillId: cs.skill._id,
        description: cs.skill.description,
        priority: cs.importance === 'must_have' ? 'High' : cs.importance === 'important' ? 'Medium' : 'Low',
        estimatedHours: cs.requiredProficiency === 'Advanced' ? 12 : cs.requiredProficiency === 'Intermediate' ? 8 : 5,
        prerequisites: (cs.skill.prerequisites || []).map((p) => p.name),
        practicalTask: `Build a small hands-on exercise demonstrating ${cs.skill.name} (${cs.requiredProficiency} level) and take the ${cs.skill.name} quiz.`,
      })),
    }));

    // Add Career Example Projects as final stage
    if (career.exampleProjects && career.exampleProjects.length > 0) {
      stagesToCreate.push({
        stageNumber: stagesToCreate.length + 1,
        stageTitle: 'Capstone Practical Projects',
        tasks: career.exampleProjects.map((proj) => ({
          topic: proj.title,
          skillId: null,
          description: proj.description,
          priority: 'High',
          estimatedHours: 16,
          prerequisites: [],
          practicalTask: `Complete and deploy "${proj.title}" and attach your GitHub/live URL as project evidence.`,
        })),
      });
    }

    // Resolve skillName if any
    void skillByName;
  }

  // Upsert Roadmap
  let roadmap = await Roadmap.findOne({ user: req.user._id, career: career._id });
  if (roadmap) {
    await RoadmapTask.deleteMany({ roadmap: roadmap._id });
    roadmap.title = `${career.name} Learning Roadmap`;
    roadmap.summary = summary;
    roadmap.aiRecommendations = aiRecommendations;
    await roadmap.save();
  } else {
    roadmap = await Roadmap.create({
      user: req.user._id,
      career: career._id,
      title: `${career.name} Learning Roadmap`,
      summary,
      aiRecommendations,
    });
  }

  const skillLookup = new Map(
    careerSkills.filter((c) => c.skill).map((c) => [c.skill.name.toLowerCase(), c.skill._id])
  );

  const taskDocs = [];
  let orderIndex = 0;
  for (const stage of stagesToCreate) {
    for (const t of stage.tasks || []) {
      const resolvedSkillId =
        t.skillId ||
        (t.skillName ? skillLookup.get(String(t.skillName).toLowerCase()) : null) ||
        skillLookup.get(String(t.topic || '').toLowerCase()) ||
        null;

      taskDocs.push({
        roadmap: roadmap._id,
        user: req.user._id,
        skill: resolvedSkillId,
        stageNumber: stage.stageNumber,
        stageTitle: stage.stageTitle,
        topic: t.topic,
        description: t.description || `Learn ${t.topic}`,
        priority: ['High', 'Medium', 'Low'].includes(t.priority) ? t.priority : 'Medium',
        estimatedHours: Number(t.estimatedHours) || 6,
        prerequisites: Array.isArray(t.prerequisites) ? t.prerequisites : [],
        resources: resolvedSkillId ? resBySkill.get(String(resolvedSkillId)) || [] : [],
        practicalTask: t.practicalTask || '',
        status: 'pending',
        orderIndex: orderIndex++,
      });
    }
  }

  if (taskDocs.length > 0) {
    await RoadmapTask.insertMany(taskDocs);
  }

  roadmap = await syncRoadmapProgress(roadmap._id);
  const tasks = await RoadmapTask.find({ roadmap: roadmap._id })
    .populate('skill', 'name difficulty')
    .sort({ stageNumber: 1, orderIndex: 1 });

  await createNotification({
    userId: req.user._id,
    type: 'roadmap_reminder',
    title: `Learning Roadmap Ready: ${career.name}`,
    message: `Your roadmap has ${tasks.length} tasks organized by skill priority.`,
    link: '/roadmap',
  });

  res.status(201).json({ success: true, roadmap, tasks });
});

// PATCH /api/roadmaps/tasks/:taskId
const updateTaskStatus = asyncHandler(async (req, res, next) => {
  const { status, projectEvidenceUrl } = req.body;
  const task = await RoadmapTask.findOne({ _id: req.params.taskId, user: req.user._id });
  if (!task) {
    return next(new AppError('Roadmap task not found.', 404));
  }

  if (status) {
    task.status = status;
    task.completedAt = status === 'completed' ? new Date() : null;
  }
  if (projectEvidenceUrl !== undefined) {
    task.projectEvidenceUrl = projectEvidenceUrl;
  }
  await task.save();

  // If task has a linked skill and practical evidence / completion, mark practicalCompleted on UserSkill
  if (task.skill && task.status === 'completed') {
    await UserSkill.findOneAndUpdate(
      { user: req.user._id, skill: task.skill },
      { $set: { practicalCompleted: true }, $setOnInsert: { status: 'Learning' } },
      { upsert: true }
    );
  }

  const roadmap = await syncRoadmapProgress(task.roadmap);
  res.json({ success: true, task, roadmap });
});

module.exports = { getMyRoadmap, generateRoadmap, updateTaskStatus };
