import type { Metadata } from 'next';
import { Onest, Manrope } from 'next/font/google';
import { SnapshotProvider } from '@/lib/api/resource';
import { getSnapshot } from '@/lib/api/client';
import './globals.css';
const onest = Onest({ subsets: ['latin'], variable: '--font-onest', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
export const metadata: Metadata = { title: { default: 'KapanDok', template: '%s · KapanDok' }, description: 'Mockup jadwal dokter dan jam datang pribadi. Data simulasi.', robots: { index: false, follow: false } };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = await getSnapshot();
  return <html lang="id"><body className={`${onest.variable} ${manrope.variable}`}><SnapshotProvider value={data}>{children}</SnapshotProvider></body></html>;
}
