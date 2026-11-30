import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Play,
  Server,
  ListTree,
  Sliders,
  RefreshCw,
  FileCode,
  Copy,
  Check,
  Settings
} from 'lucide-react';

interface PlaybookInfo {
  id: string;
  filename: string;
  name: string;
  path: string;
  size: number;
}

interface PingResult {
  host: string;
  group: string;
  ip: string;
  ping: string;
  status: string;
  latency_ms: number;
  code?: number;
  error?: string;
  note?: string;
}

export const AnsibleLivePanel: React.FC = () => {
  const [playbooks, setPlaybooks] = useState<PlaybookInfo[]>([]);
  const [selectedPlaybook, setSelectedPlaybook] = useState('cloud_deploy.yml');
  const [deployEnv, setDeployEnv] = useState<'blue' | 'green'>('green');
  const [appVersion, setAppVersion] = useState('2.0.0');
  const [, setInventory] = useState<any>(null);
  const [executionLog, setExecutionLog] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'console' | 'playbook' | 'inventory' | 'config'>('console');

  const [viewPlaybookFile, setViewPlaybookFile] = useState('cloud_deploy.yml');
  const [playbookContent, setPlaybookContent] = useState<string>('');
  const [copiedPlaybook, setCopiedPlaybook] = useState(false);

  const [pingResults, setPingResults] = useState<PingResult[]>([]);
  const [isPinging, setIsPinging] = useState(false);

  const [configContent, setConfigContent] = useState<string>('');

  const fetchAnsibleData = async () => {
    try {
      const resP = await fetch('/api/ansible/playbooks');
      const dataP = await resP.json();
      setPlaybooks(dataP);

      const resI = await fetch('/api/ansible/inventory');
      const dataI = await resI.json();
      setInventory(dataI);
    } catch (e) {
      console.error('Failed to load Ansible data', e);
    }
  };

  const fetchPlaybookContent = async (filename: string) => {
    try {
      const res = await fetch(`/api/ansible/playbook_content?playbook=${encodeURIComponent(filename)}`);
      const data = await res.json();
      if (data.content) {
        setPlaybookContent(data.content);
      }
    } catch (e) {
      setPlaybookContent(`# Error loading ${filename}: ${e}`);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/ansible/config');
      const data = await res.json();
      if (data.content) {
        setConfigContent(data.content);
      }
    } catch (e) {
      console.error('Failed to load ansible config', e);
    }
  };

  const handlePingSweep = async () => {
    setIsPinging(true);
    try {
      const res = await fetch('/api/ansible/ping');
      const data = await res.json();
      setPingResults(data);
    } catch (e) {
      console.error('Ping sweep failed', e);
    } finally {
      setIsPinging(false);
    }
  };

  useEffect(() => {
    fetchAnsibleData();
    fetchPlaybookContent(viewPlaybookFile);
    fetchConfig();
    handlePingSweep();
  }, []);

  const handleSelectViewPlaybook = (fn: string) => {
    setViewPlaybookFile(fn);
    fetchPlaybookContent(fn);
  };

  const handleRunPlaybook = async () => {
    setIsRunning(true);
    setActiveTab('console');
    setExecutionLog(
      `Executing Ansible Playbook: ${selectedPlaybook}...\n` +
      `Target: ${deployEnv.toUpperCase()} | Version: ${appVersion}\n` +
      `Parsing inventory and checking live node states...\n`
    );
    try {
      const res = await fetch('/api/ansible/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playbook: selectedPlaybook,
          extra_vars: {
            deploy_env: deployEnv,
            app_version: appVersion
          }
        })
      });
      const data = await res.json();
      if (data.log) {
        setExecutionLog(data.log);
      } else {
        setExecutionLog(JSON.stringify(data, null, 2));
      }
      handlePingSweep();
    } catch (e) {
      setExecutionLog(`Execution failed: ${e}`);
    } finally {
      setIsRunning(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPlaybook(true);
    setTimeout(() => setCopiedPlaybook(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-xl bw-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-black tracking-tight bw-text">
              ANSIBLE AUTOMATION ENGINE
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-md font-mono font-bold bw-badge">
              v2.16.4 ACTIVE
            </span>
          </div>
          <p className="text-xs bw-text-secondary mt-1.5 font-sans">
            Idempotent multi-tier configuration, candidate Docker deployment, and Nginx upstream reloads
          </p>
        </div>

        <button
          onClick={handleRunPlaybook}
          disabled={isRunning}
          className="px-4 py-2 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
          {isRunning ? 'Running Tasks...' : 'Execute Ansible Playbook'}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="p-1 rounded-xl bw-subtle inline-flex flex-wrap items-center gap-1 text-xs font-medium">
        <button
          onClick={() => setActiveTab('console')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'console' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          Playbook Runner & Console
        </button>

        <button
          onClick={() => setActiveTab('playbook')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'playbook' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <FileCode className="w-3.5 h-3.5" />
          Playbook YAML Source
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'inventory' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          Host Inventory & Ping Sweep ({pingResults.length || 6})
        </button>

        <button
          onClick={() => setActiveTab('config')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
            activeTab === 'config' ? 'bw-btn-primary font-bold' : 'bw-text-secondary bw-row'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          Engine Config (ansible.cfg)
        </button>
      </div>

      {/* TAB 1: CONSOLE */}
      {activeTab === 'console' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            <div className="p-5 rounded-xl bw-panel space-y-3">
              <div className="flex items-center justify-between bw-text-secondary text-xs">
                <span className="uppercase font-bold tracking-wider">Select Playbook</span>
                <ListTree className="w-4 h-4 bw-text" />
              </div>
              <div className="space-y-2">
                {playbooks.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlaybook(p.filename)}
                    className={`p-3 rounded-lg cursor-pointer text-xs ${
                      selectedPlaybook === p.filename
                        ? 'bw-badge-solid font-bold'
                        : 'bw-subtle bw-text'
                    }`}
                  >
                    <div className="font-semibold">{p.filename}</div>
                    <div className="text-[11px] opacity-75 mt-0.5 truncate">{p.name}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bw-panel space-y-4">
              <div className="flex items-center justify-between bw-text-secondary text-xs">
                <span className="uppercase font-bold tracking-wider">Extra Variables</span>
                <Sliders className="w-4 h-4 bw-text" />
              </div>
              <div>
                <label className="text-xs bw-text-secondary block mb-1.5 font-sans">
                  Target Cluster (deploy_env)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setDeployEnv('blue')}
                    className={`py-2 text-xs rounded-lg font-bold cursor-pointer ${
                      deployEnv === 'blue' ? 'bw-btn-primary' : 'bw-btn-secondary'
                    }`}
                  >
                    BLUE (:8001)
                  </button>
                  <button
                    onClick={() => setDeployEnv('green')}
                    className={`py-2 text-xs rounded-lg font-bold cursor-pointer ${
                      deployEnv === 'green' ? 'bw-btn-primary' : 'bw-btn-secondary'
                    }`}
                  >
                    GREEN (:8002)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs bw-text-secondary block mb-1.5 font-sans">
                  Release Version (app_version)
                </label>
                <input
                  type="text"
                  value={appVersion}
                  onChange={(e) => setAppVersion(e.target.value)}
                  className="w-full bw-input px-3.5 py-2 text-xs rounded-lg font-mono"
                />
              </div>
            </div>

            <div className="p-5 rounded-xl bw-panel space-y-3">
              <div className="flex items-center justify-between bw-text-secondary text-xs">
                <span className="uppercase font-bold tracking-wider">Inventory Targets</span>
                <Server className="w-4 h-4 bw-text" />
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bw-subtle flex justify-between">
                  <span className="bw-text-muted">app_servers</span>
                  <span className="bw-text font-bold">app-blue, app-green</span>
                </div>
                <div className="p-3 rounded-lg bw-subtle flex justify-between">
                  <span className="bw-text-muted">ingress_lb</span>
                  <span className="bw-text font-bold">nginx-proxy (:80)</span>
                </div>
                <div className="p-3 rounded-lg bw-subtle flex justify-between">
                  <span className="bw-text-muted">monitoring</span>
                  <span className="bw-text">prometheus, grafana</span>
                </div>
                <div className="p-3 rounded-lg bw-subtle flex justify-between">
                  <span className="bw-text-muted">cloud_ec2</span>
                  <span className="bw-text font-bold">100.58.212.217</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bw-panel space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold bw-text uppercase">
                <Terminal className="w-4 h-4" />
                <span>Ansible Task Execution Stream</span>
              </div>
              <span className="text-xs bw-text font-semibold">
                {isRunning ? 'STATUS: EXECUTING TASKS...' : 'READY'}
              </span>
            </div>

            <pre className="p-5 rounded-lg bw-terminal text-xs font-mono h-96 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
              {executionLog ||
                `# Select a playbook and click 'Execute Ansible Playbook' to run configuration tasks.\n$ ansible-playbook playbooks/${selectedPlaybook} -e "deploy_env=${deployEnv} app_version=${appVersion}"\n\n# Verified Targets:\n# [1] app-blue       => 127.0.0.1:8001 (Flask v1.0.0)\n# [2] app-green      => 127.0.0.1:8002 (Flask v2.0.0)\n# [3] nginx-proxy    => 127.0.0.1:80   (Ingress Load Balancer)\n# [4] cloud-instance => 100.58.212.217 (AWS EC2 us-east-1)`}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 2: PLAYBOOK YAML */}
      {activeTab === 'playbook' && (
        <div className="space-y-4 font-mono">
          <div className="flex items-center justify-between p-4 rounded-xl bw-panel">
            <div className="flex items-center gap-2">
              <span className="text-xs bw-text-secondary">Playbook:</span>
              <button
                onClick={() => handleSelectViewPlaybook('cloud_deploy.yml')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  viewPlaybookFile === 'cloud_deploy.yml' ? 'bw-btn-primary' : 'bw-btn-secondary'
                }`}
              >
                cloud_deploy.yml
              </button>
              <button
                onClick={() => handleSelectViewPlaybook('site.yml')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  viewPlaybookFile === 'site.yml' ? 'bw-btn-primary' : 'bw-btn-secondary'
                }`}
              >
                site.yml
              </button>
            </div>

            <button
              onClick={() => copyToClipboard(playbookContent)}
              className="px-3.5 py-1.5 rounded-lg bw-btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {copiedPlaybook ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPlaybook ? 'Copied' : 'Copy YAML'}
            </button>
          </div>

          <pre className="p-6 rounded-xl bw-terminal text-xs font-mono h-[520px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {playbookContent}
          </pre>
        </div>
      )}

      {/* TAB 3: INVENTORY & PING */}
      {activeTab === 'inventory' && (
        <div className="space-y-4 font-mono">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bw-panel">
            <div>
              <h3 className="text-sm font-bold bw-text uppercase">Ansible Managed Node Inventory</h3>
              <p className="text-xs bw-text-secondary font-sans mt-0.5">
                Source: <code className="bw-text">ansible/inventories/hosts.ini</code>
              </p>
            </div>
            <button
              onClick={handlePingSweep}
              disabled={isPinging}
              className="px-4 py-2 rounded-lg text-xs font-bold bw-btn-primary flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
              {isPinging ? 'Pinging Nodes...' : 'Run Ad-Hoc Ping (ansible all -m ping)'}
            </button>
          </div>

          <div className="rounded-xl bw-panel overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bw-subtle bw-text-secondary text-[10px] uppercase font-bold tracking-wider border-b bw-border">
                <tr>
                  <th className="py-3.5 px-5">Node / Host</th>
                  <th className="py-3.5 px-5">Group</th>
                  <th className="py-3.5 px-5">Target Address</th>
                  <th className="py-3.5 px-5">Ping Result</th>
                  <th className="py-3.5 px-5">Latency</th>
                  <th className="py-3.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="bw-divider-y font-mono">
                {pingResults.map((node, i) => (
                  <tr key={i} className="bw-row transition-colors">
                    <td className="py-3.5 px-5 font-bold bw-text flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bw-dot" />
                      {node.host}
                    </td>
                    <td className="py-3.5 px-5 bw-text-secondary">{node.group}</td>
                    <td className="py-3.5 px-5 bw-text font-mono">{node.ip}</td>
                    <td className="py-3.5 px-5">
                      <span className="px-2 py-0.5 rounded text-[10px] bw-badge-solid font-bold">
                        {node.ping.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 bw-text font-bold">{node.latency_ms} ms</td>
                    <td className="py-3.5 px-5 bw-text-secondary">
                      {node.status} {node.note ? `(${node.note})` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CONFIG */}
      {activeTab === 'config' && (
        <div className="space-y-4 font-mono">
          <div className="p-5 rounded-xl bw-panel flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold bw-text uppercase">Engine Configuration (ansible.cfg)</h3>
              <p className="text-xs bw-text-secondary font-sans mt-0.5">
                Pipelining enabled, smart fact caching, yaml stdout callback
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(configContent)}
              className="px-3.5 py-1.5 rounded-lg bw-btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {copiedPlaybook ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPlaybook ? 'Copied' : 'Copy Config'}
            </button>
          </div>

          <pre className="p-6 rounded-xl bw-terminal text-xs font-mono h-[520px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {configContent || '# Loading ansible.cfg...'}
          </pre>
        </div>
      )}
    </div>
  );
};

export default AnsibleLivePanel;
