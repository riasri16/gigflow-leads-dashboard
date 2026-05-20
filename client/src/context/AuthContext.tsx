import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthFormData } from '../types';
import api from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: AuthFormData) => Promise<void>;
  register: (data: AuthFormData) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? (JSON.parse(stored) as User) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (token) {
      api.get('/auth/me').then((res) => {
        setUser(res.data.data as User);
      }).catch(() => logout());
    }
  }, []);

  const login = async (data: AuthFormData) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', data);
      const { user: u, token: t } = res.data.data as { user: User; token: string };
      setUser(u); setToken(t);
      localStorage.setItem('token', t);
      localStorage.setItem('user', JSON.stringify(u));
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: AuthFormData) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/register', data);
      const { user: u, token: t } = res.data.data as { user: User; token: string };
      setUser(u); setToken(t);
      localStorage.setItem('token', t);
      localStorage.setItem('user', JSON.stringify(u));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null); setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
