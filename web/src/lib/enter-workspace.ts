'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function enterWorkspace(form: FormData) {
  const role = form.get('role') === 'admin' ? 'admin' : 'petugas';
  (await cookies()).set('kapandok_peran', role, { httpOnly: true, sameSite: 'lax', path: '/' });
  redirect('/app/dashboard');
}
