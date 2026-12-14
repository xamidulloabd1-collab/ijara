'use client';
import { use } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/persistence/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/AuthGuard';
import { useAuth } from '@/auth/AuthProvider';

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  return <AuthGuard requireRole="owner"><Inner params={params} /></AuthGuard>;
}

function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const p = useLiveQuery(() => db.properties.get(id), [id]);
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    if (p) {
      setForm({
        title: p.title, description: p.description,
        rentalPrice: p.rentalPrice, deposit: p.deposit,
        commission: p.commission, areaTotal: p.areaTotal,
        status: p.status,
      });
    }
  }, [p]);

  if (!p) return <main style={{ padding: 40 }}>Yuklanmoqda…</main>;
  if (p.ownerId !== user?.id && user?.role !== 'admin') {
    return <main style={{ padding: 40 }}>Bu e’lon sizga tegishli emas.</main>;
  }
  if (!form) return <main style={{ padding: 40 }}>Yuklanmoqda…</main>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.properties.update(id, {
      title: form.title, description: form.description,
      rentalPrice: Number(form.rentalPrice),
      deposit: Number(form.deposit),
      commission: Number(form.commission),
      areaTotal: Number(form.areaTotal),
      status: form.status,
      updatedAt: new Date().toISOString(),
    });
    toast.success('Saqlandi');
    router.push(`/properties/${id}`);
  };

  const input: React.CSSProperties = {
    padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)',
    background: 'var(--surface)', color: 'var(--fg)', fontSize: 15, width: '100%', fontFamily: 'inherit',
  };

  return (
    <main style={{ padding: '32px 40px', maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>E’lonni tahrirlash</h1>
      <form onSubmit={submit} style={{ display: 'grid', gap: 16, marginTop: 24 }}>
        <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Sarlavha</span>
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={input} /></label>
        <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Tavsif</span>
          <textarea rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={input} /></label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
          <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Ijara</span>
            <input type="number" value={form.rentalPrice} onChange={e => setForm({ ...form, rentalPrice: e.target.value })} style={input} /></label>
          <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Depozit</span>
            <input type="number" value={form.deposit} onChange={e => setForm({ ...form, deposit: e.target.value })} style={input} /></label>
          <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Komissiya</span>
            <input type="number" value={form.commission} onChange={e => setForm({ ...form, commission: e.target.value })} style={input} /></label>
          <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Maydon</span>
            <input type="number" value={form.areaTotal} onChange={e => setForm({ ...form, areaTotal: e.target.value })} style={input} /></label>
        </div>
        <label><span style={{ fontSize: 13, color: 'var(--muted)' }}>Holat</span>
          <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={input}>
            <option value="draft">Qoralama</option>
            <option value="published">E’lon qilingan</option>
            <option value="available">Mavjud</option>
            <option value="reserved">Band qilingan</option>
            <option value="rented">Ijaraga berilgan</option>
            <option value="paused">To‘xtatilgan</option>
            <option value="archived">Arxivlangan</option>
          </select>
        </label>
        <button type="submit" style={{
          padding: '14px 24px', borderRadius: 12, background: '#173C35',
          color: '#F5F0E7', border: 0, fontWeight: 600, cursor: 'pointer',
        }}>Saqlash</button>
      </form>
    </main>
  );
}
