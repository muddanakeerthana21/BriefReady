import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProjects } from '../context/ProjectContext';

export function useActiveAnalysisLoader(mode = 'analysis') {
  const { id } = useParams();
  const {
    projects,
    activeProject,
    activeAnalysis,
    fetchProjects,
    loadProjectBundle,
    loadAnalysisById,
  } = useProjects();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        if (id) {
          if (mode === 'project') {
            await loadProjectBundle(id);
          } else {
            await loadAnalysisById(id);
          }
        } else if (mode === 'analysis' && activeAnalysis?._id) {
          await loadAnalysisById(activeAnalysis._id);
        } else if (mode === 'project' && activeProject?._id) {
          await loadProjectBundle(activeProject._id);
        } else {
          const list = projects.length > 0 ? projects : await fetchProjects();
          const firstWithAnalysis = list.find((p) => p.latestAnalysisId?._id) || list[0];
          if (firstWithAnalysis) {
            await loadProjectBundle(firstWithAnalysis._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id, mode]);

  return { loading, error, project: activeProject, analysis: activeAnalysis };
}
