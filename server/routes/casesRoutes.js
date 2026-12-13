const express = require('express');
const router = express.Router();
const casesController = require('../controllers/casesController');

router.get('/', casesController.listCases);
router.get('/:caseId', casesController.getCaseById);
router.get('/:caseId/events', casesController.getCaseEvents);
router.post('/:caseId/query', casesController.queryCaseEvents);

module.exports = router;
