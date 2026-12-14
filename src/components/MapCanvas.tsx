'use client';
import { useMemo, useState } from 'react';
import { SCHEMATIC_UZ } from '@/domain/geo';
import type { Property } from '@/domain/property-schema';
import { formatMoney } from '@/domain/pricing';

export function MapCanvas({ properties, onSelect }: {
  properties: Property[];
  onSelect?: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  const bounds = useMemo(() => {
    if (properties.length === 0) {
      return { minLat: 37, maxLat: 43, minLng: 56, maxLng: 74 };
    }
    const lats = properties.map(p => p.latitude);
    const lngs = properties.map(p => p.longitude);
    return {
      minLat: Math.min(...lats) - 0.5,
      maxLat: Math.max(...lats) + 0.5,
      minLng: Math.min(...lngs) - 0.5,
      maxLng: Math.max(...lngs) + 0.5,
    };
  }, [properties]);

  const project = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng || 1)) * 860 + 20;
    const y = 620 - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat || 1)) * 580;
    return { x, y };
  };

  return (
    <div style={{
      width: '100%', height: 640, borderRadius: 16, overflow: 'hidden',
      background: 'linear-gradient(135deg, #D6E0D7 0%, #F5F0E7 100%)',
      position: 'relative', border: '1px solid var(--border)',
    }}>
      <div style={{
        position: 'absolute', top: 16, left: 16, zIndex: 10,
        background: 'rgba(245,240,231,0.92)', backdropFilter: 'blur(8px)',
        padding: '8px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600,
        color: '#173C35', border: '1px solid #D6E0D7',
      }}>
        Schematic map · approximate positions only (offline fallback)
      </div>

      <svg viewBox="0 0 900 640" style={{ width: '100%', height: '100%', display: 'block' }}>
        {/* Grid */}
        {[0,1,2,3,4,5,6,7,8].map(i => (
          <line key={`h${i}`} x1={0} x2={900} y1={i*80} y2={i*80} stroke="#173C35" strokeOpacity={0.06} strokeWidth={1} />
        ))}
        {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => (
          <line key={`v${i}`} y1={0} y2={640} x1={i*80} x2={i*80} stroke="#173C35" strokeOpacity={0.06} strokeWidth={1} />
        ))}

        {/* City labels */}
        {SCHEMATIC_UZ.map(c => {
          const { x, y } = project(c.lat, c.lng);
          return (
            <g key={c.name}>
              <text x={x} y={y + 22} textAnchor="middle" fontSize={11} fill="#173C35" opacity={0.5} fontWeight={600}>
                {c.name}
              </text>
            </g>
          );
        })}

        {/* Property markers */}
        {properties.map(p => {
          const { x, y } = project(p.latitude, p.longitude);
          const active = selected === p.id;
          return (
            <g key={p.id} style={{ cursor: 'pointer' }}
              onClick={() => { setSelected(p.id); onSelect?.(p.id); }}>
              <circle cx={x} cy={y} r={active ? 12 : 8}
                fill={active ? '#B68C5A' : '#173C35'}
                stroke="#F5F0E7" strokeWidth={2} />
              {active && (
                <g>
                  <rect x={x - 85} y={y - 48} width={170} height={34} rx={8} fill="#173C35" />
                  <text x={x} y={y - 26} textAnchor="middle" fontSize={11} fill="#F5F0E7" fontWeight={600}>
                    {formatMoney(p.rentalPrice, p.currency)}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 16, right: 16,
        background: 'rgba(245,240,231,0.92)', backdropFilter: 'blur(8px)',
        padding: '10px 14px', borderRadius: 12, fontSize: 11, color: '#173C35',
        border: '1px solid #D6E0D7', display: 'flex', gap: 14,
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: '#173C35', display: 'inline-block' }} />
          Available
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: '#B68C5A', display: 'inline-block' }} />
          Selected
        </span>
      </div>
    </div>
  );
}
