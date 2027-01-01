const fs = require('fs');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/resumes/upload
const uploadResumeFile = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a PDF resume file.', 400));
  }

  let extractedText = '';
  try {
    const buffer = fs.readFileSync(req.file.path);
    const parsed = await pdfParse(buffer);
    extractedText = (parsed.text || '').trim();
  } catch (err) {
    fs.unlink(req.file.path, () => {});
    return next(new AppError('Unable to extract text from the uploaded PDF. Ensure it is a valid, non-corrupted PDF.', 400));
  }

  if (!extractedText || extractedText.length < 30) {
    fs.unlink(req.file.path, () => {});
    return next(
      new AppError(
        'The uploaded PDF contains too little readable text (it may be a scanned image PDF). Please upload a text-based PDF resume.',
        400
      )
    );
  }

  await Resume.updateMany({ user: req.user._id }, { isPrimary: false });

  const resume = await Resume.create({
    user: req.user._id,
    originalFileName: req.file.originalname,
    storedFileName: req.file.filename,
    filePath: req.file.path,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    extractedText,
    isPrimary: true,
  });

  res.status(201).json({
    success: true,
    message: 'Resume uploaded and text extracted successfully.',
    resume: {
      _id: resume._id,
      originalFileName: resume.originalFileName,
      fileSize: resume.fileSize,
      isPrimary: resume.isPrimary,
      extractedPreview: extractedText.slice(0, 400),
      createdAt: resume.createdAt,
    },
  });
});

// GET /api/resumes
const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id })
    .select('-extractedText -filePath')
    .sort({ createdAt: -1 });
  res.json({ success: true, resumes });
});

// GET /api/resumes/:id
const getResumeById = asyncHandler(async (req, res, next) => {
  const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const resume = await Resume.findOne(query);
  if (!resume) {
    return next(new AppError('Resume not found or access denied.', 404));
  }
  res.json({ success: true, resume });
});

// GET /api/resumes/:id/download
const downloadResume = asyncHandler(async (req, res, next) => {
  const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const resume = await Resume.findOne(query);
  if (!resume) {
    return next(new AppError('Resume not found or access denied.', 404));
  }
  if (!fs.existsSync(resume.filePath)) {
    return next(new AppError('Resume file no longer exists on server.', 404));
  }
  res.download(resume.filePath, resume.originalFileName);
});

// DELETE /api/resumes/:id
const deleteResume = asyncHandler(async (req, res, next) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    return next(new AppError('Resume not found or access denied.', 404));
  }
  if (fs.existsSync(resume.filePath)) {
    fs.unlink(resume.filePath, () => {});
  }
  await ResumeAnalysis.deleteMany({ resume: resume._id });
  await resume.deleteOne();
  res.json({ success: true, message: 'Resume deleted.' });
});

module.exports = {
  uploadResumeFile,
  getMyResumes,
  getResumeById,
  downloadResume,
  deleteResume,
};
