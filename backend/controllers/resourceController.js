const LearningResource = require('../models/LearningResource');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/resources
const getResources = asyncHandler(async (req, res) => {
  const { careerId, skillId, difficulty, resourceType, search } = req.query;
  const filter = { isActive: true };
  if (careerId) filter.career = careerId;
  if (skillId) filter.skill = skillId;
  if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
  if (resourceType && resourceType !== 'All') filter.resourceType = resourceType;
  if (search && search.trim()) {
    filter.$or = [
      { title: { $regex: search.trim(), $options: 'i' } },
      { description: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const resources = await LearningResource.find(filter)
    .populate('career', 'name')
    .populate('skill', 'name')
    .sort({ createdAt: -1 });

  const user = await User.findById(req.user._id).select('savedResources completedResources');

  res.json({
    success: true,
    resources,
    savedResourceIds: (user?.savedResources || []).map(String),
    completedResourceIds: (user?.completedResources || []).map(String),
  });
});

// POST /api/resources/:id/save
const toggleSaveResource = asyncHandler(async (req, res, next) => {
  const resource = await LearningResource.findById(req.params.id);
  if (!resource) return next(new AppError('Resource not found.', 404));

  const user = await User.findById(req.user._id);
  const idx = user.savedResources.findIndex((id) => String(id) === String(resource._id));
  let saved = false;
  if (idx >= 0) {
    user.savedResources.splice(idx, 1);
  } else {
    user.savedResources.push(resource._id);
    saved = true;
  }
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, saved, savedResourceIds: user.savedResources.map(String) });
});

// POST /api/resources/:id/complete
const toggleCompleteResource = asyncHandler(async (req, res, next) => {
  const resource = await LearningResource.findById(req.params.id);
  if (!resource) return next(new AppError('Resource not found.', 404));

  const user = await User.findById(req.user._id);
  const idx = user.completedResources.findIndex((id) => String(id) === String(resource._id));
  let completed = false;
  if (idx >= 0) {
    user.completedResources.splice(idx, 1);
  } else {
    user.completedResources.push(resource._id);
    completed = true;
  }
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, completed, completedResourceIds: user.completedResources.map(String) });
});

module.exports = { getResources, toggleSaveResource, toggleCompleteResource };
