'use client';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('ijarabot:theme');
    if (saved === 'dark') { document.documentElement.classList.add('dark'); setDark(true); }
  }, []);
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('ijarabot:theme', next ? 'dark' : 'light');
    setDark(next);
  };
  return (
    <button onClick={toggle} title="Toggle theme" style={{
      padding: '8px 14px', borderRadius: 999, border: '1px solid var(--border)',
      background: 'var(--surface)', color: 'var(--fg)', cursor: 'pointer', fontSize: 16,
    }}>
      {dark ? '☀' : '☾'}
    </button>
  );
}
