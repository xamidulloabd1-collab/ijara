'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { signUp } from '@/auth/service';
import { useAuth } from '@/auth/AuthProvider';
import type { UserRole } from '@/persistence/db';

export default function SignUpPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    email: '', name: '', password: '', password2: '',
    role: 'tenant' as UserRole, phone: '', language: 'uz' as 'uz' | 'ru' | 'en',
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.password2) return toast.error('Parollar mos kelmadi');
    setBusy(true);
    const r = await signUp({
      email: form.email, name: form.name, password: form.password,
      role: form.role, phone: form.phone || undefined, language: form.language,
    });
    setBusy(false);
    if (!r.ok) return toast.error(r.error ?? 'Xatolik');
    await refresh();
    toast.success('Ro‘yxatdan o‘tdingiz!');
    router.push(form.role === 'owner' ? '/owner' : '/discover');
  };

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="animate-fade-up" style={{
        width: '100%', maxWidth: 480, padding: 24, borderRadius: 20,
        background: 'var(--surface)', border: '1px solid var(--border)',
        boxShadow: '0 24px 60px -20px rgba(23,60,53,0.25)',
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 24 }}>
          <img src="/icons/logo.svg" width={36} height={36} alt="" />
          <span style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, color: 'var(--fg)' }}>ijara.</span>
        </Link>

        <h1 style={{ fontFamily: 'var(--font-editorial)', fontSize: 36, margin: 0 }}>Ro‘yxatdan o‘tish</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 14 }}>
          Hisob yarating — e’lon joylashtirish va shaxsiy kabinet uchun
        </p>

        <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
          <Field label="To‘liq ism">
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} placeholder="Ism Familiya" required />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} placeholder="email@example.com" required />
          </Field>
          <Field label="Telefon (ixtiyoriy)">
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} style={inputStyle} placeholder="+998 90 123 45 67" />
          </Field>

          <Field label="Parol">
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={inputStyle} placeholder="Kamida 8 belgi, katta+kichik+raqam" required />
          </Field>
          <Field label="Parolni tasdiqlang">
            <input type="password" value={form.password2} onChange={e => setForm({ ...form, password2: e.target.value })} style={inputStyle} required />
          </Field>

          <Field label="Rol">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(['tenant', 'owner'] as UserRole[]).map(r => (
                <button type="button" key={r} onClick={() => setForm({ ...form, role: r })}
                  style={{
                    padding: '12px 16px', borderRadius: 10,
                    border: form.role === r ? '2px solid #B68C5A' : '1px solid var(--border)',
                    background: form.role === r ? 'var(--bg)' : 'transparent',
                    color: 'var(--fg)', fontWeight: 600, cursor: 'pointer',
                    fontFamily: 'inherit', fontSize: 14,
                  }}>
                  {r === 'tenant' ? 'Ijarachi (izlayman)' : 'Mulk egasi (e’lon beraman)'}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Til">
            <select value={form.language} onChange={e => setForm({ ...form, language: e.target.value as any })} style={inputStyle}>
              <option value="uz">O‘zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </Field>

          <button type="submit" disabled={busy} style={{
            padding: '14px 20px', borderRadius: 12, background: '#173C35',
            color: '#F5F0E7', border: 0, fontWeight: 600, fontSize: 15,
            cursor: 'pointer', opacity: busy ? 0.5 : 1, marginTop: 8,
          }}>
            {busy ? 'Yaratilmoqda…' : 'Ro‘yxatdan o‘tish'}
          </button>
        </form>

        <p style={{ marginTop: 20, fontSize: 13, color: 'var(--muted)', textAlign: 'center' }}>
          Hisobingiz bormi? <Link href="/auth/sign-in" style={{ color: '#B68C5A', fontWeight: 600 }}>Kirish</Link>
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
