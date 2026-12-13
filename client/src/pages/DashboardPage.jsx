import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import {
  Activity,
  ShieldAlert,
  Award,
  Terminal,
  Clock,
  ArrowRight,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Play,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function DashboardPage() {
  const { profile, updateScoreAndRank } = useLab();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getDashboardStats();
        if (res.success) {
          setStats(res.stats);
          if (res.stats.profile) {
            updateScoreAndRank(res.stats.profile.totalScore, res.stats.profile.currentRank);
          }
        }
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [updateScoreAndRank]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-slate-400 font-mono text-xs">
        <Activity className="w-5 h-5 text-cyan-400 animate-spin mr-2" />
        <span>Loading SIEM Command Dashboard...</span>
      </div>
    );
  }

  const cases = stats?.casesSummary || [];
  const nextCase = cases.find(c => !c.isCompleted) || cases[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Welcome & Quick Jump Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>SECURITY OPERATIONS CENTER — ACTIVE MONITORING</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
            Welcome back, {profile?.displayName || profile?.username || 'Analyst'}
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Tier: <strong className="text-cyan-300">{profile?.currentRank}</strong> • Total Score: <strong className="text-amber-400">{profile?.totalScore} / {profile?.maxPossibleScore} pts</strong>
          </p>
        </div>

        {nextCase && (
          <Link
            to={`/investigation/${nextCase.id}`}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono text-xs shadow-lg shadow-cyan-950/60 transition-all shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{nextCase.isCompleted ? 'Review Investigation' : 'Continue Investigation'}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        {/* Total Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-400 shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">CURRENT SCORE</div>
            <div className="text-lg font-black text-amber-300 mt-0.5">
              {stats?.totalScore} <span className="text-xs font-normal text-slate-500">/ {stats?.maxPossibleScore}</span>
            </div>
            <div className="text-[10px] text-slate-400">700 max achievable</div>
          </div>
        </div>

        {/* Challenges Completed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">CASES COMPLETED</div>
            <div className="text-lg font-black text-emerald-400 mt-0.5">
              {stats?.completedChallenges} <span className="text-xs font-normal text-slate-500">/ {stats?.totalChallenges}</span>
            </div>
            <div className="text-[10px] text-slate-400">{stats?.inProgressChallenges} in progress</div>
          </div>
        </div>

        {/* Flags Captured */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">FLAGS CAPTURED</div>
            <div className="text-lg font-black text-cyan-300 mt-0.5">
              {stats?.flagsCaptured} <span className="text-xs font-normal text-slate-500">/ 4</span>
            </div>
            <div className="text-[10px] text-cyan-400/80">Server-validated</div>
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">CRITICAL ALERTS</div>
            <div className="text-lg font-black text-rose-400 mt-0.5">
              {stats?.alertsBySeverity?.Critical || 0}
            </div>
            <div className="text-[10px] text-slate-400">{stats?.alertsBySeverity?.High || 0} High severity</div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Severity Breakdown Pie Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
            <h3 className="text-xs font-bold text-slate-200 uppercase font-mono flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-cyan-400" />
              <span>SIEM Alerts By Severity</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-500">Live Telemetry</span>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.severityChartData || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {(stats?.severityChartData || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center pointer-events-none font-mono">
              <div className="text-lg font-black text-slate-100">
                {(stats?.alertsBySeverity?.Critical || 0) + (stats?.alertsBySeverity?.High || 0)}
              </div>
              <div className="text-[9px] text-slate-400 uppercase">Priority</div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 text-center font-mono text-[11px] pt-3 border-t border-slate-800">
            <div>
              <div className="text-rose-400 font-bold">{stats?.alertsBySeverity?.Critical}</div>
              <div className="text-[9px] text-slate-500">Critical</div>
            </div>
            <div>
              <div className="text-orange-400 font-bold">{stats?.alertsBySeverity?.High}</div>
              <div className="text-[9px] text-slate-500">High</div>
            </div>
            <div>
              <div className="text-amber-400 font-bold">{stats?.alertsBySeverity?.Medium}</div>
              <div className="text-[9px] text-slate-500">Medium</div>
            </div>
            <div>
              <div className="text-emerald-400 font-bold">{stats?.alertsBySeverity?.Low}</div>
              <div className="text-[9px] text-slate-500">Low</div>
            </div>
          </div>
        </div>

        {/* Telemetry Events Timeline Line Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
            <h3 className="text-xs font-bold text-slate-200 uppercase font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Simulated Event Velocity Over Time (UTC)</span>
            </h3>
            <span className="text-[10px] font-mono text-cyan-400">Aggregated NetFlow &amp; Syslog</span>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.eventsTimeline || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                />
                <Line type="monotone" dataKey="events" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3, fill: '#38bdf8' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[11px] font-mono text-slate-400 pt-3 border-t border-slate-800 flex items-center justify-between">
            <span>Noticeable activity surges correlated during 01:00 - 03:00 and 08:00 - 11:00 UTC windows</span>
            <span className="text-cyan-400 font-bold">4 Active Cases</span>
          </div>
        </div>
      </div>

      {/* Case Study Status & Progress Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Incident Investigation Case Studies</span>
          </h2>
          <Link
            to="/challenges"
            className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1"
          >
            <span>View Challenge Center</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {cases.map((c) => (
            <Link
              key={c.id}
              to={`/investigation/${c.id}`}
              className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 shadow-lg transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                    {c.difficulty}
                  </span>
                  <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                    c.isCompleted
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      : c.status === 'in_progress'
                      ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}>
                    {c.isCompleted ? 'Completed' : c.status === 'in_progress' ? 'In Progress' : 'Available'}
                  </span>
                </div>

                <h3 className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition-colors line-clamp-2">
                  {c.title}
                </h3>
                <p className="text-[11px] text-cyan-400 font-mono mt-1">
                  {c.category}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-850 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Score: {c.currentScore} / {c.points}</span>
                  <span>{c.percentComplete}% Solved</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      c.isCompleted ? 'bg-emerald-400' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${c.percentComplete}%` }}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Audit Log Feed */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <h3 className="text-xs font-bold text-slate-200 uppercase font-mono flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Recent Analyst Activity &amp; Audit Trail</span>
          </h3>
          <span className="text-[10px] font-mono text-slate-500">Real-time log</span>
        </div>

        <div className="space-y-2 font-mono text-xs">
          {stats?.recentAuditLogs?.length === 0 ? (
            <div className="py-4 text-center text-slate-500">
              No analyst actions logged yet. Start investigating a case to generate telemetry logs.
            </div>
          ) : (
            stats?.recentAuditLogs?.map((log, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded bg-slate-950/70 border border-slate-850 flex items-center justify-between gap-3 text-slate-300"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 font-bold shrink-0">
                    {log.actionType}
                  </span>
                  <span className="truncate">{log.description}</span>
                </div>
                <span className="text-[10px] text-slate-500 whitespace-nowrap">
                  {log.timestamp ? log.timestamp.slice(11, 19) + ' UTC' : ''}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
