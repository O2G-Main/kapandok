import { PatientDirectory } from '@/components/patient-directory';

export const metadata = { title: 'Pasien hari ini' };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q : '';
  return <PatientDirectory key={query} initialQuery={query} />;
}
