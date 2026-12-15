'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ViewingRow } from '@/persistence/db';
import { findConflicts } from '@/domain/viewing-engine';
import { toast } from 'sonner';
import { notifyViewingRequested, notifyViewingConfirmed } from '@/lib/notifications';
import { useT } from '@/i18n/I18nProvider';

function uid() { return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2); }

export default function ViewingsPage() {
  return (
    <main style={{ padding: '24px 16px', maxWidth: 1200, margin: '0 auto' }}>
      <Suspense fallback={<p>Loading…</p>}>
        <ViewingsInner />
      </Suspense>
    </main>
  );
}

function ViewingsInner() {
  const { t } = useT();
  const sp = useSearchParams();
  const initialProperty = sp.get('property') ?? '';
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const viewings = useLiveQuery(() => db.viewings.toArray(), []) ?? [];
  const [propertyId, setPropertyId] = useState(initialProperty);
  const [date, setDate] = useState('');
  const [start, setStart] = useState('10:00');
  const [end, setEnd] = useState('11:00');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!initialProperty && properties.length > 0) setPropertyId(properties[0].id);
  }, [initialProperty, properties]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId || !date) return toast.error(t('viewings.selectProp'));
    const property = properties.find(p => p.id === propertyId);
    if (!property) return;

    const candidate: ViewingRow = {
      id: uid(), propertyId: property.id, ownerId: property.ownerId,
      tenantId: 'local-tenant',
      start: `${date}T${start}:00+05:00`, end: `${date}T${end}:00+05:00`,
      timezone: 'Asia/Tashkent', type: 'in_person', status: 'requested', message,
    };
    const conflicts = findConflicts(candidate, viewings as any);
    if (conflicts.length > 0) { toast.error(t('viewings.conflict')); return; }
    await db.viewings.add(candidate);
    await notifyViewingRequested(property.title, `${date} ${start}–${end}`);
    toast.success(t('viewings.requested'));
    setMessage('');
  };

  const confirm = async (v: ViewingRow) => {
    const candidate = { ...v, status: 'confirmed' as const };
    const conflicts = findConflicts(candidate, viewings.filter(x => x.id !== v.id) as any);
    if (conflicts.length > 0) { toast.error(t('viewings.conflict')); return; }
    await db.viewings.update(v.id, { status: 'confirmed' });
    const prop = properties.find(p => p.id === v.propertyId);
    await notifyViewingConfirmed(prop?.title ?? 'Property', v.start);
    toast.success(t('viewings.confirmed'));
  };

  const cancel = async (id: string) => {
    await db.viewings.update(id, { status: 'cancelled' });
    toast.success(t('viewings.cancelled'));
  };

  return (
    <>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, marginBottom: 24 }}>
        {t('viewings.title')}
      </h1>
      <form onSubmit={submit} className="animate-fade-up delay-1" style={{
        padding: 24, borderRadius: 16, background: 'var(--surface)',
        border: '1px solid var(--border)', marginBottom: 32,
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, alignItems: 'end',
      }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('viewings.property')}</span>
          <select value={propertyId} onChange={e => setPropertyId(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)' }}>
            {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('viewings.date')}</span>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('viewings.start')}</span>
          <input type="time" value={start} onChange={e => setStart(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('viewings.end')}</span>
          <input type="time" value={end} onChange={e => setEnd(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
        </label>
        <button type="submit" style={{
          padding: '10px 20px', borderRadius: 10, background: '#173C35', color: '#F5F0E7',
          border: 0, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
        }}>
          {t('viewings.request')}
        </button>
      </form>

      <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28 }}>{t('viewings.existing')}</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        {viewings.length === 0 && <p style={{ color: 'var(--muted)' }}>{t('viewings.empty')}</p>}
        {viewings.map(v => {
          const prop = properties.find(p => p.id === v.propertyId);
          const statusLabel = t(`viewings.status${v.status.charAt(0).toUpperCase() + v.status.slice(1)}`);
          return (
            <div key={v.id} style={{
              padding: 16, borderRadius: 12, background: 'var(--surface)',
              border: '1px solid var(--border)', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center', gap: 12,
            }}>
              <div>
                <strong>{prop?.title ?? t('viewings.unknown')}</strong>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {v.start} → {v.end} · {statusLabel}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {v.status === 'requested' && (
                  <button onClick={() => confirm(v)} style={{
                    padding: '8px 14px', borderRadius: 8, background: '#173C35',
                    color: '#F5F0E7', border: 0, fontWeight: 600, cursor: 'pointer', fontSize: 13,
                  }}>{t('viewings.confirm')}</button>
                )}
                {v.status !== 'cancelled' && v.status !== 'completed' && (
                  <button onClick={() => cancel(v.id)} style={{
                    padding: '8px 14px', borderRadius: 8, background: 'transparent',
                    color: '#c0392b', border: '1px solid #c0392b', fontWeight: 600, cursor: 'pointer', fontSize: 13,
                  }}>{t('viewings.cancel')}</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
