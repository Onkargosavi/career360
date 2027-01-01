const express = require('express');
const { body } = require('express-validator');
const jobApplicationController = require('../controllers/jobApplicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/', jobApplicationController.getMyApplications);
router.post(
  '/',
  [body('jobId').isMongoId().withMessage('Valid jobId is required')],
  validate,
  jobApplicationController.applyOrTrackJob
);
router.patch('/:id', jobApplicationController.updateApplicationStatus);
router.delete('/:id', jobApplicationController.deleteApplication);

module.exports = router;
