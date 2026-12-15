'use client';
import { use, useState } from 'react';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { isResidential } from '@/domain/property-schema';
import { formatMoney } from '@/domain/pricing';
import { toast } from 'sonner';
import { ExportPropertyButtons } from '@/components/ExportButtons';
import { FloorPlanViewer } from '@/components/FloorPlanViewer';
import { PanoramaViewer } from '@/components/PanoramaViewer';
import { useT } from '@/i18n/I18nProvider';
import { useAuth } from '@/auth/AuthProvider';
import { Reveal } from '@/components/Reveal';

export default function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useT();
  const { canEditProperty } = useAuth();
  const p = useLiveQuery(() => db.properties.get(id), [id]);
  const favorites = useLiveQuery(() => db.favorites.toArray(), []) ?? [];
  const isFav = favorites.some(f => f.propertyId === id);
  const [activeImg, setActiveImg] = useState(0);

  const toggleFav = async () => {
    const existing = favorites.find(f => f.propertyId === id);
    if (existing) { await db.favorites.delete(existing.id); toast.success(t('property.removedToast')); }
    else {
      await db.favorites.add({
        id: globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
        propertyId: id,
      });
      toast.success(t('property.savedToast'));
    }
  };

  const addCompare = () => {
    try {
      const raw = localStorage.getItem('ijarabot:compare');
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (list.includes(id)) return toast.info(t('property.compareExists'));
      if (list.length >= 4) return toast.error(t('property.compareMax'));
      list.push(id);
      localStorage.setItem('ijarabot:compare', JSON.stringify(list));
      toast.success(t('property.compareAdded'));
    } catch { toast.error(t('property.compareError')); }
  };

  if (!p) return <main style={{ padding: 40 }}>{t('actions.loading')}</main>;
  const isR = isResidential(p);
  const gallery = p.images.length > 0 ? p.images : [''];
  const hero = gallery[activeImg] || gallery[0];

  return (
    <main className="container" style={{ paddingTop: 32, paddingBottom: 32 }}>
      <Link href="/discover" style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 14 }}>
        ← {t('property.back')}
      </Link>

      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 'clamp(36px, 5vw, 56px)', margin: '24px 0 8px' }}>
        {p.title}
      </h1>
      <p className="animate-fade-up delay-1" style={{ fontSize: 16, color: 'var(--muted)', marginBottom: 24 }}>
        {p.city}, {p.region} · {t(`categories.${p.category}`)}
        {p.isSample && <span style={{ marginLeft: 8, padding: '2px 8px', background: 'var(--bg)', borderRadius: 999, fontSize: 11 }}>{t('property.sample')}</span>}
      </p>

      <Reveal>
        <div style={{ marginBottom: 40 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 12 }}>
            <img src={hero} alt={p.title} style={{ width: '100%', height: 'clamp(280px, 40vw, 480px)', objectFit: 'cover', display: 'block' }} />
          </div>
          {gallery.length > 1 && (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {gallery.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} style={{
                  padding: 0, border: i === activeImg ? '2px solid #B68C5A' : '1px solid var(--border)',
                  borderRadius: 8, overflow: 'hidden', cursor: 'pointer', flexShrink: 0,
                  background: 'transparent',
                }}>
                  <img src={img} alt="" style={{ width: 100, height: 70, objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 40 }}>
        <div>
          <Reveal>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32, marginTop: 0 }}>{t('property.about')}</h2>
            <p style={{ fontSize: 16, lineHeight: 1.7 }}>{p.description}</p>
          </Reveal>

          <Reveal>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32, marginTop: 40 }}>{t('property.characteristics')}</h2>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <li><strong>{t('property.area')}:</strong> {p.areaTotal} m²</li>
              <li><strong>{t('property.city')}:</strong> {p.city}</li>
              {isR && p.rooms != null && <li><strong>{t('property.rooms')}:</strong> {p.rooms}</li>}
              {isR && p.bedrooms != null && <li><strong>{t('property.bedrooms')}:</strong> {p.bedrooms}</li>}
              {isR && p.bathrooms != null && <li><strong>{t('property.bathrooms')}:</strong> {p.bathrooms}</li>}
              {isR && p.furnishing && <li><strong>{t('property.furnishing')}:</strong> {t(`furnishing.${p.furnishing}`)}</li>}
              <li><strong>{t('property.deposit')}:</strong> {formatMoney(p.deposit, p.currency)}</li>
              <li><strong>{t('property.minDuration')}:</strong> {p.minDuration} {t('property.months')}</li>
            </ul>
          </Reveal>

          <Reveal>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32, marginTop: 40 }}>{t('property.amenities')}</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {p.amenities.map(a => (
                <span key={a} style={{ padding: '8px 14px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--border)', fontSize: 13 }}>
                  {a}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32, marginTop: 40 }}>{t('property.floorPlan')}</h2>
            <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <FloorPlanViewer src={p.images[0]} alt={t('property.floorPlan')} />
              <PanoramaViewer src={p.images[0]} title={t('property.virtualTour')} />
            </div>
          </Reveal>
        </div>

        <aside className="lift" style={{
          position: 'sticky', top: 24, alignSelf: 'start',
          padding: 24, borderRadius: 16, background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}>
          <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 40, margin: 0 }}>
            {formatMoney(p.rentalPrice, p.currency)}
          </p>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 20px' }}>
            / {t(`periods.${p.rentalPeriod}`)}
          </p>

          <Link href={`/calculator?price=${p.rentalPrice}&deposit=${p.deposit}`}
            style={{
              display: 'block', padding: '14px 20px', borderRadius: 12,
              background: '#173C35', color: '#F5F0E7', textAlign: 'center',
              textDecoration: 'none', fontWeight: 600, marginBottom: 10,
            }}>
            {t('property.calculate')}
          </Link>
          <Link href={`/viewings?property=${p.id}`}
            style={{
              display: 'block', padding: '14px 20px', borderRadius: 12,
              border: '1px solid var(--border)', textAlign: 'center',
              textDecoration: 'none', fontWeight: 600, color: 'inherit', marginBottom: 10,
            }}>
            {t('property.requestViewing')}
          </Link>
          <button onClick={toggleFav} style={{
            display: 'block', width: '100%', padding: '14px 20px', borderRadius: 12,
            border: '1px solid var(--border)', background: isFav ? '#B68C5A' : 'transparent',
            color: isFav ? '#F5F0E7' : 'inherit', fontWeight: 600, cursor: 'pointer',
            marginBottom: 10, fontFamily: 'inherit',
          }}>
            {isFav ? '♥ ' + t('property.saved') : '♡ ' + t('property.save')}
          </button>
          <button onClick={addCompare} style={{
            display: 'block', width: '100%', padding: '14px 20px', borderRadius: 12,
            border: '1px solid var(--border)', background: 'transparent', color: 'inherit',
            fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', marginBottom: 10,
          }}>
            + {t('property.compare')}
          </button>
          {canEditProperty(p.ownerId) && (
            <Link href={`/owner/properties/${p.id}/edit`} style={{
              display: 'block', width: '100%', padding: '14px 20px', borderRadius: 12,
              border: '1px solid #B68C5A', color: '#B68C5A', textAlign: 'center',
              textDecoration: 'none', fontWeight: 600, marginBottom: 10,
            }}>Tahrirlash</Link>
          )}
          <div style={{ marginTop: 12 }}>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 8px' }}>{t('property.export')}:</p>
            <ExportPropertyButtons property={p} />
          </div>
        </aside>
      </div>
    </main>
  );
}
