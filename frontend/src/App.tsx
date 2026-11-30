import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { api, Project } from './services/api';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import RepositoriesView from './pages/RepositoriesView';
import ProjectDevOpsView from './pages/ProjectDevOpsView';
import Login from './pages/Login';
import Signup from './pages/Signup';
import CreateProjectModal from './pages/CreateProjectModal';
import DevOpsAiDrawer from './components/ai/DevOpsAiDrawer';

export const App: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeView, setActiveView] = useState<'repositories' | 'project'>('project');
  const [projectTab, setProjectTab] = useState<string>('overview');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      <div className="min-h-screen bw-page flex items-center justify-center font-mono text-xs">
        <div className="dash-card px-6 py-4 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bw-dot animate-pulse" />
          <span className="tracking-wider font-semibold">LOADING FORKLINE...</span>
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

  const handleSelectSidebarTab = (tabId: string) => {
    if (!activeProject && projects.length > 0) {
      setActiveProject(projects[0]);
    }
    setProjectTab(tabId);
    setActiveView('project');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOverview = () => {
    if (!activeProject && projects.length > 0) {
      setActiveProject(projects[0]);
    }
    setProjectTab('overview');
    setActiveView(activeProject || projects.length > 0 ? 'project' : 'repositories');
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
    <div className="min-h-screen bw-page flex overflow-x-hidden">
      <Sidebar
        activeView={activeView}
        currentTab={projectTab}
        onSelectOverview={handleSelectOverview}
        onSelectRepositories={handleBackToRepositories}
        onSelectTab={handleSelectSidebarTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Navbar
          projects={projects}
          activeProject={activeProject}
          onSelectProject={(p) => handleOpenProjectDevOps(p, 'overview')}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          activeView={activeView}
          onNavigateHome={handleBackToRepositories}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectTab={handleSelectSidebarTab}
        />

        <main className="flex-1">
          {activeView === 'project' && activeProject ? (
            <ProjectDevOpsView
              project={activeProject}
              initialTab={projectTab}
              onSelectTab={setProjectTab}
              onBackToRepositories={handleBackToRepositories}
            />
          ) : (
            <RepositoriesView
              projects={projects}
              activeProject={activeProject}
              onSelectProject={setActiveProject}
              onOpenProjectDevOps={handleOpenProjectDevOps}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}
        </main>
      </div>

      <DevOpsAiDrawer />

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  );
};

export default App;
