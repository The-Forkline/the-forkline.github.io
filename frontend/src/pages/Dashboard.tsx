import React, { useState, useEffect } from 'react';
import { Project, Integration, api } from '../services/api';
import {
  GitBranch,
  PlaySquare,
  Activity,
  Layers,
  ArrowRight,
  ShieldCheck,
  Server,
  Terminal,
  ExternalLink,
  ChevronRight,
  Boxes,
  Cloud,
  CheckCircle2,
  Plus,
  ArrowRightLeft,
  Cpu
} from 'lucide-react';

interface DashboardProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (p: Project) => void;
  onOpenCreateModal: () => void;
  onSelectTab?: (tabId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  activeProject,
  onSelectProject,
  onOpenCreateModal,
  onSelectTab = () => {}
}) => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);

  useEffect(() => {
    if (activeProject) {
      api.getProjectIntegrations(activeProject.id)
        .then(setIntegrations)
        .catch(() => setIntegrations([]));
    }
  }, [activeProject]);

  const devopsEngines = [
    {
      id: 'nagios',
      title: 'Nagios Core Monitor',
      badge: ':8089 UP',
      accent: 'green',
      icon: ShieldCheck,
      metric: '8 / 8 Hosts Healthy',
      description: 'Continuous synthetic HTTP health prober monitoring 8 microservices every 1.5s.',
      actionText: 'Launch Nagios Console'
    },
    {
      id: 'aws-terraform',
      title: 'Amazon Terraform CLI',
      badge: 'AWS us-east-1',
      accent: 'green',
      icon: Server,
      metric: 'EC2: 100.58.212.217',
      description: 'Interactive AWS cloud terminal for EC2, VPC, ECR repository, and plan execution.',
      actionText: 'Launch Amazon CLI'
    },
    {
      id: 'terraform-iac',
      title: 'Terraform IaC State',
      badge: '40 Resources',
      accent: 'green',
      icon: Cloud,
      metric: 'terraform.tfstate (dev)',
      description: 'Explore all 40 managed AWS cloud resources, module hierarchy, and outputs.',
      actionText: 'Inspect Cloud State'
    },
    {
      id: 'ansible',
      title: 'Ansible Automation',
      badge: 'v2.16.4',
      accent: 'emerald',
      icon: Terminal,
      metric: '2 Playbooks Loaded',
      description: 'Multi-tier idempotent configuration, extra variable tuning, and ad-hoc ping sweeps.',
      actionText: 'Execute Playbooks'
    },
    {
      id: 'jenkins',
      title: 'Jenkins CI/CD',
      badge: ':8085 CI',
      accent: 'emerald',
      icon: PlaySquare,
      metric: 'Declarative Pipeline',
      description: 'Continuous integration runner with automated triggers, crumb auth, and live logs.',
      actionText: 'View Pipeline Runs'
    },
    {
      id: 'docker',
      title: 'Docker Container Runtime',
      badge: '7 Containers',
      accent: 'green',
      icon: Boxes,
      metric: 'All Containers Active',
      description: 'Container lifecycle management: start, stop, restart, stream logs, and image builds.',
      actionText: 'Manage Containers'
    },
    {
      id: 'grafana',
      title: 'Grafana Mesh Telemetry',
      badge: ':3000 Visuals',
      accent: 'white',
      icon: Activity,
      metric: 'Live Traffic & Latency',
      description: 'Real-time observability dashboards with traffic percentage split and latency percentiles.',
      actionText: 'Open Grafana Visuals'
    },
    {
      id: 'prometheus',
      title: 'Prometheus TSDB',
      badge: ':9090 TSDB',
      accent: 'green',
      icon: Layers,
      metric: '6 Scrape Targets',
      description: 'High-frequency time-series scrape pool with interactive live PromQL query execution.',
      actionText: 'Execute PromQL'
    }
  ];

  return (
    <div className="p-8 md:p-10 max-w-7xl mx-auto space-y-10 text-white">
      {/* 1. TOP HEADER & HIGH IMPACT STATS */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#22222c]">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs uppercase font-extrabold text-[#00ff66] tracking-widest bg-[#00ff66]/10 px-2.5 py-1 rounded border border-[#00ff66]/30 font-mono">
                CONTROL PLANE
              </span>
              <span className="text-neutral-500">•</span>
              <span className="text-xs uppercase font-extrabold text-[#00ff66] tracking-widest liquid-badge-green px-2.5 py-1 rounded-full font-mono">
                EVERY REPOSITORY
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              FORKLINE DEVOPS CONTROL PLANE
            </h1>
            <p className="text-sm text-neutral-400 mt-1 max-w-2xl font-sans leading-relaxed">
              Unified self-hosted platform connecting your code repositories to live DevOps engines: Nagios, Terraform, Ansible, Jenkins, Docker, and Prometheus.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenCreateModal}
              className="px-4 py-2.5 rounded-lg text-xs font-bold bg-white text-black hover:bg-neutral-200 transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-white/10"
            >
              <Plus className="w-4 h-4" />
              New Workspace
            </button>
          </div>
        </div>

        {/* 4 High-Visibility Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-[#0e0e14] border border-[#22222e]">
            <span className="text-xs text-neutral-400 uppercase font-semibold tracking-wider block mb-1">
              Active Repositories
            </span>
            <div className="text-2xl font-black text-white">{projects.length} Workspace</div>
            <span className="text-xs text-[#00ff66] font-mono mt-1 block font-bold">100% ISOLATED TENANT</span>
          </div>

          <div className="p-5 rounded-xl bg-[#0e0e14] border border-[#22222e]">
            <span className="text-xs text-neutral-400 uppercase font-semibold tracking-wider block mb-1">
              Infrastructure Availability
            </span>
            <div className="text-2xl font-black text-[#00ff66]">8 / 8 Hosts UP</div>
            <span className="text-xs text-neutral-400 font-mono mt-1 block">NAGIOS :8089 PROBING</span>
          </div>

          <div className="p-5 rounded-xl bg-[#0e0e14] border border-[#22222e]">
            <span className="text-xs text-neutral-400 uppercase font-semibold tracking-wider block mb-1">
              AWS Cloud Provisioning
            </span>
            <div className="text-2xl font-black text-white">40 Resources</div>
            <span className="text-xs text-[#00ff66] font-mono mt-1 block font-bold">TERRAFORM US-EAST-1</span>
          </div>

          <div className="p-5 rounded-xl bg-[#0e0e14] border border-[#22222e]">
            <span className="text-xs text-neutral-400 uppercase font-semibold tracking-wider block mb-1">
              Traffic Ingress Router
            </span>
            <div className="text-2xl font-black text-[#00ff66]">Port 80 Live</div>
            <span className="text-xs text-neutral-400 font-mono mt-1 block">ZERO-DOWNTIME CUTOVER</span>
          </div>
        </div>
      </div>

      {/* 2. CONNECTED REPOSITORIES SECTION (HERO DISPLAY) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-[#00ff66]" />
            <h2 className="text-base font-bold text-white uppercase tracking-wider">
              Connected Repositories & Workspaces
            </h2>
          </div>
          <span className="text-xs text-neutral-400 font-sans">
            Click to manage repository lifecycle
          </span>
        </div>

        {projects.map((p) => {
          const isSelected = activeProject?.id === p.id;
          return (
            <div
              key={p.id}
              onClick={() => onSelectProject(p)}
              className={`p-6 rounded-xl bg-[#0e0e14] border transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'border-white shadow-[0_0_30px_rgba(255,255,255,0.08)] bg-[#12121a]'
                  : 'border-[#22222e] hover:border-neutral-500'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1c1c28]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-bold text-white">{p.name}</h3>
                    <span className="text-[10px] px-2.5 py-0.5 rounded bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 font-bold font-mono">
                      PRIMARY PRODUCTION REPO
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 font-sans max-w-3xl leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProject(p);
                      onSelectTab('nagios');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-white text-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
                  >
                    Open DevOps Hub <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProject(p);
                      onSelectTab('bluegreen');
                    }}
                    className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#181822] text-[#00ff66] border border-[#00ff66]/40 hover:bg-[#20202e] transition-colors flex items-center gap-1.5"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    Canary :80
                  </button>
                </div>
              </div>

              {/* Clean Attribute Badges */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block mb-0.5 font-bold">Runtime Environment</span>
                  <span className="text-white font-semibold">{p.runtimeType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block mb-0.5 font-bold">Application Entry</span>
                  <span className="text-[#00ff66]">{p.entryPoint}</span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block mb-0.5 font-bold">Reverse Proxy Ingress</span>
                  <span className="text-white font-semibold">http://localhost:80</span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block mb-0.5 font-bold">Git Repository Scope</span>
                  <span className="text-[#00ff66]">{p.slug}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. DEVOPS CONTROL ENGINES (HIGH-VISIBILITY SORTED GRID) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-white" />
            <h2 className="text-base font-bold text-white uppercase tracking-wider">
              Project DevOps Engines & Controls
            </h2>
          </div>
          <span className="text-xs text-neutral-400 font-sans">
            Direct access to all 8 integrated engines
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {devopsEngines.map((tool) => {
            const Icon = tool.icon;
            const isGreen = tool.accent === 'green';
            const isEmerald = tool.accent === 'emerald';

            return (
              <div
                key={tool.id}
                onClick={() => onSelectTab(tool.id)}
                className="group p-5 rounded-2xl liquid-glass-interactive cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                        isGreen
                          ? 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30'
                          : isEmerald
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-white/10 text-white border-white/30'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-[#181822] text-neutral-300 border border-[#282836]">
                      {tool.badge}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-[#00ff66] transition-colors mb-1">
                    {tool.title}
                  </h3>

                  <p className="text-xs text-neutral-400 font-sans line-clamp-2 leading-relaxed mb-4">
                    {tool.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1a1a24] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono font-bold text-neutral-300">{tool.metric}</span>
                  <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
