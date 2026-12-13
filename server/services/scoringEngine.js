/**
 * Scoring & Flag Validation Engine
 * Manages question validation, point scoring, hint deductions,
 * defensive action consequences, and server-side flag revelation.
 */

const storageService = require('./storageService');

// Flags are protected server-side secrets
const FLAGS = {
  case1: "CTF{SOC_CASE_01_SUCCESS}",
  case2: "CTF{SOC_CASE_02_SUCCESS}",
  case3: "CTF{SOC_CASE_03_SUCCESS}",
  case4: "CTF{SOC_CASE_04_SUCCESS}"
};

class ScoringEngine {
  constructor() {
    this.casesConfig = {};
  }

  registerCase(caseId, config) {
    this.casesConfig[caseId] = config;
  }

  getCaseConfig(caseId) {
    return this.casesConfig[caseId] || null;
  }

  /**
   * Validate trainee's answer for an objective
   */
  submitAnswer(caseId, questionId, userAnswer) {
    const config = this.casesConfig[caseId];
    if (!config) {
      return { success: false, error: `Case ${caseId} not found` };
    }

    const question = config.questions.find(q => q.id === questionId);
    if (!question) {
      return { success: false, error: `Question ${questionId} not found` };
    }

    const caseProgress = storageService.getCaseProgress(caseId);
    if (!caseProgress) {
      return { success: false, error: `Case progress for ${caseId} not found` };
    }

    // Check if already answered correctly
    const existing = caseProgress.answeredQuestions[questionId];
    if (existing && existing.isCorrect) {
      return {
        success: true,
        alreadyCompleted: true,
        message: "Question already solved correctly!",
        isCorrect: true,
        pointsAwarded: existing.pointsAwarded,
        explanation: question.explanation
      };
    }

    // Format & normalize user answer
    const cleanedAnswer = String(userAnswer || '').trim().toLowerCase();
    let isCorrect = false;

    if (question.type === 'multiple_choice') {
      isCorrect = cleanedAnswer === question.correctAnswer.toLowerCase();
    } else if (question.type === 'numeric') {
      const numAnswer = parseFloat(cleanedAnswer.replace(/[^0-9.]/g, ''));
      const target = parseFloat(question.correctAnswer);
      const tolerance = question.tolerance || 0;
      isCorrect = Math.abs(numAnswer - target) <= tolerance;
    } else {
      // Text / IP / Hash / Account check
      const accepted = question.acceptedAnswers.map(a => a.toLowerCase().trim());
      isCorrect = accepted.some(a => cleanedAnswer === a || (question.allowSubstring && cleanedAnswer.includes(a)));
    }

    const currentAttempts = (existing ? existing.attempts : 0) + 1;
    const hintsUsed = (existing ? existing.hintsUsed : 0);

    if (isCorrect) {
      // Calculate points
      const hintPenalty = hintsUsed * (question.hintPenalty || 5);
      const attemptPenalty = Math.max(0, (currentAttempts - 1) * 3);
      const pointsEarned = Math.max(5, question.points - hintPenalty - attemptPenalty);

      caseProgress.answeredQuestions[questionId] = {
        answer: userAnswer,
        isCorrect: true,
        attempts: currentAttempts,
        hintsUsed,
        pointsAwarded: pointsEarned
      };

      caseProgress.score = (caseProgress.score || 0) + pointsEarned;
      if (caseProgress.status === 'available') {
        caseProgress.status = 'in_progress';
      }

      storageService.updateCaseProgress(caseId, caseProgress);

      storageService.addAuditLog({
        caseId,
        actionType: "QUESTION_SOLVED",
        description: `Analyst solved Task [${question.title}]: +${pointsEarned} pts.`,
        pointsImpact: pointsEarned
      });

      // Check if all objectives and actions completed
      const completionCheck = this.checkCaseCompletion(caseId);

      return {
        success: true,
        isCorrect: true,
        pointsEarned,
        totalCaseScore: caseProgress.score,
        explanation: question.explanation,
        caseCompleted: completionCheck.isCompleted,
        unlockedFlag: completionCheck.unlockedFlag
      };
    } else {
      // Incorrect answer
      const penalty = 3;
      caseProgress.answeredQuestions[questionId] = {
        answer: userAnswer,
        isCorrect: false,
        attempts: currentAttempts,
        hintsUsed,
        pointsAwarded: 0
      };

      // Slight deduction for wrong attempt (bounded at 0)
      caseProgress.score = Math.max(0, (caseProgress.score || 0) - penalty);
      storageService.updateCaseProgress(caseId, caseProgress);

      storageService.addAuditLog({
        caseId,
        actionType: "INCORRECT_ATTEMPT",
        description: `Analyst incorrect attempt on Task [${question.title}] (-${penalty} pts). Attempt #${currentAttempts}.`,
        pointsImpact: -penalty
      });

      return {
        success: true,
        isCorrect: false,
        message: "Incorrect answer. Review the evidence or use a hint.",
        attempts: currentAttempts,
        penaltyDeducted: penalty,
        totalCaseScore: caseProgress.score
      };
    }
  }

  /**
   * Request hint for an objective
   */
  requestHint(caseId, questionId) {
    const config = this.casesConfig[caseId];
    if (!config) return { success: false, error: "Case not found" };

    const question = config.questions.find(q => q.id === questionId);
    if (!question || !question.hints || question.hints.length === 0) {
      return { success: false, error: "No hints available for this task." };
    }

    const caseProgress = storageService.getCaseProgress(caseId);
    if (!caseProgress.answeredQuestions[questionId]) {
      caseProgress.answeredQuestions[questionId] = {
        attempts: 0,
        hintsUsed: 0,
        isCorrect: false,
        pointsAwarded: 0
      };
    }

    const qState = caseProgress.answeredQuestions[questionId];
    const nextHintIndex = qState.hintsUsed;

    if (nextHintIndex >= question.hints.length) {
      return {
        success: true,
        hint: question.hints[question.hints.length - 1],
        allHintsRevealed: true,
        message: "All hints have already been revealed for this question."
      };
    }

    const penalty = question.hintPenalty || 5;
    qState.hintsUsed += 1;
    caseProgress.score = Math.max(0, (caseProgress.score || 0) - penalty);
    storageService.updateCaseProgress(caseId, caseProgress);

    storageService.addAuditLog({
      caseId,
      actionType: "HINT_REQUESTED",
      description: `Analyst requested hint #${qState.hintsUsed} on Task [${question.title}] (-${penalty} pts).`,
      pointsImpact: -penalty
    });

    return {
      success: true,
      hint: question.hints[nextHintIndex],
      hintsUsed: qState.hintsUsed,
      totalHints: question.hints.length,
      penaltyDeducted: penalty,
      totalCaseScore: caseProgress.score
    };
  }

  /**
   * Execute defensive response action
   */
  executeAction(caseId, actionId, target, rationale) {
    const config = this.casesConfig[caseId];
    if (!config) return { success: false, error: "Case not found" };

    const actionDef = config.availableActions.find(a => a.id === actionId);
    if (!actionDef) return { success: false, error: "Unknown action" };

    const caseProgress = storageService.getCaseProgress(caseId);

    // Check if already taken
    const existingAction = caseProgress.actionsTaken.find(a => a.actionId === actionId && a.target === target);
    if (existingAction) {
      return {
        success: true,
        alreadyExecuted: true,
        message: `Action ${actionDef.name} on ${target || 'target'} already executed.`
      };
    }

    const isAppropriate = actionDef.isAppropriate;
    const pointsImpact = isAppropriate ? (actionDef.pointsReward || 15) : -(actionDef.pointsPenalty || 15);

    caseProgress.score = Math.max(0, (caseProgress.score || 0) + pointsImpact);
    caseProgress.actionsTaken.push({
      actionId,
      actionName: actionDef.name,
      target: target || "N/A",
      rationale: rationale || "Standard incident response protocol",
      timestamp: new Date().toISOString(),
      isAppropriate,
      pointsImpact,
      feedback: actionDef.feedback
    });

    storageService.updateCaseProgress(caseId, caseProgress);

    storageService.addAuditLog({
      caseId,
      actionType: isAppropriate ? "RESPONSE_ACTION_SUCCESS" : "PREMATURE_ACTION",
      description: `Action [${actionDef.name}] executed on ${target || 'system'}. ${isAppropriate ? 'Appropriate containment measure.' : 'Improper or premature action.'}`,
      pointsImpact
    });

    const completionCheck = this.checkCaseCompletion(caseId);

    return {
      success: true,
      actionName: actionDef.name,
      isAppropriate,
      pointsImpact,
      feedback: actionDef.feedback,
      caseCompleted: completionCheck.isCompleted,
      unlockedFlag: completionCheck.unlockedFlag
    };
  }

  /**
   * Check if all case criteria are met to award flag
   */
  checkCaseCompletion(caseId) {
    const config = this.casesConfig[caseId];
    const caseProgress = storageService.getCaseProgress(caseId);
    if (!config || !caseProgress) return { isCompleted: false };

    // 1. All mandatory questions solved
    const allQuestionsSolved = config.questions.every(q => {
      const state = caseProgress.answeredQuestions[q.id];
      return state && state.isCorrect;
    });

    // 2. All required response actions taken
    const requiredActionIds = (config.requiredActions || []);
    const allActionsTaken = requiredActionIds.every(reqId => {
      return caseProgress.actionsTaken.some(a => a.actionId === reqId && a.isAppropriate);
    });

    if (allQuestionsSolved && allActionsTaken) {
      if (!caseProgress.isCompleted) {
        caseProgress.isCompleted = true;
        caseProgress.status = 'completed';
        caseProgress.completedAt = new Date().toISOString();
        caseProgress.flagRevealed = true;
        caseProgress.unlockedFlag = FLAGS[caseId];

        storageService.updateCaseProgress(caseId, caseProgress);

        storageService.addAuditLog({
          caseId,
          actionType: "FLAG_EARNED",
          description: `Analyst successfully solved Case [${config.title}]. Flag unlocked: ${FLAGS[caseId]}`
        });
      }

      return {
        isCompleted: true,
        unlockedFlag: FLAGS[caseId]
      };
    }

    return {
      isCompleted: false,
      unlockedFlag: null
    };
  }

  getUnlockedFlags() {
    const flags = [];
    const allProgress = storageService.getAllCasesProgress();
    for (const [caseId, progress] of Object.entries(allProgress)) {
      if (progress.isCompleted && progress.flagRevealed) {
        const config = this.casesConfig[caseId];
        flags.push({
          caseId,
          caseTitle: config ? config.title : caseId,
          flag: FLAGS[caseId],
          score: progress.score,
          completedAt: progress.completedAt,
          difficulty: config ? config.difficulty : "N/A"
        });
      }
    }
    return flags;
  }
}

module.exports = new ScoringEngine();
