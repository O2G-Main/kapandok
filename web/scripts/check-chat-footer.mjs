import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
const output = process.env.SHOT_DIR;
if (output) await mkdir(output, { recursive: true });
try {
  for (const port of [3000, 3001]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const root = 'http://localhost:' + port;
    await page.goto(root + '/dokter/s-pd-rina');
    await page.getByRole('radio', { name: 'WhatsApp' }).click();
    let footer = page.locator('.wa-quick');
    const button = name => footer.getByRole('button', { name, exact: true });
    await button('Ubah keputusan').click();
    await button('Ubah jam mulai').click();
    for (const minutes of [15, 30, 60]) {
      // Trial clicks verify that every option is visible and unobstructed.
      await button('+' + minutes + ' menit').click({ trial: true });
    }
    if (output) await page.locator('.phone-frame').screenshot({ path: output + '/options-' + port + '.png' });
    const input = page.getByRole('textbox', { name: 'Pesan', exact: true });
    for (let i = 0; i < 10; i++) {
      await input.fill('Pemeriksaan percakapan ' + (i + 1));
      await input.press('Enter');
    }
    const thread = page.locator('.wa-thread');
    await thread.scrollIntoViewIfNeeded();
    assert.equal(await thread.evaluate(el => getComputedStyle(el).scrollbarWidth), 'none');
    const start = await thread.evaluate(el => el.scrollTop);
    assert.ok(start > 100);
    const before = await footer.boundingBox();
    await thread.hover();
    await page.mouse.wheel(0, -Math.ceil(start));
    await page.waitForFunction(() => document.querySelector('.wa-thread').scrollTop < 2);
    assert.deepEqual(await footer.boundingBox(), before);
    if (output) await page.locator('.phone-frame').screenshot({ path: output + '/scroll-' + port + '.png' });
    await button('+30 menit').click();
    await page.goto(root);
    footer = page.locator('#demo .wa-quick');
    await button('Ubah keputusan').click();
    await button('Ubah jam mulai').click();
    await button('+30 menit').click();
    const revisedStart = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(Date.UTC(2026, 10, 9, 10, 15 + 30));
    assert.equal(await page.locator('.visit-ticket [data-start-time]').innerText(), revisedStart);
    assert.match(await page.locator('#demo .wa-thread').nth(1).innerText(), /Berangkat pukul 11\.21, tiba di poli 11\.45, dan perkiraan dipanggil 12\.00/);
    await page.getByRole('link', { name: 'Masuk', exact:true }).click();
    await page.getByRole('button', { name: /^Petugas poli/ }).click();
    await page.waitForURL('**/app/dashboard');
    assert.equal(await page.locator('.overview-hero .display-time').innerText(), revisedStart);
    await page.goto(root); // A fresh document discards the test conversation.
    assert.equal(await page.locator('.visit-ticket [data-start-time]').innerText(), '10.15');
    assert.match(await page.locator('#demo .wa-thread').nth(1).innerText(), /Berangkat pukul 10\.51/);
    console.log(port, 'scroll', start, '→ 0 px; footer y', before.y);
    await page.close();
  }
} finally {
  await browser.close();
}
