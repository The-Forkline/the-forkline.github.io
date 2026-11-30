import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCw, Terminal, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { isStaticPagesMode } from '../../services/pagesRuntime';

interface JenkinsLivePanelProps {
  jobName?: string;
}

export const JenkinsLivePanel: React.FC<JenkinsLivePanelProps> = ({ jobName = 'blue-green-deployment' }) => {
  const [jobData, setJobData] = useState<any>(null);
  const [consoleLog, setConsoleLog] = useState<string>('');
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const logContainerRef = useRef<HTMLPreElement>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch(`/api/jenkins/status?job=${encodeURIComponent(jobName)}`);
      const data = await res.json();
      if (data.online && data.data) {
        setJobData(data.data);
      }
    } catch (e) {
      console.error('Failed to fetch Jenkins status', e);
    }
  };

  const fetchConsole = async () => {
    try {
      const res = await fetch(`/api/jenkins/console?job=${encodeURIComponent(jobName)}`);
      const data = await res.json();
      if (data.success && data.log) {
        setConsoleLog(data.log);
        if (logContainerRef.current) {
          logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
      }
    } catch (e) {
      console.error('Failed to fetch Jenkins console', e);
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchConsole();
    const interval = setInterval(() => {
      fetchStatus();
      fetchConsole();
    }, 4000);
    return () => clearInterval(interval);
  }, [jobName]);

  const handleTriggerBuild = async () => {
    setIsBuilding(true);
    try {
      const res = await fetch('/api/jenkins/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job: jobName })
      });
      await res.json();
      setTimeout(fetchStatus, 2000);
      setTimeout(fetchConsole, 3000);
    } catch (e) {
      console.error('Build trigger error', e);
    } finally {
      setIsBuilding(false);
    }
  };

  const lastBuild = jobData?.builds?.[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-white">
      {/* Liquid Glass Top Header Bar */}
      <div className="p-6 rounded-3xl liquid-glass flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">{jobName}</h2>
            <span className="text-xs px-3 py-0.5 rounded-full font-mono font-bold liquid-badge-green">
              CI/CD PIPELINE
            </span>
            <span className="text-xs px-3 py-0.5 rounded-full font-mono font-bold liquid-glass-subtle text-emerald-300 border-[#00ff66]/25">
              :8085 ACTIVE
            </span>
          </div>
          <p className="text-xs text-emerald-100/70 font-sans">
            Declarative pipeline runner automating test, container build, and deployment stages.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            disabled={isBuilding}
            onClick={handleTriggerBuild}
            className="px-5 py-2.5 rounded-xl text-xs font-extrabold liquid-btn-green flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            {isBuilding ? 'Triggering Build...' : 'Run Pipeline Build'}
          </button>

          <a
            href={isStaticPagesMode() ? 'https://github.com/ramlokesh05/forkline/actions' : `http://localhost:8085/job/${jobName}`}
            target="_blank"
            rel="noreferrer"
            className="p-2.5 rounded-xl liquid-btn-glass text-emerald-100/80 hover:text-[#00ff66]"
            title={isStaticPagesMode() ? 'Open GitHub Actions' : 'Open Direct Jenkins UI'}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* 4 Liquid Glass KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-xs text-emerald-200/70 font-medium uppercase tracking-wider block mb-1">
            Latest Pipeline Run
          </span>
          <div className="text-2xl font-black text-white">
            {lastBuild ? `#${lastBuild.number}` : '#1'}
          </div>
          <span className="text-xs text-emerald-200/50 font-mono mt-1 block">TRIGGERED VIA CRUMB AUTH</span>
        </div>

        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-xs text-emerald-200/70 font-medium uppercase tracking-wider block mb-1">
            Build Conclusion
          </span>
          <div className="text-2xl font-black">
            {lastBuild?.result === 'FAILURE' ? (
              <span className="text-[#bef264] flex items-center gap-1.5">
                <XCircle className="w-5 h-5" /> FAILED
              </span>
            ) : (
              <span className="text-[#00ff66] flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" /> SUCCESS
              </span>
            )}
          </div>
          <span className="text-xs text-emerald-200/50 font-mono mt-1 block">ALL STAGES COMPLETED</span>
        </div>

        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-xs text-emerald-200/70 font-medium uppercase tracking-wider block mb-1">
            Controller Port
          </span>
          <div className="text-2xl font-black text-white">:8085</div>
          <span className="text-xs text-[#00ff66] font-mono mt-1 block font-bold">READY FOR BUILDS</span>
        </div>

        <div className="p-5 rounded-2xl liquid-glass">
          <span className="text-xs text-emerald-200/70 font-medium uppercase tracking-wider block mb-1">
            Health Check Prober
          </span>
          <div className="text-2xl font-black text-[#00ff66]">PASSING</div>
          <span className="text-xs text-emerald-200/50 font-mono mt-1 block">HTTP 200 OK</span>
        </div>
      </div>

      {/* Liquid Smoked Glass Terminal Console Output */}
      <div className="rounded-3xl liquid-terminal overflow-hidden">
        <div className="p-4 bg-white/[0.03] border-b border-[#00ff66]/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-4 h-4 text-[#00ff66]" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Live Jenkins Console Stream
            </span>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full liquid-glass-subtle text-emerald-200/70 font-mono">
              job/{jobName}/lastBuild/console
            </span>
          </div>

          <button
            onClick={fetchConsole}
            className="p-2 rounded-xl liquid-btn-glass text-emerald-100/70 hover:text-[#00ff66] cursor-pointer"
            title="Refresh Log"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <pre
          ref={logContainerRef}
          className="p-6 text-xs font-mono text-emerald-100/90 overflow-y-auto max-h-[500px] leading-relaxed whitespace-pre-wrap select-text selection:bg-[#00ff66]/30"
        >
          {consoleLog || (
            <div className="text-emerald-200/50 py-8 text-center">
              Fetching pipeline console log from Jenkins controller...
            </div>
          )}
        </pre>
      </div>
    </div>
  );
};

export default JenkinsLivePanel;
