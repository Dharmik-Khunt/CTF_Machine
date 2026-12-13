const fs = require('fs');
const path = require('path');

const STORAGE_FILE = path.join(__dirname, '..', 'data', 'storage.json');

const INITIAL_STATE = {
  profile: {
    username: "trainee_analyst",
    displayName: "SOC Trainee",
    currentRank: "Tier 1 Triage Analyst",
    totalScore: 0,
    maxPossibleScore: 700,
    startedAt: new Date().toISOString()
  },
  cases: {
    case1: {
      id: "case1",
      status: "available", // available, in_progress, completed
      score: 0,
      maxScore: 100,
      answeredQuestions: {},
      actionsTaken: [],
      evidenceCollected: [],
      notes: "",
      isCompleted: false,
      completedAt: null,
      flagRevealed: false,
      unlockedFlag: null
    },
    case2: {
      id: "case2",
      status: "available",
      score: 0,
      maxScore: 150,
      answeredQuestions: {},
      actionsTaken: [],
      evidenceCollected: [],
      notes: "",
      isCompleted: false,
      completedAt: null,
      flagRevealed: false,
      unlockedFlag: null
    },
    case3: {
      id: "case3",
      status: "available",
      score: 0,
      maxScore: 200,
      answeredQuestions: {},
      actionsTaken: [],
      evidenceCollected: [],
      notes: "",
      isCompleted: false,
      completedAt: null,
      flagRevealed: false,
      unlockedFlag: null
    },
    case4: {
      id: "case4",
      status: "available",
      score: 0,
      maxScore: 250,
      answeredQuestions: {},
      actionsTaken: [],
      evidenceCollected: [],
      notes: "",
      isCompleted: false,
      completedAt: null,
      flagRevealed: false,
      unlockedFlag: null
    }
  },
  auditLog: [],
  queryHistory: []
};

class StorageService {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    try {
      const dataDir = path.dirname(STORAGE_FILE);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      if (fs.existsSync(STORAGE_FILE)) {
        const raw = fs.readFileSync(STORAGE_FILE, 'utf8');
        this.data = JSON.parse(raw);
        // Ensure all required case keys exist
        for (const key of ['case1', 'case2', 'case3', 'case4']) {
          if (!this.data.cases[key]) {
            this.data.cases[key] = JSON.parse(JSON.stringify(INITIAL_STATE.cases[key]));
          }
        }
      } else {
        this.data = JSON.parse(JSON.stringify(INITIAL_STATE));
        this.save();
      }
    } catch (err) {
      console.error('Error initializing storage service:', err);
      this.data = JSON.parse(JSON.stringify(INITIAL_STATE));
    }
  }

  save() {
    try {
      this.recalculateTotalScore();
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('Error saving storage state:', err);
    }
  }

  getProfile() {
    return this.data.profile;
  }

  updateProfile(username, displayName) {
    if (username) this.data.profile.username = username.trim();
    if (displayName) this.data.profile.displayName = displayName.trim();
    this.save();
    return this.data.profile;
  }

  getAllCasesProgress() {
    // Return sanitized case progress without internal hidden keys
    return this.data.cases;
  }

  getCaseProgress(caseId) {
    if (!this.data.cases[caseId]) {
      return null;
    }
    return this.data.cases[caseId];
  }

  updateCaseProgress(caseId, updates) {
    if (!this.data.cases[caseId]) return null;
    Object.assign(this.data.cases[caseId], updates);
    this.save();
    return this.data.cases[caseId];
  }

  addAuditLog(entry) {
    const logItem = {
      id: 'audit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toISOString(),
      ...entry
    };
    this.data.auditLog.unshift(logItem);
    // keep last 200 logs
    if (this.data.auditLog.length > 200) {
      this.data.auditLog.pop();
    }
    this.save();
    return logItem;
  }

  getAuditLog(caseId = null) {
    if (!caseId) return this.data.auditLog;
    return this.data.auditLog.filter(l => l.caseId === caseId);
  }

  addQueryHistory(entry) {
    this.data.queryHistory.unshift({
      timestamp: new Date().toISOString(),
      ...entry
    });
    if (this.data.queryHistory.length > 100) {
      this.data.queryHistory.pop();
    }
    this.save();
  }

  recalculateTotalScore() {
    let total = 0;
    for (const c of Object.values(this.data.cases)) {
      total += Math.max(0, c.score || 0);
    }
    this.data.profile.totalScore = total;

    // Calculate rank based on total score
    if (total >= 650) {
      this.data.profile.currentRank = "Principal Incident Commander (Tier 3)";
    } else if (total >= 450) {
      this.data.profile.currentRank = "Senior Incident Handler (Tier 2)";
    } else if (total >= 250) {
      this.data.profile.currentRank = "SOC Security Analyst II";
    } else if (total >= 100) {
      this.data.profile.currentRank = "Tier 1 Triage Analyst";
    } else {
      this.data.profile.currentRank = "Junior SOC Apprentice";
    }
  }

  resetCase(caseId) {
    if (INITIAL_STATE.cases[caseId]) {
      this.data.cases[caseId] = JSON.parse(JSON.stringify(INITIAL_STATE.cases[caseId]));
      this.addAuditLog({
        caseId,
        actionType: "CASE_RESET",
        description: `Case ${caseId} was reset to initial state.`
      });
      this.save();
      return true;
    }
    return false;
  }

  resetAll() {
    const currentUsername = this.data.profile.username;
    const currentDisplayName = this.data.profile.displayName;
    this.data = JSON.parse(JSON.stringify(INITIAL_STATE));
    this.data.profile.username = currentUsername;
    this.data.profile.displayName = currentDisplayName;
    this.addAuditLog({
      actionType: "FULL_LAB_RESET",
      description: "Entire lab progress and scores were reset."
    });
    this.save();
    return true;
  }
}

module.exports = new StorageService();
