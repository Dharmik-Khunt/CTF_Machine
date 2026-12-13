import React, { useState, useEffect } from 'react';
import { Settings, RotateCcw, Eye, Key, Database, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function InstructorPage() {
  const { notify, fetchProfile } = useLab();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCaseTab, setSelectedCaseTab] = useState('case1');

  const loadInstructorData = async () => {
    try {
      const res = await api.getInstructorOverview();
      if (res.success) {
        setData(res.instructorData);
      }
    } catch (err) {
      console.error(err);
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstructorData();
  }, []);

  const handleResetCase = async (caseId) => {
    if (!window.confirm(`Are you sure you want to reset all trainee progress and scores for ${caseId.toUpperCase()}?`)) {
      return;
    }
    try {
      const res = await api.resetCase(caseId);
      if (res.success) {
        notify(res.message, 'success');
        loadInstructorData();
        fetchProfile();
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleResetAll = async () => {
    if (!window.confirm('WARNING: Are you sure you want to reset ALL 4 CASES, player scores, flags, and audit logs?')) {
      return;
    }
    try {
      const res = await api.resetAll();
      if (res.success) {
        notify(res.message, 'success');
        loadInstructorData();
        fetchProfile();
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-slate-400 font-mono text-xs">
        <Settings className="w-5 h-5 text-cyan-400 animate-spin mr-2" />
        <span>Loading Instructor Command Suite...</span>
      </div>
    );
  }

  const masterKeys = data?.caseMasterKeys || [];
  const activeCaseKey = masterKeys.find(c => c.id === selectedCaseTab) || masterKeys[0];
  const activeProgress = data?.casesProgress?.[selectedCaseTab];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-rose-400 mb-1">
            <Settings className="w-4 h-4" />
            <span>INSTRUCTOR &amp; EVALUATOR COMMAND CENTER</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100">
            Instructor Oversight &amp; Lab Management
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-mono">
            Locally inspect simulated dataset properties, review expected forensic findings and answer keys, monitor trainee progress, and perform clean environment resets.
          </p>
        </div>

        {/* Global Reset Button */}
        <button
          onClick={handleResetAll}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-bold font-mono text-xs shadow-md transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset All Lab Progress</span>
        </button>
      </div>

      {/* Trainee Overview Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
        <div>
          <div className="text-slate-500 text-[10px] uppercase">Active Trainee Callsign</div>
          <div className="text-cyan-300 font-bold text-sm mt-0.5">{data?.profile?.username}</div>
        </div>
        <div>
          <div className="text-slate-500 text-[10px] uppercase">Display Name</div>
          <div className="text-slate-200 font-bold text-sm mt-0.5">{data?.profile?.displayName}</div>
        </div>
        <div>
          <div className="text-slate-500 text-[10px] uppercase">Current Total Score</div>
          <div className="text-amber-400 font-bold text-sm mt-0.5">{data?.profile?.totalScore} / 700 pts</div>
        </div>
        <div>
          <div className="text-slate-500 text-[10px] uppercase">Assigned Rank Tier</div>
          <div className="text-emerald-400 font-bold text-sm mt-0.5">{data?.profile?.currentRank}</div>
        </div>
      </div>

      {/* Case Tabs for Answer Key Review */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 overflow-x-auto">
            {masterKeys.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCaseTab(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                  selectedCaseTab === c.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800'
                }`}
              >
                {c.id.toUpperCase()}: {c.title.split(':')[1] || c.title}
              </button>
            ))}
          </div>

          {activeCaseKey && (
            <button
              onClick={() => handleResetCase(activeCaseKey.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-750 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 text-xs font-mono transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset {activeCaseKey.id.toUpperCase()}</span>
            </button>
          )}
        </div>

        {/* Selected Case Master Key & Telemetry Overview */}
        {activeCaseKey && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-2 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300 uppercase">
                  {activeCaseKey.difficulty} • {activeCaseKey.points} Points Available
                </span>
                <h2 className="text-base font-bold text-slate-100 mt-1">
                  {activeCaseKey.title}
                </h2>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  Simulated Event Dataset Size: <strong className="text-cyan-400">{activeCaseKey.eventsCount} records</strong>
                </div>
              </div>

              <div className="font-mono text-xs text-right">
                <span className="text-slate-500 text-[10px] uppercase block">Trainee Progress</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                  activeProgress?.isCompleted
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}>
                  {activeProgress?.isCompleted ? 'Solved & Flag Revealed' : activeProgress?.status || 'Available'}
                </span>
                <div className="text-amber-400 font-bold mt-1">
                  Trainee Score: {activeProgress?.score || 0} / {activeCaseKey.points}
                </div>
              </div>
            </div>

            {/* Answer Keys & Objectives Grid */}
            <div className="space-y-3 font-mono text-xs">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-4 h-4" />
                <span>Expected Investigation Solutions &amp; Answer Key</span>
              </h3>

              <div className="space-y-3">
                {activeCaseKey.questionsKey?.map((q, qIdx) => {
                  const traineeAns = activeProgress?.answeredQuestions?.[q.id];

                  return (
                    <div
                      key={q.id}
                      className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200">
                          Task {qIdx + 1}: {q.title}
                        </span>
                        <span className="text-[11px] text-amber-400 font-bold">
                          {q.points} pts
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-400">{q.prompt}</p>

                      <div className="p-2 rounded bg-slate-900 border border-slate-850 text-xs flex items-center justify-between">
                        <div>
                          <span className="text-slate-500">Correct Answer: </span>
                          <strong className="text-emerald-400">
                            {q.correctAnswer || (q.acceptedAnswers && q.acceptedAnswers.join(' OR '))}
                          </strong>
                        </div>

                        {traineeAns && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            traineeAns.isCorrect ? 'text-emerald-300 bg-emerald-950' : 'text-rose-300 bg-rose-950'
                          }`}>
                            Trainee: "{traineeAns.answer}" ({traineeAns.isCorrect ? 'CORRECT' : 'WRONG'})
                          </span>
                        )}
                      </div>

                      <div className="text-[10px] text-slate-400 italic">
                        Explanation: {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Required Containment Actions */}
            <div className="space-y-2 font-mono text-xs pt-4 border-t border-slate-800">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Required Defensive Actions Configuration</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeCaseKey.availableActions?.map((act) => (
                  <div
                    key={act.id}
                    className={`p-2.5 rounded border text-[11px] ${
                      act.isAppropriate
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                        : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                    }`}
                  >
                    <div className="font-bold">{act.name}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">
                      {act.isAppropriate ? `Appropriate (+${act.pointsReward || 15} pts)` : `Premature/Inappropriate (-${act.pointsPenalty || 15} pts)`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
