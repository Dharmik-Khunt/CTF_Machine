import React, { useState, useEffect } from 'react';
import { FileText, Printer, Download, Award, CheckCircle2, ShieldCheck, Flame, UserCheck, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function FinalReportPage() {
  const { notify } = useLab();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReport() {
      try {
        const res = await api.getFinalReport();
        if (res.success) {
          setReportData(res.report);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadText = () => {
    if (!reportData) return;
    let txt = `================================================================================\n`;
    txt += `DEFENSIVE CTF MACHINE — SOC ANALYST INCIDENT RESPONSE REPORT\n`;
    txt += `================================================================================\n`;
    txt += `Generated At: ${reportData.generatedAt}\n`;
    txt += `Analyst: ${reportData.analyst} (${reportData.analystUsername})\n`;
    txt += `Rank: ${reportData.currentRank}\n`;
    txt += `Final Score: ${reportData.totalScore} / ${reportData.maxPossibleScore} Points\n`;
    txt += `Cases Completed: ${reportData.completedCasesCount} / ${reportData.totalCasesCount}\n\n`;
    txt += `1. EXECUTIVE SUMMARY\n--------------------------------------------------------------------------------\n`;
    txt += `${reportData.executiveSummary}\n\n`;

    reportData.cases.forEach((c, idx) => {
      txt += `\nCASE ${idx + 1}: ${c.title.toUpperCase()}\n`;
      txt += `--------------------------------------------------------------------------------\n`;
      txt += `Category: ${c.category} | Difficulty: ${c.difficulty}\n`;
      txt += `Score Achieved: ${c.scoreAchieved} / ${c.pointsMax}\n`;
      txt += `Status: ${c.isCompleted ? 'RESOLVED & VERIFIED' : 'INCOMPLETE'}\n`;
      txt += `Scenario: ${c.scenario}\n`;
      txt += `Analyst Notes: ${c.notes}\n`;
      txt += `Evidence Items Collected: ${c.evidenceCollected.length}\n`;
      txt += `Actions Taken: ${c.actionsTaken.map(a => a.actionName).join(', ') || 'None'}\n`;
      if (c.postInvestigationExplanation) {
        txt += `Root Cause / Post-Mortem: ${c.postInvestigationExplanation.summary}\n`;
      }
    });

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SOC_Incident_Response_Report_${reportData.analystUsername}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Report exported to text file.', 'success');
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-slate-400 font-mono text-xs">
        <FileText className="w-5 h-5 text-cyan-400 animate-spin mr-2" />
        <span>Compiling Formal SOC Incident Response Report...</span>
      </div>
    );
  }

  if (!reportData) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Action Bar */}
      <div className="no-print flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <span>Formal Incident Response Assessment Report</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Official summary of triage findings, root causes, containment measures, and forensic evidence.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadText}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-750 text-slate-300 hover:text-slate-100 text-xs font-mono transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export TXT</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono text-xs shadow-md transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Formal Printable Document Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-10 shadow-2xl space-y-8 print:border-none print:shadow-none print:bg-white print:text-black">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest mb-1">
              CONFIDENTIAL // SECURITY OPERATIONS INCIDENT REPORT
            </div>
            <h2 className="text-2xl font-black text-slate-100 print:text-black">
              Enterprise Threat Detection &amp; Response Post-Mortem
            </h2>
            <div className="text-xs text-slate-400 font-mono mt-1 print:text-gray-600">
              Document Ref: IR-EVAL-2026-Q3 • Generated: {reportData.generatedAt.slice(0, 19).replace('T', ' ')} UTC
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-1 text-right print:bg-gray-100 print:border-gray-300">
            <div>Lead Analyst: <strong className="text-slate-100 print:text-black">{reportData.analyst}</strong></div>
            <div>Callsign: <span className="text-cyan-400 print:text-blue-700">{reportData.analystUsername}</span></div>
            <div>Rank Tier: <span className="text-amber-400 font-bold print:text-black">{reportData.currentRank}</span></div>
            <div>Total Score: <strong className="text-emerald-400 print:text-green-700">{reportData.totalScore} / {reportData.maxPossibleScore} pts</strong></div>
          </div>
        </div>

        {/* Section 1: Executive Summary */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider font-mono border-b border-slate-800 pb-1 print:text-blue-900">
            1. Executive Summary
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950/60 p-4 rounded-lg border border-slate-800 print:bg-transparent print:border-none print:text-gray-800">
            {reportData.executiveSummary}
          </p>
        </div>

        {/* Section 2: Case Investigations Summary */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider font-mono border-b border-slate-800 pb-1 print:text-blue-900">
            2. Detailed Incident Case Findings &amp; Root Cause Analysis
          </h3>

          <div className="space-y-6">
            {reportData.cases.map((c, idx) => (
              <div
                key={c.id}
                className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-4 print:border-gray-300 print:bg-white"
              >
                <div className="flex items-start justify-between flex-wrap gap-2 border-b border-slate-850 pb-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase">
                      Incident #{idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-slate-100 print:text-black">
                      {c.title}
                    </h4>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {c.category} • Difficulty: {c.difficulty}
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      c.isCompleted
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40 print:text-green-700'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}>
                      {c.isCompleted ? 'Resolved' : 'Pending'}
                    </span>
                    <div className="text-amber-400 font-bold mt-1 print:text-black">
                      Score: {c.scoreAchieved} / {c.pointsMax}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-mono text-slate-300 space-y-2">
                  <div>
                    <strong className="text-slate-400 uppercase text-[10px]">Incident Scenario: </strong>
                    <p className="mt-0.5 text-slate-300 print:text-gray-700">{c.scenario}</p>
                  </div>

                  {c.postInvestigationExplanation && (
                    <div>
                      <strong className="text-emerald-400 uppercase text-[10px] print:text-green-700">Root Cause &amp; Technical Explanation: </strong>
                      <p className="mt-0.5 text-slate-300 print:text-gray-700">{c.postInvestigationExplanation.summary}</p>
                    </div>
                  )}

                  {/* Evidence Items */}
                  <div>
                    <strong className="text-cyan-400 uppercase text-[10px]">Forensic Evidence Captured: </strong>
                    {c.evidenceCollected.length === 0 ? (
                      <span className="text-slate-500 italic ml-1">No items bookmarked</span>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        {c.evidenceCollected.map((ev, eIdx) => (
                          <span
                            key={eIdx}
                            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-cyan-300 print:bg-gray-100 print:text-black"
                          >
                            {ev.id} ({ev.Table || 'Log'})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions Taken */}
                  <div>
                    <strong className="text-cyan-400 uppercase text-[10px]">Containment Actions Executed: </strong>
                    {c.actionsTaken.length === 0 ? (
                      <span className="text-slate-500 italic ml-1">None documented</span>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        {c.actionsTaken.map((act, aIdx) => (
                          <span
                            key={aIdx}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              act.isAppropriate
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-950 text-rose-300 border-rose-500/30'
                            }`}
                          >
                            {act.actionName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  {c.notes && (
                    <div className="pt-2 border-t border-slate-850">
                      <strong className="text-slate-400 uppercase text-[10px]">Analyst Notes: </strong>
                      <div className="p-2.5 rounded bg-slate-900 border border-slate-850 text-slate-300 mt-1 whitespace-pre-wrap text-[11px] print:bg-gray-50 print:text-black">
                        {c.notes}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Lessons Learned & Strategic Recommendations */}
        <div className="space-y-3 font-mono text-xs">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider border-b border-slate-800 pb-1 print:text-blue-900">
            3. Lessons Learned &amp; Strategic Blue Team Recommendations
          </h3>
          <ul className="space-y-2 text-slate-300 print:text-gray-800 list-disc pl-5">
            <li><strong>Zero Trust Network Architecture:</strong> Enforce strict microsegmentation to eliminate public perimeter exposure of Remote Desktop (TCP 3389) and restrict lateral SMB (TCP 445) traversal.</li>
            <li><strong>Phishing &amp; Endpoint Hardening:</strong> Mandate Attack Surface Reduction (ASR) rules preventing Office executables from spawning scripting interpreters like PowerShell, and enforce DMARC quarantine/reject policies.</li>
            <li><strong>Egress Traffic Baselining:</strong> Implement automated behavioral anomaly alerts for high-volume outbound data transfers outside business hours to unapproved cloud endpoints.</li>
            <li><strong>Air-Gapped &amp; Immutable Backups:</strong> Secure all enterprise backup repositories with hardware WORM protection to guarantee rapid ransomware recovery without ransom extortion concessions.</li>
          </ul>
        </div>

        {/* Sign-off Block */}
        <div className="pt-6 border-t-2 border-slate-800 grid grid-cols-2 gap-4 text-xs font-mono text-slate-400 print:border-gray-400">
          <div>
            <div>Reporting Analyst Signature:</div>
            <div className="font-bold text-slate-200 mt-2 font-mono print:text-black">
              /s/ {reportData.analyst} [{reportData.analystUsername}]
            </div>
          </div>
          <div className="text-right">
            <div>Incident Command Verification:</div>
            <div className="text-emerald-400 font-bold mt-2 print:text-green-800">
              VERIFIED COMPLETED &amp; AUDITED
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
