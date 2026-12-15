'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Map, Heart, MessageSquare, User } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';

const ITEMS = [
  { href: '/discover', icon: Home, key: 'nav.discover' },
  { href: '/map', icon: Map, key: 'nav.map' },
  { href: '/saved', icon: Heart, key: 'nav.saved' },
  { href: '/messages', icon: MessageSquare, key: 'nav.messages' },
  { href: '/owner', icon: User, key: 'nav.owners' },
];

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useT();

  return (
    <nav className="mobile-only" style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 90,
      background: 'var(--surface)', borderTop: '1px solid var(--border)',
      display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
      padding: '8px 4px env(safe-area-inset-bottom, 8px)',
      boxShadow: '0 -8px 24px -8px rgba(0,0,0,0.08)',
    }}>
      {ITEMS.map(item => {
        const active = pathname === item.href || pathname?.startsWith(item.href + '/');
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            padding: '6px 4px', textDecoration: 'none',
            color: active ? '#173C35' : 'var(--muted)',
            fontSize: 10, fontWeight: 600,
          }}>
            <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
            <span>{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
