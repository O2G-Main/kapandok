import { getSnapshot } from '@/lib/api/client';
import { Pitch } from './pitch';

export const metadata = { title: 'Pitch KapanDok' };

export default async function PitchPage() {
  return <Pitch baseline={await getSnapshot()} />;
}
