import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldAlert,
  GitBranch,
  Zap,
  Sliders,
  FileText,
  Edit3,
  Check,
  X,
  Plus,
  Layers,
  TrendingUp,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useActiveAnalysisLoader } from '../hooks/useActiveAnalysisLoader';
import { useProjects } from '../context/ProjectContext';
import api from '../services/api';

export default function AnalysisResultPage() {
  const { loading, error, project, analysis } = useActiveAnalysisLoader('analysis');
  const { setActiveAnalysis } = useProjects();

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [activeTab, setActiveTab] = useState('requirements');

  const persistUpdate = async (patch, decisionNote) => {
    setSaving(true);
    setBannerMsg('');
    try {
      const { data } = await api.put(`/analysis/${analysis._id}`, {
        ...patch,
        decisionNote,
      });
      setActiveAnalysis(data.analysis);
      setBannerMsg('Changes saved to MongoDB and logged in Decision Tracker.');
    } catch (err) {
      setBannerMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleMoveRequirement = async (req, fromStatus, toStatus) => {
    if (fromStatus === toStatus) return;
    const mapKey = {
      confirmed: 'confirmedRequirements',
      unclear: 'unclearRequirements',
      missing: 'missingRequirements',
    };
    const sourceList = (analysis[mapKey[fromStatus]] || []).filter((r) => r.id !== req.id);
    const updatedItem = {
      ...req,
      status: toStatus,
      approved: toStatus === 'confirmed',
      sourceType: toStatus === 'confirmed' ? 'client_confirmed' : req.sourceType,
    };
    const targetList = [...(analysis[mapKey[toStatus]] || []), updatedItem];

    await persistUpdate(
      {
        [mapKey[fromStatus]]: sourceList,
        [mapKey[toStatus]]: targetList,
      },
      {
        requirementId: req.id,
        requirementTitle: req.title,
        oldValue: fromStatus,
        newValue: toStatus,
        previousStatus: fromStatus,
        newStatus: toStatus,
        decisionStatus: toStatus === 'confirmed' ? 'confirmed' : 'modified',
        notes: `Moved requirement from ${fromStatus} to ${toStatus}.`,
      }
    );
  };

  const handleSaveEdit = async (req, statusKey) => {
    const mapKey = {
      confirmed: 'confirmedRequirements',
      unclear: 'unclearRequirements',
      missing: 'missingRequirements',
    };
    const list = (analysis[mapKey[statusKey]] || []).map((r) =>
      r.id === req.id ? { ...r, title: editTitle, description: editDesc } : r
    );
    await persistUpdate(
      { [mapKey[statusKey]]: list },
      {
        requirementId: req.id,
        requirementTitle: editTitle,
        oldValue: req.title,
        newValue: editTitle,
        previousStatus: statusKey,
        newStatus: statusKey,
        decisionStatus: 'modified',
        notes: 'Edited requirement text.',
      }
    );
    setEditingId(null);
  };

  const handleApproveAssumption = async (assumption, approved) => {
    const updated = (analysis.assumptions || []).map((a) =>
      a.id === assumption.id
        ? { ...a, approved, layer: approved ? 'client_confirmed' : a.layer }
        : a
    );
    await persistUpdate(
      { assumptions: updated },
      {
        requirementId: assumption.id,
        requirementTitle: assumption.statement,
        oldValue: assumption.layer,
        newValue: approved ? 'client_confirmed' : 'rejected',
        previousStatus: 'assumption',
        newStatus: approved ? 'client_confirmed' : 'rejected',
        decisionStatus: approved ? 'approved_assumption' : 'rejected',
        notes: approved ? 'User approved assumption.' : 'User rejected assumption.',
      }
    );
  };

  const handleResolveContradiction = async (contra) => {
    const updated = (analysis.contradictions || []).map((c) =>
      c.id === contra.id ? { ...c, resolved: !c.resolved } : c
    );
    await persistUpdate(
      { contradictions: updated },
      {
        requirementId: contra.id,
        requirementTitle: contra.explanation,
        oldValue: contra.resolved ? 'resolved' : 'unresolved',
        newValue: !contra.resolved ? 'resolved' : 'unresolved',
        decisionStatus: 'resolved',
        notes: 'Toggled contradiction resolution.',
      }
    );
  };

  if (loading) {
    return (
      <DashboardLayout title="Requirement Analysis">
        <LoadingState label="Loading intelligence report..." />
      </DashboardLayout>
    );
  }

  if (error || !analysis) {
    return (
      <DashboardLayout title="Requirement Analysis">
        <EmptyState
          title={error || 'No Analysis Found'}
          description="Run a new requirement analysis to inspect confirmed requirements, gaps, vague terms, and intelligence panels."
          actionLabel="New Analysis"
          actionTo="/new-analysis"
        />
      </DashboardLayout>
    );
  }

  const confirmed = analysis.confirmedRequirements || [];
  const unclear = analysis.unclearRequirements || [];
  const missing = analysis.missingRequirements || [];
  const completeness = analysis.completeness || { score: analysis.completenessScore || 0 };

  const renderReqGroup = (items, statusKey, badgeColor, Icon) => (
    <div className="glass-panel rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${badgeColor}`} />
          <h3 className="font-display font-semibold text-base capitalize">{statusKey} Requirements</h3>
        </div>
        <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/5 text-[#A9ADC3]">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-[#A9ADC3] py-4 text-center">No items in this category.</p>
      ) : (
        <div className="space-y-3">
          {items.map((req) => (
            <div key={req.id} className="rounded-xl bg-[#080912]/80 border border-white/[0.07] p-4 space-y-2.5">
              {editingId === req.id ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#10111D] border border-[#9275FF]/40 text-sm text-white"
                  />
                  <textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#10111D] border border-[#9275FF]/40 text-xs text-white"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveEdit(req, statusKey)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 text-[#A9ADC3] text-xs"
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">{req.title}</span>
                        <StatusBadge status={req.status} />
                        <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-[#A9ADC3]">
                          {req.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#A9ADC3] mt-1 leading-relaxed">{req.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(req.id);
                        setEditTitle(req.title);
                        setEditDesc(req.description);
                      }}
                      className="p-1.5 rounded-lg text-[#A9ADC3] hover:text-white hover:bg-white/5"
                      title="Edit requirement"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="rounded-lg bg-[#10111D] border border-white/[0.06] px-3 py-2 text-[11px] text-[#A9ADC3]">
                    <span className="text-[#20B9E8] font-semibold">Original Evidence: </span>
                    {req.evidence || 'No direct phrase in message'}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-[#A9ADC3]/80">
                      Source: <span className="text-white">{req.sourceType?.replace(/_/g, ' ')}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {statusKey !== 'confirmed' && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleMoveRequirement(req, statusKey, 'confirmed')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[11px] text-emerald-300 hover:bg-emerald-500/25"
                        >
                          Confirm
                        </button>
                      )}
                      {statusKey !== 'unclear' && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleMoveRequirement(req, statusKey, 'unclear')}
                          className="px-2.5 py-1 rounded-lg bg-[#F3C36D]/15 border border-[#F3C36D]/30 text-[11px] text-[#F3C36D] hover:bg-[#F3C36D]/25"
                        >
                          Mark Unclear
                        </button>
                      )}
                      {statusKey !== 'missing' && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleMoveRequirement(req, statusKey, 'missing')}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-[11px] text-rose-300 hover:bg-rose-500/25"
                        >
                          Reject / Missing
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <DashboardLayout
      title={project?.title || 'Requirement Analysis'}
      subtitle={`Domain: ${analysis.projectDomain?.replace(/_/g, ' ')} • Engine: ${analysis.analysisSource}`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/domino/${analysis._id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10111D] border border-white/10 text-xs font-medium hover:border-[#9275FF]/40"
          >
            <Zap className="w-3.5 h-3.5 text-[#F3C36D]" />
            Domino Effect
          </Link>
          <Link
            to={`/dependencies/${analysis._id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10111D] border border-white/10 text-xs font-medium hover:border-[#20B9E8]/40"
          >
            <GitBranch className="w-3.5 h-3.5 text-[#20B9E8]" />
            Dependencies
          </Link>
          <Link
            to={`/simulator/${analysis._id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10111D] border border-white/10 text-xs font-medium hover:border-[#9275FF]/40"
          >
            <Sliders className="w-3.5 h-3.5 text-[#9275FF]" />
            What-If
          </Link>
          {project?._id && (
            <Link
              to={`/brief/${project._id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-xs font-semibold text-white"
            >
              <FileText className="w-3.5 h-3.5" />
              Project Brief
            </Link>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {bannerMsg && (
          <div className="rounded-xl bg-[#111A35] border border-[#20B9E8]/35 px-4 py-3 text-xs text-[#20B9E8]">
            {bannerMsg}
          </div>
        )}

        {/* Top Summary & Completeness */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 glass-panel rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs uppercase tracking-wider text-[#20B9E8] font-semibold">Analysis Summary</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#A9ADC3]">
                {analysis.analysisSource === 'llm-hybrid' ? 'LLM + Rule Hybrid' : 'Rule-Based NLP Fallback'}
              </span>
            </div>
            <p className="text-sm text-white leading-relaxed">{analysis.summary}</p>
            {analysis.llmFallbackReason && (
              <p className="text-[11px] text-[#A9ADC3]">{analysis.llmFallbackReason}</p>
            )}
            {project?.originalRequest && (
              <div className="mt-2 rounded-xl bg-[#080912] border border-white/[0.06] p-3.5 text-xs text-[#A9ADC3]">
                <span className="text-white font-semibold">Original Client Message: </span>
                &ldquo;{project.originalRequest}&rdquo;
              </div>
            )}
          </div>

          <div className="lg:col-span-4 glass-panel rounded-2xl p-6 border border-[#7652EF]/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#A9ADC3] uppercase">Completeness Score</span>
                <TrendingUp className="w-4 h-4 text-[#20B9E8]" />
              </div>
              <div className="font-display text-4xl font-extrabold text-white mt-2">
                {completeness.score ?? analysis.completenessScore ?? 0}
                <span className="text-lg text-[#A9ADC3] font-normal">/100</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 mt-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7652EF] to-[#20B9E8]"
                  style={{ width: `${completeness.score ?? analysis.completenessScore ?? 0}%` }}
                />
              </div>
            </div>
            <p className="text-[11px] text-[#A9ADC3] mt-4 leading-relaxed">
              {completeness.disclaimer ||
                'Indicative readiness score based on documented requirement categories. A high score does not guarantee project success.'}
            </p>
          </div>
        </div>

        {/* Workspace Section Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {[
            { id: 'requirements', label: `Requirements (${confirmed.length + unclear.length + missing.length})` },
            { id: 'vague', label: `Vague Terms (${(analysis.vagueTerms || []).length})` },
            { id: 'deliverables', label: `Deliverables & DoD (${(analysis.deliverables || []).length})` },
            {
              id: 'firewall',
              label: `Firewall, Contradictions & Scope (${
                (analysis.assumptions || []).length +
                (analysis.contradictions || []).length +
                (analysis.scopeAlerts || []).length
              })`,
            },
            { id: 'completeness', label: 'Completeness Breakdown' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-[#7652EF]/25 text-white border border-[#9275FF]/40'
                  : 'bg-[#10111D] text-[#A9ADC3] border border-white/5 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'requirements' && (
          <div className="grid xl:grid-cols-3 gap-6">
            {renderReqGroup(confirmed, 'confirmed', 'text-emerald-400', CheckCircle2)}
            {renderReqGroup(unclear, 'unclear', 'text-[#F3C36D]', AlertTriangle)}
            {renderReqGroup(missing, 'missing', 'text-rose-400', XCircle)}
          </div>
        )}

        {activeTab === 'vague' && (
          <div className="grid md:grid-cols-2 gap-4">
            {(analysis.vagueTerms || []).length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-sm text-[#A9ADC3]">
                No vague terms detected in this client message.
              </div>
            ) : (
              analysis.vagueTerms.map((vt) => (
                <div key={vt.id} className="glass-panel rounded-2xl p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-[#F3C36D] text-base">&ldquo;{vt.term}&rdquo;</span>
                    <StatusBadge status={vt.severity} />
                  </div>
                  <p className="text-xs text-white leading-relaxed">{vt.reason}</p>
                  <div className="rounded-xl bg-[#080912] p-3 text-xs text-[#A9ADC3] border border-white/10">
                    <span className="text-[#20B9E8] font-semibold">Clarification Needed: </span>
                    {vt.clarificationNeeded}
                  </div>
                  <div className="text-[11px] text-[#A9ADC3]/80 italic">Source sentence: &ldquo;{vt.sentence}&rdquo;</div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'deliverables' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#20B9E8]" />
                Deliverables Checklist
              </h3>
              {(analysis.deliverables || []).map((d) => (
                <div key={d.id} className="rounded-xl bg-[#080912]/80 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{d.name}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="text-[11px] text-[#A9ADC3]">Type: {d.type} • Evidence: {d.evidence}</div>
                  {d.checklistSteps?.length > 0 && (
                    <ul className="space-y-1 pt-1">
                      {d.checklistSteps.map((step) => (
                        <li key={step} className="text-xs text-[#A9ADC3] flex items-center gap-2">
                          <Plus className="w-3 h-3 text-[#9275FF]" />
                          {step}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="glass-panel rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Definition of Done (DoD)
              </h3>
              {(analysis.definitionOfDone || []).map((dod) => (
                <div key={dod.id} className="rounded-xl bg-[#080912]/80 border border-white/10 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{dod.requirementTitle}</span>
                    <StatusBadge status={dod.status} />
                  </div>
                  <p className="text-xs text-[#A9ADC3] leading-relaxed">{dod.criteria}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'firewall' && (
          <div className="space-y-6">
            {/* Assumption Firewall */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-[#F3C36D]" />
                  Assumption Firewall
                </h3>
                <span className="text-xs text-[#A9ADC3]">Client approval required before treating assumptions as confirmed</span>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {(analysis.assumptions || []).map((a) => (
                  <div key={a.id} className="rounded-xl bg-[#080912]/80 border border-white/10 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-[#20B9E8]">
                        {a.layer?.replace(/_/g, ' ')}
                      </span>
                      <StatusBadge status={a.approved ? 'confirmed' : 'unclear'} label={a.approved ? 'Approved' : 'Needs Approval'} />
                    </div>
                    <p className="text-sm text-white">{a.statement}</p>
                    <p className="text-xs text-[#A9ADC3]">Risk if wrong: {a.riskIfWrong}</p>
                    {a.requiresClientApproval && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApproveAssumption(a, true)}
                          className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300"
                        >
                          Approve as Client-Confirmed
                        </button>
                        {a.approved && (
                          <button
                            type="button"
                            onClick={() => handleApproveAssumption(a, false)}
                            className="px-3 py-1 rounded-lg bg-white/5 text-xs text-[#A9ADC3]"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Contradictions */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-rose-300">Contradiction Detection</h3>
              {(analysis.contradictions || []).length === 0 ? (
                <p className="text-xs text-[#A9ADC3]">No conflicting statements detected in this request.</p>
              ) : (
                analysis.contradictions.map((c) => (
                  <div key={c.id} className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={c.severity} />
                      <button
                        type="button"
                        onClick={() => handleResolveContradiction(c)}
                        className="px-3 py-1 rounded-lg bg-[#080912] border border-white/15 text-xs text-white"
                      >
                        {c.resolved ? 'Resolved ✓' : 'Mark Resolved'}
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-[#080912]/80 border border-white/10">
                        <span className="text-rose-300 font-semibold">Statement A: </span>&ldquo;{c.statementA}&rdquo;
                      </div>
                      <div className="p-3 rounded-lg bg-[#080912]/80 border border-white/10">
                        <span className="text-rose-300 font-semibold">Statement B: </span>&ldquo;{c.statementB}&rdquo;
                      </div>
                    </div>
                    <p className="text-xs text-white">{c.explanation}</p>
                    <p className="text-xs text-[#F3C36D]">Ask client: {c.resolutionQuestion}</p>
                  </div>
                ))
              )}
            </div>

            {/* Scope Creep Alerts */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#9275FF]">Scope Creep Detection</h3>
              {(analysis.scopeAlerts || []).length === 0 ? (
                <p className="text-xs text-[#A9ADC3]">No expanding or open-ended scope alerts flagged.</p>
              ) : (
                analysis.scopeAlerts.map((sa) => (
                  <div key={sa.id} className="rounded-xl bg-[#080912]/80 border border-[#9275FF]/30 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#F3C36D]">Requires Client Approval</span>
                      <StatusBadge status={sa.severity} />
                    </div>
                    <p className="text-xs text-[#A9ADC3]">Original scope: {sa.originalScope}</p>
                    <p className="text-sm text-white">{sa.expandedExpectation}</p>
                    <div className="text-xs text-[#20B9E8]">
                      Affected deliverables: {(sa.affectedDeliverables || []).join(', ')}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'completeness' && (
          <div className="glass-panel rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-semibold">Requirement Completeness Breakdown</h3>
              <p className="text-xs text-[#A9ADC3] mt-1">{completeness.methodology}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(completeness.categoryDetails || []).map((cat) => (
                <div key={cat.category} className="rounded-xl bg-[#080912]/80 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{cat.category}</span>
                    <StatusBadge status={cat.status} />
                  </div>
                  <div className="text-xs font-mono text-[#20B9E8]">
                    Score: {cat.earned}/{cat.weight}
                  </div>
                  <p className="text-xs text-[#A9ADC3]">{cat.details}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
