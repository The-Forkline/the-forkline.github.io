import React, { createContext, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useGlobalButtonBorderGlow } from '../components/ui/BorderGlow';

export type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'forkline_theme';

function getInitialTheme(): Theme {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  }
  return 'dark';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  useGlobalButtonBorderGlow();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setTheme = (next: Theme) => setThemeState(next);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}

export const ThemeToggleButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
      className={`px-3 py-1.5 rounded-full text-xs font-medium bw-btn-secondary flex items-center gap-1.5 cursor-pointer ${className}`}
    >
      {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      <span>{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
};

export const ThemeSwitchRow: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className={`w-full flex items-center ${
        collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
      } rounded-xl text-xs font-medium bw-text-secondary bw-row cursor-pointer transition-colors`}
    >
      <span className="flex items-center gap-2.5">
        {isDark ? <Moon className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
        {!collapsed && <span>Dark mode</span>}
      </span>

      {!collapsed && (
        <span
          className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
            isDark ? 'bg-[#2e333f] justify-end' : 'bg-[#d1d5db] justify-start'
          }`}
        >
          <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
        </span>
      )}
    </button>
  );
};
