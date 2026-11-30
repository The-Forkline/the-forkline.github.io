import React, { useState } from 'react';
import { Project } from '../services/api';
import { isStaticPagesMode } from '../services/pagesRuntime';
import {
  ShieldCheck,
  Server,
  Cloud,
  Terminal,
  PlaySquare,
  Boxes,
  ArrowRight,
  Plus,
  Search,
  ExternalLink,
  FolderGit2
} from 'lucide-react';

interface RepositoriesViewProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (p: Project) => void;
  onOpenProjectDevOps: (p: Project, initialTab?: string) => void;
  onOpenCreateModal: () => void;
}

export const RepositoriesView: React.FC<RepositoriesViewProps> = ({
  projects,
  onOpenProjectDevOps,
  onOpenCreateModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState<'all' | 'production'>('all');

  const filteredProjects = projects.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm bw-text-secondary font-medium">
            Workspace Catalog &bull; {projects.length} Production{' '}
            {projects.length === 1 ? 'Repository' : 'Repositories'}
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight bw-text">
            Repositories
          </h1>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="dash-accent-btn px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Repository
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 bw-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter repositories by name, branch, or tag..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bw-input text-xs sm:text-sm"
          />
        </div>

        <div className="p-1 rounded-full bw-subtle inline-flex items-center gap-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterTag('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              filterTag === 'all'
                ? 'bg-[var(--bw-hover)] bw-text font-semibold'
                : 'bw-text-secondary'
            }`}
          >
            All ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTag('production')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              filterTag === 'production'
                ? 'bg-[var(--bw-hover)] bw-text font-semibold'
                : 'bw-text-secondary'
            }`}
          >
            Production ({projects.length})
          </button>
        </div>
      </div>

      {/* Repository Bento Cards */}
      <div className="space-y-5">
        {filteredProjects.map((p) => (
          <div
            key={p.id}
            onClick={() => onOpenProjectDevOps(p, 'overview')}
            className="dash-card-interactive p-6 space-y-5 cursor-pointer"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b bw-border">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bw-subtle flex items-center justify-center">
                    <FolderGit2 className="w-5 h-5 bw-text" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold bw-text">{p.name}</h2>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] font-bold uppercase tracking-wider">
                        PRODUCTION
                      </span>
                    </div>
                    <span className="text-xs bw-text-muted font-mono">
                      ramlokesh05/{p.slug} &bull; branch:{' '}
                      <span className="bw-text font-semibold">main</span>
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm bw-text-secondary max-w-3xl leading-relaxed">
                  {p.description ||
                    'Multi-tier Blue/Green AWS deployment with Jenkins CI/CD, Terraform IaC, Ansible automation, Docker runtime, Prometheus TSDB, and Nagios Core health prober.'}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenProjectDevOps(p, 'overview');
                }}
                className="dash-accent-btn px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 self-start lg:self-auto"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Clean 4-Metric Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--bw-border)]">
              <div className="py-2 lg:pr-5">
                <div className="flex items-center gap-1.5 text-xs bw-text-secondary mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Nagios Core</span>
                </div>
                <div className="text-base font-bold bw-text">8 / 8 Hosts UP</div>
                <span className="text-[11px] bw-text-muted font-mono">Port :8089 Probing</span>
              </div>

              <div className="py-2 lg:px-5">
                <div className="flex items-center gap-1.5 text-xs bw-text-secondary mb-1">
                  <Server className="w-3.5 h-3.5" />
                  <span>AWS EC2</span>
                </div>
                <div className="text-base font-bold bw-text font-mono">100.58.212.217</div>
                <span className="text-[11px] bw-text-muted font-mono">us-east-1</span>
              </div>

              <div className="py-2 lg:px-5">
                <div className="flex items-center gap-1.5 text-xs bw-text-secondary mb-1">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Terraform IaC</span>
                </div>
                <div className="text-base font-bold bw-text">40 Resources</div>
                <span className="text-[11px] bw-text-muted font-mono">HCL State Synced</span>
              </div>

              <div className="py-2 lg:pl-5">
                <div className="flex items-center gap-1.5 text-xs bw-text-secondary mb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Ansible Roles</span>
                </div>
                <div className="text-base font-bold bw-text">v2.16.4 Ready</div>
                <span className="text-[11px] bw-text-muted font-mono">2 Playbooks Loaded</span>
              </div>
            </div>

            {/* Direct Engine Shortcuts */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t bw-border">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'nagios', label: 'Nagios', icon: ShieldCheck },
                  { id: 'aws-terraform', label: 'Terraform CLI', icon: Server },
                  { id: 'ansible', label: 'Ansible', icon: Terminal },
                  { id: 'jenkins', label: 'Jenkins', icon: PlaySquare },
                  { id: 'docker', label: 'Docker', icon: Boxes }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, item.id);
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bw-btn-secondary flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <a
                href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bw-btn-secondary flex items-center gap-1.5"
              >
                {isStaticPagesMode() ? 'Live AWS :80' : 'Live Ingress :80'}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RepositoriesView;
