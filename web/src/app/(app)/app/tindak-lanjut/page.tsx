import { FollowUp } from '@/components/follow-up';

export const metadata = { title: 'Tindak lanjut pasien' };

export default async function Page({ searchParams }: { searchParams: Promise<{ jenis?: string }> }) {
  const { jenis } = await searchParams;
  return <FollowUp filter={jenis === 'terkirim' ? 'terkirim' : 'jadwal_ulang'} />;
}
