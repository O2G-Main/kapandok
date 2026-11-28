import Link from 'next/link';
import { SessionImpact } from '@/components/session-impact';
import { persistent } from '@/lib/api/demo';
import { getSnapshot } from '@/lib/api/client';
import { notFound } from 'next/navigation';
import { SessionDetail } from '@/components/session-detail';
export const metadata = { title: 'Detail sesi dr. Rina' };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ status?: string; q?: string; tab?: string }> }) {
  const {id}=await params;
  if (persistent ? !(await getSnapshot()).sesi.some(s=>s.id===id) : id !== 's-pd-rina') notFound();
  const query = await searchParams;
  const graph = id === 's-pd-rina' && process.env.NEXT_PUBLIC_GRAPH_DEMO === '1';
  const impact = graph && query.tab === 'dampak';
  const path = '/app/sesi/' + id;
  return <>{graph && <nav aria-label="Bagian detail sesi" className="impact-controls">
    <Link className="button secondary" aria-current={!impact ? 'page' : undefined} href={path}>Ringkasan</Link>
    <Link className="button secondary" aria-current={impact ? 'page' : undefined} href={path+'?tab=dampak'}>Dampak perubahan</Link>
  </nav>}{impact ? <><h1>Dampak perubahan sesi</h1><SessionImpact /></> : <SessionDetail id={id} initialStatus={query.status ?? ''} initialQuery={query.q ?? ''} key={`${query.status}:${query.q}`} />}</>;
}
