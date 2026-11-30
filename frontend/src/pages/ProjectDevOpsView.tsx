import React, { useState, useEffect } from 'react';
import { Project } from '../services/api';
import { useAuth } from '../context/AuthContext';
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
  LayoutDashboard
} from 'lucide-react';

import ProjectOverviewDashboard from '../components/devops/ProjectOverviewDashboard';
import { MagicBento, MagicBentoCard } from '../components/ui/MagicBento';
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
  onSelectTab?: (tabId: string) => void;
  onBackToRepositories: () => void;
}

export const ProjectDevOpsView: React.FC<ProjectDevOpsViewProps> = ({
  project,
  initialTab = 'overview',
  onSelectTab,
  onBackToRepositories
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    onSelectTab?.(tabId);
  };

  const activeSlug = project.slug || 'blue-and-green';
  const activeJenkinsJob = project.jenkinsJob || 'blue-green-deployment';
  const activeGrafanaUid = project.grafanaUid || 'blue-green-production';

  const devopsAspects = [
    { id: 'overview', name: 'Overview', badge: '', icon: LayoutDashboard },
    { id: 'nagios', name: 'Nagios Core', badge: ':8089', icon: ShieldCheck },
    { id: 'aws-terraform', name: 'AWS CLI', badge: 'EC2', icon: Server },
    { id: 'terraform-iac', name: 'Terraform IaC', badge: '40', icon: Cloud },
    { id: 'ansible', name: 'Ansible', badge: 'v2.16', icon: Terminal },
    { id: 'jenkins', name: 'Jenkins', badge: ':8085', icon: PlaySquare },
    { id: 'docker', name: 'Docker', badge: '7 CT', icon: Boxes },
    { id: 'grafana', name: 'Grafana', badge: ':3000', icon: Activity },
    { id: 'prometheus', name: 'Prometheus', badge: ':9090', icon: Layers },
    { id: 'bluegreen', name: 'Canary :80', badge: 'LIVE', icon: ArrowRightLeft },
    { id: 'editor', name: 'Source Code', badge: 'GIT', icon: Code2 }
  ];

  const renderActiveTool = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <ProjectOverviewDashboard
            project={project}
            username={user?.username || 'ramlokesh05'}
            onOpenTab={handleTabChange}
          />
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
            <div className="p-5 dash-card flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold bw-text">Grafana Mesh Telemetry</h3>
                <p className="text-xs bw-text-secondary">
                  Dashboard UID: <span className="bw-text font-mono font-semibold">{activeGrafanaUid}</span> (:3000)
                </p>
              </div>
              <a
                href={
                  isStaticPagesMode()
                    ? 'https://github.com/ramlokesh05/forkline/blob/main/grafana/dashboards/blue-green-production.json'
                    : `http://localhost:3000/d/${activeGrafanaUid}?kiosk`
                }
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full text-xs font-bold dash-accent-btn flex items-center gap-1.5"
              >
                {isStaticPagesMode() ? 'View Dashboard JSON' : 'Direct Grafana UI'}{' '}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            {isStaticPagesMode() ? (
              <MagicBento
                columns={4}
                rowHeight={200}
                gap={12}
                radius={20}
                enableBorderGlow={true}
                enableSpotlight={false}
                enableTilt={true}
                spotlightRadius={300}
                clickEffect={false}
                className="font-mono"
              >
                {[
                  { title: 'Ingress Throughput', val: '142.8 req/s', sub: 'Peak Nginx Worker Pool', tag: 'TRAFFIC' },
                  { title: 'P99 Endpoint Latency', val: '1.42 ms', sub: 'Blue / Green Upstream', tag: 'LATENCY' },
                  { title: 'Cluster Error Rate', val: '0.00%', sub: 'HTTP 5xx Fault Count: 0', tag: 'SLA' },
                  { title: 'Prometheus Datasource', val: '5s Interval', sub: 'TSDB Scrape Pipeline', tag: 'TSDB' }
                ].map((metric) => (
                  <MagicBentoCard key={metric.title} colSpan={1} rowSpan={1} className="p-6">
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bw-badge w-fit font-bold">
                      {metric.tag}
                    </span>
                    <div className="my-auto pt-3 space-y-1">
                      <span className="text-xs bw-text-muted uppercase font-bold block">{metric.title}</span>
                      <div className="text-3xl font-black bw-text">{metric.val}</div>
                    </div>
                    <span className="text-[11px] bw-text-secondary pt-2 border-t bw-border">
                      {metric.sub}
                    </span>
                  </MagicBentoCard>
                ))}
              </MagicBento>
            ) : (
              <div className="dash-card overflow-hidden h-[680px] p-1">
                <iframe
                  src={`http://localhost:3000/d/${activeGrafanaUid}?kiosk&theme=dark`}
                  className="w-full h-full border-none rounded-[16px]"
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
            <div className="p-5 dash-card flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold bw-text">Blue / Green Canary Traffic Router</h3>
                <p className="text-xs bw-text-secondary">
                  Active target switching for repository{' '}
                  <span className="bw-text font-mono font-semibold">{project.name}</span>
                </p>
              </div>
              <a
                href={isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80'}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full text-xs font-bold bw-btn-secondary flex items-center gap-1.5"
              >
                {isStaticPagesMode() ? 'Inspect AWS Ingress :80' : 'Inspect Ingress :80'}{' '}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <BlueGreenConsole repoName={activeSlug} />
          </div>
        );

      case 'editor':
        return (
          <div className="space-y-4">
            <div className="p-5 dash-card flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold bw-text">Source Code Explorer</h3>
                <p className="text-xs bw-text-secondary">
                  {isStaticPagesMode() ? (
                    <>
                      GitHub Repository &mdash;{' '}
                      <span className="bw-text font-mono font-semibold">ramlokesh05/forkline</span>
                    </>
                  ) : (
                    <>
                      Forgejo Engine (:3001) &mdash; Scope:{' '}
                      <span className="bw-text font-mono font-semibold">{activeSlug}</span>
                    </>
                  )}
                </p>
              </div>
              <a
                href={
                  isStaticPagesMode()
                    ? 'https://github.com/ramlokesh05/forkline'
                    : `http://localhost:3001/ramlokesh05/${activeSlug}`
                }
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full text-xs font-bold dash-accent-btn flex items-center gap-1.5"
              >
                {isStaticPagesMode() ? 'Open GitHub Repository' : 'Direct Forgejo UI'}{' '}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            {isStaticPagesMode() ? (
              <div className="p-6 dash-card font-mono text-xs space-y-4">
                <div className="bw-text-secondary uppercase font-bold tracking-wider">
                  Repository Modules (ramlokesh05/forkline)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { path: 'app/app.py', desc: 'Blue & Green Flask microservice (/health, /version, /metrics)' },
                    { path: 'terraform/environments/dev/main.tf', desc: 'AWS VPC, Security Groups, IAM, ECR & EC2 provisioning' },
                    { path: 'ansible/playbooks/cloud_deploy.yml', desc: 'Idempotent Blue/Green Nginx cutover & health playbook' },
                    { path: 'devops_stack.py', desc: 'Nagios (:8089), Jenkins (:8085), Prometheus (:9090), Grafana (:3000)' },
                    { path: 'backend/', desc: 'Spring Boot 3.4 core API (JWT Auth, Organizations, Projects)' },
                    { path: 'frontend/', desc: 'React 19 + TypeScript Control Plane UI' }
                  ].map((item) => (
                    <a
                      key={item.path}
                      href={`https://github.com/ramlokesh05/forkline/tree/main/${item.path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-4 rounded-2xl bw-panel-interactive block"
                    >
                      <div className="bw-text font-bold">{item.path}</div>
                      <div className="bw-text-secondary font-sans mt-1">{item.desc}</div>
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <div className="dash-card overflow-hidden h-[680px] p-1">
                <iframe
                  src={`http://localhost:3002/ramlokesh05/${activeSlug}`}
                  className="w-full h-full border-none rounded-[16px]"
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
    <div className="p-5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
      {/* Compact Context Bar when drilled into a specific DevOps engine */}
      {activeTab !== 'overview' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b bw-border">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => handleTabChange('overview')}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bw-btn-secondary flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Overview
            </button>

            <div className="flex items-center gap-1 p-1 rounded-full bw-subtle">
              {devopsAspects.slice(1).map((aspect) => {
                const Icon = aspect.icon;
                const isActive = activeTab === aspect.id;
                return (
                  <button
                    key={aspect.id}
                    type="button"
                    onClick={() => handleTabChange(aspect.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[var(--bw-hover)] bw-text font-semibold'
                        : 'bw-text-muted hover:bw-text'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{aspect.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToRepositories}
            className="text-xs font-medium bw-text-secondary hover:bw-text cursor-pointer self-start sm:self-auto shrink-0"
          >
            All Repositories &rarr;
          </button>
        </div>
      )}

      {renderActiveTool()}
    </div>
  );
};

export default ProjectDevOpsView;
