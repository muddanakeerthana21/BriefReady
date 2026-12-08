import { createContext, useCallback, useContext, useState } from 'react';
import api from '../services/api';

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [recentDecisions, setRecentDecisions] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const { data } = await api.get('/projects');
      setProjects(data.projects || []);
      setRecentDecisions(data.recentDecisions || []);
      return data.projects || [];
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  const loadProjectBundle = useCallback(async (projectId) => {
    const { data } = await api.get(`/projects/${projectId}`);
    setActiveProject(data.project);
    setActiveAnalysis(data.analysis || null);
    setDecisions(data.decisions || []);
    setScenarios(data.scenarios || []);
    return data;
  }, []);

  const loadAnalysisById = useCallback(async (analysisId) => {
    const { data } = await api.get(`/analysis/${analysisId}`);
    setActiveAnalysis(data.analysis);
    if (data.project) setActiveProject(data.project);
    return data;
  }, []);

  return (
    <ProjectContext.Provider
      value={{
        projects,
        recentDecisions,
        activeProject,
        activeAnalysis,
        decisions,
        scenarios,
        loadingProjects,
        setActiveProject,
        setActiveAnalysis,
        setScenarios,
        setDecisions,
        fetchProjects,
        loadProjectBundle,
        loadAnalysisById,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProjects must be used inside ProjectProvider');
  return ctx;
}
