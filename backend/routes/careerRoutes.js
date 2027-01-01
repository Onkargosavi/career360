const express = require('express');
const careerController = require('../controllers/careerController');

const router = express.Router();

router.get('/', careerController.getAllCareers);
router.get('/categories', careerController.getCareerCategories);
router.get('/:idOrSlug', careerController.getCareerByIdOrSlug);

module.exports = router;
