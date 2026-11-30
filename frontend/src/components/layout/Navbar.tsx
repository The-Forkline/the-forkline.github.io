import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Project } from '../../services/api';
import { isStaticPagesMode } from '../../services/pagesRuntime';
import { LogOut, ExternalLink } from 'lucide-react';

interface NavbarProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (p: Project) => void;
  onOpenCreateModal: () => void;
  activeView: 'repositories' | 'project';
  onNavigateHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeProject,
  activeView,
  onNavigateHome
}) => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 liquid-glass-nav px-6 lg:px-8 flex items-center justify-between sticky top-0 z-50">
      {/* Brand & Breadcrumbs */}
      <div className="flex items-center gap-5">
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-3 cursor-pointer group text-left"
        >
          <div className="w-9 h-9 rounded-xl liquid-btn-green flex items-center justify-center font-black text-sm tracking-tighter group-hover:scale-105 transition-transform">
            F/
          </div>
          <div className="flex items-center gap-2">
            <span className="font-black tracking-tight text-white text-base">FORKLINE</span>
            <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_10px_#00ff66]" />
          </div>
        </button>

        <span className="text-emerald-500/30 hidden sm:inline">/</span>

        {/* Dynamic Frosted Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={onNavigateHome}
            className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
              activeView === 'repositories'
                ? 'liquid-badge-green font-bold'
                : 'text-emerald-100/70 hover:text-[#00ff66] hover:bg-white/[0.05]'
            }`}
          >
            Repositories
          </button>

          {activeView === 'project' && activeProject && (
            <>
              <span className="text-emerald-500/30">/</span>
              <span className="liquid-badge-green px-3 py-1 rounded-full font-bold">
                {activeProject.name}
              </span>
              <span className="text-emerald-500/30 hidden md:inline">/</span>
              <span className="text-emerald-200/70 hidden md:inline">DevOps Hub</span>
            </>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Live Status Indicators */}
        <div className="hidden lg:flex items-center gap-2.5 text-xs font-mono">
          {isStaticPagesMode() && (
            <span className="px-3 py-1 rounded-full liquid-badge-green font-bold">
              GITHUB PAGES PREVIEW
            </span>
          )}
          <span className="px-3 py-1 rounded-full liquid-badge-green font-bold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66] animate-pulse shadow-[0_0_8px_#00ff66]" />
            INGRESS :80 ACTIVE
          </span>
          <span className="px-3 py-1 rounded-full liquid-glass-subtle text-emerald-100/80 font-semibold flex items-center gap-1.5">
            NAGIOS :8089 UP
          </span>
        </div>

        {/* Quick App Link */}
        <a
          href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
          target="_blank"
          rel="noreferrer"
          className="px-3.5 py-1.5 rounded-xl text-xs font-bold liquid-btn-glass flex items-center gap-1.5 text-[#00ff66]"
        >
          {isStaticPagesMode() ? 'Live AWS :80' : 'Live App :80'} <ExternalLink className="w-3.5 h-3.5" />
        </a>

        {/* User Pill & Logout */}
        <div className="flex items-center gap-3 pl-3 border-l border-[#00ff66]/15">
          <div className="hidden sm:block text-right">
            <span className="block text-xs font-bold text-white leading-none">
              {user?.username || 'admin'}
            </span>
            <span className="text-[10px] text-[#00ff66]/80 font-mono">
              {user?.role || 'DevOps Lead'}
            </span>
          </div>

          <button
            onClick={logout}
            className="p-2 rounded-xl liquid-btn-glass text-emerald-100/70 hover:text-[#00ff66] cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
