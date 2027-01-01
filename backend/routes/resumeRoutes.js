const express = require('express');
const resumeController = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');

const router = express.Router();

router.use(protect);
router.post('/upload', uploadResume.single('resume'), resumeController.uploadResumeFile);
router.get('/', resumeController.getMyResumes);
router.get('/:id', resumeController.getResumeById);
router.get('/:id/download', resumeController.downloadResume);
router.delete('/:id', resumeController.deleteResume);

module.exports = router;
