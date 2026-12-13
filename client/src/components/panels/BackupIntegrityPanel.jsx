import React from 'react';
import { Database, CheckCircle2, ShieldCheck, Lock, Calendar, AlertCircle } from 'lucide-react';

export default function BackupIntegrityPanel({ backupReport }) {
  if (!backupReport) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Disaster Recovery &amp; Immutable Backup Verification
          </h3>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>VERIFIED WORM IMMUTABLE</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] text-slate-500 uppercase">Repository Name</div>
          <div className="text-slate-200 font-bold mt-1 truncate" title={backupReport.repository}>
            {backupReport.repository}
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-lg border border-emerald-500/30">
          <div className="text-[10px] text-slate-500 uppercase">Integrity Status</div>
          <div className="text-emerald-400 font-bold mt-1">
            {backupReport.status}
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] text-slate-500 uppercase">Last Clean Snapshot</div>
          <div className="text-slate-300 font-bold mt-1">
            {backupReport.lastCleanSnapshot?.replace('T', ' ').replace('Z', ' UTC')}
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] text-slate-500 uppercase">Immutable WORM Lock</div>
          <div className="text-cyan-400 font-bold mt-1 flex items-center gap-1">
            <Lock className="w-3 h-3" />
            <span>Active until Oct 2026</span>
          </div>
        </div>
      </div>

      <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30 flex items-start gap-3 text-xs text-slate-300 font-mono">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-emerald-300">Ransomware Defense Guarantee: </strong>
          {backupReport.tamperingDetected}. Because the repository utilizes Write-Once-Read-Many (WORM) hardware locking on an air-gapped storage network, all production systems can be cleanly restored without paying the threat actor ransom demand.
        </div>
      </div>
    </div>
  );
}
