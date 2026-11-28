import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
try {
  for (const base of (process.argv.length > 2 ? process.argv.slice(2) : ['http://localhost:3000', 'http://localhost:3001'])) {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    const source = await context.newPage();
    const errors = [];
    context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
    const html = await context.request.get(base + '/layar/ruang-tunggu');
    assert.equal(html.status(), 200);
    const document = await html.text();
    assert.match(document, /Penyakit Dalam/);
    assert.doesNotMatch(document, /KD-4812|Sri Wahyuni|OK 2|kode_booking|antrean_rina/);
    async function openScreen() {
      const [screen] = await Promise.all([
        context.waitForEvent('page'),
        source.getByRole('link', { name: 'Buka layar lobi' }).click(),
      ]);
      await screen.getByRole('table').waitFor();
      return screen;
    }
    await source.goto(base + '/jadwal');
    const publicScreen = await openScreen();
    assert.equal(await publicScreen.locator('tbody tr').count(), 5);
    await publicScreen.close();
    await source.goto(base + '/masuk');
    await source.getByRole('button', { name: /^Admin/ }).click();
    await source.getByRole('link', { name: 'Lihat semua sesi' }).click();
    const screen = await openScreen();
    for (const [width,height] of [[1366,768], [1920,1080]]) {
      await screen.setViewportSize({width,height});
      await screen.evaluate(() => document.fonts.ready);
      const fits = await screen.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector('footer').getBoundingClientRect().bottom <= innerHeight);
      assert.ok(fits, 'Seluruh jadwal muat pada ' + width + ' × ' + height);
    }
    await screen.getByRole('button', { name: 'Layar penuh' }).click();
    await screen.getByRole('button', { name: 'Keluar layar penuh' }).click();
    await source.locator('summary').filter({hasText:'Admin RS'}).click();
    await source.getByRole('link', {name:'Ganti peran'}).click();
    const doctor = () => source.getByRole('link', {name:/Coba sebagai dokter/}).click();
    const reply = text => source.locator('.wa-quick').getByRole('button', {name:text,exact:true}).click();
    await doctor();
    await reply('Ubah keputusan');
    await reply('Ubah jam mulai');
    await reply('+30 menit');
    const row = screen.getByRole('row').filter({hasText:'Penyakit Dalam'});
    await row.getByText('10.45', {exact:true}).waitFor();
    await reply('Ubah keputusan');
    await reply('Batal praktik');
    await source.getByRole('button',{name:'Ya, batalkan praktik'}).click();
    await row.getByText('Batal praktik',{exact:true}).waitFor();
    await source.close();
    await screen.getByText(/Koneksi terputus/).waitFor();
    assert.match(await row.innerText(), /Batal praktik/);
    await screen.close();
    const admin = await context.newPage();
    await admin.goto(base + '/admin/integrasi');
    await admin.getByRole('checkbox', {name:'Aktifkan seed'}).uncheck();
    await admin.getByRole('link', {name:'Lihat jadwal publik'}).click();
    const [emptyScreen] = await Promise.all([
      context.waitForEvent('page'),
      admin.getByRole('link',{name:'Buka layar lobi'}).click(),
    ]);
    await emptyScreen.getByText('Belum ada jadwal praktik dari sumber aktif.').waitFor();
    assert.deepEqual(errors, []);
    console.log(base, 'OK: proyeksi publik, dua ukuran TV, layar penuh, dua pintu masuk, revisi, batal, putus koneksi dan sumber kosong');
    await context.close();
  }
} finally { await browser.close(); }
