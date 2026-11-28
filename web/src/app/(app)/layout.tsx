import { currentRole } from '@/lib/role';
import { AppShell } from '@/components/app-shell';
export default async function Layout({ children }: { children: React.ReactNode }) { const role = await currentRole(); return <AppShell role={role}>{children}</AppShell>; }
