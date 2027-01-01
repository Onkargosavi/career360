const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.put(
  '/select-career',
  [body('careerId').isMongoId().withMessage('Valid careerId is required')],
  validate,
  userController.selectCareer
);

module.exports = router;
