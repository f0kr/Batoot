import type { Metadata } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-nunito',
  display: 'swap',
});

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
});

/**
 * Absolute base for OG/Twitter URLs. Vercel injects the production domain;
 * falls back to localhost so the tags stay valid in development.
 */
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000';

const title = 'Batoot — daily to-dos';
const description =
  'A cute yellow duck to-do board: sort tasks by Do, Important, Delegate or Delete, with a wall of taped-up photos you can swap for your own.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: 'Batoot',
  openGraph: {
    type: 'website',
    siteName: 'Batoot',
    title,
    description,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  appleWebApp: {
    capable: true,
    title: 'Batoot',
    statusBarStyle: 'default',
  },
};

export const viewport = {
  themeColor: '#f7bd24',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${fredoka.variable}`}>
      <body className="bg-screen font-sans antialiased">{children}</body>
    </html>
  );
}
