const express = require('express');
const skillController = require('../controllers/skillController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', skillController.getAllSkills);
router.get('/my', protect, skillController.getUserSkills);
router.get('/:id', skillController.getSkillById);

module.exports = router;
