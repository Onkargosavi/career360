const express = require('express');
const resourceController = require('../controllers/resourceController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', resourceController.getResources);
router.post('/:id/save', resourceController.toggleSaveResource);
router.post('/:id/complete', resourceController.toggleCompleteResource);

module.exports = router;
