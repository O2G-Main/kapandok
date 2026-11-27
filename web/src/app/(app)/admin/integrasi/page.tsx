import { getIntegrations } from '@/lib/api/client';
import { currentRole } from '@/lib/role';
import { IntegrationConsole } from '@/components/integration-console';

async function readStatus() {
  'use server';
  if (await currentRole() !== 'admin') throw new Error('Halaman ini khusus admin.');
  const sources = await getIntegrations();
  const simrs = sources?.find(source => source.id === 'simrs' || source.id === 'fhir');
  return {
    status: !sources ? 'API tidak tersedia' : !simrs || simrs.status === 'fixture' ? 'Belum terhubung' : simrs.status,
    last_sync: simrs?.last_sync ?? null,
  };
}

export default async function Page() {
  return <><h1>Integrasi</h1><IntegrationConsole initial={await readStatus()} check={readStatus} /></>;
}
