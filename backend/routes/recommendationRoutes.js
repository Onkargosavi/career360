const express = require('express');
const { body } = require('express-validator');
const recommendationController = require('../controllers/recommendationController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  aiLimiter,
  [
    body('educationalBackground').notEmpty().withMessage('Educational background is required'),
    body('preferredWorkType').notEmpty().withMessage('Preferred work type is required'),
    body('careerGoals').notEmpty().withMessage('Career goals are required'),
  ],
  validate,
  recommendationController.submitQuestionnaire
);

router.get('/history', recommendationController.getHistory);

module.exports = router;
