'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/persistence/db';
import { toast } from 'sonner';
import type { Property, PropertyCategory } from '@/domain/property-schema';
import { useT } from '@/i18n/I18nProvider';
import { useAuth } from '@/auth/AuthProvider';
import { AuthGuard } from '@/components/AuthGuard';

const CATEGORIES: PropertyCategory[] = [
  'apartment','studio','private_house','courtyard_house','villa','room',
  'office','shop','retail','warehouse','commercial_building','coworking',
];
const COMMERCIAL = new Set<PropertyCategory>(['office','shop','retail','warehouse','commercial_building','coworking']);

function uid() { return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2); }

export default function NewPropertyPage() {
  return <AuthGuard requireRole="owner"><Inner /></AuthGuard>;
}

function Inner() {
  const { user } = useAuth();
  const { t } = useT();
  const router = useRouter();
  const [form, setForm] = useState({
    title: '', description: '', category: 'apartment' as PropertyCategory,
    city: 'Toshkent', region: 'Toshkent shahri', lat: 41.3111, lng: 69.2797,
    areaTotal: 60, rentalPrice: 4_000_000, deposit: 4_000_000,
    commission: 1_000_000, rooms: 2, bedrooms: 1, bathrooms: 1,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.length < 3) return toast.error(t('owner.titleShort'));
    if (form.description.length < 10) return toast.error(t('owner.descShort'));

    const isComm = COMMERCIAL.has(form.category);
    const base = {
      id: uid(), ownerId: user?.id ?? 'unknown',
      title: form.title, description: form.description,
      category: form.category, country: 'UZ' as const,
      region: form.region, city: form.city,
      latitude: form.lat, longitude: form.lng,
      locationPrecision: 'approximate' as const,
      areaTotal: form.areaTotal, rentalPrice: form.rentalPrice,
      currency: 'UZS' as const, rentalPeriod: 'monthly' as const,
      deposit: form.deposit, commission: form.commission,
      utilityEstimate: 500_000, maintenance: 0, minDuration: 1,
      availabilityDate: new Date().toISOString(),
      amenities: isComm ? ['internet','parking'] : ['wifi','furniture'],
      images: [
        `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&h=900&q=80`,
        `https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&h=900&q=80`,
        `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&h=900&q=80`,
      ],
      status: 'available' as const, isSample: false,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };

    const property: Property = isComm
      ? { ...base, kind: 'commercial', workspaces: 1, entranceType: 'street', internetInfrastructure: 'fiber' }
      : { ...base, kind: 'residential', rooms: form.rooms, bedrooms: form.bedrooms, bathrooms: form.bathrooms, furnishing: 'furnished' };

    await db.properties.add(property);
    toast.success(t('owner.publishedToast'));
    router.push(`/properties/${property.id}`);
  };

  return (
    <main style={{ padding: '32px 40px', maxWidth: 900, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>{t('owner.newTitle')}</h1>
      <form onSubmit={submit} className="animate-fade-up delay-1" style={{ display: 'grid', gap: 16, marginTop: 24 }}>
        <F label={t('owner.titleLabel')}><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} /></F>
        <F label={t('owner.descLabel')}><textarea rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={inputStyle} /></F>
        <F label={t('owner.categoryLabel')}>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as PropertyCategory })} style={inputStyle}>
            {CATEGORIES.map(c => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
          </select>
        </F>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <F label={t('owner.cityLabel')}><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} style={inputStyle} /></F>
          <F label={t('owner.regionLabel')}><input value={form.region} onChange={e => setForm({ ...form, region: e.target.value })} style={inputStyle} /></F>
          <F label={t('owner.areaLabel')}><input type="number" value={form.areaTotal} onChange={e => setForm({ ...form, areaTotal: Number(e.target.value) })} style={inputStyle} /></F>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <F label={t('owner.latLabel')}><input type="number" step="0.0001" value={form.lat} onChange={e => setForm({ ...form, lat: Number(e.target.value) })} style={inputStyle} /></F>
          <F label={t('owner.lngLabel')}><input type="number" step="0.0001" value={form.lng} onChange={e => setForm({ ...form, lng: Number(e.target.value) })} style={inputStyle} /></F>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <F label={t('owner.rentLabel')}><input type="number" value={form.rentalPrice} onChange={e => setForm({ ...form, rentalPrice: Number(e.target.value) })} style={inputStyle} /></F>
          <F label={t('owner.depositLabel')}><input type="number" value={form.deposit} onChange={e => setForm({ ...form, deposit: Number(e.target.value) })} style={inputStyle} /></F>
          <F label={t('owner.commissionLabel')}><input type="number" value={form.commission} onChange={e => setForm({ ...form, commission: Number(e.target.value) })} style={inputStyle} /></F>
        </div>
        {!COMMERCIAL.has(form.category) && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <F label={t('owner.roomsLabel')}><input type="number" value={form.rooms} onChange={e => setForm({ ...form, rooms: Number(e.target.value) })} style={inputStyle} /></F>
            <F label={t('owner.bedroomsLabel')}><input type="number" value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: Number(e.target.value) })} style={inputStyle} /></F>
            <F label={t('owner.bathroomsLabel')}><input type="number" value={form.bathrooms} onChange={e => setForm({ ...form, bathrooms: Number(e.target.value) })} style={inputStyle} /></F>
          </div>
        )}
        <button type="submit" style={{
          padding: '14px 24px', borderRadius: 12, background: '#173C35',
          color: '#F5F0E7', border: 0, fontWeight: 600, fontSize: 15, cursor: 'pointer',
        }}>
          {t('owner.publish')}
        </button>
      </form>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)',
  background: 'var(--surface)', color: 'var(--fg)', fontSize: 15, fontFamily: 'inherit', width: '100%',
};

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      <span style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</span>
      {children}
    </label>
  );
}
