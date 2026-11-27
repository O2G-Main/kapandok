import { DoctorForm } from '@/components/doctor-form';
export default async function Page({ params }: { params: Promise<{id: string}> }) {
  const { id } = await params;
  return <DoctorForm id={id} />;
}
