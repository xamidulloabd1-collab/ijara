'use client';
import { db } from '@/persistence/db';
import { toast } from 'sonner';
import { useState } from 'react';

export function SaveSearchButton({ query, filters }: { query: string; filters: Record<string, any> }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) return toast.error('Enter a name');
    setSaving(true);
    try {
      await db.savedSearches.add({
        id: globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
        name: name.trim(), query, filters,
      });
      toast.success('Search saved');
      setName('');
    } catch (e: any) { toast.error(e.message); }
    setSaving(false);
  };

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Save search as…"
        style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg)', fontSize: 13, width: 180 }} />
      <button onClick={save} disabled={saving} style={{
        padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border)',
        background: 'var(--surface)', color: 'var(--fg)', cursor: 'pointer', fontSize: 13, fontWeight: 600,
      }}>
        Save
      </button>
    </div>
  );
}
