import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Terminal,
  ShieldAlert,
  Clock,
  Activity,
  Award,
  BookOpen,
  Target,
  FileText,
  Search,
  CheckCircle2,
  Copy,
  Check,
  Radio,
  Network,
  Cpu,
  Mail,
  Flame,
  ArrowLeft
} from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

import KqlQueryEditor from '../components/KqlQueryEditor';
import LogTable from '../components/LogTable';
import TimelineViewer from '../components/TimelineViewer';
import AlertPanel from '../components/AlertPanel';
import MitreAttackPanel from '../components/MitreAttackPanel';
import InvestigationTasks from '../components/InvestigationTasks';
import ResponseActionCenter from '../components/ResponseActionCenter';
import EvidenceAndNotes from '../components/EvidenceAndNotes';

import EmailAnalysisModal from '../components/panels/EmailAnalysisModal';
import ProcessTreeViewer from '../components/panels/ProcessTreeViewer';
import NetworkTrafficChart from '../components/panels/NetworkTrafficChart';
import HostRelationshipGraph from '../components/panels/HostRelationshipGraph';
import BackupIntegrityPanel from '../components/panels/BackupIntegrityPanel';

export default function InvestigationPage() {
  const { caseId } = useParams();
  const { setActiveCaseId, notify, updateScoreAndRank } = useLab();

  const [caseData, setCaseData] = useState(null);
  const [events, setEvents] = useState([]);
  const [displayedEvents, setDisplayedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queryLoading, setQueryLoading] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');
  const [lastQueryResult, setLastQueryResult] = useState(null);
  const [activeTab, setActiveTab] = useState('telemetry'); // 'briefing', 'telemetry', 'alerts_timeline', 'specialized', 'mitre', 'tasks', 'actions', 'notes'
  const [copiedFlag, setCopiedFlag] = useState(false);

  useEffect(() => {
    if (caseId) {
      setActiveCaseId(caseId);
    }
  }, [caseId, setActiveCaseId]);

  const loadCaseData = useCallback(async () => {
    try {
      const [cRes, eRes] = await Promise.all([
        api.getCaseById(caseId),
        api.getCaseEvents(caseId)
      ]);

      if (cRes.success) {
        setCaseData(cRes.case);
        if (cRes.case.progress?.score !== undefined) {
          // trigger background refresh of profile
          api.getProfile().then(p => {
            if (p.success) updateScoreAndRank(p.profile.totalScore, p.profile.currentRank);
          });
        }
      }

      if (eRes.success) {
        setEvents(eRes.events);
        setDisplayedEvents(eRes.events);
      }
    } catch (err) {
      console.error('Failed to load case data:', err);
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [caseId, notify, updateScoreAndRank]);

  useEffect(() => {
    loadCaseData();
  }, [loadCaseData]);

  // Execute safe KQL query
  const handleRunQuery = async (overrideQuery) => {
    const q = overrideQuery !== undefined ? overrideQuery : currentQuery;
    setQueryLoading(true);
    try {
      const res = await api.queryCaseEvents(caseId, q);
      setLastQueryResult(res);
      if (res.success) {
        setDisplayedEvents(res.results);
      } else {
        notify(`KQL Syntax Error: ${res.error}`, 'error');
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setQueryLoading(false);
    }
  };

  // Toggle evidence marking
  const handleToggleEvidence = async (eventObj) => {
    const currentEvidence = caseData?.progress?.evidenceCollected || [];
    const isSaved = currentEvidence.some(e => e.id === eventObj.id);

    try {
      if (isSaved) {
        await api.removeEvidence(caseId, eventObj.id);
        notify('Removed event from evidence bag.', 'info');
      } else {
        await api.addEvidence(caseId, eventObj);
        notify(`Saved event [${eventObj.id}] to evidence bag.`, 'success');
      }
      loadCaseData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCopyFlag = (flag) => {
    navigator.clipboard.writeText(flag);
    setCopiedFlag(true);
    notify('Flag copied to clipboard!', 'success');
    setTimeout(() => setCopiedFlag(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-slate-400 font-mono text-xs">
        <Activity className="w-5 h-5 text-cyan-400 animate-spin mr-2" />
        <span>Initializing SOC Investigation Workspace for {caseId}...</span>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center text-slate-400 font-mono">
        <h2 className="text-lg text-rose-400 mb-2">Case Study Not Found</h2>
        <Link to="/challenges" className="text-cyan-400 hover:underline">
          Return to Challenge Center
        </Link>
      </div>
    );
  }

  const evidenceIds = (caseData.progress?.evidenceCollected || []).map(e => e.id);
  const alertsList = events.filter(e => e.Severity === 'Critical' || e.Severity === 'High' || e.Table === 'SecurityAlert');
  const unlockedFlag = caseData.progress?.unlockedFlag;
  const isCompleted = caseData.progress?.isCompleted;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
      
      {/* Workspace Header Strip */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Link to="/challenges" className="hover:text-cyan-300 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Challenges</span>
            </Link>
            <span className="text-slate-600">/</span>
            <span className="uppercase text-slate-300 font-bold">{caseData.id}</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">{caseData.category}</span>
          </div>

          <h1 className="text-lg sm:text-xl font-black text-slate-100 flex items-center gap-2.5">
            <span>{caseData.title}</span>
            {isCompleted && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>CASE SOLVED</span>
              </span>
            )}
          </h1>
        </div>

        {/* Score & Progress Badge */}
        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
            <span className="text-slate-500 block text-[10px] uppercase">Case Score</span>
            <span className="text-amber-400 font-bold text-sm">
              {caseData.progress?.score || 0}
            </span>
            <span className="text-slate-500 text-xs"> / {caseData.points} pts</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
            <span className="text-slate-500 block text-[10px] uppercase">Tasks Solved</span>
            <span className="text-cyan-300 font-bold text-sm">
              {caseData.questions.filter(q => q.isSolved).length}
            </span>
            <span className="text-slate-500 text-xs"> / {caseData.questions.length}</span>
          </div>
        </div>
      </div>

      {/* Unlocked Flag Banner */}
      {unlockedFlag && (
        <div className="bg-emerald-950/80 border-2 border-emerald-500/80 rounded-xl p-5 shadow-2xl animate-fadeIn glow-emerald flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-900/80 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
              <Award className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
                  CTF INCIDENT OBJECTIVE SOLVED — FLAG EARNED
                </span>
              </div>
              <div className="text-base sm:text-lg font-mono font-black text-slate-100 select-all mt-0.5">
                {unlockedFlag}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopyFlag(unlockedFlag)}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold font-mono text-xs shadow-md flex items-center gap-1.5 transition-colors"
            >
              {copiedFlag ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedFlag ? 'Copied Flag!' : 'Copy Flag'}</span>
            </button>
            <Link
              to="/flags"
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-750 text-slate-300 hover:text-slate-100 text-xs font-mono transition-colors"
            >
              View Flag Vault
            </Link>
          </div>
        </div>
      )}

      {/* Investigation Tab Navigation */}
      <div className="flex items-center gap-1 border-b border-slate-800 overflow-x-auto pb-1 font-mono text-xs">
        <button
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'telemetry'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>SIEM Telemetry &amp; KQL</span>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'tasks'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Investigation Tasks ({caseData.questions.filter(q => q.isSolved).length}/{caseData.questions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('actions')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'actions'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Defensive Actions ({caseData.progress?.actionsTaken?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('alerts_timeline')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'alerts_timeline'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Alerts &amp; Timeline</span>
        </button>

        {/* Specialized Forensics Tab (Case specific) */}
        {(caseData.emailDetails || caseData.processTree || caseData.networkStats || caseData.hostGraph) && (
          <button
            onClick={() => setActiveTab('specialized')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
              activeTab === 'specialized'
                ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {caseData.emailDetails && <Mail className="w-3.5 h-3.5 text-cyan-400" />}
            {caseData.networkStats && <Activity className="w-3.5 h-3.5 text-cyan-400" />}
            {caseData.hostGraph && <Network className="w-3.5 h-3.5 text-cyan-400" />}
            <span>Specialized Forensics</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('mitre')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'mitre'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>MITRE ATT&amp;CK</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'notes'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Evidence &amp; Notes ({evidenceIds.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('briefing')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-t-lg border-t border-l border-r transition-all ${
            activeTab === 'briefing'
              ? 'bg-slate-900 border-slate-800 text-cyan-400 font-bold border-b-transparent'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Scenario Briefing</span>
        </button>
      </div>

      {/* Tab 1: SIEM Telemetry & KQL Query Engine */}
      {activeTab === 'telemetry' && (
        <div className="space-y-4">
          <KqlQueryEditor
            query={currentQuery}
            setQuery={setCurrentQuery}
            onRun={handleRunQuery}
            loading={queryLoading}
            prewrittenQueries={caseData.prewrittenQueries}
            lastResult={lastQueryResult}
          />

          <LogTable
            events={displayedEvents}
            evidenceIds={evidenceIds}
            onToggleEvidence={handleToggleEvidence}
            loading={queryLoading}
          />
        </div>
      )}

      {/* Tab 2: Investigation Tasks */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <InvestigationTasks
            caseId={caseId}
            questions={caseData.questions}
            onQuestionAnswered={loadCaseData}
          />
        </div>
      )}

      {/* Tab 3: Defensive Containment Actions */}
      {activeTab === 'actions' && (
        <div className="space-y-4">
          <ResponseActionCenter
            caseId={caseId}
            availableActions={caseData.availableActions}
            actionsTaken={caseData.progress?.actionsTaken || []}
            onActionExecuted={loadCaseData}
          />
        </div>
      )}

      {/* Tab 4: Alerts & Incident Timeline */}
      {activeTab === 'alerts_timeline' && (
        <div className="space-y-6">
          <AlertPanel alerts={alertsList} />
          <TimelineViewer events={events} />
        </div>
      )}

      {/* Tab 5: Specialized Forensics Panels */}
      {activeTab === 'specialized' && (
        <div className="space-y-6">
          {caseData.emailDetails && <EmailAnalysisModal emailDetails={caseData.emailDetails} />}
          {caseData.processTree && <ProcessTreeViewer processTree={caseData.processTree} />}
          {caseData.networkStats && <NetworkTrafficChart networkStats={caseData.networkStats} />}
          {caseData.hostGraph && <HostRelationshipGraph hostGraph={caseData.hostGraph} />}
          {caseData.backupReport && <BackupIntegrityPanel backupReport={caseData.backupReport} />}
        </div>
      )}

      {/* Tab 6: MITRE ATT&CK Matrix */}
      {activeTab === 'mitre' && (
        <div className="space-y-4">
          <MitreAttackPanel mappings={caseData.mitreMapping} />
        </div>
      )}

      {/* Tab 7: Evidence & Notes */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <EvidenceAndNotes
            caseId={caseId}
            evidence={caseData.progress?.evidenceCollected || []}
            initialNotes={caseData.progress?.notes || ''}
            onNotesUpdated={loadCaseData}
            onRemoveEvidence={async (id) => {
              await api.removeEvidence(caseId, id);
              loadCaseData();
            }}
          />
        </div>
      )}

      {/* Tab 8: Scenario Briefing & Post-Mortem */}
      {activeTab === 'briefing' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
          <div>
            <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider font-mono mb-2">
              Incident Background &amp; Scenario Description
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono">
              {caseData.scenario}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono mb-2">
              Core Learning Objectives
            </h3>
            <ul className="space-y-2 text-xs text-slate-300 font-mono">
              {caseData.learningObjectives?.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {caseData.backgroundConcepts && (
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono mb-3">
                Foundational Cybersecurity Concepts
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                {Object.entries(caseData.backgroundConcepts).map(([conceptKey, conceptText]) => (
                  <div key={conceptKey} className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-cyan-400 font-bold uppercase text-[11px] mb-1">
                      {conceptKey.replace(/([A-Z])/g, ' $1')}
                    </div>
                    <div className="text-slate-300 leading-relaxed text-[11px]">
                      {conceptText}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post-Investigation Debrief & Interview Questions (Only if completed) */}
          {caseData.postInvestigationExplanation && (
            <div className="p-5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-4">
              <h3 className="text-sm font-bold text-emerald-300 uppercase tracking-wider font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Post-Incident Analysis &amp; Technical Lessons Learned</span>
              </h3>
              <p className="text-xs text-slate-300 font-mono leading-relaxed">
                {caseData.postInvestigationExplanation.summary}
              </p>

              <div>
                <div className="text-xs font-bold text-slate-200 mb-2 font-mono">Key SOC Analyst Takeaways:</div>
                <ul className="space-y-1 text-xs text-slate-300 font-mono list-disc pl-5">
                  {caseData.postInvestigationExplanation.keyTakeaways?.map((takeaway, tIdx) => (
                    <li key={tIdx}>{takeaway}</li>
                  ))}
                </ul>
              </div>

              {caseData.interviewQuestions && (
                <div className="pt-3 border-t border-emerald-500/20">
                  <div className="text-xs font-bold text-cyan-300 mb-2 font-mono">
                    Related Technical SOC Interview Preparation:
                  </div>
                  <div className="space-y-2">
                    {caseData.interviewQuestions.map((iq, iIdx) => (
                      <div key={iIdx} className="p-3 rounded bg-slate-950 border border-slate-800 text-xs font-mono">
                        <strong className="text-slate-200">Q: {iq.question}</strong>
                        <p className="text-slate-400 mt-1">A: {iq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
