import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
try {
  for (const origin of process.argv.slice(2)) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const role = name => page.getByRole('link', { name: new RegExp('Coba sebagai ' + name) }).click();
    const button = name => page.getByRole('button', { name, exact: true });
    await page.goto(origin + '/masuk');
    await role('dokter');
    await page.getByRole('radio', { name: 'Portal dokter' }).click();
    await page.getByText(/^Antrean pasien ·/).click();
    assert.equal(await page.locator('.doctor-disclosure li').count(), 5);
    await button('Lihat semua').click();
    assert.equal(await page.locator('.doctor-disclosure li').count(), 22);
    await page.getByRole('radio', { name: 'WhatsApp' }).click();
    await button('Ubah keputusan').click();
    await button('Ubah jam mulai').click();
    await button('+30 menit').click();
    await page.getByRole('link', { name: 'Kembali ke pilihan peran' }).click();
    await role('pasien');
    await page.getByText(/Berangkat pukul 11.21, tiba di poli 11.45/).waitFor();
    await button('Hadir').click();
    await button('Buka tampilan pasien').click();
    await page.route('**/route/v1/**', route => route.fulfill({ json: { code: 'Ok', routes: [{ duration: 540, distance: 6700 }] } }));
    await button('Coba lokasi rumah contoh').click();
    await page.locator('.travel-result').getByText('11.21 WIB').waitFor();
    await page.getByRole('link', { name: 'Kembali ke pilihan peran' }).click();
    await role('dokter');
    await button('Ubah keputusan').click();
    await button('Batal praktik').click();
    await page.getByRole('dialog').getByRole('button', { name: /batalkan praktik/i }).click();
    await page.getByRole('link', { name: 'Kembali ke pilihan peran' }).click();
    await role('pasien');
    await page.getByText(/Praktik hari ini dibatalkan/).waitFor();
    await button('Jadwal ulang').click();
    await page.getByRole('link', { name: 'Pilih slot pengganti' }).click();
    await page.waitForURL('**/jadwal-ulang');
    console.log(origin, 'OK: peran, WA/portal, antrean, +30, perjalanan contoh, pembatalan dan jadwal ulang');
    await page.close();
  }
} finally { await browser.close(); }
