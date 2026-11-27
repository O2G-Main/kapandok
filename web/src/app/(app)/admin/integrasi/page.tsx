import { getIntegrations } from '@/lib/api/client';
import { IntegrationConsole } from '@/components/integration-console';
export default async function Page() {
  const sources = await getIntegrations();
  return <><h1>Integrasi</h1><IntegrationConsole status={sources ? 'Belum terhubung' : 'API tidak tersedia'} /></>;
}
