const Skill = require('../models/Skill');
const UserSkill = require('../models/UserSkill');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/skills
const getAllSkills = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = { isActive: true };
  if (category && category !== 'All') filter.category = category;
  if (search && search.trim()) {
    filter.name = { $regex: search.trim(), $options: 'i' };
  }
  const skills = await Skill.find(filter).populate('prerequisites', 'name').sort({ name: 1 });
  res.json({ success: true, skills });
});

// GET /api/skills/my
const getUserSkills = asyncHandler(async (req, res) => {
  const userSkills = await UserSkill.find({ user: req.user._id })
    .populate('skill', 'name category difficulty description')
    .sort({ updatedAt: -1 });
  res.json({ success: true, userSkills });
});

// GET /api/skills/:id
const getSkillById = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findById(req.params.id).populate('prerequisites', 'name difficulty');
  if (!skill) return next(new AppError('Skill not found.', 404));
  res.json({ success: true, skill });
});

module.exports = { getAllSkills, getUserSkills, getSkillById };
