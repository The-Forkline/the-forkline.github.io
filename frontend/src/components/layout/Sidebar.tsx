import React, { useState } from 'react';
import {
  LayoutGrid,
  FolderGit2,
  ShieldCheck,
  Server,
  Cloud,
  Terminal,
  PlaySquare,
  Boxes,
  BarChart3,
  Layers,
  ArrowRightLeft,
  Code2,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  X
} from 'lucide-react';
import { ThemeSwitchRow } from '../../context/ThemeContext';
import { isStaticPagesMode } from '../../services/pagesRuntime';
import { BorderGlow } from '../ui/BorderGlow';

interface SidebarProps {
  activeView: 'repositories' | 'project';
  currentTab: string;
  onSelectOverview: () => void;
  onSelectRepositories: () => void;
  onSelectTab: (tabId: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  currentTab,
  onSelectOverview,
  onSelectRepositories,
  onSelectTab,
  mobileOpen = false,
  onCloseMobile
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid, badge: '' },
    { id: 'repositories', label: 'Repositories', icon: FolderGit2, badge: '' },
    { id: 'nagios', label: 'Nagios Core', icon: ShieldCheck, badge: ':8089' },
    { id: 'aws-terraform', label: 'AWS Terraform CLI', icon: Server, badge: 'EC2' },
    { id: 'terraform-iac', label: 'Terraform IaC', icon: Cloud, badge: '40' },
    { id: 'ansible', label: 'Ansible', icon: Terminal, badge: 'v2.16' },
    { id: 'jenkins', label: 'Jenkins CI/CD', icon: PlaySquare, badge: ':8085' },
    { id: 'docker', label: 'Docker Runtime', icon: Boxes, badge: '7' },
    { id: 'grafana', label: 'Grafana', icon: BarChart3, badge: ':3000' },
    { id: 'prometheus', label: 'Prometheus', icon: Layers, badge: ':9090' },
    { id: 'bluegreen', label: 'Canary Switcher', icon: ArrowRightLeft, badge: ':80' },
    { id: 'editor', label: 'Source Code', icon: Code2, badge: 'Git' }
  ];

  const handleNavClick = (id: string) => {
    if (id === 'repositories') {
      onSelectRepositories();
    } else if (id === 'overview') {
      onSelectOverview();
    } else {
      onSelectTab(id);
    }
    onCloseMobile?.();
  };

  const isNavActive = (id: string) => {
    if (activeView === 'repositories') {
      return id === 'repositories';
    }
    return currentTab === id;
  };

  const openAiAssistant = () => {
    window.dispatchEvent(new CustomEvent('forkline:open-ai'));
    onCloseMobile?.();
  };

  const liveHref = isStaticPagesMode() ? 'http://100.58.212.217' : 'http://localhost:80';

  const sidebarBody = (
    <div className="flex flex-col justify-between h-full py-4 px-3 select-none">
      {/* Top Brand + Primary Navigation */}
      <div className="space-y-5">
        <div
          className={`flex items-center ${collapsed ? 'justify-center px-1' : 'justify-between px-2'
            } h-9`}
        >
          {!collapsed && (
            <button
              type="button"
              onClick={onSelectOverview}
              className="flex items-center gap-2.5 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7c3aed] via-[#9333ea] to-[#c084fc] text-white flex items-center justify-center font-black text-xs tracking-tighter shadow-md shadow-[#7c3aed]/30">
                F/
              </div>
              <span className="font-bold tracking-tight bw-text text-base">Forkline</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden md:flex p-1.5 rounded-lg bw-text-muted bw-row cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg bw-text-muted bw-row cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center ${collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'
                  } rounded-full text-xs transition-colors cursor-pointer ${active
                    ? 'bg-[var(--bw-hover)] bw-text font-semibold'
                    : 'bw-text-secondary bw-row font-medium'
                  }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'bw-text' : 'bw-text-muted'
                      }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!collapsed && item.badge && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${active
                      ? 'bw-text-secondary bg-[var(--bw-panel)]'
                      : 'bw-text-muted'
                      }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls + High-Contrast Cluster Card */}
      <div className="space-y-2.5 pt-4 border-t bw-border mt-4">
        <button
          type="button"
          onClick={openAiAssistant}
          className={`w-full flex items-center ${collapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2'
            } rounded-xl text-xs font-medium bw-text-secondary bw-row cursor-pointer transition-colors`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Help &amp; AI Pilot</span>}
        </button>

        <ThemeSwitchRow collapsed={collapsed} />

        {!collapsed && (
          <BorderGlow
            edgeSensitivity={30}
            glowColor="40 80 80"
            backgroundColor="#120F17"
            borderRadius={20}
            glowRadius={40}
            glowIntensity={1.0}
            coneSpread={25}
            animated={false}
            colors={['#c084fc', '#f472b6', '#38bdf8']}
            className="mt-2"
          >
            <div className="dash-contrast-card border-0 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#7c3aed] text-white tracking-wide">
                  AWS LIVE
                </span>
                <span className="text-[10px] font-mono opacity-65">us-east-1</span>
              </div>

              <div>
                <div className="text-lg font-extrabold tracking-tight leading-tight font-mono">
                  100.58.212.217
                </div>
                <p className="text-[11px] opacity-70 mt-0.5">
                  40 Terraform Res &bull; 8/8 UP
                </p>
              </div>

              <a
                href={liveHref}
                target="_blank"
                rel="noreferrer"
                data-border-glow="true"
                className="border-glow-btn dash-accent-btn w-full py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <span>Open Live :80</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </BorderGlow>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden md:block shrink-0 bw-nav border-r bw-border sticky top-0 h-screen overflow-y-auto no-scrollbar transition-all duration-150 ${collapsed ? 'w-[74px]' : 'w-[240px]'
          }`}
      >
        {sidebarBody}
      </aside>

      {/* Mobile Overlay Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[256px] max-w-[82vw] h-full bw-nav border-r bw-border overflow-y-auto">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
