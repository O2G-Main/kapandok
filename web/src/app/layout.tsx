import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { SnapshotProvider } from '@/lib/api/resource';
import { currentRole } from '@/lib/role';
import { persistent } from '@/lib/api/demo';
import { getSnapshot } from '@/lib/api/client';
import { LobbyPublisher } from '@/components/lobby-link';
import './globals.css';
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
export const metadata: Metadata = { title: { default: 'KapanDok', template: '%s · KapanDok' }, description: 'Jadwal praktik dokter dan informasi jam datang pasien.', robots: { index: false, follow: false } };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = await getSnapshot();
  return <html lang="id"><body className={jakarta.variable}><SnapshotProvider value={data} role={persistent ? await currentRole() : 'petugas'}><LobbyPublisher />{children}</SnapshotProvider></body></html>;
}
