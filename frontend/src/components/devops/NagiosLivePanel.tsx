import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, LayoutDashboard, ListFilter, Key, Activity, ShieldCheck, Clock, Radio } from 'lucide-react';
import { isStaticPagesMode } from '../../services/pagesRuntime';
import { MagicBento, MagicBentoCard } from '../ui/MagicBento';
import { BorderGlowButton } from '../ui/BorderGlow';

interface CheckItem {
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
  checks: CheckItem[];
}

export const NagiosLivePanel: React.FC = () => {
  const [report, setReport] = useState<NagiosStatusReport | null>(null);
  const [isRechecking, setIsRechecking] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'table' | 'info'>('dashboard');

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/nagios/status');
      const data = await res.json();
      setReport(data);
    } catch (e) {
      console.error('Failed to fetch Nagios status', e);
    }
  };

  const handleRecheck = async () => {
    setIsRechecking(true);
    try {
      const res = await fetch('/api/nagios/recheck', { method: 'POST' });
      const data = await res.json();
      setReport(data);
    } catch (e) {
      console.error('Failed to trigger Nagios recheck', e);
    } finally {
      setIsRechecking(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 8000);
    return () => clearInterval(interval);
  }, []);

  const totalHosts = report?.total_hosts ?? 8;
  const hostsUp = report?.hosts_up ?? 8;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-xl bw-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black bw-text tracking-tight">NAGIOS CORE</h1>
            <span className="text-[11px] px-2.5 py-0.5 rounded-md bw-badge font-mono font-bold">
              PORT 8089
            </span>
            <span className="flex items-center gap-1.5 text-xs bw-text font-mono font-bold">
              <span className="w-2 h-2 rounded-full bw-dot" />
              ONLINE
            </span>
          </div>
          <p className="text-xs bw-text-secondary mt-1.5 font-sans">
            Continuous synthetic HTTP health prober & infrastructure availability monitor
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <BorderGlowButton
            onClick={handleRecheck}
            disabled={isRechecking}
            size="md"
            variant="primary"
            borderRadius={28}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRechecking ? 'animate-spin' : ''}`} />
            {isRechecking ? 'Scanning...' : 'Trigger Recheck'}
          </BorderGlowButton>

          <a
            href={isStaticPagesMode() ? 'http://100.58.212.217:8089/nagios/' : 'http://localhost:8089'}
            target="_blank"
            rel="noreferrer"
            className="border-glow-btn px-4 py-2 rounded-full text-xs font-semibold bw-btn-secondary flex items-center gap-1.5"
            style={{ '--card-bg': 'var(--bw-subtle)', '--border-radius': '28px', '--glow-padding': '24px' } as React.CSSProperties}
          >
            <span className="edge-light" />
            <span className="relative z-10 inline-flex items-center gap-1.5">
              Open Standalone <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </a>
        </div>
      </div>

      {/* Bento Stats Dashboard */}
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
      >
        <MagicBentoCard colSpan={1} rowSpan={1} onClick={() => setActiveTab('table')} className="p-5 font-mono">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#ffffff]" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bw-badge font-bold">NODES</span>
          </div>
          <div className="my-auto pt-3 space-y-1">
            <span className="text-[11px] bw-text-muted uppercase tracking-wider block">
              Monitored Nodes
            </span>
            <div className="text-3xl font-black bw-text">{totalHosts}</div>
            <span className="text-[11px] bw-text-secondary block">Full Mesh Coverage</span>
          </div>
          <div className="pt-2 border-t bw-border text-[11px] font-sans font-semibold text-[var(--dash-accent)]">
            Inspect Matrix &rarr;
          </div>
        </MagicBentoCard>

        <MagicBentoCard colSpan={1} rowSpan={1} onClick={handleRecheck} className="p-5 font-mono">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
              <Activity className="w-4 h-4 text-[#10b981]" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#10b981]/12 border border-[#10b981]/25 text-[#34d399] font-bold">
              HEALTHY
            </span>
          </div>
          <div className="my-auto pt-3 space-y-1">
            <span className="text-[11px] bw-text-muted uppercase tracking-wider block">
              Status
            </span>
            <div className="text-3xl font-black bw-text">{hostsUp} / {totalHosts} UP</div>
            <span className="text-[11px] bw-text-secondary block">Passing Synthetic Checks</span>
          </div>
          <div className="pt-2 border-t bw-border text-[11px] font-sans font-semibold text-[var(--dash-accent)]">
            Trigger Recheck &rarr;
          </div>
        </MagicBentoCard>

        <MagicBentoCard colSpan={1} rowSpan={1} onClick={() => setActiveTab('dashboard')} className="p-5 font-mono">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
              <Clock className="w-4 h-4 text-[#fbbf24]" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bw-badge font-bold">LATENCY</span>
          </div>
          <div className="my-auto pt-3 space-y-1">
            <span className="text-[11px] bw-text-muted uppercase tracking-wider block">
              Avg Probe Latency
            </span>
            <div className="text-3xl font-black bw-text">~1.4 ms</div>
            <span className="text-[11px] bw-text-secondary block">HTTP Health Sweeps</span>
          </div>
          <div className="pt-2 border-t bw-border text-[11px] font-sans font-semibold text-[var(--dash-accent)]">
            View Web Console &rarr;
          </div>
        </MagicBentoCard>

        <MagicBentoCard colSpan={1} rowSpan={1} onClick={() => setActiveTab('info')} className="p-5 font-mono">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bw-subtle flex items-center justify-center">
              <Radio className="w-4 h-4 text-[#ef4444]" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bw-badge font-bold">DAEMON</span>
          </div>
          <div className="my-auto pt-3 space-y-1">
            <span className="text-[11px] bw-text-muted uppercase tracking-wider block">
              Check Frequency
            </span>
            <div className="text-3xl font-black bw-text">1.5s</div>
            <span className="text-[11px] bw-text-secondary block">Automated Watchdog :8089</span>
          </div>
          <div className="pt-2 border-t bw-border text-[11px] font-sans font-semibold text-[var(--dash-accent)]">
            View Credentials &rarr;
          </div>
        </MagicBentoCard>
      </MagicBento>

      {/* Tabs */}
      <div className="p-1 rounded-xl bw-subtle inline-flex flex-wrap items-center gap-1 text-xs">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'dashboard' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          Nagios Core Web Dashboard
        </button>

        <button
          onClick={() => setActiveTab('table')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'table' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <ListFilter className="w-3.5 h-3.5" />
          Host Health Matrix ({report?.checks?.length ?? 8})
        </button>

        <button
          onClick={() => setActiveTab('info')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'info' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          Access & Credentials
        </button>
      </div>

      {/* TAB 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs bw-text-secondary px-1 font-mono">
            <span>
              {isStaticPagesMode() ? (
                <>Tactical Overview &mdash; AWS Node: <code className="bw-text font-semibold">100.58.212.217:8089</code></>
              ) : (
                <>Live Nagios Core web console: <code className="bw-text font-semibold">http://localhost:8089</code></>
              )}
            </span>
            <span className="bw-text font-semibold">Active Session</span>
          </div>

          {isStaticPagesMode() ? (
            <div className="rounded-xl bw-panel p-6 space-y-5 font-mono">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b bw-border">
                <div>
                  <div className="text-sm font-black bw-text">Tactical Monitoring Overview</div>
                  <div className="text-[11px] bw-text-muted mt-1">
                    Active Ingress Target: <strong className="bw-text">{(report?.active_target || 'blue').toUpperCase()} (:80)</strong>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-md bw-badge-solid text-xs font-bold">
                  {hostsUp} / {totalHosts} HOSTS PASSING
                </span>
              </div>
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
              >
                {(report?.checks || []).map((c, idx) => (
                  <MagicBentoCard
                    key={idx}
                    colSpan={1}
                    rowSpan={1}
                    onClick={() => setActiveTab('table')}
                    className="p-5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                      <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/12 border border-[#10b981]/25 text-[#34d399] text-[10px] font-bold">
                        {c.status}
                      </span>
                    </div>
                    <div className="my-auto pt-2 space-y-1">
                      <div className="font-bold bw-text text-sm">{c.host}</div>
                      <div className="text-[11px] bw-text-muted truncate">{c.url}</div>
                    </div>
                    <div className="pt-2 border-t bw-border flex items-center justify-between text-[11px] bw-text-secondary">
                      <span>HTTP {c.http_code}</span>
                      <span className="font-bold bw-text">{c.latency_ms} ms</span>
                    </div>
                  </MagicBentoCard>
                ))}
              </MagicBento>
            </div>
          ) : (
            <div className="rounded-xl bw-panel overflow-hidden p-1 h-[720px]">
              <iframe
                src="/proxy/nagios/"
                className="w-full h-full border-none rounded-lg"
                title="Nagios Core Web Console"
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HOST MATRIX */}
      {activeTab === 'table' && (
        <div className="rounded-xl bw-panel overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bw-subtle bw-text-secondary text-[10px] uppercase border-b bw-border font-mono">
              <tr>
                <th className="py-3.5 px-5">Monitored Service / Host</th>
                <th className="py-3.5 px-5">Probe URL</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Latency</th>
                <th className="py-3.5 px-5">HTTP Response</th>
              </tr>
            </thead>
            <tbody className="bw-divider-y font-mono">
              {report?.checks ? (
                report.checks.map((item, idx) => {
                  const isUp = item.status === 'OK' || item.status === 'UP';
                  return (
                  <tr key={idx} className="bw-row transition-colors">
                    <td className="py-3.5 px-5 font-semibold bw-text flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${isUp ? 'bw-dot' : 'bw-dot-muted'}`} />
                      {item.host}
                    </td>
                    <td className="py-3.5 px-5 bw-text-secondary text-[11px]">{item.url}</td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isUp ? 'bg-[#10b981]/12 border border-[#10b981]/25 text-[#34d399]' : 'bg-[#ef4444]/15 text-[#f87171] border border-[#ef4444]/30'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 bw-text font-semibold">{item.latency_ms} ms</td>
                    <td className="py-3.5 px-5 bw-text-secondary">HTTP {item.http_code} {isUp ? 'OK' : ''}</td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center bw-text-muted">
                    Probing cluster hosts...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: INFO */}
      {activeTab === 'info' && (
        <div className="p-6 rounded-xl bw-panel space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold bw-text uppercase tracking-wider">
            Nagios Core Engine Credentials & Configuration
          </h3>
          <p className="text-xs bw-text-secondary font-sans leading-relaxed">
            Nagios Core runs on port 8089 as a dedicated background monitor daemon integrated through Forkline&apos;s framing proxy.
          </p>

          <div className="bw-divider-y pt-2 font-mono text-xs">
            <div className="flex justify-between py-2.5">
              <span className="bw-text-muted">Daemon Endpoint:</span>
              <span className="bw-text">http://127.0.0.1:8089</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="bw-text-muted">Framing Proxy Path:</span>
              <span className="bw-text">/proxy/nagios/</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="bw-text-muted">Default Username:</span>
              <span className="bw-text font-bold">nagiosadmin</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="bw-text-muted">Default Password:</span>
              <span className="bw-text font-bold">admin123</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="bw-text-muted">Probe Timeout:</span>
              <span className="bw-text">1500 ms</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NagiosLivePanel;
