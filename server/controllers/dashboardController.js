const caseLoader = require('../services/caseLoader');
const storageService = require('../services/storageService');
const scoringEngine = require('../services/scoringEngine');

exports.getDashboardStats = (req, res) => {
  const profile = storageService.getProfile();
  const allCases = caseLoader.getAllCases();
  const allProgress = storageService.getAllCasesProgress();
  const allEvents = caseLoader.getAllEvents();
  const auditLogs = storageService.getAuditLog();

  let completedCount = 0;
  let inProgressCount = 0;
  let totalQuestionsCount = 0;
  let solvedQuestionsCount = 0;

  const caseProgressSummary = allCases.map(c => {
    const prog = allProgress[c.id] || {};
    const totalQ = c.questions.length;
    let solvedQ = 0;
    if (prog.answeredQuestions) {
      for (const qId of Object.keys(prog.answeredQuestions)) {
        if (prog.answeredQuestions[qId].isCorrect) solvedQ++;
      }
    }

    if (prog.isCompleted) completedCount++;
    else if (prog.status === 'in_progress') inProgressCount++;

    totalQuestionsCount += totalQ;
    solvedQuestionsCount += solvedQ;

    return {
      id: c.id,
      title: c.title,
      difficulty: c.difficulty,
      category: c.category,
      points: c.points,
      currentScore: prog.score || 0,
      isCompleted: !!prog.isCompleted,
      status: prog.status || 'available',
      solvedQuestions: solvedQ,
      totalQuestions: totalQ,
      percentComplete: Math.round((solvedQ / totalQ) * 100)
    };
  });

  // Calculate alerts by severity from telemetry
  const alertsBySeverity = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0
  };

  const eventsOverTimeMap = {};

  for (const evt of allEvents) {
    const sev = evt.Severity || 'Low';
    if (alertsBySeverity[sev] !== undefined) {
      alertsBySeverity[sev]++;
    }

    // Time slice (hour)
    if (evt.TimeGenerated) {
      const hourKey = evt.TimeGenerated.substring(11, 13) + ":00";
      eventsOverTimeMap[hourKey] = (eventsOverTimeMap[hourKey] || 0) + 1;
    }
  }

  const eventsTimeline = Object.entries(eventsOverTimeMap).map(([time, count]) => ({
    time,
    events: count
  })).sort((a, b) => a.time.localeCompare(b.time));

  const severityChartData = [
    { name: 'Critical', value: alertsBySeverity.Critical, color: '#ef4444' },
    { name: 'High', value: alertsBySeverity.High, color: '#f97316' },
    { name: 'Medium', value: alertsBySeverity.Medium, color: '#eab308' },
    { name: 'Low', value: alertsBySeverity.Low, color: '#10b981' }
  ];

  const unlockedFlags = scoringEngine.getUnlockedFlags();

  res.json({
    success: true,
    stats: {
      profile,
      totalChallenges: allCases.length,
      completedChallenges: completedCount,
      inProgressChallenges: inProgressCount,
      availableChallenges: allCases.length - completedCount - inProgressCount,
      totalQuestions: totalQuestionsCount,
      solvedQuestions: solvedQuestionsCount,
      overallProgressPercent: Math.round((solvedQuestionsCount / totalQuestionsCount) * 100),
      totalScore: profile.totalScore,
      maxPossibleScore: profile.maxPossibleScore,
      flagsCaptured: unlockedFlags.length,
      alertsBySeverity,
      severityChartData,
      eventsTimeline,
      casesSummary: caseProgressSummary,
      recentAuditLogs: auditLogs.slice(0, 10),
      recentEvents: allEvents.slice(0, 8)
    }
  });
};
