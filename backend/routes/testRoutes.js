const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');

router.post('/', testController.createTest);
router.get('/:testId/questions', testController.getTestQuestions);
router.post('/:testId/answers', testController.submitTestAnswers);

module.exports = router;
