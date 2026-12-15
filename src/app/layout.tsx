import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { Toaster } from 'sonner';
import { I18nProvider } from '@/i18n/I18nProvider';
import { AuthProvider } from '@/auth/AuthProvider';
import { MobileNav } from '@/components/MobileNav';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
});
const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
});

export const metadata: Metadata = {
  title: 'IjaraBot — Sizga mos joy. Sizga mos narx.',
  description: 'O‘zbekistondagi ijara uy-joylarini qidirish platformasi.',
  icons: { icon: '/icon.svg' },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <I18nProvider>
          <AuthProvider>
            {children}
            <MobileNav />
            <Toaster position="bottom-right" richColors />
          </AuthProvider>
        </I18nProvider>
        <script dangerouslySetInnerHTML={{__html: `
          try {
            const t = localStorage.getItem('ijarabot:theme');
            if (t === 'dark') document.documentElement.classList.add('dark');
          } catch {}
        `}} />
      </body>
    </html>
  );
}
