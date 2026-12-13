import React, { useState } from 'react';
import { Play, RotateCcw, HelpCircle, Terminal, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function KqlQueryEditor({
  query,
  setQuery,
  onRun,
  loading,
  prewrittenQueries = [],
  lastResult = null
}) {
  const [showSyntaxHelp, setShowSyntaxHelp] = useState(false);

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun();
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mb-4">
      {/* Editor Header */}
      <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
          <Terminal className="w-4 h-4" />
          <span className="font-semibold tracking-wider">KQL SIMULATED QUERY ENGINE</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSyntaxHelp(!showSyntaxHelp)}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 px-2 py-1 rounded bg-slate-900 border border-slate-800 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Syntax Reference</span>
            {showSyntaxHelp ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Syntax Guide Accordion */}
      {showSyntaxHelp && (
        <div className="bg-slate-950/90 border-b border-slate-800 p-4 text-xs font-mono text-slate-300 grid grid-cols-1 md:grid-cols-2 gap-3 animate-fadeIn">
          <div>
            <div className="text-cyan-400 font-semibold mb-1">Supported Syntax Rules:</div>
            <ul className="space-y-1 text-slate-400">
              <li><strong className="text-slate-200">Table | where Field == "value"</strong> (Equality filter)</li>
              <li><strong className="text-slate-200">| where Field != "value"</strong> (Inequality filter)</li>
              <li><strong className="text-slate-200">| where Field contains "text"</strong> (Substring search)</li>
              <li><strong className="text-slate-200">| where Field &gt; 1000</strong> (Numeric comparison)</li>
              <li><strong className="text-slate-200">| where CondA and CondB</strong> (Logical chaining)</li>
            </ul>
          </div>
          <div>
            <div className="text-cyan-400 font-semibold mb-1">Example Formats:</div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800 text-[11px] text-emerald-400 space-y-1">
              <div>SecurityEvent | where EventID == 4625</div>
              <div>CommonSecurityLog | where DeviceAction == "Allow"</div>
              <div>DeviceProcessEvents | where ParentProcessName == "WINWORD.EXE"</div>
            </div>
          </div>
        </div>
      )}

      {/* Prewritten Query Quick Buttons */}
      {prewrittenQueries.length > 0 && (
        <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-mono text-slate-500 uppercase shrink-0">Investigate:</span>
          {prewrittenQueries.map((pq, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(pq.query);
                setTimeout(() => onRun(pq.query), 50);
              }}
              title={pq.description}
              className="px-2.5 py-1 rounded bg-slate-950 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-mono whitespace-nowrap transition-all"
            >
              {pq.name}
            </button>
          ))}
        </div>
      )}

      {/* Code Textarea */}
      <div className="relative">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="// Enter KQL query or click one of the investigation queries above...&#10;SecurityEvent | where EventID == 4625"
          rows={3}
          className="w-full bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm p-4 focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-y border-none"
          spellCheck="false"
        />
      </div>

      {/* Action Footer Bar */}
      <div className="px-4 py-2.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onRun()}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-md shadow-cyan-950 transition-all disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Running...' : 'Run Query'}</span>
          </button>

          <button
            onClick={() => setQuery('')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs font-mono transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear</span>
          </button>
          <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">(Ctrl + Enter to run)</span>
        </div>

        {/* Execution Result Status */}
        {lastResult && (
          <div className="text-xs font-mono flex items-center gap-2">
            {lastResult.success ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Returned {lastResult.count} records</span>
              </span>
            ) : (
              <span className="text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Query error: {lastResult.error}</span>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
