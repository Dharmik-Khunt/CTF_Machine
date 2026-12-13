import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldAlert,
  Terminal,
  Activity,
  Award,
  FileText,
  Settings,
  BookOpen,
  UserCheck,
  Radio,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Info
} from 'lucide-react';
import { useLab } from '../context/LabContext';

export default function Navbar() {
  const { profile, activeCaseId, notification, setIsGlossaryOpen } = useLab();
  const location = useLocation();
  const [time, setTime] = useState(new Date().toUTCString().slice(17, 25));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toUTCString().slice(17, 25));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { label: 'SOC Dashboard', path: '/', icon: Activity },
    { label: 'Challenge Center', path: '/challenges', icon: Terminal },
    { label: 'Flag Vault', path: '/flags', icon: Award },
    { label: 'IR Playbooks', path: '/response', icon: ShieldAlert },
    { label: 'Final Report', path: '/report', icon: FileText },
    { label: 'Instructor Mode', path: '/instructor', icon: Settings },
  ];

  return (
    <>
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-2xl border text-sm font-medium transition-all duration-300 ${
          notification.type === 'success'
            ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
            : notification.type === 'error'
            ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
            : notification.type === 'warning'
            ? 'bg-amber-950/90 border-amber-500/50 text-amber-200'
            : 'bg-cyan-950/90 border-cyan-500/50 text-cyan-200'
        }`}>
          {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
          {notification.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />}
          {notification.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />}
          {notification.type === 'info' && <Info className="w-5 h-5 text-cyan-400 shrink-0" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Top Banner Bar */}
      <header className="bg-slate-950 border-b border-slate-800 text-slate-200 sticky top-0 z-40 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Left: Branding & Status */}
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 transition-colors shadow-sm shadow-cyan-950">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black tracking-wider text-slate-100 flex items-center gap-2">
                    <span>APEX DEFENDER</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 font-mono">
                      SIEM LAB
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 tracking-tight flex items-center gap-1.5 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>ONLINE</span>
                    <span className="text-slate-600">|</span>
                    <span>UTC {time}</span>
                  </div>
                </div>
              </Link>

              {/* Active Case Badge */}
              {activeCaseId && (
                <Link
                  to={`/investigation/${activeCaseId}`}
                  className="hidden md:flex items-center gap-1.5 ml-4 px-2.5 py-1 rounded bg-slate-900 border border-cyan-500/30 text-cyan-300 text-xs hover:border-cyan-400 transition-colors"
                >
                  <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                  <span>Investigating: <strong>{activeCaseId.toUpperCase()}</strong></span>
                </Link>
              )}
            </div>

            {/* Middle: Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right: Quick Tools & Profile */}
            <div className="flex items-center gap-3">
              {/* Glossary Button */}
              <button
                onClick={() => setIsGlossaryOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-750 text-slate-300 text-xs hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
                title="SOC & Cybersecurity Terminology Glossary"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Glossary</span>
              </button>

              {/* Score Indicator */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900/90 border border-amber-500/30 text-amber-300 text-xs font-mono">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{profile?.totalScore ?? 0}</span>
                <span className="text-slate-500">/ 700 pts</span>
              </div>

              {/* Analyst Rank Badge */}
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-800">
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-200 leading-tight">
                    {profile?.displayName || profile?.username || 'Analyst'}
                  </div>
                  <div className="text-[10px] text-cyan-400 font-mono leading-tight">
                    {profile?.currentRank || 'Junior Analyst'}
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                  <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="lg:hidden flex items-center overflow-x-auto px-4 py-2 border-t border-slate-850 gap-2 bg-slate-900/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs whitespace-nowrap font-medium ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>
    </>
  );
}
