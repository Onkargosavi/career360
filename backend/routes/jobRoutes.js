const express = require('express');
const jobController = require('../controllers/jobController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.get('/', jobController.getRecommendedJobs);
router.get('/saved', jobController.getSavedJobs);
router.get('/:id', jobController.getJobById);
router.post('/:id/explain', aiLimiter, jobController.explainMatchAI);
router.post('/:id/save', jobController.toggleSaveJob);

module.exports = router;
