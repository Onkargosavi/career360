const express = require('express');
const { body } = require('express-validator');
const quizAttemptController = require('../controllers/quizAttemptController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.post(
  '/',
  [
    body('quizId').isMongoId().withMessage('Valid quizId is required'),
    body('answers').isArray().withMessage('Answers array is required'),
  ],
  validate,
  quizAttemptController.submitQuizAttempt
);
router.get('/', quizAttemptController.getAttemptHistory);
router.get('/:id', quizAttemptController.getAttemptById);

module.exports = router;
