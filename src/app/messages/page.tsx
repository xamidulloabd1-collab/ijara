'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/db';
import { useState } from 'react';
import { toast } from 'sonner';
import { useT } from '@/i18n/I18nProvider';

function uid() { return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2); }

export default function MessagesPage() {
  const { t } = useT();
  const properties = useLiveQuery(() => db.properties.toArray(), []) ?? [];
  const conversations = useLiveQuery(() => db.conversations.toArray(), []) ?? [];
  const messages = useLiveQuery(() => db.messages.toArray(), []) ?? [];
  const [active, setActive] = useState<string | null>(null);
  const [body, setBody] = useState('');

  const activeMsgs = messages.filter(m => m.conversationId === active).sort((a, b) => a.at.localeCompare(b.at));

  const startConversation = async (propertyId: string) => {
    const prop = properties.find(p => p.id === propertyId);
    if (!prop) return;
    const conv = {
      id: uid(), propertyId, tenantId: 'local-tenant', ownerId: prop.ownerId,
      archived: false, createdAt: new Date().toISOString(),
    };
    await db.conversations.add(conv);
    setActive(conv.id);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() || !active) return;
    const conv = conversations.find(c => c.id === active);
    if (!conv) return;
    await db.messages.add({
      id: uid(), conversationId: active, propertyId: conv.propertyId,
      from: 'tenant', body: body.trim(), at: new Date().toISOString(), read: false,
    });
    setBody('');
    toast.success(t('messages.sent'));
    setTimeout(async () => {
      await db.messages.add({
        id: uid(), conversationId: active, propertyId: conv.propertyId,
        from: 'owner', body: t('messages.autoReply'),
        at: new Date().toISOString(), read: false,
      });
    }, 800);
  };

  return (
    <main style={{ padding: '24px 16px', maxWidth: 1200, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48, marginBottom: 8 }}>{t('messages.title')}</h1>
      <p className="animate-fade-up delay-1" style={{ color: 'var(--muted)', marginBottom: 24 }}>{t('messages.subtitle')}</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, minHeight: 500 }}>
        <aside style={{ border: '1px solid var(--border)', borderRadius: 16, background: 'var(--surface)', padding: 12, overflowY: 'auto' }}>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--muted)', margin: '0 0 8px' }}>{t('messages.conversations')}</h3>
          {conversations.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>{t('messages.empty')}</p>}
          {conversations.map(c => {
            const prop = properties.find(p => p.id === c.propertyId);
            return (
              <button key={c.id} onClick={() => setActive(c.id)} style={{
                width: '100%', textAlign: 'left', padding: 12, marginBottom: 6,
                borderRadius: 10, border: active === c.id ? '2px solid #B68C5A' : '1px solid var(--border)',
                background: 'var(--bg)', cursor: 'pointer', color: 'inherit', fontFamily: 'inherit',
              }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{prop?.title ?? t('messages.unknown')}</p>
                <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--muted)' }}>
                  {new Date(c.createdAt).toLocaleString()}
                </p>
              </button>
            );
          })}

          <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--muted)', margin: '20px 0 8px' }}>{t('messages.startNew')}</h3>
          {properties.slice(0, 5).map(p => (
            <button key={p.id} onClick={() => startConversation(p.id)} style={{
              width: '100%', textAlign: 'left', padding: 10, marginBottom: 4,
              borderRadius: 8, border: '1px solid var(--border)', background: 'transparent',
              cursor: 'pointer', fontSize: 12, color: 'inherit', fontFamily: 'inherit',
            }}>
              + {p.title}
            </button>
          ))}
        </aside>

        <section style={{ border: '1px solid var(--border)', borderRadius: 16, background: 'var(--surface)', display: 'flex', flexDirection: 'column' }}>
          {!active ? (
            <div style={{ flex: 1, display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
              {t('messages.select')}
            </div>
          ) : (
            <>
              <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'grid', gap: 8, alignContent: 'start' }}>
                {activeMsgs.map(m => (
                  <div key={m.id} style={{
                    padding: '10px 14px', borderRadius: 12, maxWidth: '75%',
                    background: m.from === 'tenant' ? '#173C35' : 'var(--bg)',
                    color: m.from === 'tenant' ? '#F5F0E7' : 'var(--fg)',
                    justifySelf: m.from === 'tenant' ? 'end' : 'start', fontSize: 14,
                    animation: 'fadeInUp 0.3s ease both',
                  }}>{m.body}</div>
                ))}
              </div>
              <form onSubmit={send} style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid var(--border)' }}>
                <input value={body} onChange={e => setBody(e.target.value)} placeholder={t('messages.typePh')}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
                <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, background: '#173C35', color: '#F5F0E7', border: 0, fontWeight: 600, cursor: 'pointer' }}>
                  {t('actions.send')}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
