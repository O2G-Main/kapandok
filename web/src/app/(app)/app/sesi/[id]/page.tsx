import { persistent } from '@/lib/api/demo';
import { getSnapshot } from '@/lib/api/client';
import { notFound } from 'next/navigation';
import { SessionDetail } from '@/components/session-detail';
export const metadata = { title: 'Detail sesi dr. Rina' };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ status?: string; q?: string }> }) {
  const {id}=await params;
  if (persistent ? !(await getSnapshot()).sesi.some(s=>s.id===id) : id !== 's-pd-rina') notFound();
  const query = await searchParams;
  return <SessionDetail id={id} initialStatus={query.status ?? ''} initialQuery={query.q ?? ''} key={`${query.status}:${query.q}`} />;
}
