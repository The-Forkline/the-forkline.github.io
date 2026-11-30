import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggleButton } from '../context/ThemeContext';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';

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
    <div className="min-h-screen bw-page flex items-center justify-center p-4 relative font-sans">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggleButton />
      </div>

      <div className="w-full max-w-md p-8 rounded-2xl bw-panel space-y-5">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bw-btn-primary font-black text-sm mx-auto flex items-center justify-center">
            F/
          </div>
          <h1 className="text-2xl font-black bw-text tracking-tight">Register</h1>
          <p className="text-xs bw-text-muted font-mono">Create Forkline Account</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bw-subtle bw-text text-xs text-center font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider bw-text-secondary mb-1.5 font-mono">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 bw-text-muted absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="developer"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bw-input text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider bw-text-secondary mb-1.5 font-mono">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 bw-text-muted absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@domain.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bw-input text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider bw-text-secondary mb-1.5 font-mono">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dev Lead"
              className="w-full px-4 py-2.5 rounded-lg bw-input text-sm font-mono"
            />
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
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-lg bw-btn-primary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Creating Account...' : 'Register Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="text-center pt-1">
          <button
            onClick={onSwitchToLogin}
            className="text-xs bw-text-secondary hover:underline cursor-pointer"
          >
            Have an account? <span className="bw-text font-semibold underline">Sign In</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
