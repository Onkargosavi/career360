const express = require('express');
const { body } = require('express-validator');
const quizController = require('../controllers/quizController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/', quizController.getQuizzes);
router.get('/:id/take', quizController.getQuizForTaking);
router.post(
  '/generate-ai',
  aiLimiter,
  [
    body('skillId').isMongoId().withMessage('Valid skillId is required'),
    body('difficulty').isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Valid difficulty is required'),
  ],
  validate,
  quizController.generateAIQuiz
);

module.exports = router;
