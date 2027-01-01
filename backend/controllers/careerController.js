const Career = require('../models/Career');
const CareerSkill = require('../models/CareerSkill');
const LearningResource = require('../models/LearningResource');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/careers
const getAllCareers = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = { isActive: true };

  if (category && category !== 'All') {
    filter.category = category;
  }
  if (search && search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { description: { $regex: search.trim(), $options: 'i' } },
      { category: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const careers = await Career.find(filter).sort({ name: 1 });

  // Attach skill counts for each career
  const careerIds = careers.map((c) => c._id);
  const careerSkills = await CareerSkill.find({ career: { $in: careerIds } }).populate('skill', 'name category difficulty');

  const skillsByCareer = new Map();
  for (const cs of careerSkills) {
    const key = String(cs.career);
    if (!skillsByCareer.has(key)) skillsByCareer.set(key, []);
    if (cs.skill) {
      skillsByCareer.get(key).push({
        _id: cs.skill._id,
        name: cs.skill.name,
        importance: cs.importance,
        requiredProficiency: cs.requiredProficiency,
      });
    }
  }

  const enriched = careers.map((c) => ({
    ...c.toObject(),
    skills: skillsByCareer.get(String(c._id)) || [],
  }));

  res.json({ success: true, count: enriched.length, careers: enriched });
});

// GET /api/careers/categories
const getCareerCategories = asyncHandler(async (_req, res) => {
  const categories = await Career.distinct('category', { isActive: true });
  res.json({ success: true, categories: categories.sort() });
});

// GET /api/careers/:idOrSlug
const getCareerByIdOrSlug = asyncHandler(async (req, res, next) => {
  const { idOrSlug } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const query = isObjectId ? { _id: idOrSlug, isActive: true } : { slug: idOrSlug, isActive: true };

  const career = await Career.findOne(query);
  if (!career) {
    return next(new AppError('Career not found.', 404));
  }

  const careerSkills = await CareerSkill.find({ career: career._id })
    .populate({
      path: 'skill',
      populate: { path: 'prerequisites', select: 'name' },
    })
    .sort({ orderIndex: 1 });

  const resources = await LearningResource.find({ career: career._id, isActive: true }).populate('skill', 'name');

  res.json({
    success: true,
    career,
    skills: careerSkills,
    resources,
  });
});

module.exports = { getAllCareers, getCareerCategories, getCareerByIdOrSlug };
