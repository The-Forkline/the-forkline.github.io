import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggleButton } from '../../context/ThemeContext';
import { BorderGlowButton } from '../ui/BorderGlow';
import { Project } from '../../services/api';
import { isStaticPagesMode } from '../../services/pagesRuntime';
import {
  Search,
  Plus,
  MessageSquare,
  Bell,
  LogOut,
  Menu
} from 'lucide-react';

interface NavbarProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (p: Project) => void;
  onOpenCreateModal: () => void;
  activeView: 'repositories' | 'project';
  onNavigateHome: () => void;
  onOpenMobileMenu?: () => void;
  onSelectTab?: (tabId: string) => void;
}

const ENGINE_SHORTCUTS = [
  { id: 'overview', label: 'Project Overview', sub: 'Telemetry & Bento Metrics' },
  { id: 'nagios', label: 'Nagios Core Console', sub: ':8089 Availability Prober' },
  { id: 'aws-terraform', label: 'AWS Terraform CLI', sub: 'EC2 100.58.212.217 Terminal' },
  { id: 'terraform-iac', label: 'Terraform IaC State', sub: '40 Managed Cloud Resources' },
  { id: 'ansible', label: 'Ansible Automation', sub: 'Playbooks & Inventory v2.16' },
  { id: 'jenkins', label: 'Jenkins CI/CD', sub: ':8085 Build Pipeline' },
  { id: 'docker', label: 'Docker Runtime', sub: '7 Containers & Logs' },
  { id: 'grafana', label: 'Grafana Telemetry', sub: ':3000 Traffic & Latency' },
  { id: 'prometheus', label: 'Prometheus TSDB', sub: ':9090 PromQL Queries' },
  { id: 'bluegreen', label: 'Canary Switcher', sub: 'Port :80 Blue / Green' },
  { id: 'editor', label: 'Source Code', sub: 'Repository Files' }
];

export const Navbar: React.FC<NavbarProps> = ({
  projects,
  activeProject,
  onSelectProject,
  onOpenCreateModal,
  onOpenMobileMenu,
  onSelectTab
}) => {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const engineHits = ENGINE_SHORTCUTS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q)
    ).map((item) => ({ kind: 'engine' as const, id: item.id, title: item.label, subtitle: item.sub }));

    const projHits = projects
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
      )
      .map((p) => ({
        kind: 'project' as const,
        id: p.id,
        project: p,
        title: p.name,
        subtitle: `Repository · ${p.slug}`
      }));

    return [...engineHits, ...projHits].slice(0, 6);
  }, [searchQuery, projects]);

  const initials = (user?.username || 'RL').slice(0, 2).toUpperCase();

  return (
    <header className="h-[72px] bw-nav border-b bw-border px-5 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-40">
      {/* Left: Mobile Menu + Search Input */}
      <div className="flex items-center gap-3 flex-1 max-w-md relative">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl bw-btn-secondary cursor-pointer shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <div className="relative w-full">
          <Search className="w-4 h-4 bw-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
            placeholder="Search engines, hosts, repositories..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bw-input text-xs sm:text-sm"
          />

          {searchFocused && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 dash-card p-1.5 shadow-xl z-50 space-y-0.5">
              {searchResults.map((hit) => (
                <button
                  key={`${hit.kind}-${hit.id}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (hit.kind === 'project' && hit.project) {
                      onSelectProject(hit.project);
                      onSelectTab?.('overview');
                    } else if (hit.kind === 'engine') {
                      onSelectTab?.(hit.id);
                    }
                    setSearchQuery('');
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left bw-row flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-semibold bw-text">{hit.title}</div>
                    <div className="text-[11px] bw-text-muted">{hit.subtitle}</div>
                  </div>
                  <span className="text-[10px] font-mono bw-badge px-2 py-0.5 rounded-full uppercase">
                    {hit.kind}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls matching dashboard-dark-2 header */}
      <div className="flex items-center gap-2.5 shrink-0">
        {isStaticPagesMode() && (
          <span className="hidden xl:inline-flex px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold bw-badge">
            PAGES PREVIEW
          </span>
        )}

        <BorderGlowButton
          onClick={onOpenCreateModal}
          size="md"
          variant="accent"
          edgeSensitivity={30}
          glowColor="40 80 80"
          borderRadius={28}
          glowRadius={40}
          glowIntensity={1.0}
          coneSpread={25}
          animated={false}
          colors={['#c084fc', '#f472b6', '#38bdf8']}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Project</span>
        </BorderGlowButton>

        {/* Utility Circular Icons (Small BorderGlow Buttons) */}
        <BorderGlowButton
          onClick={() => window.dispatchEvent(new CustomEvent('forkline:open-ai'))}
          size="icon"
          variant="secondary"
          borderRadius={28}
          title="Open AI Release Pilot"
          aria-label="Open AI Release Pilot"
        >
          <MessageSquare className="w-4 h-4" />
        </BorderGlowButton>

        <BorderGlowButton
          onClick={() => onSelectTab?.('nagios')}
          size="icon"
          variant="secondary"
          borderRadius={28}
          className="relative"
          title="Nagios Health Alerts (8/8 UP)"
          aria-label="Nagios Health Alerts"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#ef4444]" />
        </BorderGlowButton>

        <div className="md:hidden">
          <ThemeToggleButton />
        </div>

        {/* User Profile & Sign Out */}
        <div className="flex items-center gap-2 pl-2 border-l bw-border">
          <div
            className="w-9 h-9 rounded-full bg-[#22262e] text-white border bw-border flex items-center justify-center text-xs font-bold"
            title={
              activeProject
                ? `${user?.username || 'admin'} · ${activeProject.name}`
                : user?.username || 'admin'
            }
          >
            {initials}
          </div>

          <div className="hidden lg:block leading-tight mr-1">
            <div className="text-xs font-semibold bw-text">{user?.username || 'ramlokesh05'}</div>
            <div className="text-[10px] bw-text-muted font-mono">{user?.role || 'DEVOPS'}</div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="p-2 rounded-full bw-btn-secondary cursor-pointer"
            title="Log Out"
            aria-label="Log Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
