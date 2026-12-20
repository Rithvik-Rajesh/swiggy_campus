import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk, Newsreader } from 'next/font/google';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import './globals.css';

const display = Newsreader({ subsets: ['latin', 'latin-ext'], variable: '--font-newsreader', axes: ['opsz'] });
const sans = Hanken_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-hanken' });

export const metadata: Metadata = { title: 'Swiggy Campus', description: 'Food ordering built around campus gates, hostels and late nights.' };
export const viewport: Viewport = { themeColor: '#efe7d7', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
