import React from 'react';
import {
  GitBranch,
  ArrowRightLeft,
  Code2,
  PlaySquare,
  Server,
  Boxes,
  BarChart3,
  Layers,
  Terminal,
  ShieldCheck,
  Cloud,
  Bot,
  Settings,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tabId: string) => void;
  activeProjectName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  activeProjectName = 'blue-and-green'
}) => {
  const sections = [
    {
      title: 'Workspaces & Code',
      items: [
        {
          id: 'repositories',
          label: 'All Repositories',
          icon: GitBranch,
          badge: 'HOME',
          badgeColor: 'green'
        },
        {
          id: 'bluegreen',
          label: 'Canary Switcher',
          icon: ArrowRightLeft,
          badge: ':80 LIVE',
          badgeColor: 'green'
        },
        {
          id: 'editor',
          label: 'Source Code',
          icon: Code2,
          badge: 'GIT',
          badgeColor: 'neutral'
        }
      ]
    },
    {
      title: 'DevOps Control Engines',
      items: [
        {
          id: 'nagios',
          label: 'Nagios Core',
          icon: ShieldCheck,
          badge: ':8089 UP',
          badgeColor: 'green'
        },
        {
          id: 'aws-terraform',
          label: 'Amazon Terraform CLI',
          icon: Server,
          badge: 'AWS EC2',
          badgeColor: 'green'
        },
        {
          id: 'terraform-iac',
          label: 'Terraform IaC State',
          icon: Cloud,
          badge: '40 RES',
          badgeColor: 'green'
        },
        {
          id: 'ansible',
          label: 'Ansible Automation',
          icon: Terminal,
          badge: 'v2.16',
          badgeColor: 'emerald'
        },
        {
          id: 'jenkins',
          label: 'Jenkins CI/CD',
          icon: PlaySquare,
          badge: ':8085',
          badgeColor: 'emerald'
        },
        {
          id: 'docker',
          label: 'Docker Runtime',
          icon: Boxes,
          badge: '7 CT',
          badgeColor: 'green'
        },
        {
          id: 'grafana',
          label: 'Grafana Telemetry',
          icon: BarChart3,
          badge: ':3000',
          badgeColor: 'neutral'
        },
        {
          id: 'prometheus',
          label: 'Prometheus TSDB',
          icon: Layers,
          badge: ':9090',
          badgeColor: 'green'
        }
      ]
    },
    {
      title: 'System & Intelligence',
      items: [
        {
          id: 'ai',
          label: 'DevOps AI Assistant',
          icon: Bot,
          badge: 'ACTIVE',
          badgeColor: 'green'
        },
        {
          id: 'settings',
          label: 'Platform Settings',
          icon: Settings,
          badge: '',
          badgeColor: 'neutral'
        }
      ]
    }
  ];

  const getBadgeStyle = (color: string) => {
    switch (color) {
      case 'green':
        return 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30';
      case 'emerald':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-white/[0.05] text-emerald-100/70 border-white/10';
    }
  };

  return (
    <aside className="w-64 border-r border-[#1e1e24] bg-[#07070a] p-4 flex flex-col justify-between shrink-0 min-h-[calc(100vh-3.5rem)] relative z-20">
      <div className="space-y-6">
        {/* Active Scope Card */}
        <div className="p-3 rounded-lg bg-[#0e0e13] border border-[#23232c] flex items-center justify-between">
          <div className="truncate">
            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block">
              Active Project Scope
            </span>
            <span className="text-xs font-bold text-white truncate block mt-0.5">
              {activeProjectName}
            </span>
          </div>
          <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_10px_#00ff66] shrink-0" />
        </div>

        {/* Sorted Sections */}
        <div className="space-y-5">
          {sections.map((sec, sIdx) => (
            <div key={sIdx} className="space-y-1.5">
              <h3 className="text-[10px] uppercase font-extrabold text-neutral-500 tracking-widest px-2 mb-2">
                {sec.title}
              </h3>

              <div className="space-y-0.5">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    currentTab === item.id ||
                    (item.id === 'repositories' && currentTab === 'overview') ||
                    (item.id === 'jenkins' && currentTab === 'cicd') ||
                    (item.id === 'terraform-iac' && currentTab === 'terraform');

                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelectTab(item.id)}
                      className={`w-full flex items-center justify-between py-2 px-3 rounded-md text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white text-black font-bold shadow-md shadow-white/5'
                          : 'text-neutral-300 hover:text-white hover:bg-[#121218]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-black' : 'text-neutral-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border shrink-0 ${
                            isActive
                              ? 'bg-black text-white border-black'
                              : getBadgeStyle(item.badgeColor)
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clean System Status Footer */}
      <div className="p-3 rounded-lg bg-[#0a0a0f] border border-[#1a1a22] text-[11px] font-mono space-y-1.5 mt-6">
        <div className="flex items-center justify-between">
          <span className="text-neutral-400">Mesh Core</span>
          <span className="text-[#00ff66] font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66]" />
            ONLINE
          </span>
        </div>
        <div className="text-[10px] text-neutral-500 flex justify-between pt-1 border-t border-[#16161c]">
          <span>Ingress :80</span>
          <span>Jenkins :8085</span>
          <span>Nagios :8089</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
