const express = require('express');
const router = express.Router();
const instructorController = require('../controllers/instructorController');

router.get('/overview', instructorController.getInstructorOverview);
router.post('/reset-case/:caseId', instructorController.resetCase);
router.post('/reset-all', instructorController.resetAll);

module.exports = router;
