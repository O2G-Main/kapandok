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
    if (route === "/admin/laporan") await page.locator(".recharts-surface").first().waitFor();
    return page.locator('main:not([aria-busy])').evaluate(main => ({
      text: main.innerText,
      links: [...main.querySelectorAll('a')].map(link => link.getAttribute('href')),
    }));
  }
  for (const base of [mock, api]) {
    await page.goto(base + '/masuk');
    await page.getByRole('button', { name: /^Admin/ }).click();
    await page.waitForURL('**/app/dashboard');
  }
  for (const route of ['/', '/jadwal', '/app/dashboard', '/app', '/app/sesi/s-pd-rina', '/k/KD-4812', '/admin/laporan', '/masuk']) {
    assert.deepEqual(await read(api, route), await read(mock, route), route);
    console.log(`Paritas fixture: ${route}`);
  }
  // Exercise the animated notification as well as the reduced-motion fixture screens.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const base of [mock, api]) {
    await page.goto(base);
    await page.getByRole('link', { name: 'Buka sesi hari ini' }).click();
    await page.getByRole('button', { name: 'Ubah jam mulai' }).click();
    await page.getByLabel('Jam mulai', { exact: true }).fill('10:25');
    await page.getByRole('button', { name: 'Simpan' }).click();
    await page.goBack();
    await page.getByText('10.25', { exact: true }).first().waitFor();
    await page.getByRole('link', { name: 'Masuk ruang kerja' }).click();
    await page.getByRole('button', { name: /^Petugas poli/ }).click();
    await page.waitForURL('**/app/dashboard');
    await page.getByText('10.25', { exact: true }).first().waitFor();
    await page.getByRole('link', { name: /Pantau sesi dr/ }).click();
    assert.equal(await page.locator('.session-head .display-time').innerText(), '10.25');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
