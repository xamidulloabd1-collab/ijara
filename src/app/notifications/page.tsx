'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { toast } from 'sonner';
import { useT } from '@/i18n/I18nProvider';

export default function NotificationsPage() {
  const { t } = useT();
  const notifications = useLiveQuery(() => db.notifications.toArray(), []) ?? [];
  const sorted = [...notifications].sort((a, b) => b.at.localeCompare(a.at));

  const markAllRead = async () => {
    for (const n of notifications.filter(n => !n.read)) {
      await db.notifications.update(n.id, { read: true });
    }
    toast.success(t('notifications.allRead'));
  };

  return (
    <main style={{ padding: '24px 16px', maxWidth: 900, margin: '0 auto' }}>
      <div className="animate-fade-up" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, margin: 0 }}>{t('notifications.title')}</h1>
        <button onClick={markAllRead} style={{
          padding: '12px 20px', borderRadius: 10, border: '1px solid var(--border)',
          background: 'transparent', cursor: 'pointer', color: 'inherit', fontFamily: 'inherit',
        }}>
          {t('notifications.markAll')}
        </button>
      </div>

      {sorted.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>{t('notifications.empty')}</p>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {sorted.map(n => (
            <div key={n.id} className="animate-fade-up" style={{
              padding: 18, borderRadius: 12, background: 'var(--surface)',
              border: n.read ? '1px solid var(--border)' : '2px solid #B68C5A',
            }}>
              <p style={{ fontWeight: 600, margin: 0 }}>{n.title}</p>
              <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>{n.body}</p>
              <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--muted)' }}>{new Date(n.at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
