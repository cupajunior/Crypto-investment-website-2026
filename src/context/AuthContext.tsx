import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Wallet } from '../types';
import { api, authStorage } from '../services/api';

interface AuthContextType {
  user: User | null;
  wallets: Wallet[];
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (data: Record<string, any>) => Promise<{ requiresTwoFactor?: boolean; user?: User }>;
  register: (data: Record<string, any>) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [token, setToken] = useState<string | null>(authStorage.getToken());
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const storedToken = authStorage.getToken();
      if (!storedToken) {
        setUser(null);
        setWallets([]);
        setLoading(false);
        return;
      }
      const data = await api.getMe();
      setUser(data.user);
      setWallets(data.wallets);
      setToken(storedToken);
    } catch (err) {
      authStorage.clearToken();
      setToken(null);
      setUser(null);
      setWallets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (data: Record<string, any>) => {
    const res = await api.login(data);
    if (res.token && res.user) {
      authStorage.setToken(res.token);
      setToken(res.token);
      setUser(res.user);
      await refreshUser();
    }
    return { requiresTwoFactor: res.requiresTwoFactor, user: res.user };
  };

  const register = async (data: Record<string, any>) => {
    const res = await api.register(data);
    authStorage.setToken(res.token);
    setToken(res.token);
    setUser(res.user);
    await refreshUser();
    return res.user;
  };

  const logout = () => {
    authStorage.clearToken();
    setToken(null);
    setUser(null);
    setWallets([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallets,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        loading,
        login,
        register,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
