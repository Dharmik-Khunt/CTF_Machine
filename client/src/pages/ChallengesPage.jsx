import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  ShieldAlert,
  Flame,
  Clock,
  Play,
  CheckCircle2,
  Lock,
  ArrowRight,
  BookOpen,
  Target
} from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function ChallengesPage() {
  const { setActiveCaseId } = useLab();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewCase, setPreviewCase] = useState(null);

  useEffect(() => {
    async function loadCases() {
      try {
        const res = await api.getCases();
        if (res.success) {
          setCases(res.cases);
        }
      } catch (err) {
        console.error('Error loading cases:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCases();
  }, []);

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Beginner':
        return 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300';
      case 'Intermediate':
        return 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300';
      case 'Advanced':
        return 'bg-amber-950/80 border-amber-500/40 text-amber-300';
      case 'Expert':
        return 'bg-rose-950/80 border-rose-500/40 text-rose-300';
      default:
        return 'bg-slate-900 border-slate-700 text-slate-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-slate-400 font-mono text-xs">
        <Terminal className="w-5 h-5 text-cyan-400 animate-spin mr-2" />
        <span>Loading CTF Challenge Center...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Terminal className="w-4 h-4" />
            <span>BLUE TEAM INCIDENT RESPONSE CHALLENGE SUITE</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100">
            CTF Challenge Center
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-mono">
            Select an incident scenario to inspect SIEM telemetry, formulate investigative hypotheses, execute safe KQL queries, answer triage questions, and enact containment playbooks to uncover completion flags.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Total Points: <strong className="text-amber-400">700</strong>
          </div>
          <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Available Cases: <strong className="text-cyan-400">{cases.length}</strong>
          </div>
        </div>
      </div>

      {/* Case Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cases.map((c, idx) => (
          <div
            key={c.id}
            className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-6 shadow-xl flex flex-col justify-between transition-all group"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-mono font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30">
                  CASE #{idx + 1}
                </span>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${getDifficultyBadge(c.difficulty)}`}>
                    {c.difficulty}
                  </span>
                  <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                    c.isCompleted
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      : c.status === 'in_progress'
                      ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}>
                    {c.isCompleted ? 'Completed' : c.status === 'in_progress' ? 'In Progress' : 'Available'}
                  </span>
                </div>
              </div>

              {/* Title & Category */}
              <h2 className="text-base font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                {c.title}
              </h2>
              <div className="text-xs text-cyan-400 font-mono mt-1 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                <span>{c.category}</span>
              </div>

              {/* Scenario Excerpt */}
              <p className="text-xs text-slate-300 mt-3 leading-relaxed line-clamp-3">
                {c.scenario}
              </p>

              {/* Key Metadata Pill Row */}
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-800/80 text-xs font-mono text-slate-400">
                <div className="flex items-center gap-1 text-amber-400 font-semibold">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{c.points} Points</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{c.estimatedTime || '30 mins'}</span>
                </div>
                {c.score > 0 && (
                  <div className="text-emerald-400 font-bold ml-auto">
                    Score: {c.score} / {c.points}
                  </div>
                )}
              </div>
            </div>

            {/* Launch / Briefing CTA */}
            <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                onClick={() => setPreviewCase(c)}
                className="px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-slate-100 text-xs font-mono transition-colors flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Read Briefing</span>
              </button>

              <Link
                to={`/investigation/${c.id}`}
                onClick={() => setActiveCaseId(c.id)}
                className="flex-1 py-2 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono text-xs shadow-md shadow-cyan-950 flex items-center justify-center gap-2 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{c.isCompleted ? 'Review Workspace' : c.status === 'in_progress' ? 'Resume Investigation' : 'Start Investigation'}</span>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Case Briefing Preview Modal */}
      {previewCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-750 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300 uppercase">
                  {previewCase.difficulty} • {previewCase.category}
                </span>
                <h3 className="text-lg font-bold text-slate-100 mt-1">
                  {previewCase.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewCase(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-mono px-2 py-1 rounded bg-slate-800"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-300 font-mono">
              <div>
                <strong className="text-cyan-400 uppercase text-[11px] block mb-1">
                  Operational Scenario:
                </strong>
                <p className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                  {previewCase.scenario}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase">Available Score</div>
                  <div className="text-amber-400 font-bold text-sm mt-0.5">{previewCase.points} Points</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase">Estimated Investigation Time</div>
                  <div className="text-slate-200 font-bold text-sm mt-0.5">{previewCase.estimatedTime}</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                onClick={() => setPreviewCase(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono"
              >
                Back to Center
              </button>
              <Link
                to={`/investigation/${previewCase.id}`}
                onClick={() => {
                  setActiveCaseId(previewCase.id);
                  setPreviewCase(null);
                }}
                className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono text-xs shadow-lg flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Workspace</span>
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
