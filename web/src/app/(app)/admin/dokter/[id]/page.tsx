import { DoctorView } from '@/components/doctor-view';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id: id } = await params;
  return <DoctorView id={id} admin />;
}
