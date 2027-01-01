const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'dev_fallback_jwt_secret_change_in_prod';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  selectedCareer: user.selectedCareer,
  education: user.education,
  bio: user.bio,
  phone: user.phone,
  location: user.location,
  linkedinUrl: user.linkedinUrl,
  githubUrl: user.githubUrl,
  portfolioUrl: user.portfolioUrl,
  learningPreferences: user.learningPreferences,
  createdAt: user.createdAt,
});

// POST /api/auth/register
// Never trusts user-provided role; always creates a student account.
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, education } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'student', // strictly enforced
    education: education || {},
  });

  await createNotification({
    userId: user._id,
    type: 'system',
    title: 'Welcome to Career 360 AI!',
    message: 'Start by exploring careers or taking the Career Recommendation Questionnaire.',
    link: '/careers',
  });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password').populate('selectedCareer', 'name slug category');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  res.json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

// POST /api/auth/admin/login
const adminLogin = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase(), role: 'admin' }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid administrator credentials.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Administrator account is inactive.', 403));
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  res.json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('selectedCareer', 'name slug category');
  res.json({
    success: true,
    user: sanitizeUser(user),
  });
});

// POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Do not reveal account existence, return generic success
    return res.json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been generated.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
  await user.save({ validateBeforeSave: false });

  // Note: Email sending requires SMTP credentials; in local dev we return the token in response only when NODE_ENV !== 'production'
  const payload = {
    success: true,
    message: 'Password reset token generated. Use it within 30 minutes to reset your password.',
  };
  if (process.env.NODE_ENV !== 'production') {
    payload.resetToken = rawToken;
  }

  res.json(payload);
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res, next) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    return next(new AppError('Invalid or expired password reset token.', 400));
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  const authToken = signToken(user._id);
  res.json({
    success: true,
    message: 'Password has been reset successfully.',
    token: authToken,
    user: sanitizeUser(user),
  });
});

module.exports = {
  register,
  login,
  adminLogin,
  getMe,
  forgotPassword,
  resetPassword,
};
