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
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="min-h-full bg-transparent text-white">
      {/* Liquid Glass Top Banner */}
      <div className="border-b border-[#00ff66]/15 bg-black/35 backdrop-blur-2xl px-8 py-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase font-extrabold tracking-widest liquid-badge-green px-3.5 py-1 rounded-full font-mono">
                WORKSPACE CATALOG
              </span>
              <span className="text-xs font-mono text-emerald-200/60">
                {projects.length} PRODUCTION {projects.length === 1 ? 'REPOSITORY' : 'REPOSITORIES'} LINKED
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Repositories
            </h1>
            <p className="text-sm md:text-base text-emerald-100/70 max-w-2xl font-sans leading-relaxed">
              Select a repository to inspect its automated CI/CD pipelines, cloud infrastructure, monitoring engines, and deployment controls.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenCreateModal}
              className="px-5 py-3 rounded-2xl text-sm font-extrabold liquid-btn-green flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Repository
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-8 py-10 space-y-8">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#00ff66]/70 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter repositories by name, branch, or tag..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl liquid-input text-sm text-white placeholder-emerald-200/40"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-emerald-200/70">
            <span>Filter:</span>
            <button
              onClick={() => setFilterTag('all')}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                filterTag === 'all'
                  ? 'liquid-btn-green font-bold'
                  : 'liquid-btn-glass text-emerald-100/70'
              }`}
            >
              All ({projects.length})
            </button>
            <button
              onClick={() => setFilterTag('production')}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                filterTag === 'production'
                  ? 'liquid-btn-green font-bold'
                  : 'liquid-btn-glass text-emerald-100/70'
              }`}
            >
              Production ({projects.length})
            </button>
          </div>
        </div>

        {/* Repositories List */}
        <div className="space-y-6">
          {filteredProjects.map((p) => {
            return (
              <div
                key={p.id}
                onClick={() => onOpenProjectDevOps(p, 'overview')}
                className="group p-8 rounded-3xl liquid-glass-interactive cursor-pointer"
              >
                {/* Repository Title & Badges */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#00ff66]/15">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl liquid-badge-green flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                        <FolderGit2 className="w-5 h-5 text-[#00ff66]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl md:text-2xl font-black text-white group-hover:text-[#00ff66] transition-colors">
                            {p.name}
                          </h2>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full liquid-badge-green font-extrabold uppercase tracking-wider font-mono">
                            PRODUCTION
                          </span>
                        </div>
                        <span className="text-xs text-emerald-200/60 font-mono">
                          ramlokesh05/{p.slug} • branch: <span className="text-[#00ff66]">main</span>
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-emerald-50/80 font-sans max-w-3xl leading-relaxed pt-1">
                      {p.description ||
                        'Multi-tier Blue/Green AWS deployment with Jenkins CI/CD, Terraform IaC, Ansible automation, Docker runtime, Prometheus TSDB, and Nagios Core health prober.'}
                    </p>
                  </div>

                  {/* Primary Call to Action Button */}
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, 'overview');
                      }}
                      className="px-6 py-3 rounded-2xl text-sm font-extrabold liquid-btn-green flex items-center gap-2 cursor-pointer"
                    >
                      Open DevOps Hub
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>

                {/* DevOps Engines Status Matrix (Frosted Glass Metric Cells) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-b border-[#00ff66]/15">
                  <div className="p-4 rounded-2xl liquid-glass-subtle">
                    <div className="flex items-center gap-2 mb-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#00ff66]" />
                      <span className="text-xs text-emerald-200/70 font-medium">Nagios Core</span>
                    </div>
                    <div className="text-base font-bold text-[#00ff66]">8 / 8 Hosts UP</div>
                    <span className="text-[11px] text-emerald-200/50 font-mono">Port :8089 Probing</span>
                  </div>

                  <div className="p-4 rounded-2xl liquid-glass-subtle">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Server className="w-4 h-4 text-[#00ff66]" />
                      <span className="text-xs text-emerald-200/70 font-medium">AWS Terraform</span>
                    </div>
                    <div className="text-base font-bold text-white">100.58.212.217</div>
                    <span className="text-[11px] text-emerald-200/50 font-mono">EC2 us-east-1</span>
                  </div>

                  <div className="p-4 rounded-2xl liquid-glass-subtle">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Cloud className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs text-emerald-200/70 font-medium">Terraform IaC</span>
                    </div>
                    <div className="text-base font-bold text-white">40 Managed Res</div>
                    <span className="text-[11px] text-[#00ff66] font-mono">HCL State Synced</span>
                  </div>

                  <div className="p-4 rounded-2xl liquid-glass-subtle">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Terminal className="w-4 h-4 text-[#00ff66]" />
                      <span className="text-xs text-emerald-200/70 font-medium">Ansible Automation</span>
                    </div>
                    <div className="text-base font-bold text-[#00ff66]">v2.16.4 Ready</div>
                    <span className="text-[11px] text-emerald-200/50 font-mono">2 Playbooks Loaded</span>
                  </div>
                </div>

                {/* Quick Launch DevOps Aspect Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-emerald-200/50 font-medium mr-1">Direct Engine Jump:</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, 'nagios');
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold liquid-btn-glass flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#00ff66]" />
                      Nagios Console
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, 'aws-terraform');
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold liquid-btn-glass flex items-center gap-1.5 cursor-pointer"
                    >
                      <Server className="w-3.5 h-3.5 text-emerald-400" />
                      AWS Terraform CLI
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, 'ansible');
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold liquid-btn-glass flex items-center gap-1.5 cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5 text-[#00ff66]" />
                      Ansible Playbooks
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, 'jenkins');
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold liquid-btn-glass flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlaySquare className="w-3.5 h-3.5 text-emerald-400" />
                      Jenkins CI/CD
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectDevOps(p, 'docker');
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold liquid-btn-glass flex items-center gap-1.5 cursor-pointer"
                    >
                      <Boxes className="w-3.5 h-3.5 text-[#00ff66]" />
                      Docker Containers
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold liquid-badge-green flex items-center gap-1.5 hover:brightness-125 transition-all"
                    >
                      {isStaticPagesMode() ? 'Live AWS Ingress :80' : 'Live Ingress :80'} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RepositoriesView;
