import React, { useState } from 'react';
import { Project } from '../services/api';
import { isStaticPagesMode } from '../services/pagesRuntime';
import { MagicBento, MagicBentoCard } from '../components/ui/MagicBento';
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
  FolderGit2,
  ArrowUpRight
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

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="dash-accent-btn px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Repository
        </button>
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

      {/* Repository MagicBento Dashboards */}
      <div className="space-y-6">
        {filteredProjects.map((p) => (
          <MagicBento
            key={p.id}
            columns={4}
            rowHeight={200}
            gap={12}
            radius={20}
            enableBorderGlow={true}
            enableSpotlight={true}
            spotlightRadius={300}
            clickEffect={true}
          >
            {/* Primary Repository Header Card (4x1) */}
            <MagicBentoCard
              colSpan={4}
              rowSpan={1}
              onClick={() => onOpenProjectDevOps(p, 'overview')}
              className="p-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                        TheForkline/{p.slug} &bull; branch:{' '}
                        <span className="bw-text font-semibold">main</span>
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm bw-text-secondary max-w-3xl leading-relaxed">
                    {p.description ||
                      'Multi-tier Blue/Green AWS deployment with Jenkins CI/CD, Terraform IaC, Ansible automation, Docker runtime, Prometheus TSDB, and Nagios Core health prober.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="px-3.5 py-2 rounded-full text-xs font-semibold bw-btn-secondary flex items-center gap-1.5"
                  >
                    {isStaticPagesMode() ? 'Live AWS :80' : 'Live Ingress :80'}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProjectDevOps(p, 'overview');
                    }}
                    className="dash-accent-btn px-5 py-2 rounded-full text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    Open Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t bw-border flex flex-wrap items-center gap-2">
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
                      className="px-3 py-1 rounded-full text-xs font-medium bw-btn-secondary flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </MagicBentoCard>

            {/* 4 Bento Summary Cards (1x1 each) */}
            {[
              {
                tab: 'nagios',
                title: 'Nagios Core',
                value: '8 / 8 Hosts UP',
                sub: 'Port :8089 Probing',
                icon: ShieldCheck,
                color: '#10b981'
              },
              {
                tab: 'aws-terraform',
                title: 'AWS EC2 Cloud',
                value: '100.58.212.217',
                sub: 'us-east-1 Compute',
                icon: Server,
                color: '#3b82f6'
              },
              {
                tab: 'terraform-iac',
                title: 'Terraform IaC',
                value: '40 Resources',
                sub: 'HCL State Synced',
                icon: Cloud,
                color: '#8b5cf6'
              },
              {
                tab: 'ansible',
                title: 'Ansible Roles',
                value: 'v2.16.4 Ready',
                sub: '2 Playbooks Loaded',
                icon: Terminal,
                color: '#ec4899'
              }
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <MagicBentoCard
                  key={stat.tab}
                  colSpan={1}
                  rowSpan={1}
                  onClick={() => onOpenProjectDevOps(p, stat.tab)}
                  className="p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
                      <Icon className="w-4 h-4" style={{ color: stat.color }} />
                    </div>
                    <ArrowUpRight className="w-4 h-4 bw-text-muted" />
                  </div>
                  <div className="my-auto pt-3 space-y-1">
                    <span className="text-xs bw-text-secondary">{stat.title}</span>
                    <div className="text-xl font-bold bw-text font-mono">{stat.value}</div>
                    <span className="text-[11px] bw-text-muted font-mono block">{stat.sub}</span>
                  </div>
                  <div className="pt-2 border-t bw-border text-xs font-semibold text-[var(--dash-accent)]">
                    Inspect Module &rarr;
                  </div>
                </MagicBentoCard>
              );
            })}
          </MagicBento>
        ))}
      </div>
    </div>
  );
};

export default RepositoriesView;
