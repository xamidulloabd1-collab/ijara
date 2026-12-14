'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';
import { db } from '@/persistence/db';
import { formatMoney } from '@/domain/pricing';
import { ExportPortfolioButtons } from '@/components/ExportButtons';
import { useT } from '@/i18n/I18nProvider';

export default function OwnerPage() {
  const { t } = useT();
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const owners = useLiveQuery(() => db.ownerProfiles.toArray(), []) ?? [];
  const viewings = useLiveQuery(() => db.viewings.toArray(), []) ?? [];

  return (
    <main style={{ padding: '32px 40px', maxWidth: 1440, margin: '0 auto' }}>
      <div className="animate-fade-up" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, margin: 0 }}>{t('owner.title')}</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <ExportPortfolioButtons properties={properties} />
          <Link href="/owner/analytics" style={{ padding: '12px 20px', borderRadius: 10, border: '1px solid var(--border)', textDecoration: 'none', color: 'inherit', fontWeight: 600 }}>
            {t('owner.analytics')}
          </Link>
          <Link href="/owner/calendar" style={{ padding: '12px 20px', borderRadius: 10, border: '1px solid var(--border)', textDecoration: 'none', color: 'inherit', fontWeight: 600 }}>
            {t('owner.calendar')}
          </Link>
          <Link href="/owner/import" style={{ padding: '12px 20px', borderRadius: 10, border: '1px solid var(--border)', textDecoration: 'none', color: 'inherit', fontWeight: 600 }}>
            {t('owner.import')}
          </Link>
          <Link href="/owner/properties/new" style={{
            padding: '12px 20px', borderRadius: 12, background: '#173C35',
            color: '#F5F0E7', textDecoration: 'none', fontWeight: 600,
          }}>
            {t('owner.new')}
          </Link>
        </div>
      </div>

      <div className="animate-fade-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 40 }}>
        <Stat label={t('owner.totalProps')} value={properties.length} />
        <Stat label={t('owner.available')} value={properties.filter(p => p.status === 'available').length} />
        <Stat label={t('owner.owners')} value={owners.length} />
        <Stat label={t('owner.viewings')} value={viewings.length} />
      </div>

      <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32 }}>{t('owner.yourListings')}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
        {properties.slice(0, 60).map(p => (
          <Link key={p.id} href={`/properties/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="lift" style={{ padding: 16, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 22, margin: 0 }}>{p.title}</p>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '6px 0' }}>{p.city} · {t(`statuses.${p.status}`)}</p>
              <p style={{ fontWeight: 600, margin: 0 }}>{formatMoney(p.rentalPrice, p.currency)}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ padding: 20, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 40, margin: 0 }}>{value}</p>
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>{label}</p>
    </div>
  );
}
