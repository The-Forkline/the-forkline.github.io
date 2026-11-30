import React from 'react';
import { Project } from '../services/api';
import { ArrowRight, Plus } from 'lucide-react';

interface DashboardProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (p: Project) => void;
  onOpenCreateModal: () => void;
  onSelectTab?: (tabId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  onSelectProject,
  onOpenCreateModal,
  onSelectTab = () => {}
}) => {
  return (
    <div className="p-8 md:p-10 max-w-7xl mx-auto space-y-8 bw-page">
      <div className="flex items-center justify-between pb-6 border-b bw-border">
        <div>
          <h1 className="text-2xl font-black bw-text">FORKLINE DEVOPS CONTROL PLANE</h1>
          <p className="text-sm bw-text-secondary mt-1">Minimal Black & White Control Plane</p>
        </div>
        <button
          onClick={onOpenCreateModal}
          className="px-4 py-2 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Workspace
        </button>
      </div>

      <div className="space-y-4">
        {projects.map((p) => (
          <div
            key={p.id}
            onClick={() => onSelectProject(p)}
            className="p-6 rounded-xl bw-panel-interactive cursor-pointer flex items-center justify-between"
          >
            <div>
              <h3 className="text-lg font-bold bw-text">{p.name}</h3>
              <p className="text-xs bw-text-secondary mt-1">{p.description}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectProject(p);
                onSelectTab('nagios');
              }}
              className="px-4 py-2 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-1.5"
            >
              Open DevOps Hub <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
