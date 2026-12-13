const fs = require('fs');
const path = require('path');
const scoringEngine = require('./scoringEngine');

const CASES_DIR = path.join(__dirname, '..', 'data', 'cases');
const EVENTS_DIR = path.join(__dirname, '..', 'data', 'events');

class CaseLoader {
  constructor() {
    this.cases = {};
    this.events = {};
    this.loadAll();
  }

  loadAll() {
    const caseFiles = ['case1.json', 'case2.json', 'case3.json', 'case4.json'];
    for (const file of caseFiles) {
      const casePath = path.join(CASES_DIR, file);
      if (fs.existsSync(casePath)) {
        const caseData = JSON.parse(fs.readFileSync(casePath, 'utf8'));
        this.cases[caseData.id] = caseData;
        scoringEngine.registerCase(caseData.id, caseData);
      }
    }

    const eventFiles = ['case1_events.json', 'case2_events.json', 'case3_events.json', 'case4_events.json'];
    for (const file of eventFiles) {
      const eventPath = path.join(EVENTS_DIR, file);
      if (fs.existsSync(eventPath)) {
        const caseId = file.replace('_events.json', '');
        this.events[caseId] = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
      }
    }
  }

  getCase(caseId) {
    return this.cases[caseId] || null;
  }

  getAllCases() {
    return Object.values(this.cases);
  }

  getEvents(caseId) {
    return this.events[caseId] || [];
  }

  getAllEvents() {
    let all = [];
    for (const [caseId, evts] of Object.entries(this.events)) {
      all = all.concat(evts.map(e => ({ ...e, caseId })));
    }
    return all;
  }
}

module.exports = new CaseLoader();
