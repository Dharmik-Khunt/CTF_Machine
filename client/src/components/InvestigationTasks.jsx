import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Send,
  Lightbulb,
  Award,
  ChevronRight,
  Flame,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function InvestigationTasks({
  caseId,
  questions = [],
  onQuestionAnswered = () => {}
}) {
  const { notify } = useLab();
  const [answers, setAnswers] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [hintModals, setHintModals] = useState({});
  const [activeHintData, setActiveHintData] = useState({});

  const handleInputChange = (qId, val) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const handleSubmit = async (qId) => {
    const answer = answers[qId];
    if (answer === undefined || answer === '') {
      notify('Please enter or select an answer before submitting.', 'warning');
      return;
    }

    setSubmittingId(qId);
    try {
      const res = await api.submitAnswer(caseId, qId, answer);
      if (res.isCorrect) {
        notify(`Correct! +${res.pointsEarned} points awarded.`, 'success');
        onQuestionAnswered();
      } else {
        notify(`Incorrect answer. (-${res.penaltyDeducted || 3} pts). Review telemetry or request a hint.`, 'error');
        onQuestionAnswered();
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleRequestHint = async (qId) => {
    try {
      const res = await api.requestHint(caseId, qId);
      if (res.success) {
        setActiveHintData(prev => ({
          ...prev,
          [qId]: {
            hint: res.hint,
            hintsUsed: res.hintsUsed,
            totalHints: res.totalHints
          }
        }));
        notify(`Hint revealed (-${res.penaltyDeducted} pts).`, 'info');
        onQuestionAnswered();
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Investigation Objectives &amp; Triage Tasks
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {questions.filter(q => q.isSolved).length} of {questions.length} Solved
        </span>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const isSolved = q.isSolved;
          const currentInput = answers[q.id] !== undefined ? answers[q.id] : (q.userAnswer || '');
          const hintInfo = activeHintData[q.id];

          return (
            <div
              key={q.id}
              className={`p-5 rounded-xl border transition-all ${
                isSolved
                  ? 'bg-emerald-950/20 border-emerald-500/40 shadow-sm shadow-emerald-950/20'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                    isSolved ? 'bg-emerald-900 text-emerald-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <h4 className="text-sm font-bold text-slate-200">
                    {q.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-amber-400 px-2 py-0.5 rounded bg-slate-950 border border-slate-800 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-amber-500" />
                    <span>{q.points} pts</span>
                  </span>
                  {isSolved && (
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Solved (+{q.pointsAwarded})</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Prompt Description */}
              <p className="text-xs text-slate-300 mb-4 leading-relaxed pl-8">
                {q.prompt}
              </p>

              {/* Input Area */}
              <div className="pl-8 space-y-3">
                {isSolved ? (
                  /* Display Solved State */
                  <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs font-mono space-y-2">
                    <div className="text-emerald-300 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Recorded Answer: {q.userAnswer}</span>
                    </div>
                    {q.explanation && (
                      <div className="text-slate-300 text-[11px] leading-relaxed pt-1 border-t border-emerald-500/20">
                        <strong className="text-emerald-400">Analyst Debrief: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Active Input / Selection */
                  <div>
                    {q.type === 'multiple_choice' ? (
                      <div className="space-y-2 mb-3">
                        {q.options.map((opt, oIdx) => (
                          <label
                            key={oIdx}
                            className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                              currentInput === opt
                                ? 'bg-cyan-950/50 border-cyan-500 text-cyan-200'
                                : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              value={opt}
                              checked={currentInput === opt}
                              onChange={() => handleInputChange(q.id, opt)}
                              className="text-cyan-500 focus:ring-0"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mb-3">
                        <input
                          type={q.type === 'numeric' ? 'number' : 'text'}
                          step="any"
                          placeholder={q.type === 'numeric' ? "Enter numerical value..." : "Enter identification string, IP, or account..."}
                          value={currentInput}
                          onChange={(e) => handleInputChange(q.id, e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSubmit(q.id)}
                          className="bg-slate-950 border border-slate-750 focus:border-cyan-500 text-slate-200 px-3 py-2 rounded-lg text-xs font-mono flex-1 focus:outline-none"
                        />
                      </div>
                    )}

                    {/* Actions Row: Submit & Hint */}
                    <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSubmit(q.id)}
                          disabled={submittingId === q.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-md transition-colors disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{submittingId === q.id ? 'Validating...' : 'Submit Answer'}</span>
                        </button>

                        <button
                          onClick={() => handleRequestHint(q.id)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-amber-950/40 text-amber-300 hover:text-amber-200 border border-slate-800 hover:border-amber-500/40 text-xs font-mono transition-colors"
                        >
                          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                          <span>Request Hint (-{q.hintPenalty || 5} pts)</span>
                        </button>
                      </div>

                      {q.attempts > 0 && (
                        <span className="text-[11px] font-mono text-slate-500">
                          Attempts: {q.attempts}
                        </span>
                      )}
                    </div>

                    {/* Active Hint Output */}
                    {hintInfo && (
                      <div className="mt-3 p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 text-xs font-mono text-amber-200 animate-fadeIn flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong>Hint #{hintInfo.hintsUsed}: </strong>
                          {hintInfo.hint}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
