import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { api, Project } from './services/api';
import Navbar from './components/layout/Navbar';
import RepositoriesView from './pages/RepositoriesView';
import ProjectDevOpsView from './pages/ProjectDevOpsView';
import Login from './pages/Login';
import Signup from './pages/Signup';
import CreateProjectModal from './pages/CreateProjectModal';
import DevOpsAiDrawer from './components/ai/DevOpsAiDrawer';
import LiquidBackdrop from './components/ui/LiquidBackdrop';

export const App: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeView, setActiveView] = useState<'repositories' | 'project'>('repositories');
  const [projectTab, setProjectTab] = useState<string>('overview');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchProjects = async () => {
    try {
      const data = await api.getProjects();
      setProjects(data);
      if (data.length > 0 && !activeProject) {
        setActiveProject(data[0]);
      }
    } catch (e) {
      console.error('Failed to load projects', e);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-emerald-200 font-mono text-xs relative overflow-hidden">
        <LiquidBackdrop />
        <div className="relative z-10 liquid-glass px-6 py-4 rounded-2xl flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00ff66] shadow-[0_0_12px_#00ff66] animate-ping" />
          <span className="tracking-wider font-semibold">INITIALIZING FORKLINE LIQUID GLASS...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return authMode === 'login' ? (
      <Login onSwitchToSignup={() => setAuthMode('signup')} />
    ) : (
      <Signup onSwitchToLogin={() => setAuthMode('login')} />
    );
  }

  const handleOpenProjectDevOps = (proj: Project, initialTab?: string) => {
    setActiveProject(proj);
    setProjectTab(initialTab || 'overview');
    setActiveView('project');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToRepositories = () => {
    setActiveView('repositories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProjectCreated = (newProject: Project) => {
    setProjects((prev) => [newProject, ...prev]);
    setActiveProject(newProject);
    setProjectTab('overview');
    setActiveView('project');
  };

  return (
    <div className="min-h-screen bg-black flex flex-col text-emerald-50 relative overflow-x-hidden">
      {/* Ambient Liquid Green Refraction Canvas */}
      <LiquidBackdrop />

      {/* Glass Content Layer */}
      <div className="relative z-10 flex-1 flex flex-col min-h-screen">
        {/* Frosted Liquid Glass Top Navigation */}
        <Navbar
          projects={projects}
          activeProject={activeProject}
          onSelectProject={setActiveProject}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          activeView={activeView}
          onNavigateHome={handleBackToRepositories}
        />

        {/* Main View Router */}
        <main className="flex-1 flex flex-col bg-transparent">
          {activeView === 'repositories' ? (
            <RepositoriesView
              projects={projects}
              activeProject={activeProject}
              onSelectProject={setActiveProject}
              onOpenProjectDevOps={handleOpenProjectDevOps}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          ) : (
            activeProject && (
              <ProjectDevOpsView
                project={activeProject}
                initialTab={projectTab}
                onBackToRepositories={handleBackToRepositories}
              />
            )
          )}
        </main>
      </div>

      {/* Autonomous Cognitive AI Assistant Drawer */}
      <DevOpsAiDrawer />

      {/* Project Creation Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  );
};

export default App;
