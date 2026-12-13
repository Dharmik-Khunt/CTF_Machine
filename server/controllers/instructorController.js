const caseLoader = require('../services/caseLoader');
const storageService = require('../services/storageService');
const scoringEngine = require('../services/scoringEngine');

exports.getInstructorOverview = (req, res) => {
  const allCases = caseLoader.getAllCases();
  const allProgress = storageService.getAllCasesProgress();
  const profile = storageService.getProfile();
  const auditLogs = storageService.getAuditLog();

  const caseMasterKeys = allCases.map(c => {
    return {
      id: c.id,
      title: c.title,
      difficulty: c.difficulty,
      points: c.points,
      scenario: c.scenario,
      requiredActions: c.requiredActions,
      availableActions: c.availableActions,
      questionsKey: c.questions.map(q => ({
        id: q.id,
        title: q.title,
        prompt: q.prompt,
        type: q.type,
        correctAnswer: q.correctAnswer || null,
        acceptedAnswers: q.acceptedAnswers || null,
        points: q.points,
        explanation: q.explanation
      })),
      eventsCount: caseLoader.getEvents(c.id).length
    };
  });

  res.json({
    success: true,
    instructorData: {
      profile,
      casesProgress: allProgress,
      caseMasterKeys,
      recentAuditTrail: auditLogs.slice(0, 50)
    }
  });
};

exports.resetCase = (req, res) => {
  const { caseId } = req.params;
  const success = storageService.resetCase(caseId);
  if (!success) {
    return res.status(400).json({ success: false, error: `Failed to reset case ${caseId}` });
  }
  res.json({ success: true, message: `Case ${caseId} progress and scores have been reset.` });
};

exports.resetAll = (req, res) => {
  storageService.resetAll();
  res.json({ success: true, message: "Entire CTF training lab has been reset to clean initial state." });
};
