'use client';
import { useT } from '@/i18n/I18nProvider';

const LANGS = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
] as const;

export function LanguageSwitcher() {
  const { lang, setLang } = useT();
  return (
    <div style={{ display: 'flex', gap: 2, padding: 4, borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--border)' }}>
      {LANGS.map(l => (
        <button key={l.code} onClick={() => setLang(l.code)} style={{
          padding: '6px 12px', borderRadius: 999, border: 0,
          background: lang === l.code ? '#173C35' : 'transparent',
          color: lang === l.code ? '#F5F0E7' : 'var(--fg)',
          fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          transition: 'all 0.2s',
        }}>{l.label}</button>
      ))}
    </div>
  );
}
