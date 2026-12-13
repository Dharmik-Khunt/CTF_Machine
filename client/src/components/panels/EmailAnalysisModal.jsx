import React from 'react';
import { Mail, CheckCircle, XCircle, AlertTriangle, FileText, ShieldAlert } from 'lucide-react';

export default function EmailAnalysisModal({ emailDetails }) {
  if (!emailDetails) return null;

  const isDmarcPass = emailDetails.dmarc?.toLowerCase().includes('pass');
  const isSpfPass = emailDetails.spf?.toLowerCase().includes('pass');
  const isDkimPass = emailDetails.dkim?.toLowerCase().includes('pass');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Mail className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
            Email Gateway &amp; Header Security Analysis
          </h3>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300">
          SUSPECTED SPEARPHISHING
        </span>
      </div>

      {/* Envelope & Metadata */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <span className="text-slate-500 font-semibold uppercase">From Header: </span>
            <span className="text-slate-200">{emailDetails.from}</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold uppercase">Return-Path: </span>
            <span className="text-slate-300">{emailDetails.returnPath}</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold uppercase">Reply-To: </span>
            <span className="text-rose-400 font-bold">{emailDetails.replyTo}</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold uppercase">Recipient: </span>
            <span className="text-slate-200">{emailDetails.recipient}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-850">
          <span className="text-slate-500 font-semibold uppercase">Subject: </span>
          <span className="text-amber-300 font-bold">{emailDetails.subject}</span>
        </div>
      </div>

      {/* Authentication Mechanisms Grid (SPF, DKIM, DMARC) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* SPF */}
        <div className={`p-3 rounded-lg border font-mono text-xs ${
          isSpfPass ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/25 border-rose-500/40'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-slate-200">SPF Validation</span>
            {isSpfPass ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
            {emailDetails.spf}
          </p>
        </div>

        {/* DKIM */}
        <div className={`p-3 rounded-lg border font-mono text-xs ${
          isDkimPass ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/25 border-rose-500/40'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-slate-200">DKIM Signature</span>
            {isDkimPass ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
            {emailDetails.dkim}
          </p>
        </div>

        {/* DMARC */}
        <div className={`p-3 rounded-lg border font-mono text-xs ${
          isDmarcPass ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/25 border-rose-500/40'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-slate-200">DMARC Policy</span>
            {isDmarcPass ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
            {emailDetails.dmarc}
          </p>
        </div>
      </div>

      {/* Attachment & Payload Forensic Details */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-2">
        <div className="flex items-center gap-2 text-rose-400 font-bold mb-1">
          <ShieldAlert className="w-4 h-4" />
          <span>Extracted Attachment Telemetry</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-300">
          <div>Filename: <strong className="text-amber-300">{emailDetails.attachmentName}</strong></div>
          <div className="truncate" title={emailDetails.attachmentHash}>
            SHA-256: <span className="text-cyan-300">{emailDetails.attachmentHash}</span>
          </div>
        </div>

        {emailDetails.bodySnippet && (
          <div className="mt-3 pt-2.5 border-t border-slate-850">
            <div className="text-slate-500 uppercase text-[10px] mb-1">Simulated Message Body Excerpt:</div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-300 italic text-[11px]">
              "{emailDetails.bodySnippet}"
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
