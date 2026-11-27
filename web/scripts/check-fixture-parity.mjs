import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const mock = process.env.MOCK_URL ?? 'http://127.0.0.1:3000';
const api = process.env.API_WEB_URL ?? 'http://127.0.0.1:3001';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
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
} finally {
  await browser.close();
}
