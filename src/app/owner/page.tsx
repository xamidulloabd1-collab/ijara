'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';
import { db } from '@/persistence/db';
import { formatMoney } from '@/domain/pricing';
import { ExportPortfolioButtons } from '@/components/ExportButtons';
import { useT } from '@/i18n/I18nProvider';
import { useAuth } from '@/auth/AuthProvider';
import { AuthGuard } from '@/components/AuthGuard';

export default function OwnerPage() {
  return (
    <AuthGuard requireRole="owner">
      <OwnerInner />
    </AuthGuard>
  );
}

function OwnerInner() {
  const { t } = useT();
  const { user } = useAuth();
  const allProperties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const owners = useLiveQuery(() => db.ownerProfiles.toArray(), []) ?? [];
  const viewings = useLiveQuery(() => db.viewings.toArray(), []) ?? [];

  // Faqat joriy foydalanuvchining e'lonlari
  const myProperties = allProperties.filter(p => p.ownerId === user?.id);

  return (
    <main style={{ padding: '24px 16px', maxWidth: 1440, margin: '0 auto' }}>
      <div className="animate-fade-up" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, margin: 0 }}>{t('owner.title')}</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <ExportPortfolioButtons properties={myProperties} />
          <Link href="/owner/analytics" style={btn}>Analitika</Link>
          <Link href="/owner/calendar" style={btn}>Kalendar</Link>
          <Link href="/owner/import" style={btn}>Import</Link>
          <Link href="/owner/properties/new" style={{
            padding: '12px 20px', borderRadius: 12, background: '#173C35',
            color: '#F5F0E7', textDecoration: 'none', fontWeight: 600,
          }}>+ Yangi e’lon</Link>
        </div>
      </div>

      <div className="animate-fade-up delay-1" style={{ padding: 16, borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)', marginBottom: 24 }}>
        <p style={{ margin: 0, fontSize: 14 }}>
          <strong>{user?.name}</strong> · {user?.email} · <span style={{ color: '#B68C5A' }}>{user?.role}</span>
        </p>
      </div>

      <div className="animate-fade-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 40 }}>
        <Stat label="Mening e’lonlarim" value={myProperties.length} />
        <Stat label="Mavjud" value={myProperties.filter(p => p.status === 'available').length} />
        <Stat label="Mulk egalari" value={owners.length} />
        <Stat label="Ko‘rishlar" value={viewings.length} />
      </div>

      <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32 }}>Sizning e’lonlaringiz</h2>
      {myProperties.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 16 }}>
          <p style={{ fontSize: 18, color: 'var(--muted)' }}>Hozircha e’lonlaringiz yo‘q.</p>
          <Link href="/owner/properties/new" style={{
            display: 'inline-block', marginTop: 16, padding: '12px 24px',
            borderRadius: 999, background: '#173C35', color: '#F5F0E7',
            textDecoration: 'none', fontWeight: 600,
          }}>Birinchi e’lonni yarating →</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {myProperties.map(p => (
            <Link key={p.id} href={`/properties/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="lift" style={{ padding: 16, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 22, margin: 0 }}>{p.title}</p>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '6px 0' }}>{p.city} · {t(`statuses.${p.status}`)}</p>
                <p style={{ fontWeight: 600, margin: 0 }}>{formatMoney(p.rentalPrice, p.currency)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

const btn: React.CSSProperties = {
  padding: '12px 20px', borderRadius: 10, border: '1px solid var(--border)',
  textDecoration: 'none', color: 'inherit', fontWeight: 600,
};

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ padding: 20, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 40, margin: 0 }}>{value}</p>
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>{label}</p>
    </div>
  );
}
