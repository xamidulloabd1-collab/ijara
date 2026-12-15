'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { db } from '@/persistence/db';
import { MapCanvas } from '@/components/MapCanvas';
import { isPubliclyVisible } from '@/domain/listing-lifecycle';
import { formatMoney } from '@/domain/pricing';

export default function MapPage() {
  const all = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const [selected, setSelected] = useState<string | null>(null);
  const visible = useMemo(() => all.filter(p => isPubliclyVisible(p.status)), [all]);
  const sel = visible.find(p => p.id === selected);

  return (
    <main style={{ padding: '24px 16px', maxWidth: 1600, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 40, marginBottom: 20 }}>Map</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <MapCanvas properties={visible} onSelect={setSelected} />
        <aside style={{ display: 'grid', gap: 12, maxHeight: 600, overflowY: 'auto' }}>
          {visible.slice(0, 30).map(p => (
            <Link key={p.id} href={`/properties/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{
                padding: 12, borderRadius: 12,
                background: p.id === selected ? 'var(--surface)' : 'transparent',
                border: '1px solid var(--border)',
              }}>
                <strong>{p.title}</strong>
                <p style={{ fontSize: 13, margin: '4px 0 0', color: 'var(--muted)' }}>
                  {formatMoney(p.rentalPrice, p.currency)} · {p.city}
                </p>
              </div>
            </Link>
          ))}
        </aside>
      </div>
    </main>
  );
}
