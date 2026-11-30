import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggleButton } from '../context/ThemeContext';
import { BorderGlowButton } from '../components/ui/BorderGlow';
import { Lock, User, ArrowRight } from 'lucide-react';

interface LoginProps {
  onSwitchToSignup: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSwitchToSignup }) => {
  const { login } = useAuth();
  const [usernameOrEmail, setUsernameOrEmail] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(usernameOrEmail, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (user: string) => {
    setUsernameOrEmail(user);
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bw-page flex items-center justify-center p-4 relative font-sans">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggleButton />
      </div>

      <div className="w-full max-w-md p-8 dash-card space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7c3aed] via-[#9333ea] to-[#c084fc] text-white font-black text-sm mx-auto flex items-center justify-center shadow-lg shadow-[#7c3aed]/35">
            F/
          </div>
          <h1 className="text-2xl font-black bw-text tracking-tight">FORKLINE</h1>
          <p className="text-xs bw-text-muted font-mono">
            Unified DevOps Control Plane
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bw-subtle bw-text text-xs text-center font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider bw-text-secondary mb-1.5 font-mono">
              Username / Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 bw-text-muted absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="admin"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bw-input text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider bw-text-secondary mb-1.5 font-mono">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 bw-text-muted absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bw-input text-sm font-mono"
              />
            </div>
          </div>

          <div className="pt-2">
            <BorderGlowButton
              type="submit"
              disabled={isLoading}
              size="lg"
              variant="accent"
              borderRadius={28}
              className="w-full"
            >
              {isLoading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </BorderGlowButton>
          </div>
        </form>

        <div className="p-3.5 rounded-xl bw-subtle space-y-2 text-xs">
          <span className="bw-text-muted uppercase tracking-widest text-[10px] font-mono block">
            Quick Accounts
          </span>
          <div className="flex gap-2 font-mono">
            <BorderGlowButton
              onClick={() => handleQuickFill('admin')}
              size="sm"
              variant="secondary"
              borderRadius={10}
              className="flex-1"
            >
              admin
            </BorderGlowButton>
            <BorderGlowButton
              onClick={() => handleQuickFill('ramlokesh05')}
              size="sm"
              variant="secondary"
              borderRadius={10}
              className="flex-1"
            >
              ramlokesh05
            </BorderGlowButton>
          </div>
        </div>

        <div className="text-center pt-1">
          <button
            onClick={onSwitchToSignup}
            className="text-xs bw-text-secondary hover:underline cursor-pointer"
          >
            Need an account? <span className="bw-text font-semibold underline">Register</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
