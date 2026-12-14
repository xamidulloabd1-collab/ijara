'use client';
import { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { isPubliclyVisible } from '@/domain/listing-lifecycle';
import { formatMoney, calculateRentalCost } from '@/domain/pricing';
import { findConflicts } from '@/domain/viewing-engine';

interface Msg { from: 'user'|'bot'; text: string; }
type State = 'idle' | 'category' | 'region' | 'city' | 'budget' | 'results' | 'property' | 'calc_rent' | 'calc_months' | 'viewing_date';

function uid() { return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2); }

export default function BotSimulatorPage() {
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: 'bot', text: 'Salom! Men IjaraBot 🤖\n\nBuyruqlar:\n/start — boshlash\n/search — qidiruv\n/properties — barcha e’lonlar\n/saved — sevimlilar\n/calculator — kalkulyator\n/viewings — ko‘rishlar\n/help — yordam' },
  ]);
  const [input, setInput] = useState('');
  const [state, setState] = useState<State>('idle');
  const [ctx, setCtx] = useState<Record<string, any>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [msgs]);

  const say = (text: string) => setMsgs(m => [...m, { from: 'bot', text }]);
  const push = (text: string) => setMsgs(m => [...m, { from: 'user', text }]);

  const visible = properties.filter(p => isPubliclyVisible(p.status));

  const handle = async (text: string) => {
    push(text);
    const cmd = text.trim().toLowerCase();

    // Global commands
    if (cmd === '/start') { setState('idle'); return say('Xush kelibsiz! /search bilan boshlang yoki /properties ni ko‘ring.'); }
    if (cmd === '/help') return say('Buyruqlar:\n/start\n/search\n/properties\n/saved\n/calculator\n/viewings\n/settings');
    if (cmd === '/properties') {
      const list = visible.slice(0, 8);
      return say(list.length ? list.map((p, i) => `${i+1}. ${p.title}\n   ${formatMoney(p.rentalPrice, p.currency)} · ${p.city}`).join('\n\n') : 'E’lon yo‘q.');
    }
    if (cmd === '/saved') {
      const favs = await db.favorites.toArray();
      const props = visible.filter(p => favs.some(f => f.propertyId === p.id));
      return say(props.length ? props.map(p => `♥ ${p.title}\n   ${formatMoney(p.rentalPrice, p.currency)}`).join('\n\n') : 'Saqlangan e’lonlar yo‘q.');
    }
    if (cmd === '/calculator') { setState('calc_rent'); return say('Oylik ijara narxini kiriting (UZS):'); }
    if (cmd === '/viewings') {
      const vs = await db.viewings.toArray();
      return say(vs.length ? vs.map(v => `• ${v.start.slice(0,16)} — ${v.status}`).join('\n') : 'Ko‘rishlar yo‘q.');
    }
    if (cmd === '/search') {
      setState('category');
      return say('Qaysi kategoriya?\n1. apartment\n2. studio\n3. private_house\n4. villa\n5. office\n6. shop\n7. warehouse\n\nRaqamni kiriting yoki "any" yozing:');
    }
    if (cmd === '/settings') return say('Til: uz · Theme: light');

    // State machine
    if (state === 'category') {
      const map: Record<string, string> = { '1':'apartment','2':'studio','3':'private_house','4':'villa','5':'office','6':'shop','7':'warehouse' };
      setCtx(c => ({ ...c, category: map[text.trim()] || null }));
      setState('region');
      return say('Qaysi viloyat? (yoki "any"):');
    }
    if (state === 'region') {
      setCtx(c => ({ ...c, region: text.trim().toLowerCase() === 'any' ? null : text.trim() }));
      setState('budget');
      return say('Maksimal narx (UZS)? Masalan 10000000:');
    }
    if (state === 'budget') {
      const max = Number(text.replace(/[^0-9]/g, '')) || 20_000_000;
      const cat = ctx.category;
      const region = ctx.region;
      let list = visible.filter(p => p.rentalPrice <= max);
      if (cat) list = list.filter(p => p.category === cat);
      if (region) list = list.filter(p => p.region.toLowerCase().includes(region) || p.city.toLowerCase().includes(region));
      setCtx({ ...ctx, max, results: list.slice(0, 5).map(p => p.id) });
      setState('results');
      if (list.length === 0) return say('Hech narsa topilmadi. /search qaytadan.');
      return say(`Topildi: ${list.length} ta.\n\n` + list.slice(0, 5).map((p, i) => `${i+1}. ${p.title}\n   ${formatMoney(p.rentalPrice, p.currency)} · ${p.city}`).join('\n\n') + '\n\nRaqamni tanlang yoki /search qiling:');
    }
    if (state === 'results') {
      const idx = Number(text.trim()) - 1;
      const results: string[] = ctx.results || [];
      if (idx >= 0 && idx < results.length) {
        const p = properties.find(x => x.id === results[idx]);
        if (!p) return say('Topilmadi.');
        setCtx({ ...ctx, current: p.id });
        setState('property');
        return say(`${p.title}\n\n${formatMoney(p.rentalPrice, p.currency)}/${p.rentalPeriod}\n${p.city}${p.district ? ', ' + p.district : ''}\n${p.areaTotal} m²\n\n/save — saqlash\n/calc — kalkulyator\n/book — ko‘rish so‘rash\n/back — orqaga`);
      }
    }
    if (state === 'property') {
      const p = properties.find(x => x.id === ctx.current);
      if (!p) return say('Xato.');
      if (cmd === '/save') {
        const exists = await db.favorites.where('propertyId').equals(p.id).first();
        if (!exists) await db.favorites.add({ id: uid(), propertyId: p.id });
        return say('Saqlandi ♥');
      }
      if (cmd === '/calc') { setState('calc_rent'); return say('Oylik ijara narxini kiriting (UZS):'); }
      if (cmd === '/book') { setState('viewing_date'); return say('Qaysi sana? (YYYY-MM-DD formatida):'); }
      if (cmd === '/back') { setState('results'); return say('Orqaga. Raqamni tanlang:'); }
    }
    if (state === 'calc_rent') {
      const rent = Number(text.replace(/[^0-9]/g, ''));
      if (!rent) return say('Raqam kiriting.');
      setCtx({ ...ctx, calcRent: rent });
      setState('calc_months');
      return say('Necha oy? Masalan 6:');
    }
    if (state === 'calc_months') {
      const months = Number(text.replace(/[^0-9]/g, '')) || 6;
      const r = calculateRentalCost({ monthlyRent: ctx.calcRent, durationMonths: months });
      setState('idle');
      return say(`Hisob:\n\nUmumiy ijara: ${formatMoney(r.totalRent.toNumber())}\nBoshlang‘ich pul: ${formatMoney(r.initialMoveInCash.toNumber())}\nUmumiy oqim: ${formatMoney(r.totalCashOutflow.toNumber())}\n\n/calculator qayta`);
    }
    if (state === 'viewing_date') {
      const p = properties.find(x => x.id === ctx.current);
      if (!p) return say('Xato.');
      const date = text.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return say('Format: YYYY-MM-DD');
      const candidate = {
        id: uid(), propertyId: p.id, ownerId: p.ownerId, tenantId: 'bot-tenant',
        start: `${date}T10:00:00+05:00`, end: `${date}T11:00:00+05:00`,
        timezone: 'Asia/Tashkent', type: 'in_person' as const,
        status: 'requested' as const, message: 'Requested via Telegram simulator',
      };
      const existing = await db.viewings.toArray();
      const conflicts = findConflicts(candidate, existing as any);
      if (conflicts.length > 0) { setState('idle'); return say('Bu vaqt band. Boshqa sana kiriting yoki /search.'); }
      await db.viewings.add(candidate);
      setState('idle');
      return say(`✓ Ko‘rish so‘rovi yaratildi: ${date} 10:00–11:00\n\nBu mahalliy simulyatsiya.`);
    }

    return say('Tushunmadim. /help yozing.');
  };

  return (
    <main style={{ padding: '32px 40px', maxWidth: 560, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 32, margin: 0 }}>Telegram Simulator</h1>
        <button onClick={() => { setMsgs([{ from: 'bot', text: 'Sessiya tozalandi. /start' }]); setState('idle'); setCtx({}); }}
          style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--fg)', cursor: 'pointer', fontSize: 12 }}>
          Reset
        </button>
      </div>
      <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
        Local simulation — not connected to real Telegram API
      </p>

      <div style={{ border: '1px solid var(--border)', borderRadius: 16, height: 600, display: 'flex', flexDirection: 'column', background: 'var(--surface)' }}>
        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'grid', gap: 8, alignContent: 'start' }}>
          {msgs.map((m, i) => (
            <div key={i} style={{
              padding: '10px 14px', borderRadius: 12, maxWidth: '80%',
              background: m.from === 'user' ? '#173C35' : 'var(--bg)',
              color: m.from === 'user' ? '#F5F0E7' : 'var(--fg)',
              whiteSpace: 'pre-line', fontSize: 14,
              justifySelf: m.from === 'user' ? 'end' : 'start',
            }}>{m.text}</div>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); if (!input.trim()) return; handle(input); setInput(''); }}
          style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid var(--border)' }}>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Buyruq yoki javob…"
            style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)', fontSize: 14 }} />
          <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, background: '#173C35', color: '#F5F0E7', border: 0, fontWeight: 600, cursor: 'pointer' }}>
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
