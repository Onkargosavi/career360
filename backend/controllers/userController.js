const User = require('../models/User');
const Career = require('../models/Career');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

// GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('selectedCareer', 'name slug category description');
  res.json({ success: true, user });
});

// PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name',
    'bio',
    'phone',
    'location',
    'linkedinUrl',
    'githubUrl',
    'portfolioUrl',
    'education',
    'learningPreferences',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).populate('selectedCareer', 'name slug category');

  res.json({ success: true, message: 'Profile updated successfully.', user });
});

// PUT /api/users/select-career
const selectCareer = asyncHandler(async (req, res, next) => {
  const { careerId } = req.body;
  const career = await Career.findOne({ _id: careerId, isActive: true });
  if (!career) {
    return next(new AppError('Selected career not found.', 404));
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { selectedCareer: career._id },
    { new: true }
  ).populate('selectedCareer', 'name slug category description');

  await createNotification({
    userId: req.user._id,
    type: 'system',
    title: `Career Selected: ${career.name}`,
    message: `Your target career is now ${career.name}. Explore your skill gaps and personalized roadmap!`,
    link: '/skill-analysis',
  });

  res.json({
    success: true,
    message: `Selected ${career.name} as your target career.`,
    user,
  });
});

module.exports = { getProfile, updateProfile, selectCareer };
