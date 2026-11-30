import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import LiquidBackdrop from '../components/ui/LiquidBackdrop';
import { Lock, User, Sparkles } from 'lucide-react';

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
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative font-sans overflow-hidden">
      <LiquidBackdrop />

      <div className="w-full max-w-md p-8 rounded-3xl liquid-glass space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl liquid-btn-green font-black text-base mx-auto flex items-center justify-center">
            F/
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            FORKLINE
            <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_10px_#00ff66]" />
          </h1>
          <p className="text-xs text-emerald-200/70 font-mono">
            Liquid Glass DevOps Control Plane
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#00ff66]/10 border border-[#00ff66]/50 text-[#bef264] text-xs text-center font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Username / Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#00ff66]/70 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="admin"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-input text-white text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#00ff66]/70 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-input text-white text-sm font-mono"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl liquid-btn-green text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {isLoading ? 'Authenticating...' : 'Enter Control Plane'}
            </button>
          </div>
        </form>

        {/* Quick Demo Credentials */}
        <div className="p-3.5 rounded-2xl liquid-glass-subtle space-y-2 text-xs">
          <span className="text-emerald-200/60 uppercase tracking-widest text-[10px] font-mono block">
            Quick Demo Logins
          </span>
          <div className="flex gap-2 font-mono">
            <button
              type="button"
              onClick={() => handleQuickFill('admin')}
              className="flex-1 py-2 rounded-xl liquid-btn-glass text-xs font-semibold cursor-pointer"
            >
              admin <span className="text-[#00ff66]">(root)</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('ramlokesh05')}
              className="flex-1 py-2 rounded-xl liquid-btn-glass text-xs font-semibold cursor-pointer"
            >
              ramlokesh05 <span className="text-emerald-400">(dev)</span>
            </button>
          </div>
        </div>

        <div className="text-center pt-1">
          <button
            onClick={onSwitchToSignup}
            className="text-xs text-emerald-200/60 hover:text-white transition-colors cursor-pointer"
          >
            Need an account? <span className="text-[#00ff66] underline font-semibold">Register</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
