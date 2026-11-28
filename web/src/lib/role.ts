import { cookies } from 'next/headers';

export async function currentRole() {
  return (await cookies()).get('kapandok_peran')?.value === 'admin' ? 'admin' : 'petugas';
}
