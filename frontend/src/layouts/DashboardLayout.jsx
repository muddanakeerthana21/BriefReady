import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  FileSearch,
  Zap,
  GitBranch,
  Sliders,
  HelpCircle,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  User,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const { activeProject, activeAnalysis } = useProjects();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const analysisPath = activeAnalysis?._id ? `/analysis/${activeAnalysis._id}` : '/analysis';
  const dominoPath = activeAnalysis?._id ? `/domino/${activeAnalysis._id}` : '/domino';
  const depsPath = activeAnalysis?._id ? `/dependencies/${activeAnalysis._id}` : '/dependencies';
  const simPath = activeAnalysis?._id ? `/simulator/${activeAnalysis._id}` : '/simulator';
  const questionsPath = activeAnalysis?._id ? `/questions/${activeAnalysis._id}` : '/questions';
  const briefPath = activeProject?._id ? `/brief/${activeProject._id}` : '/brief';

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { label: 'New Analysis', to: '/new-analysis', icon: PlusCircle },
    { label: 'My Projects', to: '/projects', icon: FolderKanban },
    { label: 'Requirement Analysis', to: analysisPath, icon: FileSearch },
    { label: 'Domino Effect', to: dominoPath, icon: Zap },
    { label: 'Dependency Mapping', to: depsPath, icon: GitBranch },
    { label: 'What-If Simulator', to: simPath, icon: Sliders },
    { label: 'Smart Questions', to: questionsPath, icon: HelpCircle },
    { label: 'Saved Briefs', to: briefPath, icon: FileText },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0C0E1B] border-r border-white/[0.07]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.07]">
        <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <BrandLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-[#A9ADC3] hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {activeProject && (
        <div className="mx-3 mt-4 p-3 rounded-xl bg-[#111A35]/70 border border-[#9275FF]/25">
          <div className="text-[10px] uppercase tracking-wider text-[#20B9E8] font-semibold">Active Project</div>
          <div className="text-xs font-semibold text-white truncate mt-0.5">{activeProject.title}</div>
          {activeAnalysis && (
            <div className="text-[11px] text-[#A9ADC3] mt-0.5">
              Completeness: <span className="text-[#F3C36D] font-semibold">{activeAnalysis.completenessScore ?? 0}%</span>
            </div>
          )}
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7652EF]/25 to-[#20B9E8]/15 text-white border border-[#9275FF]/35 shadow-sm'
                    : 'text-[#A9ADC3] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/[0.07] space-y-1.5">
        <Link
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.04] transition"
        >
          <div className="w-8 h-8 rounded-lg bg-[#7652EF]/25 border border-[#9275FF]/35 flex items-center justify-center text-[#9275FF]">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">{user?.name || 'User'}</div>
            <div className="text-[11px] text-[#A9ADC3] truncate">{user?.email}</div>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080912] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#080912]/80 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-[#10111D] border border-white/10 text-[#A9ADC3] hover:text-white"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white truncate">{title}</h1>
                {subtitle && <p className="text-xs sm:text-sm text-[#A9ADC3] truncate mt-0.5">{subtitle}</p>}
              </div>
            </div>
            {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
