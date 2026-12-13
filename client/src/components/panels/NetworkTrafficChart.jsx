import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Line
} from 'recharts';
import { Activity, ArrowUpRight, ShieldAlert, HardDriveDownload } from 'lucide-react';

export default function NetworkTrafficChart({ networkStats }) {
  if (!networkStats) return null;

  // Format bytes for tooltip and axis
  const formatBytes = (bytes) => {
    if (bytes >= 1000000000) return `${(bytes / 1000000000).toFixed(2)} GB`;
    if (bytes >= 1000000) return `${(bytes / 1000000).toFixed(0)} MB`;
    return `${bytes} B`;
  };

  const chartData = (networkStats.trafficByHour || []).map(item => ({
    hour: item.hour,
    "Outbound Bytes": item.bytes,
    "Expected Baseline": item.baseline,
    isAnomaly: item.isAnomaly
  }));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Network Egress Baselining &amp; Exfiltration Spike Analysis
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>EGRESS SPIKE DETECTED</span>
          </span>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-800">
          <div className="text-[11px] text-slate-400">NORMAL HOURLY BASELINE</div>
          <div className="text-base font-bold text-slate-200 mt-1">
            ~5.00 MB / hr
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">Typical daytime traffic</div>
        </div>

        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-rose-500/30">
          <div className="text-[11px] text-slate-400">TOTAL EXFILTRATED VOLUME</div>
          <div className="text-base font-bold text-rose-400 mt-1">
            {networkStats.totalExfiltratedGB || 4.28} GB
          </div>
          <div className="text-[10px] text-rose-400/80 mt-0.5">Window: 01:30 - 02:15 UTC</div>
        </div>

        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-800">
          <div className="text-[11px] text-slate-400">ANOMALY FACTOR</div>
          <div className="text-base font-bold text-amber-400 mt-1">
            &gt; 850x Baseline
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Statistical confidence: 99.8%</div>
        </div>
      </div>

      {/* Recharts Bar Chart */}
      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="hour" stroke="#64748b" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis
              stroke="#64748b"
              tickFormatter={formatBytes}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                fontSize: '12px',
                fontFamily: 'monospace'
              }}
              formatter={(value) => [formatBytes(value), '']}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '10px' }}
            />
            <Bar dataKey="Expected Baseline" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Outbound Bytes" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
