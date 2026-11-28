import { redirect } from 'next/navigation';
import { currentRole } from '@/lib/role';

export default async function Layout({ children }: { children: React.ReactNode }) {
  if (await currentRole() !== 'admin') redirect('/403');
  return children;
}
