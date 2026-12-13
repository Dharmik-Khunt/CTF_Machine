import React, { useState, useEffect } from 'react';
import { Bookmark, Save, Trash2, FileText, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function EvidenceAndNotes({
  caseId,
  evidence = [],
  initialNotes = '',
  onNotesUpdated = () => {},
  onRemoveEvidence = () => {}
}) {
  const { notify } = useLab();
  const [notes, setNotes] = useState(initialNotes);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes]);

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      await api.updateNotes(caseId, notes);
      notify('Investigation notes saved successfully.', 'success');
      onNotesUpdated(notes);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Evidence Bag */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
              Marked Forensic Evidence Bag ({evidence.length})
            </h3>
          </div>
          <span className="text-[11px] font-mono text-cyan-400">Chain of Custody</span>
        </div>

        {evidence.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-10 text-center text-slate-500 font-mono text-xs">
            No telemetry records tagged as evidence yet. Click the bookmark icon in the Log Viewer to tag critical events.
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto max-h-[480px] pr-1">
            {evidence.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-xs font-mono space-y-1.5 hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300">
                    {item.Table || item.EventType || 'Event'} (ID: {item.EventID || item.id})
                  </span>
                  <button
                    onClick={() => onRemoveEvidence(item.id)}
                    className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                    title="Remove from evidence"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-slate-400 text-[11px]">
                  Timestamp: {item.TimeGenerated ? item.TimeGenerated.replace('T', ' ').replace('Z', ' UTC') : 'N/A'}
                </div>

                <div className="text-slate-300 text-[11px] truncate">
                  {item.AlertDescription || item.ResultDescription || item.CommandLine || item.FileName || 'Telemetry Record'}
                </div>

                <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-850 flex items-center justify-between">
                  <span>Actor: {item.Account || item.SourceIP || 'System'}</span>
                  <span>Target: {item.DestinationHost || item.DestinationIP || item.Hostname || 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analyst Investigation Notes */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
              Analyst Investigation Notes &amp; Hypotheses
            </h3>
          </div>
          <button
            onClick={handleSaveNotes}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold font-mono transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Notes'}</span>
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-2">
          Document your forensic observations, IP lookups, timeline correlations, and recommended next steps. Notes will be automatically included in the Final Incident Report.
        </p>

        <textarea
          rows={14}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="[2026-09-27 08:30 UTC] Initial triage observations:
- Suspicious activity observed from...
- Correlated with firewall rule alert...
- Recommended containment steps:
  1.
  2. "
          className="w-full flex-1 bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 resize-y"
        />
      </div>
    </div>
  );
}
