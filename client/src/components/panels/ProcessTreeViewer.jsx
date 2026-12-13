import React from 'react';
import { GitFork, Terminal, AlertTriangle, ShieldAlert, Cpu } from 'lucide-react';

function ProcessNode({ node, level = 0 }) {
  const isMalicious = node.status === 'malicious' || node.status === 'critical';
  const isSuspicious = node.status === 'suspicious';

  return (
    <div className={`space-y-2 ${level > 0 ? 'ml-6 pl-4 border-l-2 border-slate-800' : ''}`}>
      <div className={`p-3 rounded-lg border font-mono text-xs transition-all ${
        node.status === 'critical'
          ? 'bg-rose-950/40 border-rose-500/60 shadow-sm shadow-rose-950'
          : isMalicious
          ? 'bg-rose-950/20 border-rose-500/40'
          : isSuspicious
          ? 'bg-amber-950/20 border-amber-500/40'
          : 'bg-slate-950/60 border-slate-800'
      }`}>
        <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
          <div className="flex items-center gap-2">
            <Cpu className={`w-3.5 h-3.5 ${
              isMalicious ? 'text-rose-400' : isSuspicious ? 'text-amber-400' : 'text-slate-400'
            }`} />
            <span className="font-bold text-slate-100">{node.name}</span>
          </div>
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
            node.status === 'critical'
              ? 'bg-rose-950 text-rose-300 border-rose-500/50'
              : isMalicious
              ? 'bg-rose-950 text-rose-300 border-rose-500/40'
              : isSuspicious
              ? 'bg-amber-950 text-amber-300 border-amber-500/40'
              : 'bg-slate-900 text-slate-400 border-slate-800'
          }`}>
            {node.status}
          </span>
        </div>

        {node.command && (
          <div className="text-[11px] text-slate-400 truncate mt-1 bg-slate-900/80 p-1.5 rounded border border-slate-850">
            <code>&gt; {node.command}</code>
          </div>
        )}

        {node.decoded && (
          <div className="mt-1.5 text-[11px] text-emerald-400 bg-slate-950 p-1.5 rounded border border-emerald-500/30">
            <strong className="text-emerald-300">Decoded Command: </strong>
            <code>{node.decoded}</code>
          </div>
        )}
      </div>

      {node.children && node.children.length > 0 && (
        <div className="space-y-2 mt-2">
          {node.children.map((child, idx) => (
            <ProcessNode key={idx} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProcessTreeViewer({ processTree }) {
  if (!processTree) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <GitFork className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Endpoint Process Lineage Execution Tree
          </h3>
        </div>
        <span className="text-[11px] font-mono text-cyan-400">Sysmon Event 1 Correlation</span>
      </div>

      <p className="text-xs text-slate-400 font-mono">
        Visual representation of parent-child process relationships recorded by EDR sensor during detonation.
      </p>

      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 overflow-x-auto">
        <ProcessNode node={processTree} />
      </div>
    </div>
  );
}
