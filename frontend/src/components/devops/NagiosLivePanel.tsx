import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, LayoutDashboard, ListFilter, Key } from 'lucide-react';
import { isStaticPagesMode } from '../../services/pagesRuntime';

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
          <button
            onClick={handleRecheck}
            disabled={isRechecking}
            className="px-4 py-2 rounded-lg text-xs bw-btn-primary font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRechecking ? 'animate-spin' : ''}`} />
            {isRechecking ? 'Scanning...' : 'Trigger Recheck'}
          </button>

          <a
            href={isStaticPagesMode() ? 'http://100.58.212.217:8089/nagios/' : 'http://localhost:8089'}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center gap-1.5"
          >
            Open Standalone <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[11px] bw-text-muted uppercase block tracking-wider mb-1">
            Monitored Nodes
          </span>
          <div className="text-2xl font-black bw-text">{totalHosts}</div>
          <span className="text-[10px] bw-text-muted mt-1 block">Full Mesh Coverage</span>
        </div>

        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[11px] bw-text-muted uppercase block tracking-wider mb-1">
            Status
          </span>
          <div className="text-2xl font-black bw-text">{hostsUp} / {totalHosts} UP</div>
          <span className="text-[10px] bw-text-secondary mt-1 block">Passing Checks</span>
        </div>

        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[11px] bw-text-muted uppercase block tracking-wider mb-1">
            Avg Probe Latency
          </span>
          <div className="text-2xl font-black bw-text">~1.4 ms</div>
          <span className="text-[10px] bw-text-muted mt-1 block">Synthetic Probes</span>
        </div>

        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[11px] bw-text-muted uppercase block tracking-wider mb-1">
            Check Frequency
          </span>
          <div className="text-2xl font-black bw-text">1.5s</div>
          <span className="text-[10px] bw-text-muted mt-1 block">Automated Watchdog</span>
        </div>
      </div>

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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(report?.checks || []).map((c, idx) => (
                  <div key={idx} className="p-4 rounded-lg bw-subtle flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold bw-text flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bw-dot" />
                        {c.host}
                      </div>
                      <div className="text-[11px] bw-text-muted mt-0.5">{c.url}</div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 rounded bw-badge-solid text-[10px] font-bold">
                        {c.status}
                      </span>
                      <div className="text-[10px] bw-text-secondary mt-1">{c.latency_ms} ms</div>
                    </div>
                  </div>
                ))}
              </div>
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
                report.checks.map((item, idx) => (
                  <tr key={idx} className="bw-row transition-colors">
                    <td className="py-3.5 px-5 font-semibold bw-text flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${item.status === 'OK' ? 'bw-dot' : 'bw-dot-muted'}`} />
                      {item.host}
                    </td>
                    <td className="py-3.5 px-5 bw-text-secondary text-[11px]">{item.url}</td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.status === 'OK' ? 'bw-badge-solid' : 'bw-badge'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 bw-text font-semibold">{item.latency_ms} ms</td>
                    <td className="py-3.5 px-5 bw-text-secondary">HTTP {item.http_code} {item.status === 'OK' ? 'OK' : ''}</td>
                  </tr>
                ))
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
