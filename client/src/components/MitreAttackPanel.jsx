import React from 'react';
import { Target, ExternalLink, Info, Shield } from 'lucide-react';

export default function MitreAttackPanel({ mappings = [] }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            MITRE ATT&amp;CK Tactical Mapping
          </h3>
        </div>
        <span className="text-[11px] font-mono text-cyan-400">Enterprise Matrix</span>
      </div>

      {/* Analytical Guidance Note */}
      <div className="p-3.5 rounded-lg bg-slate-950/80 border border-cyan-500/20 flex items-start gap-3 text-xs text-slate-300 leading-relaxed">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-cyan-300">Analytical Classification Principle: </strong>
          MITRE ATT&amp;CK mapping is an analytical taxonomy used to model adversary behavior. An individual telemetry event does not automatically constitute an intrusion on its own; contextual corroboration across multiple data sources is required to distinguish malicious activity from benign administrative behavior.
        </div>
      </div>

      {/* ATT&CK Technique Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mappings.map((m, idx) => (
          <div
            key={idx}
            className="bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 rounded-lg p-4 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30 text-cyan-300">
                  {m.tactic}
                </span>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  <span>{m.techniqueId}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 mb-2">
                <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{m.techniqueName}</span>
              </h4>

              <p className="text-xs text-slate-300 leading-relaxed">
                {m.relevance}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>Technique: {m.techniqueId}</span>
              <a
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline flex items-center gap-1"
              >
                <span>Read ATT&CK Spec</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
