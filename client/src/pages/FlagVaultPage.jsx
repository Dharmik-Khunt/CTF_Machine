import React, { useState, useEffect } from 'react';
import { Award, Lock, CheckCircle2, Copy, Check, ShieldCheck, Flame, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function FlagVaultPage() {
  const { notify } = useLab();
  const [vaultData, setVaultData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedFlag, setCopiedFlag] = useState(null);

  useEffect(() => {
    async function loadFlags() {
      try {
        const res = await api.getFlags();
        if (res.success) {
          setVaultData(res);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadFlags();
  }, []);

  const handleCopy = (flagText, id) => {
    navigator.clipboard.writeText(flagText);
    setCopiedFlag(id);
    notify('Flag copied to clipboard!', 'success');
    setTimeout(() => setCopiedFlag(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-slate-400 font-mono text-xs">
        <Award className="w-5 h-5 text-cyan-400 animate-spin mr-2" />
        <span>Accessing Encrypted Flag Vault...</span>
      </div>
    );
  }

  const flagsList = vaultData?.flags || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Award className="w-4 h-4" />
            <span>BLUE TEAM PROOF-OF-WORK VERIFICATION</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100">
            CTF Flag Vault
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-mono">
            Flags are cryptographically unlocked and issued by the challenge validation engine only when an analyst correctly solves all investigation objectives and enforces proper containment actions.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
            Captured: <strong className="text-cyan-400">{vaultData?.totalCaptured}</strong> / {vaultData?.totalFlags}
          </div>
        </div>
      </div>

      {/* Flag Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {flagsList.map((item) => {
          const isUnlocked = item.isUnlocked;

          return (
            <div
              key={item.caseId}
              className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                isUnlocked
                  ? 'bg-slate-900 border-emerald-500/50 shadow-xl shadow-emerald-950/20 glow-emerald'
                  : 'bg-slate-900/60 border-slate-800 shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                    {item.caseId}
                  </span>
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                    isUnlocked
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-950 text-slate-500 border-slate-800'
                  }`}>
                    {isUnlocked ? 'FLAG UNLOCKED' : 'LOCKED'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100">
                  {item.caseTitle}
                </h3>
                <div className="text-[11px] text-cyan-400 font-mono mt-0.5">
                  {item.category} • {item.difficulty}
                </div>

                {/* Flag Display Field */}
                <div className="mt-4 p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs">
                  <div className="text-[10px] text-slate-500 uppercase mb-1">CTF COMPLETION FLAG</div>
                  {isUnlocked ? (
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-emerald-300 font-bold select-all text-xs sm:text-sm">
                        {item.flag}
                      </code>
                      <button
                        onClick={() => handleCopy(item.flag, item.caseId)}
                        className="p-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 transition-colors"
                        title="Copy flag"
                      >
                        {copiedFlag === item.caseId ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ) : (
                    <div className="text-slate-500 flex items-center gap-2 italic">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Locked — Satisfy all investigation objectives and response actions</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Score Awarded: {item.scoreAwarded} / {item.points}</span>
                </div>

                {isUnlocked ? (
                  <span className="text-[11px] text-slate-400">
                    Unlocked: {item.completedAt ? item.completedAt.slice(0, 10) : 'Recent'}
                  </span>
                ) : (
                  <Link
                    to={`/investigation/${item.caseId}`}
                    className="text-cyan-400 hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <span>Investigate</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
