const API_BASE = '/api';

async function fetchJson(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json();
  if (!res.ok && !data.success) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth & Profile
  getProfile: () => fetchJson('/auth/profile'),
  login: (username, displayName) => fetchJson('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, displayName })
  }),

  // Dashboard
  getDashboardStats: () => fetchJson('/dashboard/stats'),

  // Cases
  getCases: () => fetchJson('/cases'),
  getCaseById: (caseId) => fetchJson(`/cases/${caseId}`),
  getCaseEvents: (caseId) => fetchJson(`/cases/${caseId}/events`),
  queryCaseEvents: (caseId, query) => fetchJson(`/cases/${caseId}/query`, {
    method: 'POST',
    body: JSON.stringify({ query })
  }),

  // Investigation & Scoring
  submitAnswer: (caseId, questionId, answer) => fetchJson(`/cases/${caseId}/answer`, {
    method: 'POST',
    body: JSON.stringify({ questionId, answer })
  }),
  requestHint: (caseId, questionId) => fetchJson(`/cases/${caseId}/hint`, {
    method: 'POST',
    body: JSON.stringify({ questionId })
  }),
  executeAction: (caseId, actionId, target, rationale) => fetchJson(`/cases/${caseId}/action`, {
    method: 'POST',
    body: JSON.stringify({ actionId, target, rationale })
  }),
  addEvidence: (caseId, evidenceItem) => fetchJson(`/cases/${caseId}/evidence`, {
    method: 'POST',
    body: JSON.stringify({ evidenceItem })
  }),
  removeEvidence: (caseId, evidenceId) => fetchJson(`/cases/${caseId}/evidence`, {
    method: 'DELETE',
    body: JSON.stringify({ evidenceId })
  }),
  updateNotes: (caseId, notes) => fetchJson(`/cases/${caseId}/notes`, {
    method: 'POST',
    body: JSON.stringify({ notes })
  }),

  // Flags
  getFlags: () => fetchJson('/flags'),

  // Report
  getFinalReport: () => fetchJson('/report'),

  // Glossary
  getGlossary: () => fetchJson('/glossary'),

  // Instructor
  getInstructorOverview: () => fetchJson('/instructor/overview'),
  resetCase: (caseId) => fetchJson(`/instructor/reset-case/${caseId}`, { method: 'POST' }),
  resetAll: () => fetchJson('/instructor/reset-all', { method: 'POST' })
};
