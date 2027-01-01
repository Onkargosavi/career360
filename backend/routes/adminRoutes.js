const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Strictly protect all admin routes and authorize only 'admin' role
router.use(protect, authorize('admin'));

router.get('/analytics', adminController.getPlatformAnalytics);

router.get('/students', adminController.getStudents);
router.patch('/students/:id/toggle-active', adminController.toggleStudentActive);

router.get('/careers', adminController.getAllCareersAdmin);
router.post('/careers', adminController.createCareer);
router.put('/careers/:id', adminController.updateCareer);
router.delete('/careers/:id', adminController.deleteCareer);

router.post('/skills', adminController.createSkill);
router.put('/skills/:id', adminController.updateSkill);
router.post('/career-skills', adminController.mapSkillToCareer);
router.delete('/career-skills/:mappingId', adminController.unmapSkillFromCareer);

router.get('/quizzes', adminController.getAllQuizzesAdmin);
router.post('/quizzes', adminController.createQuiz);
router.put('/quizzes/:id', adminController.updateQuiz);
router.delete('/quizzes/:id', adminController.deleteQuiz);

router.post('/resources', adminController.createResource);
router.put('/resources/:id', adminController.updateResource);
router.delete('/resources/:id', adminController.deleteResource);

router.get('/jobs', adminController.getAllJobsAdmin);
router.post('/jobs', adminController.createJob);
router.put('/jobs/:id', adminController.updateJob);
router.delete('/jobs/:id', adminController.deleteJob);

router.get('/interview-questions', adminController.getInterviewBank);
router.post('/interview-questions', adminController.createInterviewQuestion);
router.delete('/interview-questions/:id', adminController.deleteInterviewQuestion);

module.exports = router;
