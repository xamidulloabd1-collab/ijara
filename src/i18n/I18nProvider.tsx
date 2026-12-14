'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import uz from '@/localization/uz.json';
import ru from '@/localization/ru.json';
import en from '@/localization/en.json';

export type Lang = 'uz' | 'ru' | 'en';
const DICTS: Record<Lang, any> = { uz, ru, en };

interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (path: string) => string;
  tObject: (path: string) => Record<string, string>;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'uz',
  setLang: () => {},
  t: (p) => p,
  tObject: () => ({}),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('uz');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ijarabot:lang') as Lang | null;
      if (saved && ['uz','ru','en'].includes(saved)) {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {}
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem('ijarabot:lang', l); } catch {}
    document.documentElement.lang = l;
  };

  const lookup = (path: string): any => {
    const dict = DICTS[lang];
    const parts = path.split('.');
    let cur: any = dict;
    for (const p of parts) {
      if (cur && typeof cur === 'object' && p in cur) cur = cur[p];
      else return null;
    }
    return cur;
  };

  const t = (path: string): string => {
    const v = lookup(path);
    return typeof v === 'string' ? v : path;
  };

  const tObject = (path: string): Record<string, string> => {
    const v = lookup(path);
    return v && typeof v === 'object' ? v : {};
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t, tObject }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useT() {
  return useContext(I18nContext);
}
