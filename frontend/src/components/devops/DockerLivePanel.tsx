import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Play,
  RotateCw,
  Square,
  Terminal,
  FileCode,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';

interface ContainerItem {
  id: string;
  name: string;
  service: string;
  image: string;
  role: string;
  port: string;
  status: string;
  state: string;
  health: string;
  latency_ms: number;
  cpu_usage: string;
  mem_usage: string;
  dockerfile: string;
}

export const DockerLivePanel: React.FC = () => {
  const [containers, setContainers] = useState<ContainerItem[]>([]);
  const [selectedContainer, setSelectedContainer] = useState('app-blue');
  const [containerLogs, setContainerLogs] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'containers' | 'logs' | 'build' | 'files'>('containers');
  const [dockerFiles, setDockerFiles] = useState<{ [key: string]: string }>({});
  const [selectedFile, setSelectedFile] = useState('docker-compose.yml');
  const [isLoading, setIsLoading] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildLogs, setBuildLogs] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const fetchContainers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/docker/containers');
      const data = await res.json();
      setContainers(data);
    } catch (e) {
      console.error('Failed to load docker containers', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLogs = async (cname: string) => {
    try {
      const res = await fetch(`/api/docker/logs?container=${encodeURIComponent(cname)}&tail=80`);
      const data = await res.json();
      setContainerLogs(data.logs || 'No logs received.');
    } catch (e) {
      setContainerLogs(`Error fetching logs: ${e}`);
    }
  };

  const fetchDockerFiles = async () => {
    try {
      const res = await fetch('/api/docker/files');
      const data = await res.json();
      setDockerFiles(data);
    } catch (e) {
      console.error('Failed to load docker files', e);
    }
  };

  useEffect(() => {
    fetchContainers();
    fetchDockerFiles();
    fetchLogs(selectedContainer);
    const interval = setInterval(fetchContainers, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleRestart = async (cname: string) => {
    setActionMsg(`Restarting container ${cname}...`);
    try {
      const res = await fetch('/api/docker/restart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ container: cname })
      });
      const data = await res.json();
      setActionMsg(data.message || `Container ${cname} restarted.`);
      fetchContainers();
      fetchLogs(cname);
    } catch (e) {
      setActionMsg(`Failed to restart container: ${e}`);
    }
    setTimeout(() => setActionMsg(null), 4000);
  };

  const handleStop = async (cname: string) => {
    setActionMsg(`Stopping container ${cname}...`);
    try {
      const res = await fetch('/api/docker/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ container: cname })
      });
      const data = await res.json();
      setActionMsg(data.message || `Container ${cname} stopped.`);
      fetchContainers();
    } catch (e) {
      setActionMsg(`Failed to stop container: ${e}`);
    }
    setTimeout(() => setActionMsg(null), 4000);
  };

  const handleStart = async (cname: string) => {
    setActionMsg(`Starting container ${cname}...`);
    try {
      const res = await fetch('/api/docker/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ container: cname })
      });
      const data = await res.json();
      setActionMsg(data.message || `Container ${cname} started.`);
      fetchContainers();
    } catch (e) {
      setActionMsg(`Failed to start container: ${e}`);
    }
    setTimeout(() => setActionMsg(null), 4000);
  };

  const handleSelectContainerLogs = (cname: string) => {
    setSelectedContainer(cname);
    setActiveTab('logs');
    fetchLogs(cname);
  };

  const handleBuildImage = async () => {
    setIsBuilding(true);
    setActiveTab('build');
    setBuildLogs('Initiating Docker image build...\nSending build context to Docker daemon...\n');
    try {
      const res = await fetch('/api/docker/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dockerfile: 'docker/Dockerfile.green',
          tag: 'cloud-release-platform:2.0.0'
        })
      });
      const data = await res.json();
      setBuildLogs(data.log || 'Image build finished.');
      fetchContainers();
    } catch (e) {
      setBuildLogs(`Build failed: ${e}`);
    } finally {
      setIsBuilding(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const runningCount = containers.filter((c) => c.status === 'RUNNING').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-xl bw-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-black bw-text uppercase tracking-tight">
              Docker Container Runtime
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-md bw-badge font-mono font-bold">
              {runningCount}/{containers.length || 7} ACTIVE
            </span>
          </div>
          <p className="text-xs bw-text-secondary mt-1.5 font-sans">
            Container lifecycle management, image building, and multi-service log streaming
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {actionMsg && (
            <span className="text-xs font-mono font-bold bw-badge px-3 py-1.5 rounded-lg">
              {actionMsg}
            </span>
          )}
          <button
            onClick={handleBuildImage}
            disabled={isBuilding}
            className="px-4 py-2 rounded-lg text-xs font-semibold bw-btn-secondary flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Boxes className={`w-3.5 h-3.5 ${isBuilding ? 'animate-spin' : ''}`} />
            {isBuilding ? 'Building Image...' : 'Rebuild Candidate Image'}
          </button>
          <button
            onClick={fetchContainers}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[10px] bw-text-muted uppercase block mb-1">Active Containers</span>
          <div className="text-xl font-black bw-text">{runningCount} RUNNING</div>
          <span className="text-[10px] bw-text-secondary mt-1 block">HEALTH PROBES PASSING</span>
        </div>
        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[10px] bw-text-muted uppercase block mb-1">Candidate State</span>
          <div className="text-xl font-black bw-text">GREEN READY</div>
          <span className="text-[10px] bw-text-muted mt-1 block">PORT :8002 CANDIDATE</span>
        </div>
        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[10px] bw-text-muted uppercase block mb-1">Ingress Proxy</span>
          <div className="text-xl font-black bw-text">PORT :80</div>
          <span className="text-[10px] bw-text-muted mt-1 block">ZERO-DOWNTIME ROUTER</span>
        </div>
        <div className="p-5 rounded-xl bw-panel">
          <span className="text-[10px] bw-text-muted uppercase block mb-1">Engine Mode</span>
          <div className="text-xl font-black bw-text">COMPOSE MESH</div>
          <span className="text-[10px] bw-text-muted mt-1 block">DOCKER RUNTIME</span>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="p-1 rounded-xl bw-subtle inline-flex flex-wrap items-center gap-1 text-xs">
        <button
          onClick={() => setActiveTab('containers')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'containers' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          Container Manager ({containers.length})
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'logs' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          Live Container Logs
        </button>

        <button
          onClick={() => setActiveTab('build')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'build' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          Image Build Terminal
        </button>

        <button
          onClick={() => setActiveTab('files')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'files' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <FileCode className="w-3.5 h-3.5" />
          Dockerfiles & Compose
        </button>
      </div>

      {/* TAB 1: CONTAINERS TABLE */}
      {activeTab === 'containers' && (
        <div className="rounded-xl bw-panel overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bw-subtle bw-text-secondary text-[10px] uppercase border-b bw-border font-mono">
              <tr>
                <th className="py-3.5 px-4">Container / Service</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Image Tag</th>
                <th className="py-3.5 px-4">Port Mapping</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">CPU / Mem</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bw-divider-y font-mono">
              {containers.map((c) => {
                const isRunning = c.status === 'RUNNING';
                return (
                  <tr key={c.id} className="bw-row transition-colors">
                    <td className="py-3.5 px-4 font-semibold bw-text">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2 h-2 rounded-full ${isRunning ? 'bw-dot' : 'bw-dot-muted'}`} />
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 bw-text-secondary">{c.role}</td>
                    <td className="py-3.5 px-4 bw-text-secondary text-[11px]">{c.image}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-bold bw-text">{c.port}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${isRunning ? 'bw-badge-solid' : 'bw-badge'}`}>
                        {c.state}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 bw-text-secondary text-[10px]">
                      <div>{c.cpu_usage}</div>
                      <div className="bw-text-muted">{c.mem_usage}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleSelectContainerLogs(c.name)}
                          className="px-2.5 py-1 rounded-md bw-btn-secondary text-[10px] cursor-pointer"
                        >
                          Logs
                        </button>
                        <button
                          onClick={() => handleRestart(c.name)}
                          className="px-2.5 py-1 rounded-md bw-btn-secondary text-[10px] flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCw className="w-2.5 h-2.5" />
                          Restart
                        </button>
                        {isRunning ? (
                          <button
                            onClick={() => handleStop(c.name)}
                            className="px-2.5 py-1 rounded-md bw-btn-secondary text-[10px] flex items-center gap-1 cursor-pointer"
                          >
                            <Square className="w-2.5 h-2.5" />
                            Stop
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStart(c.name)}
                            className="px-2.5 py-1 rounded-md bw-btn-primary text-[10px] flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-2.5 h-2.5" />
                            Start
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: LOGS */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bw-panel p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <span className="text-xs bw-text-secondary">Stream Logs For:</span>
              <select
                value={selectedContainer}
                onChange={(e) => {
                  setSelectedContainer(e.target.value);
                  fetchLogs(e.target.value);
                }}
                className="bw-input text-xs font-mono px-3 py-1.5 rounded-lg"
              >
                {containers.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.port})
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => fetchLogs(selectedContainer)}
              className="px-4 py-2 rounded-lg bw-btn-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Log Stream
            </button>
          </div>

          <pre className="p-6 rounded-xl bw-terminal text-xs font-mono h-[480px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {containerLogs}
          </pre>
        </div>
      )}

      {/* TAB 3: IMAGE BUILD */}
      {activeTab === 'build' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bw-panel p-4 rounded-xl">
            <div>
              <h3 className="text-xs font-bold bw-text uppercase">Candidate Image Build Stream</h3>
              <p className="text-[11px] bw-text-secondary">
                Target: <code className="bw-text">cloud-release-platform:2.0.0</code>
              </p>
            </div>
            <button
              onClick={handleBuildImage}
              disabled={isBuilding}
              className="px-4 py-2 rounded-lg bw-btn-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className={`w-3.5 h-3.5 ${isBuilding ? 'animate-spin' : ''}`} />
              {isBuilding ? 'Compiling Layers...' : 'Run Build Sequence'}
            </button>
          </div>

          <pre className="p-6 rounded-xl bw-terminal text-xs font-mono h-[480px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {buildLogs ||
              `# Click 'Run Build Sequence' to build the release candidate image from docker/Dockerfile.green.\n$ docker build -f docker/Dockerfile.green -t cloud-release-platform:2.0.0 .`}
          </pre>
        </div>
      )}

      {/* TAB 4: DOCKERFILES */}
      {activeTab === 'files' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bw-panel p-4 rounded-xl">
            <div className="flex flex-wrap items-center gap-2">
              {Object.keys(dockerFiles).map((fn) => (
                <button
                  key={fn}
                  onClick={() => setSelectedFile(fn)}
                  className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${
                    selectedFile === fn ? 'bw-btn-primary font-bold' : 'bw-btn-secondary'
                  }`}
                >
                  {fn}
                </button>
              ))}
            </div>
            <button
              onClick={() => copyToClipboard(dockerFiles[selectedFile] || '')}
              className="px-3.5 py-1.5 rounded-lg bw-btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy File'}
            </button>
          </div>

          <pre className="p-6 rounded-xl bw-terminal text-xs font-mono h-[520px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {dockerFiles[selectedFile] || '# Loading configuration file...'}
          </pre>
        </div>
      )}
    </div>
  );
};

export default DockerLivePanel;
