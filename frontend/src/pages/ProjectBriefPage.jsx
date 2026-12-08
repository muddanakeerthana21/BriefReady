import { useEffect, useState } from 'react';
import { FileText, Save, Copy, Download, CheckCircle2, Clock } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useActiveAnalysisLoader } from '../hooks/useActiveAnalysisLoader';
import { useProjects } from '../context/ProjectContext';
import api from '../services/api';

const LIST_SECTIONS = [
  { key: 'projectObjectives', title: '2. Project Objectives' },
  { key: 'confirmedRequirements', title: '3. Confirmed Requirements' },
  { key: 'unclearRequirements', title: '4. Unclear Requirements' },
  { key: 'missingInformation', title: '5. Missing Information' },
  { key: 'deliverables', title: '6. Deliverables' },
  { key: 'constraints', title: '7. Constraints' },
  { key: 'responsibilities', title: '8. Responsibilities' },
  { key: 'dependencies', title: '9. Dependencies' },
  { key: 'risksAndImpacts', title: '10. Risks & Potential Impacts' },
  { key: 'clarificationQuestions', title: '11. Client Clarification Questions' },
  { key: 'definitionOfDone', title: '12. Definition of Done' },
];

export default function ProjectBriefPage() {
  const { loading, error, project } = useActiveAnalysisLoader('project');
  const { decisions, setActiveProject, loadProjectBundle } = useProjects();

  const [brief, setBrief] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (project?.projectBrief) {
      setBrief({
        projectOverview: project.projectBrief.projectOverview || '',
        projectObjectives: project.projectBrief.projectObjectives || [],
        confirmedRequirements: project.projectBrief.confirmedRequirements || [],
        unclearRequirements: project.projectBrief.unclearRequirements || [],
        missingInformation: project.projectBrief.missingInformation || [],
        deliverables: project.projectBrief.deliverables || [],
        constraints: project.projectBrief.constraints || [],
        responsibilities: project.projectBrief.responsibilities || [],
        dependencies: project.projectBrief.dependencies || [],
        risksAndImpacts: project.projectBrief.risksAndImpacts || [],
        clarificationQuestions: project.projectBrief.clarificationQuestions || [],
        definitionOfDone: project.projectBrief.definitionOfDone || [],
        customNotes: project.projectBrief.customNotes || '',
      });
    }
  }, [project]);

  const handleListChange = (key, rawText) => {
    const lines = rawText.split('\n');
    setBrief((prev) => ({ ...prev, [key]: lines }));
  };

  const handleSaveBrief = async (finalize = false) => {
    if (!project?._id || !brief) return;
    setSaving(true);
    setStatusMsg('');
    try {
      const cleaned = { ...brief };
      LIST_SECTIONS.forEach(({ key }) => {
        cleaned[key] = (brief[key] || []).map((s) => s.trim()).filter(Boolean);
      });
      const { data } = await api.put(`/projects/${project._id}/brief`, {
        projectBrief: cleaned,
        ...(finalize ? { projectStatus: 'brief_finalized' } : {}),
      });
      setActiveProject(data.project);
      await loadProjectBundle(project._id);
      setStatusMsg(finalize ? 'Project Brief finalized and saved.' : 'Project Brief saved to MongoDB.');
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyBrief = async () => {
    if (!brief || !project) return;
    const textParts = [
      `# ${project.title} — Project Brief`,
      `\n## 1. Project Overview\n${brief.projectOverview}`,
      ...LIST_SECTIONS.map(
        ({ key, title }) => `\n## ${title}\n${(brief[key] || []).map((l) => `- ${l}`).join('\n') || '- To be confirmed'}`
      ),
      brief.customNotes ? `\n## Additional Notes\n${brief.customNotes}` : '',
    ];
    await navigator.clipboard.writeText(textParts.join('\n'));
    setStatusMsg('Project Brief copied to clipboard.');
  };

  const handleExportPdf = async () => {
    if (!project?._id) return;
    setExporting(true);
    setStatusMsg('');
    try {
      const response = await api.get(`/projects/${project._id}/export`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'brief'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setStatusMsg('PDF brief downloaded.');
    } catch (err) {
      setStatusMsg(err.message || 'PDF export failed.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Project Brief">
        <LoadingState label="Loading editable project brief..." />
      </DashboardLayout>
    );
  }

  if (error || !project || !brief) {
    return (
      <DashboardLayout title="Project Brief">
        <EmptyState
          icon={FileText}
          title={error || 'No Project Brief Found'}
          description="Analyse a client request first to generate an editable 12-section Project Brief."
          actionLabel="Start New Analysis"
          actionTo="/new-analysis"
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Project Brief — ${project.title}`}
      subtitle="Edit any section below (one item per line), save changes to MongoDB, copy, or export as PDF."
      actions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10111D] border border-white/15 text-xs font-medium hover:bg-white/5"
          >
            <Copy className="w-3.5 h-3.5 text-[#20B9E8]" />
            Copy
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10111D] border border-[#F3C36D]/35 text-xs font-medium text-[#F3C36D] hover:bg-[#F3C36D]/10"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? 'Exporting...' : 'Export PDF'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveBrief(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-xs font-semibold text-white shadow-glow"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Brief'}
          </button>
        </div>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          {statusMsg && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 flex items-center gap-2 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#9275FF]">1. Project Overview</h2>
              <StatusBadge status={project.projectStatus} />
            </div>
            <textarea
              rows={3}
              value={brief.projectOverview}
              onChange={(e) => setBrief((prev) => ({ ...prev, projectOverview: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-[#080912] border border-white/15 text-sm text-white leading-relaxed"
            />
          </div>

          {LIST_SECTIONS.map(({ key, title }) => (
            <div key={key} className="glass-panel rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-white">{title}</h2>
                <span className="text-[11px] text-[#A9ADC3]">One item per line</span>
              </div>
              <textarea
                rows={Math.max(3, Math.min(8, (brief[key] || []).length + 1))}
                value={(brief[key] || []).join('\n')}
                onChange={(e) => handleListChange(key, e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#080912] border border-white/15 text-xs sm:text-sm text-white leading-relaxed font-sans"
              />
            </div>
          ))}

          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-white">Additional Notes &amp; Sign-Off</h2>
            <textarea
              rows={3}
              value={brief.customNotes || ''}
              onChange={(e) => setBrief((prev) => ({ ...prev, customNotes: e.target.value }))}
              placeholder="Add meeting notes, client sign-off comments, or next steps..."
              className="w-full px-4 py-3 rounded-xl bg-[#080912] border border-white/15 text-sm text-white"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveBrief(true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
              >
                Mark Brief Finalized &amp; Save
              </button>
            </div>
          </div>
        </div>

        {/* Decision & Change Tracker */}
        <div className="lg:col-span-4 space-y-5">
          <div className="glass-panel rounded-2xl p-6 space-y-4 sticky top-24">
            <h3 className="font-display text-base font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#20B9E8]" />
              Decision &amp; Change Tracker
            </h3>
            {decisions.length === 0 ? (
              <p className="text-xs text-[#A9ADC3]">
                No changes recorded yet. Saving the brief or modifying requirements records an audit entry here.
              </p>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {decisions.map((d) => (
                  <div key={d._id} className="rounded-xl bg-[#080912]/80 border border-white/10 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white truncate">{d.requirementTitle}</span>
                      <StatusBadge status={d.decisionStatus} />
                    </div>
                    {d.notes && <p className="text-[#A9ADC3]">{d.notes}</p>}
                    <div className="text-[10px] text-[#A9ADC3]/70">
                      {new Date(d.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
