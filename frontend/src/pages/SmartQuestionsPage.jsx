import { useState } from 'react';
import { HelpCircle, CheckCircle2, Save } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useActiveAnalysisLoader } from '../hooks/useActiveAnalysisLoader';
import { useProjects } from '../context/ProjectContext';
import api from '../services/api';

export default function SmartQuestionsPage() {
  const { loading, error, project, analysis } = useActiveAnalysisLoader('analysis');
  const { setActiveAnalysis } = useProjects();
  const [savingId, setSavingId] = useState(null);
  const [draftAnswers, setDraftAnswers] = useState({});

  const handleToggleAnswered = async (q) => {
    setSavingId(q.id);
    try {
      const answerText = draftAnswers[q.id] ?? q.answerText ?? '';
      const updated = (analysis.smartQuestions || []).map((item) =>
        item.id === q.id ? { ...item, answered: !item.answered, answerText } : item
      );
      const { data } = await api.put(`/analysis/${analysis._id}`, {
        smartQuestions: updated,
        decisionNote: {
          requirementId: q.id,
          requirementTitle: q.question,
          oldValue: q.answered ? 'answered' : 'open',
          newValue: !q.answered ? 'answered' : 'open',
          decisionStatus: !q.answered ? 'resolved' : 'modified',
          notes: answerText || 'Marked clarification question status.',
        },
      });
      setActiveAnalysis(data.analysis);
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Smart Follow-Up Questions">
        <LoadingState label="Loading prioritized client questions..." />
      </DashboardLayout>
    );
  }

  if (error || !analysis) {
    return (
      <DashboardLayout title="Smart Follow-Up Questions">
        <EmptyState
          icon={HelpCircle}
          title={error || 'No Smart Questions Generated'}
          description="Run an analysis on a client message to generate prioritized clarification questions."
          actionLabel="New Analysis"
          actionTo="/new-analysis"
        />
      </DashboardLayout>
    );
  }

  const questions = analysis.smartQuestions || [];
  const groups = ['critical', 'important', 'optional'];

  return (
    <DashboardLayout
      title="Smart Follow-Up Questions"
      subtitle={`${project?.title || 'Project'} — Prioritized questions based strictly on missing & unclear requirements`}
    >
      <div className="space-y-8">
        {groups.map((prio) => {
          const items = questions.filter((q) => q.priority === prio);
          if (items.length === 0) return null;

          return (
            <div key={prio} className="space-y-4">
              <div className="flex items-center gap-3">
                <StatusBadge status={prio} label={`${prio} Priority`} />
                <span className="text-xs text-[#A9ADC3]">{items.length} question(s)</span>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {items.map((q) => (
                  <div
                    key={q.id}
                    className={`glass-panel rounded-2xl p-5 space-y-3 border ${
                      q.answered ? 'border-emerald-500/35 opacity-85' : 'border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#20B9E8] font-semibold">
                          {q.category}
                        </span>
                        <h3 className="text-sm font-semibold text-white mt-1">{q.question}</h3>
                      </div>
                      {q.answered && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                    </div>

                    <p className="text-xs text-[#A9ADC3] leading-relaxed">
                      <span className="text-[#F3C36D] font-semibold">Why it matters: </span>
                      {q.whyItMatters}
                    </p>

                    <div className="pt-2 space-y-2">
                      <input
                        type="text"
                        value={draftAnswers[q.id] ?? q.answerText ?? ''}
                        onChange={(e) => setDraftAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="Record client answer or clarification note..."
                        className="w-full px-3 py-2 rounded-xl bg-[#080912] border border-white/15 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={savingId === q.id}
                        onClick={() => handleToggleAnswered(q)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                          q.answered
                            ? 'bg-white/10 text-[#A9ADC3]'
                            : 'bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/30'
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        {q.answered ? 'Reopen Question' : 'Save & Mark Answered'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
