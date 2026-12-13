import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Terminal, Lock, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLab } from '../context/LabContext';

export default function LoginPage() {
  const { login } = useLab();
  const navigate = useNavigate();
  const [username, setUsername] = useState('analyst_alex');
  const [displayName, setDisplayName] = useState('Alex Rivers');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    const ok = await login(username, displayName);
    setLoading(false);
    if (ok) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 relative overflow-hidden">
        
        {/* Glow corner */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Header Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-3 shadow-lg shadow-cyan-950/50">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-slate-100 tracking-wider">
            DEFENSIVE CTF MACHINE
          </h1>
          <p className="text-xs text-cyan-400 font-mono mt-1">
            SOC ANALYST INCIDENT RESPONSE LAB
          </p>
        </div>

        {/* Brief Overview */}
        <div className="mb-6 p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 font-mono space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Simulated Blue Team Environment</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Investigate simulated enterprise telemetry, identify attack vectors, execute containment playbooks, and earn CTF completion flags.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
              Analyst Callsign / Username *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. analyst_triage"
                className="w-full bg-slate-950 border border-slate-750 focus:border-cyan-500 rounded-lg pl-9 pr-4 py-2.5 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
              Display Name (Optional)
            </label>
            <div className="relative">
              <Terminal className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex Rivers"
                className="w-full bg-slate-950 border border-slate-750 focus:border-cyan-500 rounded-lg pl-9 pr-4 py-2.5 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono text-xs shadow-lg shadow-cyan-950 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <span>{loading ? 'Entering Lab...' : 'Initialize SOC Session'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Security Notice */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 text-center text-[10px] text-slate-500 font-mono">
          Single-player educational lab • No actual malware or external credentials required • Offline simulation
        </div>

      </div>
    </div>
  );
}
