import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const mock = process.env.MOCK_URL ?? 'http://127.0.0.1:3000';
const api = process.env.API_WEB_URL ?? 'http://127.0.0.1:3001';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  async function read(base, route) {
    assert.equal((await page.goto(base + route, { waitUntil: 'networkidle' })).status(), 200);
    await page.waitForFunction(() => getComputedStyle(document.body).getPropertyValue("--color-primary").trim() !== "");
    await page.evaluate(() => document.fonts.ready);
    const capture = () => page.locator('main:not([aria-busy])').evaluate(main => ({
      text: main.innerText,
      links: [...main.querySelectorAll('a')].map(link => link.getAttribute('href')),
    }));
    if (route !== '/admin/laporan') return capture();
    const summary = await capture();
    await page.getByRole('button', {name: 'Evaluasi strategi'}).click();
    await page.locator('.recharts-surface').first().waitFor();
    return {summary, evaluation: await capture()};
  }
  for (const base of [mock, api]) {
    await page.goto(base + '/masuk');
    await page.getByRole('button', { name: /^Admin/ }).click();
    await page.waitForURL('**/app/dashboard');
  }
  for (const route of ['/', '/pitch', '/jadwal', '/app/dashboard', '/app', '/app/sesi/s-pd-rina', '/k/KD-4812', '/admin/laporan', '/masuk']) {
    assert.deepEqual(await read(api, route), await read(mock, route), route);
    console.log(`Paritas fixture: ${route}`);
  }
  // Exercise the animated notification as well as the reduced-motion fixture screens.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const base of [mock, api]) {
    await page.goto(base);
    const demo = page.locator('#demo');
    assert.equal(await page.locator('.visit-ticket [data-start-time]').innerText(), '10.15');
    await demo.getByRole('button', {name:'Ubah keputusan'}).click();
    await demo.getByRole('button', {name:'Ubah jam mulai'}).click();
    await demo.getByRole('button', {name:'+15 menit',exact:true}).click();
    await page.getByText('10.30', {exact:true}).first().waitFor();
    await demo.locator('.wa-bubble').filter({hasText:'Berangkat pukul 11.06, tiba di poli 11.30'}).waitFor();
    await demo.getByRole('button', {name:'Hadir',exact:true}).click();
    await demo.locator('.wa-bubble.out').filter({hasText:'Hadir'}).waitFor();
    await page.locator('#demo').getByRole('button', {name:'Buka tampilan pasien'}).click();
    await page.route('https://router.project-osrm.org/**', route => route.fulfill({
      json: { code: 'Ok', routes: [{ duration: 540, distance: 6700 }] },
    }));
    await page.context().setGeolocation({ latitude: -7.57, longitude: 110.75 });
    await page.context().grantPermissions(['geolocation'], { origin: base });
    await demo.getByRole('button', {name:'Hitung dari lokasi saya'}).click();
    await demo.locator('.travel-result').waitFor();
    assert.match(await demo.locator('.travel-result').innerText(), /11\.06/);
    assert.match(await demo.locator('.travel-result').innerText(), /6,7 km/);
    const workflow = page.locator('#cara-kerja');
    const steps = workflow.getByRole('navigation', { name: 'Langkah cara kerja' });
    for (const [label, content] of [
      ['Konfirmasi', /10\.15/],
      ['Keberangkatan', /10\.51/],
      ['Portal pasien', /9\s*menit/],
    ]) {
      await steps.getByRole('button', { name: new RegExp(label) }).click();
      const figure = workflow.getByRole('figure');
      const screen = figure.locator('.phone-screen');
      await screen.getByText(content).first().waitFor();
      if (label === 'Portal pasien') {
        await screen.getByText('Ibu Sri Wahyuni', { exact: true }).waitFor();
        await screen.getByText('Kode booking KD-4812').waitFor();
      } else {
        await screen.getByText('WhatsApp Bisnis', { exact: true }).waitFor();
        assert.match(await screen.locator('.wa-bubble.out').innerText(), label === 'Konfirmasi' ? /Sesuai prediksi/ : /Hadir/);
      }
      assert.equal(await figure.locator('a, button, input, form').count(), 0);
    }
    await page.locator('#book').getByRole('button', {name:'Coba dashboard petugas'}).click();
    await page.waitForURL('**/app/dashboard');
    await page.getByText('10.30', { exact: true }).first().waitFor();
    await page.getByRole('link', { name: /Lihat antrean dr/ }).click();
    assert.equal(await page.locator('.session-head .display-time').innerText(), '10.30');
    await page.reload();
    assert.equal(await page.locator('.session-head .display-time').innerText(), '10.15');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
