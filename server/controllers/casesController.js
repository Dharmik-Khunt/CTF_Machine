const caseLoader = require('../services/caseLoader');
const storageService = require('../services/storageService');
const kqlQueryEngine = require('../services/kqlQueryEngine');

function sanitizeCaseForTrainee(caseData, progress) {
  const sanitizedQuestions = caseData.questions.map(q => {
    const qState = progress.answeredQuestions[q.id];
    const isSolved = qState && qState.isCorrect;

    return {
      id: q.id,
      title: q.title,
      prompt: q.prompt,
      type: q.type,
      options: q.options || null,
      points: q.points,
      hintPenalty: q.hintPenalty,
      isSolved: !!isSolved,
      userAnswer: qState ? qState.answer : null,
      pointsAwarded: qState ? qState.pointsAwarded : 0,
      attempts: qState ? qState.attempts : 0,
      hintsUsed: qState ? qState.hintsUsed : 0,
      explanation: isSolved ? q.explanation : null
    };
  });

  const sanitizedActions = caseData.availableActions.map(a => ({
    id: a.id,
    name: a.name
  }));

  return {
    id: caseData.id,
    title: caseData.title,
    difficulty: caseData.difficulty,
    category: caseData.category,
    points: caseData.points,
    estimatedTime: caseData.estimatedTime,
    scenario: caseData.scenario,
    learningObjectives: caseData.learningObjectives,
    backgroundConcepts: caseData.backgroundConcepts,
    mitreMapping: caseData.mitreMapping,
    prewrittenQueries: caseData.prewrittenQueries,
    emailDetails: caseData.emailDetails || null,
    processTree: caseData.processTree || null,
    networkStats: caseData.networkStats || null,
    hostGraph: caseData.hostGraph || null,
    backupReport: caseData.backupReport || null,
    postInvestigationExplanation: progress.isCompleted ? caseData.postInvestigationExplanation : null,
    interviewQuestions: progress.isCompleted ? caseData.interviewQuestions : null,
    questions: sanitizedQuestions,
    availableActions: sanitizedActions,
    progress: {
      status: progress.status,
      score: progress.score,
      isCompleted: progress.isCompleted,
      completedAt: progress.completedAt,
      actionsTaken: progress.actionsTaken,
      evidenceCollected: progress.evidenceCollected,
      notes: progress.notes,
      unlockedFlag: progress.flagRevealed ? progress.unlockedFlag : null
    }
  };
}

exports.listCases = (req, res) => {
  const allCases = caseLoader.getAllCases();
  const allProgress = storageService.getAllCasesProgress();

  const result = allCases.map(c => {
    const prog = allProgress[c.id] || { status: 'available', score: 0, isCompleted: false };
    return {
      id: c.id,
      title: c.title,
      difficulty: c.difficulty,
      category: c.category,
      points: c.points,
      estimatedTime: c.estimatedTime,
      scenario: c.scenario,
      status: prog.status,
      score: prog.score,
      isCompleted: prog.isCompleted,
      flagCaptured: prog.flagRevealed
    };
  });

  res.json({ success: true, cases: result });
};

exports.getCaseById = (req, res) => {
  const { caseId } = req.params;
  const caseData = caseLoader.getCase(caseId);
  if (!caseData) {
    return res.status(404).json({ success: false, error: `Case ${caseId} not found` });
  }

  const progress = storageService.getCaseProgress(caseId);
  const sanitized = sanitizeCaseForTrainee(caseData, progress);

  res.json({ success: true, case: sanitized });
};

exports.getCaseEvents = (req, res) => {
  const { caseId } = req.params;
  const events = caseLoader.getEvents(caseId);
  res.json({ success: true, count: events.length, events });
};

exports.queryCaseEvents = (req, res) => {
  const { caseId } = req.params;
  const { query } = req.body;

  const events = caseLoader.getEvents(caseId);
  const result = kqlQueryEngine.execute(query, events);

  storageService.addQueryHistory({
    caseId,
    query: query || "",
    success: result.success,
    resultCount: result.count
  });

  res.json(result);
};
