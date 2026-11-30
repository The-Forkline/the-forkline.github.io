import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import LiquidBackdrop from '../components/ui/LiquidBackdrop';
import { User, Mail, Lock, Sparkles } from 'lucide-react';

interface SignupProps {
  onSwitchToLogin: () => void;
}

export const Signup: React.FC<SignupProps> = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await register(username, email, password, fullName);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative font-sans overflow-hidden">
      <LiquidBackdrop />

      <div className="w-full max-w-md p-8 rounded-3xl liquid-glass space-y-5 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl liquid-btn-green font-black text-base mx-auto flex items-center justify-center">
            F/
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Register</h1>
          <p className="text-xs text-emerald-200/70 font-mono">Create Forkline Developer Account</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#00ff66]/10 border border-[#00ff66]/50 text-[#bef264] text-xs text-center font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#00ff66]/70 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="developer"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-input text-white text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#00ff66]/70 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@domain.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-input text-white text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dev Lead"
              className="w-full px-4 py-2.5 rounded-xl liquid-input text-white text-sm font-mono"
            />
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
              {isLoading ? 'Creating Account...' : 'Register Account'}
            </button>
          </div>
        </form>

        <div className="text-center pt-1">
          <button
            onClick={onSwitchToLogin}
            className="text-xs text-emerald-200/60 hover:text-white transition-colors cursor-pointer"
          >
            Have an account? <span className="text-[#00ff66] underline font-semibold">Sign In</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
