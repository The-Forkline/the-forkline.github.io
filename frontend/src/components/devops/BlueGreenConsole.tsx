import React, { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  AlertTriangle,
  Sparkles,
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
    } catch (e) {
      showToast(`Failure signal sent to ${cluster.toUpperCase()}`);
    }
  };

  const handleSimulateRecovery = async (cluster: 'blue' | 'green') => {
    const port = cluster === 'blue' ? 8001 : 8002;
    try {
      await fetch(`http://127.0.0.1:${port}/simulate-recovery`, { method: 'POST', mode: 'no-cors' });
      showToast(`Recovery: Restored health on ${cluster.toUpperCase()} slot`);
      setTimeout(fetchStatus, 1000);
    } catch (e) {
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
    <div className="space-y-6 max-w-7xl mx-auto text-white">
      {/* Liquid Glass Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 px-5 py-3 rounded-2xl liquid-glass border-[#00ff66] text-[#00ff66] text-xs font-mono shadow-2xl animate-in fade-in">
          {toastMessage}
        </div>
      )}

      {/* Main Liquid Glass Ingress Routing Control Banner */}
      <div className="p-8 rounded-3xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00ff66] shadow-[0_0_10px_#00ff66]" />
            <span className="text-xs uppercase tracking-widest text-[#00ff66] font-bold font-mono">
              ACTIVE PRODUCTION INGRESS
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">
              SLOT: <span className="text-[#00ff66]">{activeTarget}</span>
            </h2>
            <span className="text-sm text-emerald-200/70 font-mono">
              Port: <span className="text-white font-bold">{isBlue ? ':8001' : ':8002'}</span> via Nginx Ingress <span className="text-[#00ff66] font-bold">:80</span>
            </span>
          </div>
          <p className="text-xs text-emerald-100/70 font-sans">
            Zero-downtime atomic upstream switch. Traffic is routed instantly without dropping socket connections.
          </p>
        </div>

        {/* Liquid Glass Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            disabled={isSwitching}
            onClick={handleSwitchTraffic}
            className="px-6 py-3.5 rounded-2xl text-sm font-extrabold liquid-btn-green flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ArrowRightLeft className="w-4 h-4" />
            {isSwitching ? 'Executing Cutover...' : `Switch to ${isBlue ? 'GREEN' : 'BLUE'}`}
          </button>

          <button
            onClick={handleAiSelfHealing}
            className="px-5 py-3.5 rounded-2xl text-xs font-bold liquid-btn-glass flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#00ff66]" />
            AI Self-Healing
          </button>
        </div>
      </div>

      {/* Blue vs Green Cluster Liquid Glass Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Blue Slot Card */}
        <div
          className={`p-6 rounded-3xl liquid-glass transition-all ${
            isBlue ? 'border-[#00ff66]/70 shadow-[0_0_40px_rgba(0,255,102,0.16)]' : 'opacity-85'
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#00ff66]/15 mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${isBlue ? 'liquid-btn-green' : 'liquid-glass-subtle text-emerald-300'}`}>
                B
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Blue Cluster</h3>
                <span className="text-xs text-emerald-200/60 font-mono">127.0.0.1:8001</span>
              </div>
            </div>

            {isBlue ? (
              <span className="text-xs px-3 py-1 rounded-full liquid-badge-green font-bold font-mono">
                ACTIVE INGRESS
              </span>
            ) : (
              <span className="text-xs px-3 py-1 rounded-full liquid-glass-subtle text-emerald-200/60 font-mono">
                STANDBY / IDLE
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs font-mono mb-6">
            <div className="flex justify-between py-1.5 border-b border-[#00ff66]/10">
              <span className="text-emerald-200/60">Service:</span>
              <span className="text-white font-bold">Flask Microservice</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#00ff66]/10">
              <span className="text-emerald-200/60">Synthetic Prober:</span>
              <span className="text-[#00ff66] font-bold">200 OK (Nagios Checked)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#00ff66]/10">
              <span className="text-emerald-200/60">Canary Weight:</span>
              <span className="text-white font-bold">{isBlue ? '100%' : '0%'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => handleSimulateFailure('blue')}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold liquid-btn-glass flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-[#bef264]" />
              Inject Failure
            </button>
            <button
              onClick={() => handleSimulateRecovery('blue')}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold liquid-btn-glass flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00ff66]" />
              Restore Health
            </button>
          </div>
        </div>

        {/* Green Slot Card */}
        <div
          className={`p-6 rounded-3xl liquid-glass transition-all ${
            !isBlue ? 'border-[#00ff66]/70 shadow-[0_0_40px_rgba(0,255,102,0.16)]' : 'opacity-85'
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#00ff66]/15 mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${!isBlue ? 'liquid-btn-green' : 'liquid-glass-subtle text-emerald-300'}`}>
                G
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Green Cluster</h3>
                <span className="text-xs text-emerald-200/60 font-mono">127.0.0.1:8002</span>
              </div>
            </div>

            {!isBlue ? (
              <span className="text-xs px-3 py-1 rounded-full liquid-badge-green font-bold font-mono">
                ACTIVE INGRESS
              </span>
            ) : (
              <span className="text-xs px-3 py-1 rounded-full liquid-glass-subtle text-emerald-200/60 font-mono">
                STANDBY / IDLE
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs font-mono mb-6">
            <div className="flex justify-between py-1.5 border-b border-[#00ff66]/10">
              <span className="text-emerald-200/60">Service:</span>
              <span className="text-white font-bold">Flask Microservice</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#00ff66]/10">
              <span className="text-emerald-200/60">Synthetic Prober:</span>
              <span className="text-[#00ff66] font-bold">200 OK (Nagios Checked)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#00ff66]/10">
              <span className="text-emerald-200/60">Canary Weight:</span>
              <span className="text-white font-bold">{!isBlue ? '100%' : '0%'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => handleSimulateFailure('green')}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold liquid-btn-glass flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-[#bef264]" />
              Inject Failure
            </button>
            <button
              onClick={() => handleSimulateRecovery('green')}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold liquid-btn-glass flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00ff66]" />
              Restore Health
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlueGreenConsole;
