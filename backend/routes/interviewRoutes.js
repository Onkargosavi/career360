const express = require('express');
const interviewController = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.post('/start', aiLimiter, interviewController.startInterview);
router.post('/:id/answer', aiLimiter, interviewController.submitAnswer);
router.post('/:id/finish', interviewController.finishInterview);
router.get('/', interviewController.getMyInterviews);
router.get('/:id', interviewController.getInterviewById);

module.exports = router;
