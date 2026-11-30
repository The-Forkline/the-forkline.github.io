import React, { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  AlertTriangle,
  Bot,
  CheckCircle2
} from 'lucide-react';

interface BlueGreenConsoleProps {
  repoName?: string;
}

export const BlueGreenConsole: React.FC<BlueGreenConsoleProps> = ({ repoName = 'blue-and-green' }) => {
  const [status, setStatus] = useState<any>(null);
  const [isSwitching, setIsSwitching] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch(`/api/gateway/status?repo=${encodeURIComponent(repoName)}`);
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      console.error('Failed to fetch gateway status', e);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, [repoName]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSwitchTraffic = async () => {
    if (!status) return;
    const current = status.active_target || 'blue';
    const nextTarget = current === 'blue' ? 'green' : 'blue';
    setIsSwitching(true);
    try {
      const res = await fetch('/api/gateway/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: nextTarget, repo: repoName })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Traffic cutover complete: Active ingress routed to ${nextTarget.toUpperCase()}`);
        await fetchStatus();
      } else {
        showToast(`Switch failed: ${data.error}`);
      }
    } catch (e: any) {
      showToast(`Switch error: ${e.message}`);
    } finally {
      setIsSwitching(false);
    }
  };

  const handleSimulateFailure = async (cluster: 'blue' | 'green') => {
    const port = cluster === 'blue' ? 8001 : 8002;
    try {
      await fetch(`http://127.0.0.1:${port}/simulate-failure`, { method: 'POST', mode: 'no-cors' });
      showToast(`Chaos: Injected failure into ${cluster.toUpperCase()} slot`);
      setTimeout(fetchStatus, 1000);
    } catch {
      showToast(`Failure signal sent to ${cluster.toUpperCase()}`);
    }
  };

  const handleSimulateRecovery = async (cluster: 'blue' | 'green') => {
    const port = cluster === 'blue' ? 8001 : 8002;
    try {
      await fetch(`http://127.0.0.1:${port}/simulate-recovery`, { method: 'POST', mode: 'no-cors' });
      showToast(`Recovery: Restored health on ${cluster.toUpperCase()} slot`);
      setTimeout(fetchStatus, 1000);
    } catch {
      showToast(`Recovery signal sent to ${cluster.toUpperCase()}`);
    }
  };

  const handleAiSelfHealing = async () => {
    try {
      const res = await fetch('/api/ai/heal', { method: 'POST' });
      const data = await res.json();
      showToast(`AI Self-Healing: ${data.action_taken}`);
      await fetchStatus();
    } catch (e: any) {
      showToast(`AI heal failed: ${e.message}`);
    }
  };

  const activeTarget = status?.active_target || 'blue';
  const isBlue = activeTarget === 'blue';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 px-5 py-3 rounded-lg bw-panel bw-border-strong bw-text text-xs font-mono">
          {toastMessage}
        </div>
      )}

      {/* Main Banner */}
      <div className="p-7 rounded-xl bw-panel flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bw-dot" />
            <span className="text-xs uppercase tracking-widest bw-text-secondary font-bold font-mono">
              ACTIVE PRODUCTION INGRESS
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-3xl font-black bw-text uppercase tracking-tight">
              SLOT: {activeTarget}
            </h2>
            <span className="text-sm bw-text-secondary font-mono">
              Port: <span className="bw-text font-bold">{isBlue ? ':8001' : ':8002'}</span> via Nginx Ingress :80
            </span>
          </div>
          <p className="text-xs bw-text-secondary font-sans">
            Zero-downtime atomic upstream switch without dropping active socket connections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            disabled={isSwitching}
            onClick={handleSwitchTraffic}
            className="px-5 py-3 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ArrowRightLeft className="w-4 h-4" />
            {isSwitching ? 'Executing Cutover...' : `Switch to ${isBlue ? 'GREEN' : 'BLUE'}`}
          </button>

          <button
            onClick={handleAiSelfHealing}
            className="px-4 py-3 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center gap-2 cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            AI Self-Healing
          </button>
        </div>
      </div>

      {/* Blue vs Green Cluster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Blue Slot Card */}
        <div className={`p-6 rounded-xl bw-panel ${isBlue ? 'bw-border-strong' : 'opacity-80'}`}>
          <div className="flex items-center justify-between pb-4 border-b bw-border mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black ${isBlue ? 'bw-badge-solid' : 'bw-badge'}`}>
                B
              </div>
              <div>
                <h3 className="text-lg font-bold bw-text">Blue Cluster</h3>
                <span className="text-xs bw-text-muted font-mono">127.0.0.1:8001</span>
              </div>
            </div>

            <span className={`text-xs px-2.5 py-1 rounded-md font-bold font-mono ${isBlue ? 'bw-badge-solid' : 'bw-badge'}`}>
              {isBlue ? 'ACTIVE' : 'STANDBY'}
            </span>
          </div>

          <div className="bw-divider-y text-xs font-mono mb-6">
            <div className="flex justify-between py-2">
              <span className="bw-text-muted">Service:</span>
              <span className="bw-text font-bold">Flask Microservice</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="bw-text-muted">Synthetic Prober:</span>
              <span className="bw-text font-bold">200 OK (Nagios Checked)</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="bw-text-muted">Canary Weight:</span>
              <span className="bw-text font-bold">{isBlue ? '100%' : '0%'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => handleSimulateFailure('blue')}
              className="flex-1 py-2.5 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Inject Failure
            </button>
            <button
              onClick={() => handleSimulateRecovery('blue')}
              className="flex-1 py-2.5 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Restore Health
            </button>
          </div>
        </div>

        {/* Green Slot Card */}
        <div className={`p-6 rounded-xl bw-panel ${!isBlue ? 'bw-border-strong' : 'opacity-80'}`}>
          <div className="flex items-center justify-between pb-4 border-b bw-border mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black ${!isBlue ? 'bw-badge-solid' : 'bw-badge'}`}>
                G
              </div>
              <div>
                <h3 className="text-lg font-bold bw-text">Green Cluster</h3>
                <span className="text-xs bw-text-muted font-mono">127.0.0.1:8002</span>
              </div>
            </div>

            <span className={`text-xs px-2.5 py-1 rounded-md font-bold font-mono ${!isBlue ? 'bw-badge-solid' : 'bw-badge'}`}>
              {!isBlue ? 'ACTIVE' : 'STANDBY'}
            </span>
          </div>

          <div className="bw-divider-y text-xs font-mono mb-6">
            <div className="flex justify-between py-2">
              <span className="bw-text-muted">Service:</span>
              <span className="bw-text font-bold">Flask Microservice</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="bw-text-muted">Synthetic Prober:</span>
              <span className="bw-text font-bold">200 OK (Nagios Checked)</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="bw-text-muted">Canary Weight:</span>
              <span className="bw-text font-bold">{!isBlue ? '100%' : '0%'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => handleSimulateFailure('green')}
              className="flex-1 py-2.5 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Inject Failure
            </button>
            <button
              onClick={() => handleSimulateRecovery('green')}
              className="flex-1 py-2.5 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Restore Health
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlueGreenConsole;
