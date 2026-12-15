'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { signIn } from '@/auth/service';
import { useAuth } from '@/auth/AuthProvider';

export default function SignInPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await signIn(form);
    setBusy(false);
    if (!r.ok) return toast.error(r.error ?? 'Xatolik');
    await refresh();
    toast.success('Xush kelibsiz!');
    router.push(r.user?.role === 'owner' ? '/owner' : '/discover');
  };

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="animate-fade-up" style={{
        width: '100%', maxWidth: 420, padding: 24, borderRadius: 20,
        background: 'var(--surface)', border: '1px solid var(--border)',
        boxShadow: '0 24px 60px -20px rgba(23,60,53,0.25)',
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 24 }}>
          <img src="/icons/logo.svg" width={36} height={36} alt="" />
          <span style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, color: 'var(--fg)' }}>ijara.</span>
        </Link>

        <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 36, margin: 0 }}>Kirish</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 14 }}>Hisobingizga kiring</p>

        <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
          <Field label="Email">
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} required />
          </Field>
          <Field label="Parol">
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={inputStyle} required />
          </Field>
          <button type="submit" disabled={busy} style={{
            padding: '14px 20px', borderRadius: 12, background: '#173C35',
            color: '#F5F0E7', border: 0, fontWeight: 600, fontSize: 15,
            cursor: 'pointer', opacity: busy ? 0.5 : 1, marginTop: 8,
          }}>
            {busy ? 'Kirilmoqda…' : 'Kirish'}
          </button>
        </form>

        <p style={{ marginTop: 20, fontSize: 13, color: 'var(--muted)', textAlign: 'center' }}>
          Hisobingiz yo‘qmi? <Link href="/auth/sign-up" style={{ color: '#B68C5A', fontWeight: 600 }}>Ro‘yxatdan o‘tish</Link>
        </p>
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border)',
  background: 'var(--bg)', color: 'var(--fg)', fontSize: 14, fontFamily: 'inherit', width: '100%',
};
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      <span style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</span>
      {children}
    </label>
  );
}
