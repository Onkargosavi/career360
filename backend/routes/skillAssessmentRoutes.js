const express = require('express');
const skillAssessmentController = require('../controllers/skillAssessmentController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.get('/gap', skillAssessmentController.getSkillGapAnalysis);
router.post('/gap/explain', aiLimiter, skillAssessmentController.explainSkillGapsAI);

module.exports = router;
