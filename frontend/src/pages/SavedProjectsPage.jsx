import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ArrowRight, FileText, PlusCircle, FolderKanban } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import api from '../services/api';
import { useProjects } from '../context/ProjectContext';

export default function SavedProjectsPage() {
  const { projects, fetchProjects, loadProjectBundle } = useProjects();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [fetchProjects]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      await fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="My Projects"
      subtitle="All saved client requests, analysis snapshots, and editable project briefs."
      actions={
        <Link
          to="/new-analysis"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-white text-sm font-semibold"
        >
          <PlusCircle className="w-4 h-4" />
          New Project
        </Link>
      }
    >
      {loading ? (
        <LoadingState label="Loading saved projects..." />
      ) : error ? (
        <div className="glass-panel rounded-2xl p-6 text-rose-200 text-sm">{error}</div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No Saved Projects"
          description="Create your first analysis to store projects and briefs in MongoDB."
          actionLabel="Start New Analysis"
          actionTo="/new-analysis"
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((p) => {
            const analysis = p.latestAnalysisId;
            return (
              <div key={p._id} className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-white">{p.title}</h3>
                    <StatusBadge status={p.projectStatus} />
                  </div>
                  <div className="text-xs text-[#A9ADC3] mt-1">
                    Client: {p.clientName || 'Client'} • Updated {new Date(p.updatedAt).toLocaleDateString()}
                  </div>
                  <p className="text-xs text-[#A9ADC3] mt-4 line-clamp-3 leading-relaxed bg-[#080912]/70 p-3 rounded-xl border border-white/[0.06]">
                    {p.originalRequest}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {analysis?._id ? (
                      <Link
                        to={`/analysis/${analysis._id}`}
                        onClick={() => loadProjectBundle(p._id).catch(() => {})}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7652EF]/25 border border-[#9275FF]/35 text-xs font-medium text-white hover:bg-[#7652EF]/40 transition"
                      >
                        Analysis
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <Link
                        to={`/new-analysis?projectId=${p._id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#20B9E8]/20 text-xs font-medium text-[#20B9E8]"
                      >
                        Run Analysis
                      </Link>
                    )}

                    <Link
                      to={`/brief/${p._id}`}
                      onClick={() => loadProjectBundle(p._id).catch(() => {})}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-[#A9ADC3] hover:text-white transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Brief
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="p-2 rounded-lg text-[#A9ADC3] hover:text-rose-300 hover:bg-rose-500/10 transition"
                    aria-label={`Delete ${p.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
