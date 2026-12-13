import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Bookmark,
  BookmarkCheck,
  Search,
  ArrowUpDown,
  Copy,
  Check
} from 'lucide-react';

export default function LogTable({
  events = [],
  evidenceIds = [],
  onToggleEvidence = () => {},
  loading = false
}) {
  const [expandedRow, setExpandedRow] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('TimeGenerated');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyJson = (eventObj, id) => {
    navigator.clipboard.writeText(JSON.stringify(eventObj, null, 2));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filter and sort events
  const processedEvents = useMemo(() => {
    let list = [...events];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(evt => {
        return Object.values(evt).some(val =>
          String(val || '').toLowerCase().includes(q)
        );
      });
    }

    list.sort((a, b) => {
      const valA = a[sortField] ?? '';
      const valB = b[sortField] ?? '';
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [events, searchTerm, sortField, sortOrder]);

  const totalPages = Math.ceil(processedEvents.length / pageSize) || 1;
  const paginatedEvents = processedEvents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'Critical':
        return 'bg-rose-950/80 border-rose-500/40 text-rose-300';
      case 'High':
        return 'bg-orange-950/80 border-orange-500/40 text-orange-300';
      case 'Medium':
        return 'bg-amber-950/80 border-amber-500/40 text-amber-300';
      default:
        return 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col">
      {/* Table Toolbar */}
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter results (IP, user, event ID, keyword)..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-900 border border-slate-800 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-64 md:w-80 font-mono"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            Showing {paginatedEvents.length} of {processedEvents.length} events
          </span>
        </div>

        {/* Page size controls */}
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Log Data Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase text-[11px] tracking-wider select-none">
              <th className="py-2.5 px-3 w-8"></th>
              <th
                onClick={() => handleSort('TimeGenerated')}
                className="py-2.5 px-3 cursor-pointer hover:text-cyan-400"
              >
                <div className="flex items-center gap-1">
                  <span>Timestamp (UTC)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                onClick={() => handleSort('Table')}
                className="py-2.5 px-3 cursor-pointer hover:text-cyan-400"
              >
                <div className="flex items-center gap-1">
                  <span>Table / Type</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                onClick={() => handleSort('EventID')}
                className="py-2.5 px-3 cursor-pointer hover:text-cyan-400"
              >
                <div className="flex items-center gap-1">
                  <span>Event ID</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-2.5 px-3">Subject / Source</th>
              <th className="py-2.5 px-3">Destination / Target</th>
              <th
                onClick={() => handleSort('Severity')}
                className="py-2.5 px-3 cursor-pointer hover:text-cyan-400"
              >
                <div className="flex items-center gap-1">
                  <span>Severity</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  Executing SIEM telemetry query...
                </td>
              </tr>
            ) : paginatedEvents.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  No matching telemetry records found for current criteria.
                </td>
              </tr>
            ) : (
              paginatedEvents.map((evt) => {
                const isExpanded = expandedRow === evt.id;
                const isSavedAsEvidence = evidenceIds.includes(evt.id);
                const sev = evt.Severity || 'Low';

                return (
                  <React.Fragment key={evt.id}>
                    <tr
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isExpanded ? 'bg-slate-800/50' : ''
                      } ${isSavedAsEvidence ? 'bg-cyan-950/20' : ''}`}
                    >
                      {/* Expander Button */}
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => setExpandedRow(isExpanded ? null : evt.id)}
                          className="text-slate-500 hover:text-cyan-400 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Timestamp */}
                      <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                        {evt.TimeGenerated ? evt.TimeGenerated.replace('T', ' ').replace('Z', '') : 'N/A'}
                      </td>

                      {/* Table Name */}
                      <td className="py-2.5 px-3 text-cyan-400 font-semibold whitespace-nowrap">
                        {evt.Table || evt.EventType || 'LogEvent'}
                      </td>

                      {/* Event ID */}
                      <td className="py-2.5 px-3 text-slate-200">
                        {evt.EventID ? (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                            {evt.EventID}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* Subject / Source */}
                      <td className="py-2.5 px-3 max-w-[200px] truncate" title={evt.Account || evt.SourceIP || evt.Sender}>
                        <span className="text-slate-200">{evt.Account || evt.SourceIP || evt.Sender || evt.Hostname || 'N/A'}</span>
                      </td>

                      {/* Destination / Target */}
                      <td className="py-2.5 px-3 max-w-[220px] truncate" title={evt.DestinationHost || evt.DestinationIP || evt.Recipient || evt.FileName}>
                        <span className="text-slate-300">
                          {evt.DestinationHost || evt.DestinationIP || evt.DestinationDomain || evt.Recipient || evt.FileName || evt.ShareName || 'N/A'}
                        </span>
                      </td>

                      {/* Severity */}
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getSeverityBadge(sev)}`}>
                          {sev}
                        </span>
                      </td>

                      {/* Evidence Button */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => onToggleEvidence(evt)}
                          title={isSavedAsEvidence ? "Remove from Evidence" : "Mark as Forensic Evidence"}
                          className={`p-1 rounded transition-colors ${
                            isSavedAsEvidence
                              ? 'text-cyan-400 hover:text-cyan-300 bg-cyan-950/60 border border-cyan-500/40'
                              : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {isSavedAsEvidence ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded Event Details Panel */}
                    {isExpanded && (
                      <tr className="bg-slate-950/90 border-b border-slate-800">
                        <td colSpan={8} className="p-4">
                          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                              <span className="font-bold text-cyan-400 text-xs flex items-center gap-2">
                                <span>EVENT RECORD IDENTIFIER:</span>
                                <span className="font-mono text-slate-300">{evt.id}</span>
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleCopyJson(evt, evt.id)}
                                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 px-2 py-1 rounded bg-slate-800 border border-slate-700 transition-colors"
                                >
                                  {copiedId === evt.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  <span>{copiedId === evt.id ? 'Copied JSON' : 'Copy Event JSON'}</span>
                                </button>
                              </div>
                            </div>

                            {/* Key-Value Fields Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs font-mono">
                              {Object.entries(evt).map(([k, v]) => {
                                if (k === 'id') return null;
                                return (
                                  <div key={k} className="bg-slate-950/70 p-2 rounded border border-slate-850">
                                    <div className="text-[10px] uppercase text-slate-500 font-semibold">{k}</div>
                                    <div className="text-slate-200 truncate mt-0.5" title={String(v)}>
                                      {String(v)}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
        <div>
          Page {currentPage} of {totalPages}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 disabled:opacity-40"
          >
            Prev
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
