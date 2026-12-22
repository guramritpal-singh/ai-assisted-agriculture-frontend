import type { Metadata, Viewport } from 'next';
import { Mukta_Mahee } from 'next/font/google';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { AccountProvider } from '@/features/account/components/AccountProvider';
import { Shell } from '@/common/components/Shell';
import { LanguageProvider, type Lang } from '@/common/i18n/i18n';
import './globals.css';

// One face for both scripts: Mukta Mahee is drawn for Gurmukhi and Latin together.
const font = Mukta_Mahee({ subsets: ['latin', 'gurmukhi'], weight: ['400', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Crop Guide',
  description: 'Crop calendar and advice for Punjab farmers',
  // For "Add to Home Screen" on iPhone, which web push needs there.
  appleWebApp: { capable: true, title: 'Khet Saathi' },
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1f3d2b' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang: Lang = (await cookies()).get('lang')?.value === 'pa' ? 'pa' : 'en';
  return (
    <html lang={lang} className={font.className}>
      <body>
        <LanguageProvider initial={lang}>
          <AccountProvider><Shell>{children}</Shell></AccountProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
