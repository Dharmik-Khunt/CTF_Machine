import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Lock,
  Ban,
  Radio,
  FileCheck,
  RefreshCw,
  XOctagon,
  CheckCircle2,
  AlertTriangle,
  History,
  FolderOpen
} from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';
import ResponseActionCenter from '../components/ResponseActionCenter';

export default function IncidentResponsePage() {
  const { notify } = useLab();
  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState('case1');
  const [activeCaseData, setActiveCaseData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getCases();
        if (res.success) {
          setCases(res.cases);
          if (res.cases.length > 0 && !selectedCaseId) {
            setSelectedCaseId(res.cases[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedCaseId]);

  useEffect(() => {
    if (selectedCaseId) {
      api.getCaseById(selectedCaseId).then(res => {
        if (res.success) setActiveCaseData(res.case);
      }).catch(console.error);
    }
  }, [selectedCaseId]);

  const refreshCurrentCase = () => {
    if (selectedCaseId) {
      api.getCaseById(selectedCaseId).then(res => {
        if (res.success) setActiveCaseData(res.case);
      }).catch(console.error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>INCIDENT RESPONSE CENTER &amp; CONTAINMENT PLAYBOOKS</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100">
            Defensive Playbook Actions
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-mono">
            Execute simulated tactical containment actions (endpoint isolation, credential revocation, border IP blocks, evidence preservation). Actions directly affect case progress and audit scores.
          </p>
        </div>

        {/* Case Selector Dropdown */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400">Target Incident:</span>
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="bg-slate-900 border border-slate-750 rounded-lg px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeCaseData ? (
        <ResponseActionCenter
          caseId={selectedCaseId}
          availableActions={activeCaseData.availableActions}
          actionsTaken={activeCaseData.progress?.actionsTaken || []}
          onActionExecuted={refreshCurrentCase}
        />
      ) : (
        <div className="py-12 text-center text-slate-500 font-mono text-xs">
          Select an incident case to load the active defensive playbook.
        </div>
      )}
    </div>
  );
}
