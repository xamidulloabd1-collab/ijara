'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { buildSearchIndex, search } from '@/domain/search';
import { isPubliclyVisible } from '@/domain/listing-lifecycle';
import { formatMoney } from '@/domain/pricing';
import { ALL_REGIONS, CITIES_BY_REGION } from '@/design/real-locations';
import type { Property } from '@/domain/property-schema';
import { seedRealWorkspace } from '@/persistence/real-seed';
import { SaveSearchButton } from './SaveSearchButton';
import { useT } from '@/i18n/I18nProvider';
import { Reveal } from '@/components/Reveal';

export default function DiscoverPage() {
  const { t, tObject } = useT();
  useEffect(() => { seedRealWorkspace().catch(console.error); }, []);
  const all = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const [q, setQ] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(30_000_000);
  const [category, setCategory] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState<'newest'|'price_asc'|'price_desc'|'area_desc'>('newest');
  const [filtersOpen, setFiltersOpen] = useState(true);

  const visible = useMemo(() => all.filter(p => isPubliclyVisible(p.status)), [all]);
  const fuse = useMemo(() => buildSearchIndex(visible), [visible]);

  const filtered = useMemo(() => {
    let list = q.trim() ? search(q, fuse) : visible;
    if (category) list = list.filter(p => p.category === category);
    if (region) list = list.filter(p => p.region === region);
    if (city) list = list.filter(p => p.city === city);
    list = list.filter(p => p.rentalPrice <= maxPrice);
    if (sort === 'price_asc') list = [...list].sort((a, b) => a.rentalPrice - b.rentalPrice);
    if (sort === 'price_desc') list = [...list].sort((a, b) => b.rentalPrice - a.rentalPrice);
    if (sort === 'area_desc') list = [...list].sort((a, b) => b.areaTotal - a.areaTotal);
    if (sort === 'newest') list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list;
  }, [q, fuse, visible, category, region, city, maxPrice, sort]);

  const cities = region ? CITIES_BY_REGION[region] ?? [] : [];
  const categoriesMap = tObject('categories');

  return (
    <main className="container" style={{ paddingTop: 32, paddingBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <img src="/icons/logo-compact.svg" width={32} height={32} alt="" />
          <span style={{ fontFamily: 'var(--font-editorial)', fontSize: 22, color: 'var(--fg)' }}>{t('brand')}</span>
        </Link>
        <Link href="/map" style={{ padding: '10px 20px', borderRadius: 999, border: '1px solid var(--border)', textDecoration: 'none', color: 'inherit', fontSize: 14 }}>
          {t('discover.mapView')}
        </Link>
      </div>

      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, marginBottom: 24 }}>
        {t('discover.title')}
      </h1>

      {/* Filters */}
      <div className="animate-fade-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 12 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('discover.searchPh')}
          style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 15, color: 'var(--fg)', minWidth: 0 }} />
        <select value={category} onChange={e => setCategory(e.target.value)}
          style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 15, color: 'var(--fg)', minWidth: 0 }}>
          <option value="">{t('discover.allCategories')}</option>
          {Object.entries(categoriesMap).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={region} onChange={e => { setRegion(e.target.value); setCity(''); }}
          style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 15, color: 'var(--fg)', minWidth: 0 }}>
          <option value="">{t('discover.allRegions')}</option>
          {ALL_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={city} onChange={e => setCity(e.target.value)} disabled={!region}
          style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 15, color: 'var(--fg)', opacity: region ? 1 : 0.5, minWidth: 0 }}>
          <option value="">{t('discover.allCities')}</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="animate-fade-up delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 32 }}>
        <label style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 14 }}>
          {t('discover.maxPrice')}: <strong>{formatMoney(maxPrice)}</strong>
          <input type="range" min={1_000_000} max={30_000_000} step={500_000} value={maxPrice}
            onChange={e => setMaxPrice(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
        </label>
        <select value={sort} onChange={e => setSort(e.target.value as any)}
          style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 15, color: 'var(--fg)', minWidth: 0 }}>
          <option value="newest">{t('discover.sortNewest')}</option>
          <option value="price_asc">{t('discover.sortPriceAsc')}</option>
          <option value="price_desc">{t('discover.sortPriceDesc')}</option>
          <option value="area_desc">{t('discover.sortAreaDesc')}</option>
        </select>
        <button onClick={() => { setQ(''); setCategory(''); setRegion(''); setCity(''); setMaxPrice(30_000_000); }}
          style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid var(--border)', background: 'transparent', fontSize: 15, color: 'var(--fg)', cursor: 'pointer' }}>
          {t('discover.clear')}
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
          {filtered.length} / {visible.length} {t('discover.found')}
        </p>
        <SaveSearchButton query={q} filters={{ category, region, city, maxPrice, sort }} />
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 16 }}>
          <p style={{ fontSize: 18, color: 'var(--muted)' }}>{t('discover.empty')}</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {filtered.slice(0, 60).map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i * 30, 300)}>
              <PropertyCard p={p} />
            </Reveal>
          ))}
        </div>
      )}
    </main>
  );
}

function PropertyCard({ p }: { p: Property }) {
  const { t } = useT();
  const coverImg = p.images[0];
  return (
    <Link href={`/properties/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <article className="lift" style={{
        background: 'var(--surface)', borderRadius: 16, overflow: 'hidden',
        border: '1px solid var(--border)',
      }}>
        <div style={{ aspectRatio: '4/3', overflow: 'hidden', background: '#D6E0D7' }}>
          <img src={coverImg} alt={p.title} className="image-zoom"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
        </div>
        <div style={{ padding: 18 }}>
          <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 24, margin: 0 }}>
            {formatMoney(p.rentalPrice, p.currency)}
            <span style={{ fontSize: 13, fontFamily: 'var(--font-interface)', color: 'var(--muted)', marginLeft: 6 }}>
              / {t(`periods.${p.rentalPeriod}`)}
            </span>
          </p>
          <h3 style={{ fontSize: 15, margin: '6px 0', fontWeight: 600 }}>{p.title}</h3>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
            {p.city}{p.district ? ', ' + p.district : ''} · {p.areaTotal} m²
          </p>
        </div>
      </article>
    </Link>
  );
}
