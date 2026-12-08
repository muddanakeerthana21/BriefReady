import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import ProtectedRoute from './routes/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import NewAnalysisPage from './pages/NewAnalysisPage';
import AnalysisResultPage from './pages/AnalysisResultPage';
import DominoEffectPage from './pages/DominoEffectPage';
import DependencyMappingPage from './pages/DependencyMappingPage';
import WhatIfSimulatorPage from './pages/WhatIfSimulatorPage';
import SmartQuestionsPage from './pages/SmartQuestionsPage';
import SavedProjectsPage from './pages/SavedProjectsPage';
import ProjectBriefPage from './pages/ProjectBriefPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected dashboard & intelligence routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/new-analysis" element={<ProtectedRoute><NewAnalysisPage /></ProtectedRoute>} />
            <Route path="/projects" element={<ProtectedRoute><SavedProjectsPage /></ProtectedRoute>} />
            <Route path="/analysis" element={<ProtectedRoute><AnalysisResultPage /></ProtectedRoute>} />
            <Route path="/analysis/:id" element={<ProtectedRoute><AnalysisResultPage /></ProtectedRoute>} />
            <Route path="/domino" element={<ProtectedRoute><DominoEffectPage /></ProtectedRoute>} />
            <Route path="/domino/:id" element={<ProtectedRoute><DominoEffectPage /></ProtectedRoute>} />
            <Route path="/dependencies" element={<ProtectedRoute><DependencyMappingPage /></ProtectedRoute>} />
            <Route path="/dependencies/:id" element={<ProtectedRoute><DependencyMappingPage /></ProtectedRoute>} />
            <Route path="/simulator" element={<ProtectedRoute><WhatIfSimulatorPage /></ProtectedRoute>} />
            <Route path="/simulator/:id" element={<ProtectedRoute><WhatIfSimulatorPage /></ProtectedRoute>} />
            <Route path="/questions" element={<ProtectedRoute><SmartQuestionsPage /></ProtectedRoute>} />
            <Route path="/questions/:id" element={<ProtectedRoute><SmartQuestionsPage /></ProtectedRoute>} />
            <Route path="/brief" element={<ProtectedRoute><ProjectBriefPage /></ProtectedRoute>} />
            <Route path="/brief/:id" element={<ProtectedRoute><ProjectBriefPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ProjectProvider>
    </AuthProvider>
  );
}
