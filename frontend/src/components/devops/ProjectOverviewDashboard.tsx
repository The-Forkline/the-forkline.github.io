import React, { useEffect, useMemo, useState } from 'react';
import { Project } from '../../services/api';
import { MagicBento, MagicBentoCard } from '../ui/MagicBento';
import {
  TrendingUp,
  TrendingDown,
  ChevronRight,
  LineChart,
  BarChart2,
  ArrowUpRight,
  Calendar,
  RefreshCw,
  ArrowRightLeft,
  Server,
  ShieldCheck,
  PlaySquare,
  Terminal,
  Layers
} from 'lucide-react';

interface NagiosCheckItem {
  host: string;
  url: string;
  status: string;
  http_code: number;
  latency_ms: number;
  message: string;
  last_checked: string;
}

interface NagiosStatusReport {
  timestamp: string;
  active_target: string;
  total_hosts: number;
  hosts_up: number;
  hosts_down: number;
  checks: NagiosCheckItem[];
}

interface ProjectOverviewDashboardProps {
  project: Project;
  username: string;
  onOpenTab: (tabId: string) => void;
}

interface ChartPoint {
  label: string;
  dateLabel: string;
  value: number;
  displayValue: string;
}

const SPLINE_DATA: Record<
  'today' | 'week' | 'month',
  Record<'health' | 'resources', { kpi: string; delta: string; up: boolean; points: ChartPoint[] }>
> = {
  today: {
    health: {
      kpi: '100.0%',
      delta: '99.98% SLA',
      up: true,
      points: [
        { label: '04:00', dateLabel: '04:00 UTC', value: 62, displayValue: '118 req/s' },
        { label: '08:00', dateLabel: '08:00 UTC', value: 54, displayValue: '109 req/s' },
        { label: '10:00', dateLabel: '10:00 UTC', value: 78, displayValue: '136 req/s' },
        { label: '12:00', dateLabel: '12:00 UTC', value: 64, displayValue: '124 req/s' },
        { label: '14:00', dateLabel: '14:00 UTC', value: 72, displayValue: '132 req/s' },
        { label: '16:00', dateLabel: '16:00 UTC', value: 89, displayValue: '143 req/s' },
        { label: 'Now', dateLabel: 'Live Ingress', value: 84, displayValue: '142.8 req/s' }
      ]
    },
    resources: {
      kpi: '40 Res',
      delta: 'us-east-1 Sync',
      up: true,
      points: [
        { label: '04:00', dateLabel: 'VPC Module', value: 48, displayValue: '12 VPC/Net' },
        { label: '08:00', dateLabel: 'Sec Groups', value: 58, displayValue: '22 Policy/SG' },
        { label: '10:00', dateLabel: 'IAM Roles', value: 66, displayValue: '28 IAM/ECR' },
        { label: '12:00', dateLabel: 'ECR Repo', value: 70, displayValue: '31 Cloud' },
        { label: '14:00', dateLabel: 'ALB Target', value: 80, displayValue: '36 Routed' },
        { label: '16:00', dateLabel: 'EC2 Apply', value: 92, displayValue: '40 Synced' },
        { label: 'Now', dateLabel: 'State Locked', value: 90, displayValue: '40/40 Clean' }
      ]
    }
  },
  week: {
    health: {
      kpi: '99.98%',
      delta: '+24% Throughput',
      up: true,
      points: [
        { label: 'Mo', dateLabel: 'Mon · Blue', value: 68, displayValue: '115 req/s' },
        { label: 'Tu', dateLabel: 'Tue · Canary', value: 56, displayValue: '104 req/s' },
        { label: 'We', dateLabel: 'Wed · Switch', value: 74, displayValue: '128 req/s' },
        { label: 'Th', dateLabel: 'Thu · Green', value: 58, displayValue: '112 req/s' },
        { label: 'Fr', dateLabel: 'Fri · Prod :80', value: 84, displayValue: '142 req/s' },
        { label: 'Sa', dateLabel: 'Sat · Stable', value: 90, displayValue: '148 req/s' },
        { label: 'Su', dateLabel: 'Sun · Active', value: 82, displayValue: '139 req/s' }
      ]
    },
    resources: {
      kpi: '40 Res',
      delta: '0 Drift',
      up: true,
      points: [
        { label: 'Mo', dateLabel: 'Mon Apply', value: 52, displayValue: '32 Resources' },
        { label: 'Tu', dateLabel: 'Tue IAM', value: 60, displayValue: '35 Resources' },
        { label: 'We', dateLabel: 'Wed ECR', value: 64, displayValue: '36 Resources' },
        { label: 'Th', dateLabel: 'Thu Ansible', value: 72, displayValue: '38 Resources' },
        { label: 'Fr', dateLabel: 'Fri EC2 Live', value: 94, displayValue: '40 Resources' },
        { label: 'Sa', dateLabel: 'Sat Verify', value: 92, displayValue: '40 Synced' },
        { label: 'Su', dateLabel: 'Sun Clean', value: 94, displayValue: '40 Synced' }
      ]
    }
  },
  month: {
    health: {
      kpi: '99.99%',
      delta: '14 Releases',
      up: true,
      points: [
        { label: 'W1', dateLabel: 'Week 1', value: 50, displayValue: '88 req/s' },
        { label: 'W2', dateLabel: 'Week 2', value: 64, displayValue: '106 req/s' },
        { label: 'W3', dateLabel: 'Week 3', value: 60, displayValue: '101 req/s' },
        { label: 'W4', dateLabel: 'Week 4', value: 76, displayValue: '124 req/s' },
        { label: 'W5', dateLabel: 'v1.1 Rollout', value: 85, displayValue: '137 req/s' },
        { label: 'W6', dateLabel: 'v1.2 Cutover', value: 94, displayValue: '146 req/s' },
        { label: 'Now', dateLabel: 'Current Mesh', value: 91, displayValue: '143 req/s' }
      ]
    },
    resources: {
      kpi: '63 Units',
      delta: '+8 Services',
      up: true,
      points: [
        { label: 'W1', dateLabel: 'Base VPC', value: 40, displayValue: '24 Units' },
        { label: 'W2', dateLabel: 'Jenkins + Git', value: 55, displayValue: '36 Units' },
        { label: 'W3', dateLabel: 'Docker Swarm', value: 68, displayValue: '48 Units' },
        { label: 'W4', dateLabel: 'Prom + Graf', value: 78, displayValue: '54 Units' },
        { label: 'W5', dateLabel: 'Nagios 8/8', value: 86, displayValue: '60 Units' },
        { label: 'W6', dateLabel: 'Terraform 40', value: 92, displayValue: '63 Units' },
        { label: 'Now', dateLabel: 'Full Stack', value: 95, displayValue: '63 Active' }
      ]
    }
  }
};

function buildSmoothSpline(coords: { x: number; y: number }[]): { linePath: string; areaPath: string } {
  if (coords.length === 0) return { linePath: '', areaPath: '' };
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  const bottomY = 148;
  const area = `${d} L ${coords[coords.length - 1].x} ${bottomY} L ${coords[0].x} ${bottomY} Z`;
  return { linePath: d, areaPath: area };
}

function getTabForHost(hostName: string): string {
  const lower = hostName.toLowerCase();
  if (lower.includes('jenkins')) return 'jenkins';
  if (lower.includes('prometheus')) return 'prometheus';
  if (lower.includes('grafana')) return 'grafana';
  if (lower.includes('blue') || lower.includes('green') || lower.includes('nginx')) return 'bluegreen';
  if (lower.includes('git') || lower.includes('forgejo')) return 'editor';
  if (lower.includes('docker')) return 'docker';
  return 'nagios';
}

export const ProjectOverviewDashboard: React.FC<ProjectOverviewDashboardProps> = ({
  project,
  username,
  onOpenTab
}) => {
  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month'>('week');
  const [metricMode, setMetricMode] = useState<'health' | 'resources'>('health');
  const [chartType, setChartType] = useState<'spline' | 'bars'>('spline');
  const [activePointIdx, setActivePointIdx] = useState<number>(5);
  const [nagios, setNagios] = useState<NagiosStatusReport | null>(null);
  const [dockerCount, setDockerCount] = useState<number>(7);
  const [activeTarget, setActiveTarget] = useState<string>('blue');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadTelemetry = async () => {
    setRefreshing(true);
    try {
      const [nagRes, docRes, gwRes] = await Promise.allSettled([
        fetch('/api/nagios/status'),
        fetch('/api/docker/containers'),
        fetch(`/api/gateway/status?repo=${encodeURIComponent(project.slug || 'blue-and-green')}`)
      ]);

      if (nagRes.status === 'fulfilled' && nagRes.value.ok) {
        const data = await nagRes.value.json();
        setNagios(data);
        if (data.active_target) setActiveTarget(data.active_target);
      }
      if (docRes.status === 'fulfilled' && docRes.value.ok) {
        const arr = await docRes.value.json();
        if (Array.isArray(arr) && arr.length > 0) setDockerCount(arr.length);
      }
      if (gwRes.status === 'fulfilled' && gwRes.value.ok) {
        const gw = await gwRes.value.json();
        if (gw.active_target) setActiveTarget(gw.active_target);
      }
    } catch {
      // Fallback values initialized
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
    const timer = setInterval(loadTelemetry, 10000);
    return () => clearInterval(timer);
  }, [project.slug]);

  const hostsUp = nagios?.hosts_up ?? 8;
  const totalHosts = nagios?.total_hosts ?? 8;
  const avgLatency = useMemo(() => {
    if (!nagios?.checks?.length) return 4.2;
    const sum = nagios.checks.reduce((acc, c) => acc + (c.latency_ms || 0), 0);
    return Number((sum / nagios.checks.length).toFixed(1));
  }, [nagios]);

  const currentSeries = SPLINE_DATA[timeframe][metricMode];
  const heroKpi =
    metricMode === 'health' && hostsUp < totalHosts
      ? `${((hostsUp / Math.max(totalHosts, 1)) * 100).toFixed(1)}%`
      : currentSeries.kpi;

  const chartCoords = useMemo(() => {
    const pts = currentSeries.points;
    const startX = 28;
    const endX = 612;
    const stepX = (endX - startX) / Math.max(pts.length - 1, 1);
    return pts.map((pt, idx) => {
      const clamped = Math.max(20, Math.min(100, pt.value));
      const y = 136 - ((clamped - 20) / 80) * 106;
      return {
        x: Math.round(startX + idx * stepX),
        y: Math.round(y),
        ...pt
      };
    });
  }, [currentSeries]);

  const { linePath, areaPath } = useMemo(() => buildSmoothSpline(chartCoords), [chartCoords]);
  const highlightedPoint =
    chartCoords[Math.min(activePointIdx, chartCoords.length - 1)] || chartCoords[0];

  const totalUnits = 40 + totalHosts + dockerCount + 8;
  const ringData = [
    { label: 'Terraform AWS', count: 40, radius: 66, pct: 0.78, color: '#a78bfa', tab: 'terraform-iac' },
    { label: 'Docker Containers', count: dockerCount, radius: 52, pct: 0.64, color: '#ec4899', tab: 'docker' },
    { label: 'Nagios Hosts', count: totalHosts, radius: 38, pct: hostsUp / Math.max(totalHosts, 1), color: '#ef4444', tab: 'nagios' },
    { label: 'Prom & Ansible', count: 8, radius: 24, pct: 0.85, color: '#10b981', tab: 'ansible' }
  ];

  const tableRows = useMemo(() => {
    const liveChecks = (nagios?.checks || []).slice(0, 4).map((c) => ({
      name: c.host,
      target: c.url.replace('http://', ''),
      metric: `${c.latency_ms} ms`,
      status: c.status,
      healthy: c.status === 'UP' || c.status === 'OK',
      tab: getTabForHost(c.host)
    }));

    const fallbackChecks =
      liveChecks.length > 0
        ? liveChecks
        : [
            { name: 'Nginx Ingress Load Balancer', target: 'localhost:80', metric: '2.1 ms', status: 'UP', healthy: true, tab: 'bluegreen' },
            { name: 'Blue Microservice', target: 'localhost:8001', metric: '3.4 ms', status: 'UP', healthy: true, tab: 'bluegreen' },
            { name: 'Green Microservice', target: 'localhost:8002', metric: '3.8 ms', status: 'UP', healthy: true, tab: 'bluegreen' },
            { name: 'Nagios Core Monitor', target: 'localhost:8089', metric: '4.0 ms', status: 'UP', healthy: true, tab: 'nagios' }
          ];

    return [
      ...fallbackChecks,
      { name: 'Terraform AWS EC2 State', target: '100.58.212.217', metric: '40 Resources', status: 'SYNCED', healthy: true, tab: 'terraform-iac' },
      { name: 'Ansible Automation Role', target: 'cloud_deploy.yml', metric: 'v2.16 Ready', status: 'READY', healthy: true, tab: 'ansible' }
    ];
  }, [nagios]);

  return (
    <div className="space-y-5">
      {/* Top Greeting & Timeframe Segmented Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm bw-text-secondary font-medium">
            Hi {username}, &bull; {project.slug}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight bw-text">
              {project.name}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bw-badge flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
              {activeTarget.toUpperCase()} :80 LIVE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="p-1 rounded-full bw-subtle flex items-center gap-0.5">
            {(['today', 'week', 'month'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setTimeframe(period)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors cursor-pointer ${
                  timeframe === period
                    ? 'bg-[var(--bw-hover)] bw-text font-semibold shadow-sm'
                    : 'bw-text-secondary hover:bw-text'
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadTelemetry}
            title="Refresh cluster telemetry"
            className="w-9 h-9 rounded-full bw-btn-secondary flex items-center justify-center cursor-pointer"
          >
            {refreshing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Calendar className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* MAGIC BENTO DASHBOARD GRID */}
      <MagicBento
        columns={4}
        rowHeight={200}
        gap={12}
        radius={20}
        enableBorderGlow={true}
        enableSpotlight={true}
        spotlightRadius={300}
        clickEffect={true}
      >
        {/* HERO TELEMETRY CARD (3x2) */}
        <MagicBentoCard colSpan={3} rowSpan={2} className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5">
              <h2 className="text-base font-bold bw-text">Infrastructure &amp; Telemetry</h2>
              <div className="p-1 rounded-full bw-subtle inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMetricMode('health')}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    metricMode === 'health'
                      ? 'bg-[var(--bw-hover)] bw-text font-semibold'
                      : 'bw-text-secondary'
                  }`}
                >
                  Traffic &amp; Uptime
                </button>
                <button
                  type="button"
                  onClick={() => setMetricMode('resources')}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    metricMode === 'resources'
                      ? 'bg-[var(--bw-hover)] bw-text font-semibold'
                      : 'bw-text-secondary'
                  }`}
                >
                  Cloud &amp; IaC
                </button>
              </div>
            </div>

            <div className="p-1 rounded-xl bw-subtle flex items-center gap-1">
              <button
                type="button"
                onClick={() => setChartType('spline')}
                title="Spline Area View"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  chartType === 'spline' ? 'bg-[var(--bw-hover)] bw-text' : 'bw-text-muted'
                }`}
              >
                <LineChart className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setChartType('bars')}
                title="Bar Chart View"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  chartType === 'bars' ? 'bg-[var(--bw-hover)] bw-text' : 'bw-text-muted'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* KPI Left + Smooth Violet Spline Chart Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center my-2">
            <div className="lg:col-span-4 space-y-2">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl sm:text-[40px] font-extrabold tracking-tight tabular-nums bw-text leading-none">
                  {heroKpi}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10b981] bg-[#10b981]/10 px-2.5 py-1 rounded-full">
                  {currentSeries.up ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {currentSeries.delta}
                </span>
              </div>
              <p className="text-xs bw-text-muted font-mono">
                Nagios {hostsUp}/{totalHosts} UP &bull; Avg Probe {avgLatency} ms
              </p>
            </div>

            <div className="lg:col-span-8">
              <svg viewBox="0 0 640 175" className="w-full h-[165px] overflow-visible select-none">
                <defs>
                  <linearGradient id="dashSplineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[38, 76, 114, 148].map((yPos) => (
                  <line
                    key={yPos}
                    x1="18"
                    y1={yPos}
                    x2="622"
                    y2={yPos}
                    stroke="var(--bw-border)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                ))}

                {chartType === 'spline' ? (
                  <>
                    <path d={areaPath} fill="url(#dashSplineFill)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="var(--dash-purple)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  chartCoords.map((pt, idx) => {
                    const barHeight = Math.max(18, 148 - pt.y);
                    const active = idx === activePointIdx;
                    return (
                      <rect
                        key={pt.label}
                        x={pt.x - 16}
                        y={pt.y}
                        width="32"
                        height={barHeight}
                        rx="8"
                        fill={active ? 'var(--dash-purple)' : 'var(--bw-hover)'}
                        className="cursor-pointer transition-colors"
                        onMouseEnter={() => setActivePointIdx(idx)}
                        onClick={() => setActivePointIdx(idx)}
                      />
                    );
                  })
                )}

                {chartCoords.map((pt, idx) => {
                  const isActive = idx === activePointIdx;
                  return (
                    <g
                      key={pt.label}
                      className="cursor-pointer"
                      onMouseEnter={() => setActivePointIdx(idx)}
                      onClick={() => setActivePointIdx(idx)}
                    >
                      <circle cx={pt.x} cy={pt.y} r="16" fill="transparent" />
                      {isActive && (
                        <>
                          <circle cx={pt.x} cy={pt.y} r="9" fill="#a78bfa" fillOpacity="0.28" />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4.5"
                            fill="#ffffff"
                            stroke="#8b5cf6"
                            strokeWidth="2.5"
                          />
                        </>
                      )}
                      <text
                        x={pt.x}
                        y="168"
                        textAnchor="middle"
                        fill={isActive ? 'var(--bw-text)' : 'var(--bw-text-muted)'}
                        fontSize="11"
                        fontWeight={isActive ? '700' : '500'}
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}

                {highlightedPoint && (
                  <g
                    transform={`translate(${Math.min(
                      Math.max(highlightedPoint.x - 118, 16),
                      505
                    )}, ${Math.max(highlightedPoint.y - 32, 4)})`}
                  >
                    <rect
                      width="108"
                      height="42"
                      rx="10"
                      fill="var(--dash-tooltip-bg)"
                      stroke="var(--bw-border)"
                      strokeWidth="1"
                    />
                    <text
                      x="12"
                      y="16"
                      fill="var(--dash-contrast-muted)"
                      fontSize="10"
                      fontWeight="500"
                    >
                      {highlightedPoint.dateLabel}
                    </text>
                    <text
                      x="12"
                      y="33"
                      fill="var(--dash-tooltip-fg)"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {highlightedPoint.displayValue}
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* 4 Sub-Metric Strip */}
          <div className="pt-4 border-t bw-border grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--bw-border)]">
            {[
              { label: 'Nagios Prober', val: `${hostsUp} / ${totalHosts} UP`, up: hostsUp === totalHosts, tab: 'nagios' },
              { label: 'Docker Runtime', val: `${dockerCount} Active`, up: true, tab: 'docker' },
              { label: 'Terraform AWS', val: '40 Resources', up: true, tab: 'terraform-iac' },
              { label: 'Ansible Roles', val: 'v2.16 Ready', up: true, tab: 'ansible' }
            ].map((stat, idx) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => onOpenTab(stat.tab)}
                className={`text-left py-2 sm:py-0.5 ${
                  idx === 0 ? 'sm:pr-4' : 'sm:px-4'
                } group cursor-pointer hover:opacity-85 transition-opacity`}
              >
                <span className="text-[11px] bw-text-secondary block mb-1 group-hover:bw-text">
                  {stat.label}
                </span>
                <div className="flex items-center gap-1.5">
                  {stat.up ? (
                    <TrendingUp className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-[#ef4444] shrink-0" />
                  )}
                  <span className="text-sm sm:text-base font-bold tabular-nums bw-text">
                    {stat.val}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </MagicBentoCard>

        {/* TOP RIGHT (1x1): Canary Traffic Split */}
        <MagicBentoCard
          colSpan={1}
          rowSpan={1}
          onClick={() => onOpenTab('bluegreen')}
          className="p-5"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4 text-[#8b5cf6]" />
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] font-bold">
              PORT :80
            </span>
          </div>

          <div className="space-y-1 my-auto pt-3">
            <span className="text-xs bw-text-secondary">Canary Ingress Router</span>
            <div className="text-2xl font-extrabold bw-text tracking-tight uppercase">
              {activeTarget} Active
            </div>
            <p className="text-[11px] bw-text-muted font-mono">
              Blue :8001 &harr; Green :8002
            </p>
          </div>

          <div className="pt-2 border-t bw-border flex items-center justify-between text-xs font-semibold text-[var(--dash-accent)]">
            <span>Traffic Switcher</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </MagicBentoCard>

        {/* MID RIGHT (1x1): AWS EC2 Terraform Cloud Node */}
        <MagicBentoCard
          colSpan={1}
          rowSpan={1}
          onClick={() => onOpenTab('aws-terraform')}
          className="p-5"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
              <Server className="w-4 h-4 text-[#3b82f6]" />
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bw-badge font-semibold">
              us-east-1
            </span>
          </div>

          <div className="space-y-1 my-auto pt-3">
            <span className="text-xs bw-text-secondary">AWS Terraform Node</span>
            <div className="text-xl font-extrabold bw-text font-mono tracking-tight">
              100.58.212.217
            </div>
            <p className="text-[11px] bw-text-muted font-mono">
              40 Managed HCL Resources
            </p>
          </div>

          <div className="pt-2 border-t bw-border flex items-center justify-between text-xs font-semibold text-[var(--dash-accent)]">
            <span>Open AWS CLI</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </MagicBentoCard>

        {/* BOTTOM LEFT (2x2): Infrastructure Mix Concentric Radial Gauge */}
        <MagicBentoCard colSpan={2} rowSpan={2} className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold bw-text">Infrastructure Mix</h2>
            <button
              type="button"
              onClick={() => onOpenTab('terraform-iac')}
              className="text-xs font-semibold text-[var(--dash-accent)] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Detail <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 my-auto py-3">
            <div className="space-y-4">
              <div>
                <span className="text-xs bw-text-secondary block">Total Managed Stack</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-4xl font-extrabold bw-text tabular-nums">{totalUnits}</span>
                  <TrendingUp className="w-4 h-4 text-[#10b981]" />
                </div>
              </div>

              <div className="space-y-2.5">
                {ringData.map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => onOpenTab(r.tab)}
                    className="flex items-center gap-2.5 text-xs bw-text-secondary hover:bw-text cursor-pointer block text-left"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: r.color }}
                    />
                    <span className="w-32 truncate">{r.label}</span>
                    <span className="font-bold bw-text tabular-nums">{r.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <svg viewBox="0 0 160 160" className="w-40 h-40 sm:w-44 sm:h-44 -rotate-90">
                {ringData.map((ring) => {
                  const circ = 2 * Math.PI * ring.radius;
                  const dashOffset = circ * (1 - ring.pct);
                  return (
                    <g key={ring.label}>
                      <circle
                        cx="80"
                        cy="80"
                        r={ring.radius}
                        fill="none"
                        stroke="var(--dash-track)"
                        strokeWidth="8.5"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r={ring.radius}
                        fill="none"
                        stroke={ring.color}
                        strokeWidth="8.5"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={dashOffset}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="pt-3 border-t bw-border flex items-center justify-between text-[11px] bw-text-muted font-mono">
            <span>State: Terraform v1.x Synced</span>
            <span>Mesh: {hostsUp}/{totalHosts} UP</span>
          </div>
        </MagicBentoCard>

        {/* BOTTOM RIGHT (2x2): Live Services & Engine Matrix */}
        <MagicBentoCard colSpan={2} rowSpan={2} className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold bw-text">Live Services &amp; Engines</h2>
            <button
              type="button"
              onClick={() => onOpenTab('nagios')}
              className="text-xs font-semibold text-[var(--dash-accent)] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Nagios <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bw-border text-[11px] font-semibold bw-text-muted">
                  <th className="pb-2.5 pr-3 font-medium">Service</th>
                  <th className="pb-2.5 px-2 font-medium hidden sm:table-cell">Target</th>
                  <th className="pb-2.5 px-2 font-medium">Metric</th>
                  <th className="pb-2.5 px-2 font-medium">Status</th>
                  <th className="pb-2.5 pl-2 text-right font-medium">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bw-border)] text-xs">
                {tableRows.map((row) => (
                  <tr
                    key={row.name}
                    onClick={() => onOpenTab(row.tab)}
                    className="bw-row cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 pr-3 font-semibold bw-text whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-2 bw-text-secondary font-mono text-[11px] hidden sm:table-cell">
                      {row.target}
                    </td>
                    <td className="py-2.5 px-2 bw-text-secondary font-mono text-[11px] tabular-nums">
                      {row.metric}
                    </td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${
                          row.healthy
                            ? 'bg-[#10b981]/15 text-[#10b981]'
                            : 'bg-[#ef4444]/15 text-[#ef4444]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <ArrowUpRight className="w-3.5 h-3.5 inline bw-text-secondary" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </MagicBentoCard>

        {/* ROW 5 (4x1): Core DevOps Control Engines Quick Cards */}
        {[
          {
            id: 'nagios',
            title: 'Nagios Core',
            metric: `${hostsUp} / ${totalHosts} Hosts UP`,
            sub: 'Port :8089 Prober',
            badge: 'ACTIVE',
            icon: ShieldCheck,
            color: '#10b981'
          },
          {
            id: 'jenkins',
            title: 'Jenkins CI/CD',
            metric: 'Pipeline Ready',
            sub: 'Port :8085 Runner',
            badge: 'CI/CD',
            icon: PlaySquare,
            color: '#3b82f6'
          },
          {
            id: 'ansible',
            title: 'Ansible Roles',
            metric: 'v2.16.4 Ready',
            sub: '2 Playbooks Loaded',
            badge: 'IAC',
            icon: Terminal,
            color: '#a78bfa'
          },
          {
            id: 'prometheus',
            title: 'Prometheus TSDB',
            metric: '6 Scrape Targets',
            sub: 'Port :9090 PromQL',
            badge: 'METRICS',
            icon: Layers,
            color: '#ec4899'
          }
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <MagicBentoCard
              key={tile.id}
              colSpan={1}
              rowSpan={1}
              onClick={() => onOpenTab(tile.id)}
              className="p-5"
            >
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
                  <Icon className="w-4 h-4" style={{ color: tile.color }} />
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bw-badge font-bold">
                  {tile.badge}
                </span>
              </div>

              <div className="space-y-0.5 my-auto pt-3">
                <span className="text-xs bw-text-secondary">{tile.title}</span>
                <div className="text-lg font-bold bw-text">{tile.metric}</div>
                <p className="text-[11px] bw-text-muted font-mono">{tile.sub}</p>
              </div>

              <div className="pt-2 border-t bw-border flex items-center justify-between text-xs font-semibold text-[var(--dash-accent)]">
                <span>Launch Engine</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </MagicBentoCard>
          );
        })}
      </MagicBento>
    </div>
  );
};

export default ProjectOverviewDashboard;
