const express = require('express');
const router = express.Router();
const investigationController = require('../controllers/investigationController');

router.post('/:caseId/answer', investigationController.submitAnswer);
router.post('/:caseId/hint', investigationController.requestHint);
router.post('/:caseId/action', investigationController.executeAction);
router.post('/:caseId/evidence', investigationController.addEvidence);
router.delete('/:caseId/evidence', investigationController.removeEvidence);
router.post('/:caseId/notes', investigationController.updateNotes);

module.exports = router;
