'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { formatMoney } from '@/domain/pricing';
import { useT } from '@/i18n/I18nProvider';

export default function OwnerAnalyticsPage() {
  const { t } = useT();
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const viewings = useLiveQuery(() => db.viewings.toArray(), []) ?? [];
  const favorites = useLiveQuery(() => db.favorites.toArray(), []) ?? [];

  const totalValue = properties.reduce((s, p) => s + p.rentalPrice, 0);
  const byCategory = properties.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const byCity = properties.reduce((acc, p) => {
    acc[p.city] = (acc[p.city] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const byStatus = properties.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <main style={{ padding: '24px 16px', maxWidth: 1440, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>
        {t('owner.analyticsTitle')}
      </h1>

      <div className="animate-fade-up delay-1" style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16,
        margin: '24px 0 32px',
      }}>
        <Stat label={t('owner.totalProps')} value={properties.length} />
        <Stat label={t('owner.available')} value={byStatus.available ?? 0} />
        <Stat label={t('owner.viewings')} value={viewings.length} />
        <Stat label={t('owner.export') + ' · UZS'} value={formatMoney(totalValue)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        <Panel title={t('owner.byCategory')}>
          {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, cnt]) => (
            <Bar key={cat} label={t(`categories.${cat}`)} value={cnt} max={Math.max(...Object.values(byCategory), 1)} />
          ))}
        </Panel>

        <Panel title={t('owner.byCity')}>
          {Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([city, cnt]) => (
            <Bar key={city} label={city} value={cnt} max={Math.max(...Object.values(byCity), 1)} />
          ))}
        </Panel>

        <Panel title={t('owner.byStatus')}>
          {Object.entries(byStatus).map(([s, cnt]) => (
            <Bar key={s} label={t(`statuses.${s}`)} value={cnt} max={Math.max(...Object.values(byStatus), 1)} />
          ))}
        </Panel>

        <Panel title={t('owner.savedByUsers')}>
          <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, margin: 0 }}>{favorites.length}</p>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>{t('owner.favoriteActions')}</p>
        </Panel>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div style={{ padding: 20, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 32, margin: 0 }}>{value}</p>
      <p style={{ fontSize: 12, color: 'var(--muted)', margin: '6px 0 0' }}>{label}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: 20, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <h3 style={{ fontFamily: 'var(--font-editorial)', fontSize: 22, marginTop: 0 }}>{title}</h3>
      <div style={{ display: 'grid', gap: 10 }}>{children}</div>
    </div>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div style={{ height: 6, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%', background: '#173C35',
          borderRadius: 999, transition: 'width 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        }} />
      </div>
    </div>
  );
}
