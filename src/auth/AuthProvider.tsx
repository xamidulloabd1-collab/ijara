'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getCurrentUser } from './service';
import type { User } from '@/persistence/db';

type SafeUser = Omit<User, 'passwordHash'>;

interface AuthContextValue {
  user: SafeUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  canCreateProperty: boolean;
  canEditProperty: (ownerId: string) => boolean;
  isAuthenticated: boolean;
  isOwner: boolean;
  isTenant: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refresh: async () => {},
  canCreateProperty: false,
  canEditProperty: () => false,
  isAuthenticated: false,
  isOwner: false,
  isTenant: false,
  isAdmin: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const u = await getCurrentUser();
    setUser(u);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  const value: AuthContextValue = {
    user,
    loading,
    refresh,
    canCreateProperty: !!user && (user.role === 'owner' || user.role === 'admin'),
    canEditProperty: (ownerId: string) => !!user && (user.role === 'admin' || (user.role === 'owner' && user.id === ownerId)),
    isAuthenticated: !!user,
    isOwner: user?.role === 'owner',
    isTenant: user?.role === 'tenant',
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
