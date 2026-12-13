import React from 'react';
import { Clock, ShieldAlert, AlertTriangle, CheckCircle, Info } from 'lucide-react';

export default function TimelineViewer({ events = [] }) {
  // Sort events chronologically
  const sorted = [...events].sort((a, b) => {
    return (a.TimeGenerated || '').localeCompare(b.TimeGenerated || '');
  });

  const getSeverityIcon = (sev) => {
    switch (sev) {
      case 'Critical':
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      case 'High':
        return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      case 'Medium':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      default:
        return <Info className="w-4 h-4 text-cyan-400" />;
    }
  };

  const getBorderColor = (sev) => {
    switch (sev) {
      case 'Critical':
        return 'border-rose-500/60 bg-rose-950/20';
      case 'High':
        return 'border-orange-500/50 bg-orange-950/20';
      case 'Medium':
        return 'border-amber-500/40 bg-amber-950/20';
      default:
        return 'border-slate-800 bg-slate-900/40';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
      <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-3">
        <Clock className="w-4 h-4 text-cyan-400" />
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
          Chronological Incident Reconstruction Timeline
        </h3>
      </div>

      <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {sorted.map((evt, idx) => {
          const sev = evt.Severity || 'Low';
          const time = evt.TimeGenerated ? evt.TimeGenerated.replace('T', ' ').replace('Z', ' UTC') : 'N/A';
          const title = evt.AlertName || evt.ResultDescription || evt.Action || `Event ${evt.EventID || ''}`;
          const actor = evt.Account || evt.SourceIP || evt.Sender || 'System';
          const target = evt.DestinationHost || evt.DestinationIP || evt.FileName || evt.Hostname || '';

          return (
            <div key={idx} className="relative group">
              {/* Timeline marker */}
              <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center group-hover:border-cyan-400 transition-colors">
                <span className={`w-1.5 h-1.5 rounded-full ${
                  sev === 'Critical' ? 'bg-rose-500' : sev === 'High' ? 'bg-orange-500' : 'bg-cyan-500'
                }`} />
              </div>

              {/* Event Card */}
              <div className={`p-4 rounded-lg border transition-all ${getBorderColor(sev)} hover:border-cyan-500/50`}>
                <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    {getSeverityIcon(sev)}
                    <span className="text-xs font-mono font-bold text-slate-200">
                      {title}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 border border-slate-750 text-cyan-300">
                      {evt.Table || 'Log'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {time}
                  </span>
                </div>

                <div className="text-xs text-slate-400 grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 font-mono">
                  <div>
                    <span className="text-slate-500">Source / Actor: </span>
                    <span className="text-slate-300">{actor}</span>
                  </div>
                  {target && (
                    <div>
                      <span className="text-slate-500">Target / Object: </span>
                      <span className="text-slate-300">{target}</span>
                    </div>
                  )}
                </div>

                {evt.CommandLine && (
                  <div className="mt-2.5 p-2 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-amber-300 truncate">
                    <code>&gt; {evt.CommandLine}</code>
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
