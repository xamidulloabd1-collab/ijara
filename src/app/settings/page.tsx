'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { createBackup, restoreBackup } from '@/lib/backup';
import { ThemeToggle } from '@/components/ThemeToggle';
import { db } from '@/persistence/db';
import { useT } from '@/i18n/I18nProvider';

export default function SettingsPage() {
  const { t } = useT();
  const [busy, setBusy] = useState(false);

  const handleBackup = async () => {
    setBusy(true);
    try {
      const data = await createBackup();
      toast.success(`${t('settings.backupCreated')}: ${data.properties.length}`);
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>, mode: 'merge' | 'replace') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const summary = await restoreBackup(file, mode);
      toast.success(`${t('settings.restored')}: ${summary.properties} (${mode})`);
    } catch (err: any) { toast.error(err.message); }
    setBusy(false);
    e.target.value = '';
  };

  return (
    <main style={{ padding: '24px 16px', maxWidth: 900, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>{t('settings.title')}</h1>

      <section className="animate-fade-up delay-1" style={{ marginTop: 32, padding: 24, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, marginTop: 0 }}>{t('settings.appearance')}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span>{t('settings.theme')}:</span>
          <ThemeToggle />
        </div>
      </section>

      <section className="animate-fade-up delay-2" style={{ marginTop: 24, padding: 24, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, marginTop: 0 }}>{t('settings.backup')}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>{t('settings.backupDesc')}</p>
        <button onClick={handleBackup} disabled={busy} style={{
          padding: '12px 24px', borderRadius: 10, background: '#173C35',
          color: '#F5F0E7', border: 0, fontWeight: 600, cursor: 'pointer',
          opacity: busy ? 0.5 : 1,
        }}>
          {busy ? t('settings.working') : t('settings.createBackup')}
        </button>
      </section>

      <section className="animate-fade-up delay-3" style={{ marginTop: 24, padding: 24, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, marginTop: 0 }}>{t('settings.restore')}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>{t('settings.restoreDesc')}</p>
        <div style={{ display: 'grid', gap: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ minWidth: 100 }}>{t('settings.mergeMode')}:</span>
            <input type="file" accept=".json" onChange={e => handleRestore(e, 'merge')} disabled={busy} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ minWidth: 100 }}>{t('settings.replaceMode')}:</span>
            <input type="file" accept=".json" onChange={e => handleRestore(e, 'replace')} disabled={busy} />
          </label>
        </div>
      </section>

      <section style={{ marginTop: 24, padding: 24, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, marginTop: 0 }}>{t('settings.danger')}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>{t('settings.dangerDesc')}</p>
        <button onClick={async () => {
          if (!confirm(t('settings.confirmClear'))) return;
          await Promise.all([
            db.properties.clear(), db.favorites.clear(), db.viewings.clear(),
            db.messages.clear(), db.conversations.clear(),
          ]);
          toast.success(t('settings.cleared'));
        }} style={{
          padding: '12px 24px', borderRadius: 10, background: 'transparent',
          color: '#c0392b', border: '1px solid #c0392b', fontWeight: 600, cursor: 'pointer',
        }}>
          {t('settings.clearAll')}
        </button>
      </section>
    </main>
  );
}
