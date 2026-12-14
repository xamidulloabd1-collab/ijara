'use client';
import { useAuth } from '@/auth/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function AuthGuard({ children, requireRole }: {
  children: React.ReactNode;
  requireRole?: 'owner' | 'tenant' | 'admin';
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/auth/sign-in');
    } else if (requireRole && user.role !== requireRole && user.role !== 'admin') {
      router.push('/auth/sign-in?error=forbidden');
    }
  }, [user, loading, requireRole, router]);

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <p style={{ color: 'var(--muted)' }}>Yuklanmoqda…</p>
      </main>
    );
  }

  if (!user) return null;
  if (requireRole && user.role !== requireRole && user.role !== 'admin') return null;

  return <>{children}</>;
}
