const express = require('express');
const resumeAnalysisController = require('../controllers/resumeAnalysisController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.post('/analyze', aiLimiter, resumeAnalysisController.analyzeMyResume);
router.post('/:id/match-job', resumeAnalysisController.matchJobDescription);
router.get('/', resumeAnalysisController.getMyAnalyses);
router.get('/:id', resumeAnalysisController.getAnalysisById);

module.exports = router;
