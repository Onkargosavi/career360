const express = require('express');
const roadmapController = require('../controllers/roadmapController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.get('/my', roadmapController.getMyRoadmap);
router.post('/generate', aiLimiter, roadmapController.generateRoadmap);
router.patch('/tasks/:taskId', roadmapController.updateTaskStatus);

module.exports = router;
