const scoringEngine = require('../services/scoringEngine');
const storageService = require('../services/storageService');

exports.submitAnswer = (req, res) => {
  const { caseId } = req.params;
  const { questionId, answer } = req.body;

  if (!questionId || answer === undefined) {
    return res.status(400).json({ success: false, error: "questionId and answer are required" });
  }

  const result = scoringEngine.submitAnswer(caseId, questionId, answer);
  if (!result.success) {
    return res.status(400).json(result);
  }

  res.json(result);
};

exports.requestHint = (req, res) => {
  const { caseId } = req.params;
  const { questionId } = req.body;

  if (!questionId) {
    return res.status(400).json({ success: false, error: "questionId is required" });
  }

  const result = scoringEngine.requestHint(caseId, questionId);
  if (!result.success) {
    return res.status(400).json(result);
  }

  res.json(result);
};

exports.executeAction = (req, res) => {
  const { caseId } = req.params;
  const { actionId, target, rationale } = req.body;

  if (!actionId) {
    return res.status(400).json({ success: false, error: "actionId is required" });
  }

  const result = scoringEngine.executeAction(caseId, actionId, target, rationale);
  if (!result.success) {
    return res.status(400).json(result);
  }

  res.json(result);
};

exports.addEvidence = (req, res) => {
  const { caseId } = req.params;
  const { evidenceItem } = req.body;

  if (!evidenceItem) {
    return res.status(400).json({ success: false, error: "evidenceItem is required" });
  }

  const caseProgress = storageService.getCaseProgress(caseId);
  if (!caseProgress) {
    return res.status(404).json({ success: false, error: `Case ${caseId} not found` });
  }

  // Avoid duplicates
  const exists = caseProgress.evidenceCollected.some(e => e.id === evidenceItem.id);
  if (!exists) {
    caseProgress.evidenceCollected.push({
      ...evidenceItem,
      collectedAt: new Date().toISOString()
    });
    storageService.updateCaseProgress(caseId, caseProgress);

    storageService.addAuditLog({
      caseId,
      actionType: "EVIDENCE_COLLECTED",
      description: `Analyst tagged event [${evidenceItem.id || 'Evidence'}] as critical evidence.`
    });
  }

  res.json({
    success: true,
    count: caseProgress.evidenceCollected.length,
    evidenceCollected: caseProgress.evidenceCollected
  });
};

exports.removeEvidence = (req, res) => {
  const { caseId } = req.params;
  const { evidenceId } = req.body;

  const caseProgress = storageService.getCaseProgress(caseId);
  if (!caseProgress) {
    return res.status(404).json({ success: false, error: "Case not found" });
  }

  caseProgress.evidenceCollected = caseProgress.evidenceCollected.filter(e => e.id !== evidenceId);
  storageService.updateCaseProgress(caseId, caseProgress);

  res.json({
    success: true,
    evidenceCollected: caseProgress.evidenceCollected
  });
};

exports.updateNotes = (req, res) => {
  const { caseId } = req.params;
  const { notes } = req.body;

  const caseProgress = storageService.getCaseProgress(caseId);
  if (!caseProgress) {
    return res.status(404).json({ success: false, error: "Case not found" });
  }

  caseProgress.notes = notes || "";
  storageService.updateCaseProgress(caseId, caseProgress);

  res.json({ success: true, notes: caseProgress.notes });
};
