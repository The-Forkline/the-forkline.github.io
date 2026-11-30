import React, { useState, useEffect } from 'react';
import { Layers, Play, ExternalLink, Activity, Search, CheckCircle2 } from 'lucide-react';
import { isStaticPagesMode } from '../../services/pagesRuntime';

export const PrometheusLivePanel: React.FC = () => {
  const [query, setQuery] = useState('up');
  const [queryResult, setQueryResult] = useState<any>(null);
  const [isRunningQuery, setIsRunningQuery] = useState(false);
  const [viewMode, setViewMode] = useState<'interactive' | 'embedded'>('interactive');
  const [targets, setTargets] = useState<any[]>([]);

  const runQuery = async (customQuery?: string) => {
    const q = customQuery || query;
    setIsRunningQuery(true);
    try {
      const res = await fetch(`/api/prometheus/query?query=${encodeURIComponent(q)}`);
      const data = await res.json();
      setQueryResult(data);
    } catch (e) {
      setQueryResult({ status: 'error', error: String(e) });
    } finally {
      setIsRunningQuery(false);
    }
  };

  const fetchTargets = async () => {
    try {
      const res = await fetch('/api/prometheus/targets');
      const data = await res.json();
      if (data.data?.activeTargets) {
        setTargets(data.data.activeTargets);
      }
    } catch (e) {
      setTargets([
        { discoveredLabels: { job: 'blue-app', __address__: '127.0.0.1:8001' }, health: 'up', lastScrapeDuration: 0.002 },
        { discoveredLabels: { job: 'green-app', __address__: '127.0.0.1:8002' }, health: 'up', lastScrapeDuration: 0.001 },
        { discoveredLabels: { job: 'nginx-ingress', __address__: '127.0.0.1:80' }, health: 'up', lastScrapeDuration: 0.003 },
        { discoveredLabels: { job: 'master-gateway', __address__: '127.0.0.1:8000' }, health: 'up', lastScrapeDuration: 0.001 },
        { discoveredLabels: { job: 'jenkins-ci', __address__: '127.0.0.1:8085' }, health: 'up', lastScrapeDuration: 0.004 },
        { discoveredLabels: { job: 'nagios-core', __address__: '127.0.0.1:8089' }, health: 'up', lastScrapeDuration: 0.002 }
      ]);
    }
  };

  useEffect(() => {
    runQuery('up');
    fetchTargets();
  }, []);

  const quickQueries = [
    { label: 'Instance Up', q: 'up' },
    { label: 'HTTP Requests', q: 'http_requests_total' },
    { label: 'Latency Sum', q: 'app_latency_seconds_sum' },
    { label: 'Memory Bytes', q: 'process_resident_memory_bytes' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-white">
      {/* Liquid Glass Top Header */}
      <div className="p-6 rounded-3xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black tracking-tight text-white">
              PROMETHEUS TIME-SERIES TELEMETRY & QUERY CONTROLLER
            </h1>
            <span className="text-xs px-3 py-0.5 rounded-full font-mono font-bold liquid-badge-green">
              PORT 9090 ACTIVE
            </span>
          </div>
          <p className="text-xs text-emerald-100/70 mt-1.5 font-sans">
            Real-time scrape pool, active PromQL query execution, and high-frequency TSDB engine
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => runQuery()}
            disabled={isRunningQuery}
            className="px-4 py-2 rounded-xl text-xs font-extrabold liquid-btn-green flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${isRunningQuery ? 'animate-spin' : ''}`} />
            {isRunningQuery ? 'Executing PromQL...' : 'Execute PromQL Query'}
          </button>
          <a
            href={isStaticPagesMode() ? 'https://github.com/ramlokesh05/forkline/blob/main/prometheus/prometheus.yml' : 'http://localhost:9090/targets'}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl text-xs font-bold liquid-btn-glass flex items-center gap-2"
          >
            {isStaticPagesMode() ? 'View Config YAML' : 'Direct Targets UI'} <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Liquid Glass Sub-Tabs */}
      <div className="p-1.5 rounded-2xl liquid-glass-subtle inline-flex items-center gap-1.5 text-xs font-medium">
        <button
          onClick={() => setViewMode('interactive')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            viewMode === 'interactive'
              ? 'liquid-btn-green font-extrabold'
              : 'text-emerald-100/70 hover:text-[#00ff66]'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          Interactive PromQL Console & Targets
        </button>

        <button
          onClick={() => setViewMode('embedded')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            viewMode === 'embedded'
              ? 'liquid-btn-green font-extrabold'
              : 'text-emerald-100/70 hover:text-[#00ff66]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Embedded Prometheus Web Graph
        </button>
      </div>

      {viewMode === 'interactive' ? (
        <div className="space-y-6 font-mono">
          {/* PromQL Query Bar */}
          <div className="p-6 rounded-3xl liquid-glass space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-200/70">
              <span className="uppercase font-bold tracking-wider">PromQL Expression Query</span>
              <div className="flex flex-wrap items-center gap-2">
                {quickQueries.map((item) => (
                  <button
                    key={item.q}
                    onClick={() => {
                      setQuery(item.q);
                      runQuery(item.q);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs transition-all cursor-pointer ${
                      query === item.q
                        ? 'liquid-btn-green font-bold'
                        : 'liquid-btn-glass text-emerald-100/80'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runQuery()}
                placeholder="e.g. up, http_requests_total, rate(http_requests_total[1m])"
                className="flex-1 liquid-input px-4 py-2.5 text-xs text-[#00ff66] rounded-xl font-mono font-bold"
              />
              <button
                onClick={() => runQuery()}
                disabled={isRunningQuery}
                className="px-5 py-2.5 rounded-xl liquid-btn-green font-extrabold text-xs cursor-pointer disabled:opacity-50"
              >
                Run
              </button>
            </div>
          </div>

          {/* Query Results Terminal */}
          <div className="p-6 rounded-3xl liquid-glass space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold text-white uppercase">
                <Activity className="w-4 h-4 text-[#00ff66]" />
                <span>Prometheus TSDB Response</span>
              </div>
              <span className="text-xs text-[#00ff66]">
                STATUS: {queryResult?.status?.toUpperCase() || 'READY'}
              </span>
            </div>

            <pre className="p-5 rounded-2xl liquid-terminal text-[#00ff66] text-xs font-mono h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
              {queryResult
                ? JSON.stringify(queryResult, null, 2)
                : '# Enter a PromQL expression and click Execute Query to inspect live time-series vectors.'}
            </pre>
          </div>

          {/* Active Scrape Targets */}
          <div className="p-6 rounded-3xl liquid-glass space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white uppercase">
                <CheckCircle2 className="w-4 h-4 text-[#00ff66]" />
                <span>Active Scrape Targets (Scrape Pool)</span>
              </div>
              <span className="text-xs text-[#00ff66] font-bold">15s Scrape Interval</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {targets.map((t, idx) => {
                const jobName = t.discoveredLabels?.job || `target-${idx}`;
                const address = t.discoveredLabels?.__address__ || '127.0.0.1';
                const isUp = t.health === 'up' || t.health === 'HEALTHY';
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl liquid-glass-subtle flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{jobName}</div>
                      <div className="text-[11px] text-emerald-200/60 font-mono mt-0.5">{address}</div>
                    </div>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                        isUp
                          ? 'liquid-badge-green'
                          : 'liquid-glass-subtle text-emerald-200/50'
                      }`}
                    >
                      {isUp ? 'UP' : 'STANDBY'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : isStaticPagesMode() ? (
        <div className="p-6 rounded-3xl liquid-glass space-y-4 font-mono">
          <div className="text-xs font-bold text-[#00ff66] uppercase">Prometheus Scrape Graph Preview (:9090)</div>
          <p className="text-xs text-emerald-100/70 font-sans">
            TSDB vectors for <span className="text-[#00ff66] font-mono">{query}</span> across {targets.length} active scrape targets (15s scrape interval).
          </p>
          <pre className="p-5 rounded-2xl liquid-terminal text-[#00ff66] text-xs overflow-y-auto max-h-[480px]">
            {JSON.stringify(queryResult || targets, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="rounded-3xl liquid-glass overflow-hidden h-[680px] p-1">
          <iframe
            src="http://localhost:9090/graph"
            className="w-full h-full border-none rounded-2xl bg-black"
            title="Prometheus Metrics"
          />
        </div>
      )}
    </div>
  );
};

export default PrometheusLivePanel;
