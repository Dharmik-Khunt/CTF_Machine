import React, { useState } from 'react';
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
  Send,
  HelpCircle,
  FileText
} from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function ResponseActionCenter({
  caseId,
  availableActions = [],
  actionsTaken = [],
  onActionExecuted = () => {}
}) {
  const { notify } = useLab();
  const [selectedAction, setSelectedAction] = useState(null);
  const [targetInput, setTargetInput] = useState('');
  const [rationaleInput, setRationaleInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  const getActionIcon = (actionId) => {
    if (actionId.includes('isolate')) return <Lock className="w-4 h-4 text-cyan-400" />;
    if (actionId.includes('disable') || actionId.includes('account')) return <Ban className="w-4 h-4 text-amber-400" />;
    if (actionId.includes('block')) return <XOctagon className="w-4 h-4 text-rose-400" />;
    if (actionId.includes('preserve') || actionId.includes('evidence') || actionId.includes('backup')) return <FileCheck className="w-4 h-4 text-emerald-400" />;
    if (actionId.includes('quarantine') || actionId.includes('revoke')) return <RefreshCw className="w-4 h-4 text-indigo-400" />;
    return <ShieldAlert className="w-4 h-4 text-cyan-400" />;
  };

  const handleOpenModal = (action) => {
    setSelectedAction(action);
    setTargetInput('');
    setRationaleInput('');
  };

  const handleConfirmAction = async () => {
    if (!selectedAction) return;

    setIsExecuting(true);
    try {
      const res = await api.executeAction(
        caseId,
        selectedAction.id,
        targetInput || 'Selected entity',
        rationaleInput || 'Standard defensive incident containment'
      );

      if (res.isAppropriate) {
        notify(`Action executed: ${res.actionName}. ${res.feedback}`, 'success');
      } else {
        notify(`Premature/inappropriate action taken! ${res.feedback}`, 'warning');
      }

      setSelectedAction(null);
      onActionExecuted();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Simulated Incident Response &amp; Containment Playbook
          </h3>
        </div>
        <span className="text-xs font-mono text-cyan-400">
          {actionsTaken.length} Actions Executed
        </span>
      </div>

      {/* Available Defensive Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {availableActions.map((action) => {
          const alreadyTaken = actionsTaken.some(a => a.actionId === action.id);

          return (
            <div
              key={action.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                alreadyTaken
                  ? 'bg-slate-900/40 border-slate-800 opacity-60'
                  : 'bg-slate-900 border-slate-800 hover:border-cyan-500/50 shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    {getActionIcon(action.id)}
                  </div>
                  <h4 className="text-xs font-bold text-slate-200">
                    {action.name}
                  </h4>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between">
                {alreadyTaken ? (
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Executed</span>
                  </span>
                ) : (
                  <button
                    onClick={() => handleOpenModal(action)}
                    className="w-full py-1.5 px-3 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Execute Action</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Confirmation Modal */}
      {selectedAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="p-2 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-400">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">
                  Confirm Incident Response Action
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {selectedAction.name}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Target Entity (IP / Hostname / Account):
                </label>
                <input
                  type="text"
                  placeholder="e.g. WKST-FIN-03 or 185.220.101.5"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-750 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Operational Justification &amp; Rationale:
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief explanation of why this containment step is being taken..."
                  value={rationaleInput}
                  onChange={(e) => setRationaleInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-750 rounded-lg p-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="p-3 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-mono">
              Note: Every action taken is permanently logged to the SOC Audit Trail and will impact the investigation evaluation.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedAction(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={isExecuting}
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-mono shadow-md transition-colors disabled:opacity-50"
              >
                {isExecuting ? 'Executing...' : 'Authorize Action'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Log of Taken Actions */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <span>Incident Audit Trail — Actions History</span>
        </h4>

        {actionsTaken.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-xs font-mono">
            No defensive actions taken yet for this case.
          </div>
        ) : (
          <div className="space-y-2.5">
            {actionsTaken.map((act, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border text-xs font-mono flex items-start justify-between gap-3 ${
                  act.isAppropriate
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                    : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 font-bold">
                    {act.isAppropriate ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span>{act.actionName}</span>
                    <span className="text-slate-400 font-normal">[{act.target}]</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1 pl-6">
                    {act.feedback}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    act.pointsImpact >= 0 ? 'text-emerald-400 bg-emerald-950 border border-emerald-500/30' : 'text-rose-400 bg-rose-950 border border-rose-500/30'
                  }`}>
                    {act.pointsImpact >= 0 ? `+${act.pointsImpact}` : act.pointsImpact} pts
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">
                    {act.timestamp ? act.timestamp.slice(11, 19) + ' UTC' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
