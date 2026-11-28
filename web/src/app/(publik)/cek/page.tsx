import { BookingForm } from '@/components/booking-form';

export const metadata = { title: 'Cek kode booking' };

export default function Page() {
  return <section className="panel">
    <h1>Cek kode booking</h1>
    <p>Masukkan kode dari pesan konfirmasi kunjungan Anda.</p>
    <BookingForm />
  </section>;
}
