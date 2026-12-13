import React from 'react';
import { AlertTriangle, ShieldAlert, BellRing, ExternalLink, ArrowRight } from 'lucide-react';

export default function AlertPanel({ alerts = [], onSelectAlert = () => {} }) {
  if (alerts.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-500 font-mono text-xs">
        No active SIEM detection rule alerts triggered.
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <BellRing className="w-4 h-4 text-rose-400 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Triggered SIEM Security Alerts ({alerts.length})
          </h3>
        </div>
        <span className="text-[11px] font-mono text-rose-400 bg-rose-950/60 border border-rose-500/30 px-2 py-0.5 rounded">
          ACTION REQUIRED
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {alerts.map((al, idx) => {
          const isCritical = al.Severity === 'Critical';

          return (
            <div
              key={idx}
              className={`p-4 rounded-lg border transition-all ${
                isCritical
                  ? 'bg-rose-950/25 border-rose-500/40 hover:border-rose-400'
                  : 'bg-orange-950/20 border-orange-500/40 hover:border-orange-400'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded ${isCritical ? 'bg-rose-900/60 text-rose-300' : 'bg-orange-900/60 text-orange-300'}`}>
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">
                      {al.AlertName || al.ResultDescription || 'Security Alert Triggered'}
                    </h4>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      {al.TimeGenerated ? al.TimeGenerated.replace('T', ' ').replace('Z', ' UTC') : ''}
                    </div>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                  isCritical ? 'bg-rose-950 text-rose-300 border-rose-500/50' : 'bg-orange-950 text-orange-300 border-orange-500/50'
                }`}>
                  {al.Severity}
                </span>
              </div>

              {al.AlertDescription && (
                <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
                  {al.AlertDescription}
                </p>
              )}

              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] font-mono text-slate-400 flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span>Host: <strong className="text-slate-200">{al.Hostname || al.DestinationHost || 'N/A'}</strong></span>
                  <span>User: <strong className="text-slate-200">{al.Account || 'N/A'}</strong></span>
                </div>
                {al.MitreTechnique && (
                  <span className="text-cyan-400 bg-cyan-950/50 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                    ATT&amp;CK: {al.MitreTechnique}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
