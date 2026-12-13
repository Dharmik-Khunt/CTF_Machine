import React from 'react';
import { Network, Server, ShieldCheck, Laptop, ShieldAlert, ArrowRight } from 'lucide-react';

export default function HostRelationshipGraph({ hostGraph }) {
  if (!hostGraph) return null;

  const getNodeIcon = (type) => {
    switch (type) {
      case 'patient_zero':
        return <ShieldAlert className="w-5 h-5 text-rose-400" />;
      case 'file_server':
        return <Server className="w-5 h-5 text-orange-400" />;
      case 'domain_controller':
        return <Server className="w-5 h-5 text-amber-400" />;
      case 'backup':
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      default:
        return <Laptop className="w-5 h-5 text-slate-400" />;
    }
  };

  const getNodeBadge = (status) => {
    switch (status) {
      case 'infected':
        return 'bg-rose-950 border-rose-500/50 text-rose-300';
      case 'compromised':
        return 'bg-orange-950 border-orange-500/50 text-orange-300';
      case 'targeted':
        return 'bg-amber-950 border-amber-500/50 text-amber-300';
      case 'protected':
        return 'bg-emerald-950 border-emerald-500/50 text-emerald-300';
      default:
        return 'bg-slate-900 border-slate-700 text-slate-400';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Host Scope &amp; Lateral Movement Infection Topology
          </h3>
        </div>
        <span className="text-[11px] font-mono text-cyan-400">Enterprise Segment Graph</span>
      </div>

      <p className="text-xs text-slate-400 font-mono">
        Correlated infection diagram tracing Patient Zero, lateral SMB spreading via compromised service account, and backup protection barrier.
      </p>

      {/* Nodes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {hostGraph.nodes.map((node) => (
          <div
            key={node.id}
            className={`p-4 rounded-xl border flex flex-col justify-between font-mono text-xs transition-all ${
              node.status === 'infected'
                ? 'bg-rose-950/25 border-rose-500/50 shadow-md shadow-rose-950/20'
                : node.status === 'compromised'
                ? 'bg-orange-950/25 border-orange-500/50'
                : node.status === 'protected'
                ? 'bg-emerald-950/25 border-emerald-500/50'
                : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-850">
                  {getNodeIcon(node.type)}
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getNodeBadge(node.status)}`}>
                  {node.status}
                </span>
              </div>

              <div className="font-bold text-slate-100 text-sm mb-1">{node.id}</div>
              <div className="text-[11px] text-cyan-400 font-semibold mb-2">{node.role}</div>
              <div className="text-[11px] text-slate-400 leading-relaxed">{node.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Lateral SMB Propagation Pathways */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-2">
        <div className="text-slate-400 font-bold uppercase text-[11px] mb-2">
          Observed Network Lateral Propagation Vectors:
        </div>

        <div className="space-y-2">
          {hostGraph.links.map((link, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded bg-slate-900 border border-slate-850"
            >
              <div className="flex items-center gap-2">
                <span className="font-bold text-rose-300">{link.source}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-bold text-slate-200">{link.target}</span>
                <span className="text-[10px] text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                  {link.protocol}
                </span>
              </div>

              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                link.status === 'spread'
                  ? 'bg-rose-950 text-rose-300 border-rose-500/40'
                  : link.status === 'targeted'
                  ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
              }`}>
                {link.status === 'spread' ? 'Encrypted / Spread' : link.status === 'denied' ? 'Hardware WORM Block' : 'Targeted / Monitored'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
