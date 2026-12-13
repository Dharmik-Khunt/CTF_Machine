const scoringEngine = require('../services/scoringEngine');
const storageService = require('../services/storageService');
const caseLoader = require('../services/caseLoader');

exports.getFlags = (req, res) => {
  const flags = scoringEngine.getUnlockedFlags();
  const allCases = caseLoader.getAllCases();
  const allProgress = storageService.getAllCasesProgress();

  const vault = allCases.map(c => {
    const prog = allProgress[c.id];
    const isUnlocked = prog && prog.isCompleted && prog.flagRevealed;

    return {
      caseId: c.id,
      caseTitle: c.title,
      difficulty: c.difficulty,
      category: c.category,
      points: c.points,
      isUnlocked: !!isUnlocked,
      flag: isUnlocked ? prog.unlockedFlag : "LOCKED — Complete all investigation tasks and containment actions",
      completedAt: isUnlocked ? prog.completedAt : null,
      scoreAwarded: prog ? prog.score : 0
    };
  });

  res.json({
    success: true,
    totalCaptured: flags.length,
    totalFlags: allCases.length,
    flags: vault
  });
};
