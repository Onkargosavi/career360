const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/job-applications
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await JobApplication.find({ user: req.user._id })
    .populate({
      path: 'job',
      populate: { path: 'career', select: 'name' },
    })
    .sort({ updatedAt: -1 });
  res.json({ success: true, applications });
});

// POST /api/job-applications
const applyOrTrackJob = asyncHandler(async (req, res, next) => {
  const { jobId, status = 'Applied', notes = '' } = req.body;
  const job = await Job.findById(jobId);
  if (!job) return next(new AppError('Job listing not found.', 404));

  let app = await JobApplication.findOne({ user: req.user._id, job: job._id });
  if (app) {
    app.status = status;
    if (notes) app.notes = notes;
    app.statusHistory.push({ status, updatedAt: new Date() });
    await app.save();
  } else {
    app = await JobApplication.create({
      user: req.user._id,
      job: job._id,
      status,
      notes,
      statusHistory: [{ status, updatedAt: new Date() }],
    });
  }

  await createNotification({
    userId: req.user._id,
    type: 'application_status',
    title: `Application Tracked: ${job.title}`,
    message: `Recorded status "${status}" for ${job.title} at ${job.company}.`,
    link: '/applications',
  });

  const populated = await app.populate('job');
  res.status(201).json({ success: true, application: populated });
});

// PATCH /api/job-applications/:id
const updateApplicationStatus = asyncHandler(async (req, res, next) => {
  const { status, notes } = req.body;
  const app = await JobApplication.findOne({ _id: req.params.id, user: req.user._id }).populate('job');
  if (!app) return next(new AppError('Application record not found.', 404));

  if (status && status !== app.status) {
    app.status = status;
    app.statusHistory.push({ status, updatedAt: new Date() });
    await createNotification({
      userId: req.user._id,
      type: 'application_status',
      title: `Application Updated: ${app.job?.title || 'Job'}`,
      message: `Status changed to "${status}".`,
      link: '/applications',
    });
  }
  if (notes !== undefined) app.notes = notes;
  await app.save();

  res.json({ success: true, application: app });
});

// DELETE /api/job-applications/:id
const deleteApplication = asyncHandler(async (req, res, next) => {
  const app = await JobApplication.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!app) return next(new AppError('Application record not found.', 404));
  res.json({ success: true, message: 'Application removed from tracker.' });
});

module.exports = { getMyApplications, applyOrTrackJob, updateApplicationStatus, deleteApplication };
