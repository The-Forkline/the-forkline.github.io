import React, { useState, useEffect } from 'react';
import { Project } from '../services/api';
import { isStaticPagesMode } from '../services/pagesRuntime';
import {
  ArrowLeft,
  ShieldCheck,
  Server,
  Cloud,
  Terminal,
  PlaySquare,
  Boxes,
  Activity,
  Layers,
  ArrowRightLeft,
  Code2,
  ExternalLink,
  ChevronRight,
  LayoutDashboard
} from 'lucide-react';

import NagiosLivePanel from '../components/devops/NagiosLivePanel';
import TerraformLivePanel from '../components/devops/TerraformLivePanel';
import AnsibleLivePanel from '../components/devops/AnsibleLivePanel';
import JenkinsLivePanel from '../components/devops/JenkinsLivePanel';
import DockerLivePanel from '../components/devops/DockerLivePanel';
import PrometheusLivePanel from '../components/devops/PrometheusLivePanel';
import BlueGreenConsole from '../components/devops/BlueGreenConsole';

interface ProjectDevOpsViewProps {
  project: Project;
  initialTab?: string;
  onBackToRepositories: () => void;
}

export const ProjectDevOpsView: React.FC<ProjectDevOpsViewProps> = ({
  project,
  initialTab = 'overview',
  onBackToRepositories
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const activeSlug = project.slug || 'blue-and-green';
  const activeJenkinsJob = project.jenkinsJob || 'blue-green-deployment';
  const activeGrafanaUid = project.grafanaUid || 'blue-green-production';

  const devopsAspects = [
    {
      id: 'overview',
      name: 'Overview Matrix',
      badge: 'ALL ENGINES',
      accent: 'emerald',
      icon: LayoutDashboard,
      description: 'Unified health, availability, and telemetry overview of all connected DevOps engines.'
    },
    {
      id: 'nagios',
      name: 'Nagios Core',
      badge: ':8089 UP',
      accent: 'neon',
      icon: ShieldCheck,
      metric: '8 / 8 Hosts Healthy',
      description: 'Live Nagios Core Web Dashboard and synthetic HTTP availability prober monitoring 8 microservices.'
    },
    {
      id: 'aws-terraform',
      name: 'Amazon Terraform CLI',
      badge: 'AWS EC2',
      accent: 'neon',
      icon: Server,
      metric: 'EC2: 100.58.212.217',
      description: 'Interactive AWS Cloud terminal for EC2, VPC, ECR repository, and Terraform execution.'
    },
    {
      id: 'terraform-iac',
      name: 'Terraform IaC State',
      badge: '40 RES',
      accent: 'emerald',
      icon: Cloud,
      metric: '40 Managed Resources',
      description: 'Explore all 40 managed AWS cloud infrastructure resources, module hierarchy, and outputs.'
    },
    {
      id: 'ansible',
      name: 'Ansible Automation',
      badge: 'v2.16',
      accent: 'neon',
      icon: Terminal,
      metric: '2 Playbooks Loaded',
      description: 'Multi-tier idempotent configuration, parameter tuning (deploy_env, app_version), and ping sweeps.'
    },
    {
      id: 'jenkins',
      name: 'Jenkins CI/CD',
      badge: ':8085',
      accent: 'emerald',
      icon: PlaySquare,
      metric: 'Declarative Pipeline',
      description: 'Continuous integration runner with automated triggers, crumb auth, and live streaming console logs.'
    },
    {
      id: 'docker',
      name: 'Docker Runtime',
      badge: '7 CT',
      accent: 'neon',
      icon: Boxes,
      metric: '7 Containers Running',
      description: 'Container lifecycle controls: start, stop, restart, inspect, and stream live service logs.'
    },
    {
      id: 'grafana',
      name: 'Grafana Telemetry',
      badge: ':3000',
      accent: 'emerald',
      icon: Activity,
      metric: 'Traffic & Latency',
      description: 'Real-time observability dashboards with live traffic percentage split and latency percentiles.'
    },
    {
      id: 'prometheus',
      name: 'Prometheus TSDB',
      badge: ':9090',
      accent: 'neon',
      icon: Layers,
      metric: '6 Scrape Targets',
      description: 'High-frequency time-series scrape pool with interactive live PromQL query execution.'
    },
    {
      id: 'bluegreen',
      name: 'Canary Switcher',
      badge: ':80 LIVE',
      accent: 'neon',
      icon: ArrowRightLeft,
      metric: 'Port 80 Ingress',
      description: 'Instant zero-downtime traffic cutover between Blue (8001) and Green (8002) with chaos testing.'
    },
    {
      id: 'editor',
      name: 'Source Code',
      badge: 'GIT',
      accent: 'emerald',
      icon: Code2,
      metric: 'Branch: main',
      description: 'Self-hosted Forgejo Git browser inspecting repository commits, branches, and code files.'
    }
  ];

  const currentAspect = devopsAspects.find((a) => a.id === activeTab) || devopsAspects[0];

  const renderActiveTool = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            {/* Top High Impact Glass Summary Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl liquid-glass">
                <span className="text-xs text-emerald-200/70 uppercase font-semibold tracking-wider block mb-1">
                  Synthetic Prober
                </span>
                <div className="text-2xl font-black text-[#00ff66]">8 / 8 Hosts UP</div>
                <span className="text-xs text-emerald-200/50 font-mono mt-1 block">NAGIOS :8089 PROBING</span>
              </div>

              <div className="p-5 rounded-2xl liquid-glass">
                <span className="text-xs text-emerald-200/70 uppercase font-semibold tracking-wider block mb-1">
                  AWS Cloud Instance
                </span>
                <div className="text-2xl font-black text-white">100.58.212.217</div>
                <span className="text-xs text-[#00ff66] font-mono mt-1 block font-bold">EC2 US-EAST-1</span>
              </div>

              <div className="p-5 rounded-2xl liquid-glass">
                <span className="text-xs text-emerald-200/70 uppercase font-semibold tracking-wider block mb-1">
                  Managed IaC State
                </span>
                <div className="text-2xl font-black text-white">40 Resources</div>
                <span className="text-xs text-emerald-200/60 font-mono mt-1 block">TERRAFORM STATE SYNC</span>
              </div>

              <div className="p-5 rounded-2xl liquid-glass">
                <span className="text-xs text-emerald-200/70 uppercase font-semibold tracking-wider block mb-1">
                  Ingress Traffic Split
                </span>
                <div className="text-2xl font-black text-[#00ff66]">Port 80 Live</div>
                <span className="text-xs text-emerald-200/50 font-mono mt-1 block">ZERO-DOWNTIME CANARY</span>
              </div>
            </div>

            {/* Sorted 10 DevOps Aspects Liquid Glass Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-100">
                  Select a DevOps Engine to Control
                </h3>
                <span className="text-xs text-emerald-200/60 font-mono">
                  Click any glass module to launch its live integration
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {devopsAspects
                  .filter((a) => a.id !== 'overview')
                  .map((aspect) => {
                    const Icon = aspect.icon;
                    const isNeon = aspect.accent === 'neon';

                    return (
                      <div
                        key={aspect.id}
                        onClick={() => setActiveTab(aspect.id)}
                        className="group p-5 rounded-2xl liquid-glass-interactive cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3.5">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                isNeon
                                  ? 'liquid-badge-green text-[#00ff66]'
                                  : 'liquid-glass-subtle text-emerald-300 border-[#00ff66]/20'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>

                            <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold liquid-badge-green">
                              {aspect.badge}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-white group-hover:text-[#00ff66] transition-colors mb-1">
                            {aspect.name}
                          </h4>

                          <p className="text-xs text-emerald-100/65 font-sans line-clamp-2 leading-relaxed mb-4">
                            {aspect.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#00ff66]/15 flex items-center justify-between text-xs">
                          <span className="text-[11px] font-mono font-bold text-emerald-200/80">
                            {aspect.metric}
                          </span>
                          <span className="text-xs font-bold text-[#00ff66] flex items-center gap-1">
                            Control <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        );

      case 'nagios':
        return <NagiosLivePanel />;

      case 'aws-terraform':
        return <TerraformLivePanel initialSubTab="topology" />;

      case 'terraform-iac':
        return <TerraformLivePanel initialSubTab="resources" />;

      case 'ansible':
        return <AnsibleLivePanel />;

      case 'jenkins':
        return <JenkinsLivePanel jobName={activeJenkinsJob} />;

      case 'docker':
        return <DockerLivePanel />;

      case 'grafana':
        return (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Grafana Mesh Telemetry
                </h3>
                <p className="text-xs text-emerald-200/70">
                  Dashboard UID: <span className="text-[#00ff66] font-mono">{activeGrafanaUid}</span> (:3000)
                </p>
              </div>
              <a
                href={isStaticPagesMode() ? 'https://github.com/ramlokesh05/forkline/blob/main/grafana/dashboards/blue-green-production.json' : `http://localhost:3000/d/${activeGrafanaUid}?kiosk`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl text-xs font-extrabold liquid-btn-green flex items-center gap-1.5"
              >
                {isStaticPagesMode() ? 'View Dashboard JSON' : 'Direct Grafana UI'} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            {isStaticPagesMode() ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
                <div className="p-6 rounded-3xl liquid-glass space-y-3">
                  <span className="text-xs text-emerald-200/60 uppercase font-bold">Ingress Throughput (Req/Sec)</span>
                  <div className="text-3xl font-black text-[#00ff66]">142.8 req/s</div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-1/2 bg-[#00ff66]" /></div>
                </div>
                <div className="p-6 rounded-3xl liquid-glass space-y-3">
                  <span className="text-xs text-emerald-200/60 uppercase font-bold">P99 Endpoint Latency</span>
                  <div className="text-3xl font-black text-white">1.42 ms</div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-1/5 bg-emerald-400" /></div>
                </div>
                <div className="p-6 rounded-3xl liquid-glass space-y-3">
                  <span className="text-xs text-emerald-200/60 uppercase font-bold">Cluster Error Rate</span>
                  <div className="text-3xl font-black text-[#00ff66]">0.00%</div>
                  <span className="text-[11px] text-emerald-200/60">Zero dropped sockets on Nginx Port 80</span>
                </div>
                <div className="p-6 rounded-3xl liquid-glass space-y-3">
                  <span className="text-xs text-emerald-200/60 uppercase font-bold">Prometheus Datasource Sync</span>
                  <div className="text-3xl font-black text-white">5s Interval</div>
                  <span className="text-[11px] text-[#00ff66]">Targets: blue-app, green-app, ingress</span>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl liquid-glass overflow-hidden h-[700px] p-1">
                <iframe
                  src={`http://localhost:3000/d/${activeGrafanaUid}?kiosk&theme=dark`}
                  className="w-full h-full border-none rounded-2xl bg-black"
                  title="Grafana Telemetry Dashboard"
                />
              </div>
            )}
          </div>
        );

      case 'prometheus':
        return <PrometheusLivePanel />;

      case 'bluegreen':
        return (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Blue / Green Canary Traffic Router
                </h3>
                <p className="text-xs text-emerald-200/70">
                  Active target switching for repository <span className="text-[#00ff66] font-mono">{project.name}</span>
                </p>
              </div>
              <a
                href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl text-xs font-bold liquid-badge-green flex items-center gap-1.5 hover:brightness-125 transition-all"
              >
                {isStaticPagesMode() ? 'Inspect AWS Ingress :80' : 'Inspect Ingress :80'} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <BlueGreenConsole repoName={activeSlug} />
          </div>
        );

      case 'editor':
        return (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Source Code Explorer
                </h3>
                <p className="text-xs text-emerald-200/70">
                  {isStaticPagesMode() ? (
                    <>GitHub Repository — <span className="text-[#00ff66] font-mono">ramlokesh05/forkline</span></>
                  ) : (
                    <>Forgejo Engine (:3001) — Scope: <span className="text-[#00ff66] font-mono">{activeSlug}</span></>
                  )}
                </p>
              </div>
              <a
                href={isStaticPagesMode() ? 'https://github.com/ramlokesh05/forkline' : `http://localhost:3001/ramlokesh05/${activeSlug}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl text-xs font-extrabold liquid-btn-green flex items-center gap-1.5"
              >
                {isStaticPagesMode() ? 'Open GitHub Repository' : 'Direct Forgejo UI'} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            {isStaticPagesMode() ? (
              <div className="p-6 rounded-3xl liquid-glass font-mono text-xs space-y-4">
                <div className="text-emerald-200/70 uppercase font-bold tracking-wider">Repository Modules (ramlokesh05/forkline — branch: main)</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { path: 'app/app.py', desc: 'Blue & Green Flask microservice (/health, /version, /metrics)' },
                    { path: 'terraform/environments/dev/main.tf', desc: 'AWS VPC, Security Groups, IAM, ECR & EC2 provisioning' },
                    { path: 'ansible/playbooks/cloud_deploy.yml', desc: 'Idempotent Blue/Green Nginx cutover & health playbook' },
                    { path: 'devops_stack.py', desc: 'Nagios (:8089), Jenkins (:8085), Prometheus (:9090), Grafana (:3000)' },
                    { path: 'backend/', desc: 'Spring Boot 3.4 core API (JWT Auth, Organizations, Projects)' },
                    { path: 'frontend/', desc: 'React 19 + TypeScript Black & Green Liquid Glass Control Plane' }
                  ].map((item) => (
                    <a
                      key={item.path}
                      href={`https://github.com/ramlokesh05/forkline/tree/main/${item.path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-4 rounded-2xl liquid-glass-subtle hover:border-[#00ff66]/50 transition-all block"
                    >
                      <div className="text-[#00ff66] font-bold">{item.path}</div>
                      <div className="text-emerald-100/70 font-sans mt-1">{item.desc}</div>
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl liquid-glass overflow-hidden h-[700px] p-1">
                <iframe
                  src={`http://localhost:3002/ramlokesh05/${activeSlug}`}
                  className="w-full h-full border-none rounded-2xl bg-black"
                  title="Forgejo Git Browser"
                />
              </div>
            )}
          </div>
        );

      default:
        return <div>Unknown aspect</div>;
    }
  };

  return (
    <div className="min-h-full bg-transparent text-white">
      {/* Frosted Liquid Glass Workspace Sub-Header */}
      <div className="border-b border-[#00ff66]/15 bg-black/40 backdrop-blur-2xl px-8 py-5 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Breadcrumb & Back action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onBackToRepositories}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold liquid-btn-glass flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#00ff66]" />
                Repositories
              </button>

              <span className="text-emerald-500/30">/</span>

              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{project.name}</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full liquid-badge-green font-bold font-mono">
                  PROD :80
                </span>
              </div>

              <span className="text-emerald-500/30">/</span>

              <span className="text-xs font-mono font-bold liquid-badge-green px-2.5 py-0.5 rounded-full">
                {currentAspect.name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold liquid-badge-green flex items-center gap-1.5 hover:brightness-125 transition-all"
              >
                {isStaticPagesMode() ? 'Live AWS :80' : 'Live App :80'} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Liquid Glass Segmented Tab Strip */}
          <div className="p-1.5 rounded-2xl liquid-glass-subtle flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {devopsAspects.map((aspect) => {
              const Icon = aspect.icon;
              const isActive = activeTab === aspect.id;

              return (
                <button
                  key={aspect.id}
                  onClick={() => setActiveTab(aspect.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'liquid-btn-green font-extrabold'
                      : 'text-emerald-100/70 hover:text-[#00ff66] hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#021207]' : 'text-[#00ff66]'}`} />
                  <span>{aspect.name}</span>
                  {aspect.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                        isActive
                          ? 'bg-black/80 text-[#00ff66]'
                          : 'bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30'
                      }`}
                    >
                      {aspect.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Tool Content Container */}
      <div className="max-w-7xl mx-auto p-8 md:p-10">
        {renderActiveTool()}
      </div>
    </div>
  );
};

export default ProjectDevOpsView;
