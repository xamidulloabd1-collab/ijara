'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import Link from 'next/link';
import { db } from '@/persistence/db';
import { formatMoney } from '@/domain/pricing';
import { useT } from '@/i18n/I18nProvider';

export default function SavedPage() {
  const { t } = useT();
  const favorites = useLiveQuery(() => db.favorites.toArray(), []) ?? [];
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const savedProps = properties.filter(p => favorites.some(f => f.propertyId === p.id));

  return (
    <main style={{ padding: '32px 40px', maxWidth: 1440, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, marginBottom: 24 }}>
        {t('saved.title')}
      </h1>

      {savedProps.length === 0 ? (
        <div className="animate-fade-up delay-1" style={{ padding: 60, textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 16 }}>
          <p style={{ fontSize: 18, color: 'var(--muted)' }}>{t('saved.empty')}</p>
          <Link href="/discover" style={{
            display: 'inline-block', marginTop: 16, padding: '12px 24px',
            borderRadius: 999, background: '#173C35', color: '#F5F0E7',
            textDecoration: 'none', fontWeight: 600,
          }}>
            {t('saved.cta')}
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {savedProps.map(p => (
            <Link key={p.id} href={`/properties/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <article className="lift" style={{ background: 'var(--surface)', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)' }}>
                <div style={{ aspectRatio: '4/3', background: '#D6E0D7', overflow: 'hidden' }}>
                  <img src={p.images[0]} alt={p.title} className="image-zoom"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: 18 }}>
                  <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 24, margin: 0 }}>
                    {formatMoney(p.rentalPrice, p.currency)}
                  </p>
                  <h3 style={{ fontSize: 15, margin: '6px 0' }}>{p.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>{p.city}, {p.region}</p>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
