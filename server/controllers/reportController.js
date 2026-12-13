const caseLoader = require('../services/caseLoader');
const storageService = require('../services/storageService');

exports.getFinalReport = (req, res) => {
  const profile = storageService.getProfile();
  const allCases = caseLoader.getAllCases();
  const allProgress = storageService.getAllCasesProgress();
  const auditLogs = storageService.getAuditLog();

  const caseReports = allCases.map(c => {
    const prog = allProgress[c.id] || {};
    return {
      id: c.id,
      title: c.title,
      difficulty: c.difficulty,
      category: c.category,
      pointsMax: c.points,
      scoreAchieved: prog.score || 0,
      isCompleted: !!prog.isCompleted,
      completedAt: prog.completedAt || null,
      scenario: c.scenario,
      mitreMapping: c.mitreMapping,
      actionsTaken: prog.actionsTaken || [],
      evidenceCollected: prog.evidenceCollected || [],
      notes: prog.notes || "No notes documented.",
      postInvestigationExplanation: c.postInvestigationExplanation,
      answeredQuestionsCount: Object.values(prog.answeredQuestions || {}).filter(q => q.isCorrect).length,
      totalQuestionsCount: c.questions.length
    };
  });

  const completedCount = caseReports.filter(c => c.isCompleted).length;

  res.json({
    success: true,
    report: {
      generatedAt: new Date().toISOString(),
      analyst: profile.displayName || profile.username,
      analystUsername: profile.username,
      currentRank: profile.currentRank,
      totalScore: profile.totalScore,
      maxPossibleScore: profile.maxPossibleScore,
      completedCasesCount: completedCount,
      totalCasesCount: allCases.length,
      executiveSummary: `This Incident Response Assessment Report documents the findings, containment measures, and forensic evidence compiled by ${profile.displayName} (${profile.username}) across simulated enterprise incidents. The analyst investigated identity compromise, phishing with memory injection, data exfiltration, and lateral ransomware propagation, executing appropriate containment while preserving forensic evidence.`,
      cases: caseReports,
      auditTrailSummary: auditLogs.slice(0, 30)
    }
  });
};
