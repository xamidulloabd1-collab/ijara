'use client';
import { useState, useMemo, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { useT } from '@/i18n/I18nProvider';

const BLOCKED_KEY = 'ijarabot:blocked-dates';

export default function CalendarPage() {
  const { t } = useT();
  const [blocked, setBlocked] = useState<string[]>([]);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedProperty, setSelectedProperty] = useState('');

  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const viewings = useLiveQuery(() => db.viewings.toArray(), []) ?? [];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BLOCKED_KEY);
      if (raw) setBlocked(JSON.parse(raw));
    } catch {}
  }, []);

  const toggle = (d: string) => {
    setBlocked(prev => {
      const next = prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d];
      try { localStorage.setItem(BLOCKED_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const days = useMemo(() => {
    const first = new Date(month.year, month.month, 1);
    const last = new Date(month.year, month.month + 1, 0);
    const startDay = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const arr: (number | null)[] = Array(startDay).fill(null);
    for (let d = 1; d <= last.getDate(); d++) arr.push(d);
    return arr;
  }, [month]);

  const pad = (n: number) => String(n).padStart(2, '0');
  const dateStr = (day: number) => `${month.year}-${pad(month.month + 1)}-${pad(day)}`;
  const viewingsOnDay = (day: number) => {
    const ds = dateStr(day);
    return viewings.filter(v => v.start.startsWith(ds) && (!selectedProperty || v.propertyId === selectedProperty));
  };

  return (
    <main style={{ padding: '24px 16px', maxWidth: 1200, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>
        {t('calendar.title')}
      </h1>

      <div className="animate-fade-up delay-1" style={{ display: 'flex', gap: 16, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => setMonth(m => m.month === 0 ? { year: m.year - 1, month: 11 } : { year: m.year, month: m.month - 1 })} style={navBtn}>
          {t('calendar.prev')}
        </button>
        <strong style={{ fontFamily: 'var(--font-editorial)', fontSize: 24 }}>
          {new Date(month.year, month.month, 1).toLocaleString('en', { month: 'long', year: 'numeric' })}
        </strong>
        <button onClick={() => setMonth(m => m.month === 11 ? { year: m.year + 1, month: 0 } : { year: m.year, month: m.month + 1 })} style={navBtn}>
          {t('calendar.next')}
        </button>
        <select value={selectedProperty} onChange={e => setSelectedProperty(e.target.value)}
          style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)', marginLeft: 'auto' }}>
          <option value="">{t('calendar.allProperties')}</option>
          {properties.slice(0, 40).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 8 }}>
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--muted)', padding: 8 }}>{d}</div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
        {days.map((day, i) => {
          if (day === null) return <div key={i} />;
          const ds = dateStr(day);
          const isBlocked = blocked.includes(ds);
          const dayViewings = viewingsOnDay(day);
          const hasConfirmed = dayViewings.some(v => v.status === 'confirmed');
          return (
            <button key={day} onClick={() => toggle(ds)}
              style={{
                aspectRatio: '1', padding: 8, borderRadius: 8,
                border: hasConfirmed ? '2px solid #173C35' : '1px solid var(--border)',
                background: isBlocked ? '#c0392b' : hasConfirmed ? '#D6E0D7' : 'var(--surface)',
                color: isBlocked ? '#F5F0E7' : 'var(--fg)',
                cursor: 'pointer', display: 'flex', flexDirection: 'column',
                alignItems: 'flex-start', justifyContent: 'space-between',
                fontFamily: 'inherit', fontSize: 13, textAlign: 'left',
                transition: 'transform 0.15s',
              }}>
              <span style={{ fontWeight: 600 }}>{day}</span>
              {dayViewings.length > 0 && (
                <span style={{ fontSize: 10, color: isBlocked ? '#F5F0E7' : 'var(--muted)' }}>
                  {dayViewings.length} {dayViewings.length > 1 ? t('calendar.viewings') : t('calendar.viewing')}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 24, display: 'flex', gap: 16, fontSize: 13 }}>
        <Legend color="#c0392b" label={`${t('calendar.blocked')} (${blocked.length})`} />
        <Legend color="#D6E0D7" label={t('calendar.confirmed')} />
        <Legend color="var(--surface)" label={t('calendar.available')} />
      </div>
      <p style={{ marginTop: 16, fontSize: 13, color: 'var(--muted)' }}>{t('calendar.clickHint')}</p>
    </main>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 14, height: 14, borderRadius: 3, background: color, border: '1px solid var(--border)' }} />
      {label}
    </span>
  );
}

const navBtn: React.CSSProperties = {
  padding: '10px 18px', borderRadius: 8, border: '1px solid var(--border)',
  background: 'var(--surface)', color: 'var(--fg)', cursor: 'pointer',
  fontWeight: 600, fontFamily: 'inherit',
};
