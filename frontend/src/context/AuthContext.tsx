import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, AuthResponse } from '../services/api';

interface AuthContextType {
  user: { id: string; username: string; email: string; role: string } | null;
  token: string | null;
  login: (usernameOrEmail: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ id: string; username: string; email: string; role: string } | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('forkline_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('forkline_token');
      if (storedToken) {
        try {
          const me = await api.getMe();
          setUser(me);
        } catch {
          localStorage.removeItem('forkline_token');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (usernameOrEmail: string, password: string) => {
    const res: AuthResponse = await api.login(usernameOrEmail, password);
    localStorage.setItem('forkline_token', res.token);
    setToken(res.token);
    setUser({ id: res.userId, username: res.username, email: res.email, role: res.role });
  };

  const register = async (username: string, email: string, password: string, fullName?: string) => {
    const res: AuthResponse = await api.register(username, email, password, fullName);
    localStorage.setItem('forkline_token', res.token);
    setToken(res.token);
    setUser({ id: res.userId, username: res.username, email: res.email, role: res.role });
  };

  const logout = () => {
    localStorage.removeItem('forkline_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
