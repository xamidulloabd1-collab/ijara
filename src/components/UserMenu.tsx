'use client';
import Link from 'next/link';
import { useAuth } from '@/auth/AuthProvider';
import { signOut } from '@/auth/service';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export function UserMenu() {
  const { user, refresh, isAuthenticated } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    await refresh();
    toast.success('Chiqdingiz');
    router.push('/');
  };

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', gap: 8 }}>
        <Link href="/auth/sign-in" style={{
          padding: '8px 16px', borderRadius: 999, border: '1px solid var(--border)',
          textDecoration: 'none', color: 'var(--fg)', fontSize: 13, fontWeight: 600,
        }}>Kirish</Link>
        <Link href="/auth/sign-up" style={{
          padding: '8px 16px', borderRadius: 999, background: '#173C35',
          color: '#F5F0E7', textDecoration: 'none', fontSize: 13, fontWeight: 600,
        }}>Ro‘yxatdan o‘tish</Link>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        padding: '8px 14px', borderRadius: 999, border: '1px solid var(--border)',
        background: 'var(--surface)', color: 'var(--fg)', cursor: 'pointer',
        fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{
          width: 24, height: 24, borderRadius: 999, background: '#173C35',
          color: '#F5F0E7', display: 'inline-grid', placeItems: 'center', fontSize: 11,
        }}>{user?.name.charAt(0).toUpperCase()}</span>
        {user?.name.split(' ')[0]}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />
          <div style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 8, minWidth: 220,
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 12, padding: 8, zIndex: 100,
            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.15)',
          }}>
            <div style={{ padding: 10, borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{user?.name}</p>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--muted)' }}>{user?.email}</p>
              <p style={{ margin: '4px 0 0', fontSize: 11, color: '#B68C5A', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {user?.role === 'owner' ? 'Mulk egasi' : user?.role === 'tenant' ? 'Ijarachi' : 'Admin'}
              </p>
            </div>
            <MenuLink href={user?.role === 'owner' ? '/owner' : '/discover'} onClick={() => setOpen(false)}>
              {user?.role === 'owner' ? 'Portfel' : 'Qidirish'}
            </MenuLink>
            <MenuLink href="/saved" onClick={() => setOpen(false)}>Sevimlilar</MenuLink>
            <MenuLink href="/settings" onClick={() => setOpen(false)}>Sozlamalar</MenuLink>
            <button onClick={handleSignOut} style={{
              width: '100%', textAlign: 'left', padding: '10px 12px',
              borderRadius: 8, border: 0, background: 'transparent', color: '#c0392b',
              cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
              marginTop: 4,
            }}>Chiqish</button>
          </div>
        </>
      )}
    </div>
  );
}

function MenuLink({ href, children, onClick }: any) {
  return (
    <Link href={href} onClick={onClick} style={{
      display: 'block', padding: '10px 12px', borderRadius: 8,
      textDecoration: 'none', color: 'var(--fg)', fontSize: 13, fontWeight: 500,
    }}>{children}</Link>
  );
}
