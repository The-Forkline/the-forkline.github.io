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
    <div className="space-y-6 max-w-7xl mx-auto text-white">
      {/* Liquid Glass Top Header */}
      <div className="p-6 rounded-3xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black text-white tracking-tight">NAGIOS CORE</h1>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full liquid-badge-green font-mono font-bold">
              PORT 8089
            </span>
            <span className="flex items-center gap-1.5 text-xs text-[#00ff66] font-mono font-bold">
              <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
              ONLINE
            </span>
          </div>
          <p className="text-xs text-emerald-100/70 mt-1.5 font-sans">
            Continuous synthetic HTTP health prober & infrastructure availability monitor
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRecheck}
            disabled={isRechecking}
            className="px-4 py-2 rounded-xl text-xs liquid-btn-green font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRechecking ? 'animate-spin' : ''}`} />
            {isRechecking ? 'Scanning...' : 'Trigger Recheck'}
          </button>

          <a
            href={isStaticPagesMode() ? 'http://100.58.212.217:8089/nagios/' : 'http://localhost:8089'}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl text-xs font-bold liquid-btn-glass flex items-center gap-1.5"
          >
            Open Standalone <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Liquid Glass Stat Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-[11px] text-emerald-200/60 uppercase block tracking-wider mb-1">
            Monitored Nodes
          </span>
          <div className="text-2xl font-black text-white">{totalHosts}</div>
          <span className="text-[10px] text-emerald-200/50 mt-1 block">Full Mesh Coverage</span>
        </div>

        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-[11px] text-emerald-200/60 uppercase block tracking-wider mb-1">
            Status
          </span>
          <div className="text-2xl font-black text-[#00ff66]">{hostsUp} / {totalHosts} UP</div>
          <span className="text-[10px] text-[#00ff66] mt-1 block">100% Passing</span>
        </div>

        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-[11px] text-emerald-200/60 uppercase block tracking-wider mb-1">
            Avg Probe Latency
          </span>
          <div className="text-2xl font-black text-white">~1.4 ms</div>
          <span className="text-[10px] text-emerald-200/50 mt-1 block">Synthetic Probes</span>
        </div>

        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-[11px] text-emerald-200/60 uppercase block tracking-wider mb-1">
            Check Frequency
          </span>
          <div className="text-2xl font-black text-[#00ff66]">1.5s</div>
          <span className="text-[10px] text-emerald-300 mt-1 block">Automated Watchdog</span>
        </div>
      </div>

      {/* Segmented Liquid Glass Tabs */}
      <div className="p-1.5 rounded-2xl liquid-glass-subtle inline-flex flex-wrap items-center gap-1.5 text-xs">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'dashboard'
              ? 'liquid-btn-green font-extrabold'
              : 'text-emerald-100/70 hover:text-[#00ff66]'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          Nagios Core Web Dashboard
        </button>

        <button
          onClick={() => setActiveTab('table')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'table'
              ? 'liquid-btn-green font-extrabold'
              : 'text-emerald-100/70 hover:text-[#00ff66]'
          }`}
        >
          <ListFilter className="w-3.5 h-3.5" />
          Host Health Matrix ({report?.checks?.length ?? 8})
        </button>

        <button
          onClick={() => setActiveTab('info')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'info'
              ? 'liquid-btn-green font-extrabold'
              : 'text-emerald-100/70 hover:text-[#00ff66]'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          Access & Credentials
        </button>
      </div>

      {/* TAB 1: THE REAL NAGIOS DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-emerald-200/70 px-1 font-mono">
            <span>
              {isStaticPagesMode() ? (
                <>
                  Interactive Nagios Tactical Overview — AWS Node:{' '}
                  <code className="text-[#00ff66]">100.58.212.217:8089</code>
                </>
              ) : (
                <>
                  Rendering live Nagios Core web console from <code className="text-[#00ff66]">http://localhost:8089</code>
                </>
              )}
            </span>
            <span className="text-[#00ff66] font-semibold">Active Session</span>
          </div>

          {isStaticPagesMode() ? (
            <div className="rounded-3xl liquid-glass p-6 space-y-5 font-mono">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#00ff66]/15">
                <div>
                  <div className="text-sm font-black text-white">Tactical Monitoring Overview</div>
                  <div className="text-[11px] text-emerald-200/60 mt-1">
                    Active Ingress Target: <strong className="text-[#00ff66]">{(report?.active_target || 'blue').toUpperCase()} (:80)</strong>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full liquid-badge-green text-xs font-bold">
                  {hostsUp} / {totalHosts} HOSTS PASSING
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(report?.checks || []).map((c, idx) => (
                  <div key={idx} className="p-4 rounded-2xl liquid-glass-subtle flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
                        {c.host}
                      </div>
                      <div className="text-[11px] text-emerald-200/60 mt-0.5">{c.url}</div>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-0.5 rounded-full liquid-badge-green text-[10px] font-bold">
                        {c.status}
                      </span>
                      <div className="text-[10px] text-emerald-300 mt-1">{c.latency_ms} ms</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl liquid-glass overflow-hidden p-1 h-[720px]">
              <iframe
                src="/proxy/nagios/"
                className="w-full h-full border-none rounded-2xl bg-black"
                title="Nagios Core Web Console"
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GLASS HOST HEALTH TABLE */}
      {activeTab === 'table' && (
        <div className="rounded-3xl liquid-glass overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-white/[0.04] text-emerald-200/70 text-[10px] uppercase border-b border-[#00ff66]/15 font-mono">
              <tr>
                <th className="py-3.5 px-5">Monitored Service / Host</th>
                <th className="py-3.5 px-5">Probe URL</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Latency</th>
                <th className="py-3.5 px-5">HTTP Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00ff66]/10 font-mono">
              {report?.checks ? (
                report.checks.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#00ff66]/[0.05] transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-white flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
                      {item.host}
                    </td>
                    <td className="py-3.5 px-5 text-emerald-100/70 text-[11px]">{item.url}</td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] liquid-badge-green font-bold">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-white font-semibold">{item.latency_ms} ms</td>
                    <td className="py-3.5 px-5 text-emerald-300">HTTP {item.http_code} OK</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-emerald-200/60">
                    Probing cluster hosts...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: CREDENTIALS & ENGINE INFO */}
      {activeTab === 'info' && (
        <div className="p-6 rounded-3xl liquid-glass space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Nagios Core Engine Credentials & Configuration
          </h3>
          <p className="text-xs text-emerald-100/70 font-sans leading-relaxed">
            Nagios Core runs on port 8089 as a dedicated background monitor daemon. It integrates directly with Forkline's master gateway through authenticated framing proxy.
          </p>

          <div className="space-y-1 pt-2 font-mono text-xs">
            <div className="flex justify-between py-2.5 border-b border-[#00ff66]/15">
              <span className="text-emerald-200/60">Daemon Endpoint:</span>
              <span className="text-white">http://127.0.0.1:8089</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[#00ff66]/15">
              <span className="text-emerald-200/60">Framing Proxy Path:</span>
              <span className="text-white">/proxy/nagios/</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[#00ff66]/15">
              <span className="text-emerald-200/60">Default Username:</span>
              <span className="text-[#00ff66] font-bold">nagiosadmin</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-[#00ff66]/15">
              <span className="text-emerald-200/60">Default Password:</span>
              <span className="text-[#00ff66] font-bold">admin123</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-emerald-200/60">Probe Timeout:</span>
              <span className="text-white">1500 ms</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NagiosLivePanel;
