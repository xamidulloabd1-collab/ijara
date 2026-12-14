'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { db } from '@/persistence/db';
import { formatMoney } from '@/domain/pricing';
import { isResidential } from '@/domain/property-schema';
import { useT } from '@/i18n/I18nProvider';

const STORAGE_KEY = 'ijarabot:compare';

export default function ComparePage() {
  const { t } = useT();
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setIds(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); } catch {}
  }, [ids]);

  const selected = useMemo(() => properties.filter(p => ids.includes(p.id)), [properties, ids]);
  const toggle = (id: string) => {
    setIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 4 ? [...prev, id] : prev);
  };

  return (
    <main style={{ padding: '32px 40px', maxWidth: 1600, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, marginBottom: 8 }}>
        {t('compare.title')}
      </h1>
      <p className="animate-fade-up delay-1" style={{ color: 'var(--muted)', marginBottom: 24 }}>
        {t('compare.subtitle')} {selected.length} / 4
      </p>

      {selected.length > 0 && (
        <div className="animate-fade-up delay-2" style={{ overflowX: 'auto', marginBottom: 48 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--surface)', borderRadius: 16, overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: 'var(--bg)' }}>
                <th style={{ textAlign: 'left', padding: 16, fontSize: 13, textTransform: 'uppercase', color: 'var(--muted)' }}>{t('compare.attribute')}</th>
                {selected.map(p => (
                  <th key={p.id} style={{ textAlign: 'left', padding: 16, borderLeft: '1px solid var(--border)' }}>
                    <Link href={`/properties/${p.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      <strong style={{ fontFamily: 'var(--font-editorial)', fontSize: 18 }}>{p.title}</strong>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <CompareRow label={t('compare.price')} values={selected.map(p => formatMoney(p.rentalPrice, p.currency))} />
              <CompareRow label={t('compare.period')} values={selected.map(p => t(`periods.${p.rentalPeriod}`))} />
              <CompareRow label={t('compare.city')} values={selected.map(p => p.city)} />
              <CompareRow label={t('compare.region')} values={selected.map(p => p.region)} />
              <CompareRow label={t('compare.category')} values={selected.map(p => t(`categories.${p.category}`))} />
              <CompareRow label={t('compare.area')} values={selected.map(p => `${p.areaTotal}`)} />
              <CompareRow label={t('compare.pricePerM2')} values={selected.map(p => formatMoney(Math.round(p.rentalPrice / p.areaTotal), p.currency))} />
              <CompareRow label={t('compare.rooms')} values={selected.map(p => isResidential(p) && p.rooms != null ? `${p.rooms}` : '—')} />
              <CompareRow label={t('compare.bedrooms')} values={selected.map(p => isResidential(p) && p.bedrooms != null ? `${p.bedrooms}` : '—')} />
              <CompareRow label={t('compare.furnishing')} values={selected.map(p => isResidential(p) && p.furnishing ? t(`furnishing.${p.furnishing}`) : '—')} />
              <CompareRow label={t('compare.deposit')} values={selected.map(p => formatMoney(p.deposit, p.currency))} />
              <CompareRow label={t('compare.commission')} values={selected.map(p => formatMoney(p.commission, p.currency))} />
              <CompareRow label={t('compare.minDuration')} values={selected.map(p => `${p.minDuration} ${t('property.months')}`)} />
              <CompareRow label={t('compare.amenities')} values={selected.map(p => p.amenities.join(', ') || '—')} />
              <CompareRow label={t('compare.status')} values={selected.map(p => t(`statuses.${p.status}`))} />
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32 }}>{t('compare.select')}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {properties.slice(0, 40).map(p => {
          const active = ids.includes(p.id);
          return (
            <button key={p.id} onClick={() => toggle(p.id)} disabled={!active && ids.length >= 4}
              style={{
                textAlign: 'left', padding: 16, borderRadius: 12,
                border: active ? '2px solid #B68C5A' : '1px solid var(--border)',
                background: active ? 'var(--surface)' : 'transparent',
                cursor: 'pointer', color: 'inherit', fontFamily: 'inherit',
                opacity: !active && ids.length >= 4 ? 0.4 : 1,
              }}>
              <p style={{ fontWeight: 600, margin: 0 }}>{p.title}</p>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>
                {formatMoney(p.rentalPrice, p.currency)} · {p.city}
              </p>
            </button>
          );
        })}
      </div>
    </main>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <td style={{ padding: 16, fontSize: 13, color: 'var(--muted)', fontWeight: 500 }}>{label}</td>
      {values.map((v, i) => (
        <td key={i} style={{ padding: 16, borderLeft: '1px solid var(--border)', fontSize: 14 }}>{v}</td>
      ))}
    </tr>
  );
}
