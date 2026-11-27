import { Dashboard } from '@/components/dashboard';

export const metadata = { title: 'Sesi praktik' };

export default async function Page({ searchParams }: {
  searchParams: Promise<{ status?: string; poli?: string }>;
}) {
  const { status, poli } = await searchParams;
  return <Dashboard status={status} poli={poli} />;
}
