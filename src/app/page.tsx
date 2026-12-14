'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, MapPin, Home, Wallet } from 'lucide-react';
import { seedRealWorkspace } from '@/persistence/real-seed';
import { ThemeToggle } from '@/components/ThemeToggle';
import { UserMenu } from '@/components/UserMenu';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Reveal } from '@/components/Reveal';
import { useT } from '@/i18n/I18nProvider';

export default function LandingPage() {
  const { t } = useT();
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [budget, setBudget] = useState('');

  useEffect(() => { seedRealWorkspace().catch(console.error); }, []);

  return (
    <main style={{ background: 'var(--bg)', minHeight: '100vh', fontFamily: 'var(--font-interface)' }}>
      {/* Nav */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        padding: '20px 40px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        background: 'color-mix(in srgb, var(--bg) 92%, transparent)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src="/icons/logo.svg" width={36} height={36} alt="IjaraBot" />
          <span style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, fontWeight: 600, color: 'var(--fg)', letterSpacing: '-0.02em' }}>
            {t('brand')}
          </span>
        </Link>
        <div style={{ display: 'flex', gap: 24, fontSize: 14, fontWeight: 500 }}>
          <Link href="/discover" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.discover')}</Link>
          <Link href="/map" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.map')}</Link>
          <Link href="/saved" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.saved')}</Link>
          <Link href="/compare" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.compare')}</Link>
          <Link href="/messages" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.messages')}</Link>
          <Link href="/owner" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.owners')}</Link>
          <Link href="/bot-simulator" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.telegram')}</Link>
          <Link href="/settings" style={{ textDecoration: 'none', color: 'inherit' }}>{t('nav.settings')}</Link>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <LanguageSwitcher />
          <ThemeToggle />
          <ModeSwitcher />
          <UserMenu />
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '80px 40px 60px', maxWidth: 1440, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div className="animate-fade-up">
            <p style={{ textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: 12, color: '#B68C5A', marginBottom: 24 }}>
              {t('hero.eyebrow')}
            </p>
            <h1 style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(48px, 7vw, 96px)',
              lineHeight: 0.95, fontWeight: 500,
              margin: 0, letterSpacing: '-0.02em', color: 'var(--fg)',
            }}>
              {t('hero.title1')}<br />
              <em style={{ fontStyle: 'italic', color: '#B68C5A' }}>{t('hero.title2')}</em><br />
              {t('hero.title3')}
            </h1>
            <p style={{ marginTop: 28, fontSize: 18, lineHeight: 1.6, maxWidth: 520, color: 'var(--fg)' }}>
              {t('hero.subtitle')}
            </p>
            <div style={{ marginTop: 40, display: 'flex', gap: 16 }} className="animate-fade-up delay-2">
              <Link href="/discover" className="lift" style={{
                padding: '16px 32px', borderRadius: 999,
                background: '#173C35', color: '#F5F0E7',
                textDecoration: 'none', fontWeight: 600, fontSize: 15,
              }}>
                {t('hero.cta')} →
              </Link>
              <Link href="/map" style={{
                padding: '16px 32px', borderRadius: 999,
                color: 'var(--fg)',
                textDecoration: 'none', fontWeight: 600, fontSize: 15,
                border: '1.5px solid var(--fg)',
              }}>
                {t('hero.mapCta')}
              </Link>
            </div>
          </div>

          <Reveal delay={200}>
            <div style={{
              aspectRatio: '4/5', borderRadius: 20, overflow: 'hidden',
              background: 'linear-gradient(135deg, #D6E0D7, #B68C5A)',
              position: 'relative', boxShadow: '0 32px 80px -24px rgba(23,60,53,0.4)',
            }} className="lift">
              <img
                src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&h=1500&q=80"
                alt="Editorial architectural photograph — modern villa with pool"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                loading="lazy"
              />
              <div style={{
                position: 'absolute', bottom: 24, left: 24, right: 24,
                background: 'rgba(18,28,25,0.72)', backdropFilter: 'blur(16px)',
                padding: 20, borderRadius: 12, color: '#F5F0E7',
              }}>
                <p style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#B68C5A', margin: 0 }}>
                  Featured Sample
                </p>
                <p style={{ fontFamily: 'var(--font-editorial)', fontSize: 24, margin: '6px 0 0' }}>
                  Modern villa, Toshkent
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Floating search */}
        <Reveal delay={300}>
          <div style={{
            marginTop: 60, padding: 8, borderRadius: 20,
            background: 'var(--surface)',
            boxShadow: '0 24px 60px -20px rgba(23,60,53,0.25)',
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto',
            gap: 4,
          }}>
            <SearchField icon={<MapPin size={18} />} label={t('search.location')} value={city} onChange={setCity} placeholder={t('search.locationPh')} />
            <SearchField icon={<Home size={18} />} label={t('search.category')} value={type} onChange={setType} placeholder={t('search.categoryPh')} />
            <SearchField icon={<Wallet size={18} />} label={t('search.budget')} value={budget} onChange={setBudget} placeholder={t('search.budgetPh')} />
            <Link href={`/discover?q=${encodeURIComponent(city)}&type=${encodeURIComponent(type)}&max=${encodeURIComponent(budget)}`}
              style={{
                padding: '20px 32px', borderRadius: 12,
                background: '#173C35', color: '#F5F0E7',
                textDecoration: 'none', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
              <Search size={18} /> {t('search.cta')}
            </Link>
          </div>
        </Reveal>

        {/* Feature cards */}
        <div style={{ marginTop: 80, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          {[
            { title: t('nav.discover'), desc: '120+ real listings across 45+ cities', href: '/discover' },
            { title: t('nav.map'), desc: 'Interactive map with approximate locations', href: '/map' },
            { title: t('nav.telegram'), desc: 'Full-featured bot simulator', href: '/bot-simulator' },
          ].map((f, i) => (
            <Reveal key={f.title} delay={i * 120}>
              <Link href={f.href} className="lift" style={{
                display: 'block', padding: 32, borderRadius: 20,
                background: 'var(--surface)', border: '1px solid var(--border)',
                textDecoration: 'none', color: 'inherit',
              }}>
                <h3 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, margin: 0 }}>{f.title}</h3>
                <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14 }}>{f.desc}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <footer style={{
        marginTop: 80, padding: '40px', borderTop: '1px solid var(--border)',
        fontSize: 13, textAlign: 'center', color: 'var(--muted)',
      }}>
        IjaraBot · Startup 023/040 · Fictional demo workspace · Local-only data
      </footer>
    </main>
  );
}

function SearchField({ icon, label, value, onChange, placeholder }: any) {
  return (
    <label style={{
      padding: '16px 20px', borderRadius: 12,
      background: 'var(--bg)',
      display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.15em',
        color: '#B68C5A', display: 'flex', alignItems: 'center', gap: 6 }}>
        {icon} {label}
      </span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ border: 0, background: 'transparent', fontSize: 15, fontWeight: 500,
          color: 'var(--fg)', outline: 'none', fontFamily: 'inherit' }} />
    </label>
  );
}

function ModeSwitcher() {
  const { t } = useT();
  return (
    <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--border)' }}>
      <Link href="/discover" style={{
        padding: '6px 12px', borderRadius: 999, background: '#173C35', color: '#F5F0E7',
        textDecoration: 'none', fontSize: 12, fontWeight: 600,
      }}>{t('nav.tenant')}</Link>
      <Link href="/owner" style={{
        padding: '6px 12px', borderRadius: 999,
        textDecoration: 'none', fontSize: 12, fontWeight: 600, color: 'var(--fg)',
      }}>{t('nav.owner')}</Link>
    </div>
  );
}
