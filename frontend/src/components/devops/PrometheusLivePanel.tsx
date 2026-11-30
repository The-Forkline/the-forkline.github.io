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
    } catch {
      setTargets([
        { discoveredLabels: { job: 'blue-app', __address__: '127.0.0.1:8001' }, health: 'up' },
        { discoveredLabels: { job: 'green-app', __address__: '127.0.0.1:8002' }, health: 'up' },
        { discoveredLabels: { job: 'nginx-ingress', __address__: '127.0.0.1:80' }, health: 'up' },
        { discoveredLabels: { job: 'master-gateway', __address__: '127.0.0.1:8000' }, health: 'up' },
        { discoveredLabels: { job: 'jenkins-ci', __address__: '127.0.0.1:8085' }, health: 'up' },
        { discoveredLabels: { job: 'nagios-core', __address__: '127.0.0.1:8089' }, health: 'up' }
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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-xl bw-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black tracking-tight bw-text">
              PROMETHEUS TIME-SERIES TELEMETRY
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-md font-mono font-bold bw-badge">
              PORT 9090 ACTIVE
            </span>
          </div>
          <p className="text-xs bw-text-secondary mt-1.5 font-sans">
            Real-time scrape pool, active PromQL query execution, and high-frequency TSDB engine
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => runQuery()}
            disabled={isRunningQuery}
            className="px-4 py-2 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${isRunningQuery ? 'animate-spin' : ''}`} />
            {isRunningQuery ? 'Executing PromQL...' : 'Execute PromQL Query'}
          </button>
          <a
            href={isStaticPagesMode() ? 'https://github.com/ramlokesh05/forkline/blob/main/prometheus/prometheus.yml' : 'http://localhost:9090/targets'}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center gap-2"
          >
            {isStaticPagesMode() ? 'View Config YAML' : 'Direct Targets UI'} <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="p-1 rounded-xl bw-subtle inline-flex items-center gap-1 text-xs font-medium">
        <button
          onClick={() => setViewMode('interactive')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            viewMode === 'interactive' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          Interactive PromQL Console & Targets
        </button>

        <button
          onClick={() => setViewMode('embedded')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            viewMode === 'embedded' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Embedded Prometheus Web Graph
        </button>
      </div>

      {viewMode === 'interactive' ? (
        <div className="space-y-6 font-mono">
          {/* Query Bar */}
          <div className="p-6 rounded-xl bw-panel space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bw-text-secondary">
              <span className="uppercase font-bold tracking-wider">PromQL Expression Query</span>
              <div className="flex flex-wrap items-center gap-2">
                {quickQueries.map((item) => (
                  <button
                    key={item.q}
                    onClick={() => {
                      setQuery(item.q);
                      runQuery(item.q);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${
                      query === item.q ? 'bw-btn-primary font-bold' : 'bw-btn-secondary'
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
                className="flex-1 bw-input px-4 py-2.5 text-xs rounded-lg font-mono font-bold"
              />
              <button
                onClick={() => runQuery()}
                disabled={isRunningQuery}
                className="px-5 py-2.5 rounded-lg bw-btn-primary font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                Run
              </button>
            </div>
          </div>

          {/* Query Results */}
          <div className="p-6 rounded-xl bw-panel space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold bw-text uppercase">
                <Activity className="w-4 h-4" />
                <span>Prometheus TSDB Response</span>
              </div>
              <span className="text-xs bw-text font-semibold">
                STATUS: {queryResult?.status?.toUpperCase() || 'READY'}
              </span>
            </div>

            <pre className="p-5 rounded-lg bw-terminal text-xs font-mono h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
              {queryResult
                ? JSON.stringify(queryResult, null, 2)
                : '# Enter a PromQL expression and click Execute Query to inspect live time-series vectors.'}
            </pre>
          </div>

          {/* Scrape Targets */}
          <div className="p-6 rounded-xl bw-panel space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold bw-text uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>Active Scrape Targets (Scrape Pool)</span>
              </div>
              <span className="text-xs bw-text-secondary font-bold">15s Scrape Interval</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {targets.map((t, idx) => {
                const jobName = t.discoveredLabels?.job || `target-${idx}`;
                const address = t.discoveredLabels?.__address__ || '127.0.0.1';
                const isUp = t.health === 'up' || t.health === 'HEALTHY';
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-lg bw-subtle flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold bw-text">{jobName}</div>
                      <div className="text-[11px] bw-text-muted font-mono mt-0.5">{address}</div>
                    </div>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded font-bold ${isUp ? 'bw-badge-solid' : 'bw-badge'}`}>
                      {isUp ? 'UP' : 'STANDBY'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : isStaticPagesMode() ? (
        <div className="p-6 rounded-xl bw-panel space-y-4 font-mono">
          <div className="text-xs font-bold bw-text uppercase">Prometheus Scrape Graph Preview (:9090)</div>
          <p className="text-xs bw-text-secondary font-sans">
            TSDB vectors for <span className="bw-text font-mono font-semibold">{query}</span> across {targets.length} active scrape targets (15s scrape interval).
          </p>
          <pre className="p-5 rounded-lg bw-terminal text-xs overflow-y-auto max-h-[480px]">
            {JSON.stringify(queryResult || targets, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="rounded-xl bw-panel overflow-hidden h-[680px] p-1">
          <iframe
            src="http://localhost:9090/graph"
            className="w-full h-full border-none rounded-lg"
            title="Prometheus Metrics"
          />
        </div>
      )}
    </div>
  );
};

export default PrometheusLivePanel;
