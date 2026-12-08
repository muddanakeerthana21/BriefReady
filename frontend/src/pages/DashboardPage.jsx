import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Activity,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const { projects, recentDecisions, fetchProjects, loadProjectBundle } = useProjects();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await fetchProjects();
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchProjects]);

  const totalProjects = projects.length;
  const analyzedProjects = projects.filter((p) => Boolean(p.latestAnalysisId));
  const totalAnalyses = analyzedProjects.length;

  let confirmedCount = 0;
  let unresolvedCount = 0;
  let readinessSum = 0;

  analyzedProjects.forEach((p) => {
    const a = p.latestAnalysisId;
    confirmedCount += a?.confirmedRequirements?.length || 0;
    unresolvedCount += (a?.unclearRequirements?.length || 0) + (a?.missingRequirements?.length || 0);
    readinessSum += a?.completenessScore || 0;
  });

  const avgReadiness = totalAnalyses > 0 ? Math.round(readinessSum / totalAnalyses) : 0;

  const chartData = analyzedProjects.slice(0, 6).map((p) => ({
    name: p.title.length > 16 ? `${p.title.slice(0, 14)}..` : p.title,
    readiness: p.latestAnalysisId?.completenessScore ?? 0,
  }));

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Architect'}`}
      subtitle="Overview of your client requirement analyses, readiness scores, and recent decisions."
      actions={
        <Link
          to="/new-analysis"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white text-sm font-semibold shadow-glow hover:opacity-95 transition"
        >
          <PlusCircle className="w-4 h-4" />
          New Analysis
        </Link>
      }
    >
      {loading ? (
        <LoadingState label="Loading your BriefReady workspace..." />
      ) : error ? (
        <div className="glass-panel rounded-2xl p-6 border border-rose-500/30 text-rose-200 text-sm">{error}</div>
      ) : (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-[#A9ADC3]">
                <span>Total Projects</span>
                <FolderKanban className="w-4 h-4 text-[#9275FF]" />
              </div>
              <div className="font-display text-3xl font-bold mt-2">{totalProjects}</div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-[#A9ADC3]">
                <span>Total Analyses</span>
                <Sparkles className="w-4 h-4 text-[#20B9E8]" />
              </div>
              <div className="font-display text-3xl font-bold mt-2 text-[#20B9E8]">{totalAnalyses}</div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-[#A9ADC3]">
                <span>Confirmed Requirements</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-display text-3xl font-bold mt-2 text-emerald-300">{confirmedCount}</div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-[#A9ADC3]">
                <span>Unresolved Items</span>
                <AlertTriangle className="w-4 h-4 text-[#F3C36D]" />
              </div>
              <div className="font-display text-3xl font-bold mt-2 text-[#F3C36D]">{unresolvedCount}</div>
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-[#7652EF]/30">
              <div className="flex items-center justify-between text-xs text-[#A9ADC3]">
                <span>Avg Project Readiness</span>
                <Activity className="w-4 h-4 text-[#9275FF]" />
              </div>
              <div className="font-display text-3xl font-bold mt-2">{avgReadiness}%</div>
              <div className="w-full h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7652EF] to-[#20B9E8]"
                  style={{ width: `${avgReadiness}%` }}
                />
              </div>
            </div>
          </div>

          {projects.length === 0 ? (
            <EmptyState
              icon={PlusCircle}
              title="No Client Requests Analysed Yet"
              description="Paste your first client message or project request to extract confirmed requirements, detect vague terms, predict Domino Effects, and generate an editable brief."
              actionLabel="Analyse First Request"
              actionTo="/new-analysis"
            />
          ) : (
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Recent Projects */}
              <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">Recent Projects</h2>
                  <Link to="/projects" className="text-xs text-[#20B9E8] hover:underline">
                    View all &rarr;
                  </Link>
                </div>

                <div className="space-y-3">
                  {projects.slice(0, 5).map((proj) => {
                    const analysis = proj.latestAnalysisId;
                    return (
                      <div
                        key={proj._id}
                        className="rounded-xl bg-[#080912]/70 border border-white/[0.07] hover:border-[#9275FF]/35 p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-sm font-semibold text-white truncate">{proj.title}</h3>
                            <StatusBadge status={proj.projectStatus} />
                          </div>
                          <p className="text-xs text-[#A9ADC3] mt-1 line-clamp-1">{proj.originalRequest}</p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {analysis && (
                            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#111A35] text-[#F3C36D] border border-[#F3C36D]/25">
                              {analysis.completenessScore ?? 0}/100
                            </span>
                          )}
                          {analysis?._id ? (
                            <Link
                              to={`/analysis/${analysis._id}`}
                              onClick={() => loadProjectBundle(proj._id).catch(() => {})}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7652EF]/20 border border-[#9275FF]/30 text-xs font-medium text-white hover:bg-[#7652EF]/35 transition"
                            >
                              Open
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          ) : (
                            <Link
                              to={`/new-analysis?projectId=${proj._id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#20B9E8]/20 text-xs font-medium text-[#20B9E8]"
                            >
                              Analyse
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Readiness Chart + Recent Activity */}
              <div className="lg:col-span-5 space-y-6">
                {chartData.length > 0 && (
                  <div className="glass-panel rounded-2xl p-6">
                    <h2 className="font-display text-lg font-semibold mb-1">Project Readiness Breakdown</h2>
                    <p className="text-xs text-[#A9ADC3] mb-4">
                      Indicative completeness score across analysed briefs
                    </p>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <XAxis dataKey="name" stroke="#A9ADC3" fontSize={11} tickLine={false} />
                          <YAxis domain={[0, 100]} stroke="#A9ADC3" fontSize={11} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#10111D',
                              border: '1px solid rgba(146,117,255,0.35)',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="readiness" fill="#7652EF" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                <div className="glass-panel rounded-2xl p-6">
                  <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#20B9E8]" />
                    Recent Activity
                  </h2>
                  {recentDecisions.length === 0 ? (
                    <p className="text-xs text-[#A9ADC3]">
                      No requirement edits or decisions logged yet. Open an analysis to review items or edit a brief.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentDecisions.slice(0, 5).map((d) => (
                        <div key={d._id} className="text-xs border-l-2 border-[#7652EF] pl-3 py-0.5">
                          <div className="font-medium text-white">
                            {d.requirementTitle || 'Decision Updated'}{' '}
                            <span className="text-[#20B9E8]">({d.decisionStatus})</span>
                          </div>
                          <div className="text-[#A9ADC3] mt-0.5">
                            {d.projectId?.title || 'Project'} • {new Date(d.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
