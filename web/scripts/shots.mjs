import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const output = path.resolve(process.env.SHOT_DIR || '../docs/mockup');
const review = path.resolve(process.env.REVIEW_DIR || '../.impeccable/review');
await mkdir(output, { recursive: true }); await mkdir(review, { recursive: true });
const executablePath = process.env.BROWSER_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const errors = [], checks = [];
const context = await browser.newContext({ deviceScaleFactor: 2, reducedMotion: 'reduce' });
const page = await context.newPage();
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error' || message.type() === 'warning') errors.push(`${message.text()} ${message.location().url}`); });
const screens = [
  ['/', 'p00-beranda', 1440, 1000],
  ['/app/dashboard', 'popup-asisten', 1440, 1000],
  ['/app/tindak-lanjut', 'p12-tindak-lanjut', 1440, 1000],
  ['/app/dashboard', 'dashboard', 1440, 1000],
  ['/app', 'p10-hari-ini', 1440, 900],
  ['/app/sesi/s-pd-rina', 'p11-detail-sesi', 1440, 1100],
  ['/jadwal', 'p01-cek-jadwal', 390, 844],
  ['/k/KD-4812', 'p04-jam-datang', 390, 844],
  ['/admin/laporan', 'p15-laporan', 1440, 900],
  ['/app/riwayat', 'riwayat', 1440, 900],
  ...['dokter', 'poli', 'pengguna', 'jadwal', 'pengaturan', 'integrasi'].map(name => [`/admin/${name}`, `admin-${name}`, 1440, 900]),
];
async function open(route, width, height = 900) {
  await page.setViewportSize({ width, height });
  const response = await page.goto(base + route);
  assert.equal(response.status(), 200, `${route}: HTTP 200`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('h1').waitFor();
  await page.waitForFunction(() => !document.querySelector('[data-slot="chart"]') || document.querySelector('.recharts-surface'));
}
try {
  await page.goto(base + '/masuk');
  await page.getByRole('button', { name: /^Admin/ }).click();
  await page.waitForURL('**/app/dashboard');
  for (const [route, name, width, height] of screens) {
    await open(route, width, height);
    if (name === 'popup-asisten') await page.getByRole('button', {name: 'Buka asisten petugas'}).click();
    if (route === '/' || route === '/jadwal') {
      const header = page.locator(route === '/' ? '.clinic-header' : '.public-header');
      assert.equal(await header.locator('a[href="/cek"]').count(), 0);
      const login = header.getByRole('link', { name: 'Masuk', exact: true });
      assert.equal(await login.count(), 1);
      assert.equal(await login.getAttribute('href'), '/masuk');
    }
    assert.equal(await page.locator('html').getAttribute('lang'), 'id');
    assert.doesNotMatch(await page.locator('body').innerText(), /simulasi|mockup fase 0|mode demo/i);
    await page.screenshot({ path: path.join(output, `${name}.png`), fullPage: true, animations: 'disabled' });
    await page.screenshot({ path: path.join(review, `${name}-viewport.png`), animations: 'disabled' });
    for (const size of [375, 768, 1440]) {
      await page.setViewportSize({ width: size, height: 900 });
      await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth, undefined, { timeout: 5000 });
      const layout = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
      assert.ok(layout.scroll <= layout.width, `${route} overflow ${JSON.stringify(layout)}`);
      await page.screenshot({ path: path.join(review, `${name}-${size}.png`), fullPage: true, animations: 'disabled' });
      checks.push(`${route}: ${size}px, no horizontal overflow`);
    }
    const visible = await page.locator('body').innerText();
    assert.ok(!visible.includes('Segera'), `${route}: no unfinished menu labels`);
    assert.ok(!/[—–]/.test(visible), `${route}: no em dash`);
    if (route === '/app') { assert.ok(visible.includes('90')); assert.ok(visible.includes('10.15')); }
    if (route === '/app/sesi/s-pd-rina') assert.equal(await page.locator('tbody tr').count(), 22);
    if (route === '/jadwal') { assert.equal(await page.locator('.public-doctor').count(), 5); assert.ok(!visible.includes('OK 2')); assert.ok(!visible.includes('visite')); }
    if (route === '/k/KD-4812') for (const text of ['10.51', '11.15', '11.30', '12', 'Ibu Sri Wahyuni']) assert.ok(visible.includes(text));
    if (route === '/admin/laporan') for (const text of ['35,5', '15,7', '27,7', '16,8', '93,4', '16,0']) assert.ok(visible.includes(text));
  }
  await open('/app/dashboard', 1440);
  const initialWidth = await page.locator('.workspace').evaluate(n => n.getBoundingClientRect().width);
  await page.getByRole('button', { name: 'Tutup sidebar', exact: true }).click();
  assert.ok(await page.locator('.workspace').evaluate(n => n.getBoundingClientRect().width) > initialWidth);
  assert.equal(await page.locator('.desktop-sidebar .brand-wordmark').isVisible(), false);
  await page.getByRole('button', { name: 'Buka sidebar', exact: true }).click();
  assert.equal(await page.locator('.desktop-sidebar .brand-wordmark').isVisible(), true);
  checks.push('Sidebar resizes workspace and hides collapsed wordmark');
  await open('/app', 375);
  const burger = page.getByRole('button', { name: 'Buka menu', exact: true });
  await burger.click(); await page.getByRole('dialog', { name: 'Navigasi', exact: true }).waitFor();
  for (let i = 0; i < 18; i++) { await page.keyboard.press('Tab'); assert.ok(await page.evaluate(() => !!document.activeElement?.closest('#mobile-sidebar'))); }
  await page.keyboard.press('Escape'); assert.equal(await burger.getAttribute('aria-expanded'), 'false'); assert.ok(await burger.evaluate(node => node === document.activeElement));
  await burger.click(); await page.locator('.scrim').click({ position: { x: 350, y: 300 } }); assert.equal(await burger.getAttribute('aria-expanded'), 'false');
  await burger.click(); await page.getByRole('button', { name: 'Tutup menu', exact: true }).click(); assert.equal(await burger.getAttribute('aria-expanded'), 'false');
  await burger.click(); await page.locator('#mobile-sidebar').getByRole('button', { name: 'Pengelolaan poli', exact: true }).click(); await page.locator('#mobile-sidebar').getByRole('link', { name: 'Dokter', exact: true }).click(); await page.waitForURL('**/admin/dokter'); assert.equal(await page.getByRole('button', { name: 'Buka menu' }).getAttribute('aria-expanded'), 'false');
  checks.push('Drawer: focus trap, Escape, scrim, close button, navigation, focus restoration');
  await open('/app', 1440); await page.getByRole('combobox', { name: 'Filter poli', exact: true }).click(); await page.getByRole('option', { name: 'Mata', exact: true }).click(); await page.waitForURL('**?poli=Mata'); await page.getByText('Tidak ada sesi yang memerlukan perhatian di poli ini.').waitFor(); assert.equal(await page.locator('#perhatian .session-row').count(), 0); assert.ok(await page.getByText('Tidak ada sesi yang memerlukan perhatian di poli ini.').isVisible());
  await page.getByRole('textbox', { name: 'Cari pasien atau kode booking' }).fill('Sri'); await page.getByRole('textbox', { name: 'Cari pasien atau kode booking' }).press('Enter'); await page.waitForURL('**?q=Sri'); assert.equal(await page.getByRole('listitem').filter({hasText:'KD-4812'}).count(), 1);
  await open('/app/sesi/s-pd-rina', 1440); await page.getByRole('radio', { name: 'Belum dibaca', exact: true }).click(); assert.equal(await page.locator('tbody tr').count(), 5);
  await page.getByRole('radio', { name: 'Hadir', exact: true }).click(); assert.equal(await page.locator('tbody tr').count(), 12);
  await page.getByRole('radio', { name: 'Jadwal ulang', exact: true }).click(); assert.equal(await page.locator('tbody tr').count(), 1);
  await page.getByRole('radio', { name: 'Semua', exact: true }).click(); await page.getByRole('textbox', { name: 'Cari di antrean' }).fill('Tidakada'); assert.ok(await page.getByText('Pasien tidak ditemukan', { exact: true }).isVisible());
  await page.getByRole('button', { name: 'Atur ulang pencarian' }).click(); assert.equal(await page.locator('tbody tr').count(), 22);
  await page.getByRole('button', { name: 'Urutkan nomor antrean' }).click(); assert.equal(await page.locator('tbody tr').first().locator('td').first().textContent(), '22');
  await page.getByRole('button', { name: 'Kirim ulang ke 5 pasien yang belum membaca' }).click(); assert.ok(await page.locator('dialog[open]').isVisible()); await page.keyboard.press('Escape');
  checks.push('P10/P11: clinic filter, patient search, status counts 5/12/1, empty state, reset, sorting, simulated resend dialog');
  await open('/jadwal', 390, 844); await page.getByRole('textbox', { name: 'Cari poli atau nama dokter' }).fill('Mata'); assert.equal(await page.locator('.public-doctor').count(), 1);
  await page.getByRole('link', { name: 'Cek jam datang saya', exact: true }).click(); await page.getByLabel('Kode booking', { exact: true }).fill('SALAH'); await page.getByRole('button', { name: 'Lihat jam datang', exact: true }).click(); assert.ok(await page.locator('#kode-error').isVisible());
  await page.getByLabel('Kode booking', { exact: true }).fill('kd-4812'); await page.getByRole('button', { name: 'Lihat jam datang', exact: true }).click(); await page.waitForURL('**/k/KD-4812'); assert.ok(await page.getByRole('heading', { name: 'Ibu Sri Wahyuni', exact: true }).isVisible());
  checks.push('Patient: doctor search, invalid booking feedback, KD-4812 navigation');
  await open('/admin/laporan', 1440); await page.getByRole('button', { name: 'Evaluasi strategi' }).click(); await page.getByRole('button', { name: 'Rerata', exact: false }).click(); assert.ok((await page.locator('tbody tr').first().textContent()).includes('B1.')); await page.getByRole('button', { name: 'Rerata', exact: false }).click(); assert.ok((await page.locator('tbody tr').first().textContent()).includes('A.'));
  checks.push('Report: sorting ascending and descending');
  await open('/admin/dokter', 1440);
  await page.getByRole('link', {name:'Tambah dokter'}).click();
  await page.getByLabel('Nama dokter').fill('Dokter uji');
  await page.getByRole('textbox', {name:'Poli', exact:true}).fill('Mata');
  await page.getByRole('button', {name:'Simpan'}).click();
  const doctorRow = page.locator('.directory-row').filter({hasText:'Dokter uji'});
  await doctorRow.getByRole('link', {name:'Ubah'}).click();
  await page.getByLabel('Aktif').uncheck();
  await page.getByRole('button', {name:'Simpan'}).click();
  await doctorRow.getByText('Nonaktif').waitFor();
  checks.push('Doctor form: create and update active status');
  for (const kind of ['poli', 'pengguna']) {
    await open(`/admin/${kind}`, 1440);
    assert.equal(await page.locator('.desktop-sidebar [aria-current="page"]').getAttribute('href'), `/admin/${kind}`);
    assert.equal(await page.locator('.desktop-sidebar').getByText('Segera').count(), 0);
    await page.getByRole('button', { name: `Tambah ${kind}`, exact: true }).click();
    const dialog = page.locator('dialog[open]');
    await dialog.getByLabel(`Nama ${kind}`, { exact: true }).fill('Uji administrasi');
    if (kind === 'poli') await dialog.getByLabel('Dokter penanggung jawab').fill('Dokter uji');
    await dialog.getByRole('button', { name: 'Simpan', exact: true }).click();
    assert.ok(await page.getByRole('heading', { name: 'Uji administrasi', exact: true }).isVisible());
    await page.getByRole('button', { name: 'Ubah Uji administrasi', exact: true }).click();
    await page.locator('dialog[open]').getByLabel('Aktif', { exact: true }).uncheck();
    await page.locator('dialog[open]').getByRole('button', { name: 'Simpan', exact: true }).click();
    assert.ok(await page.locator('.directory-row').filter({ hasText: 'Uji administrasi' }).getByText('Nonaktif', { exact: true }).isVisible());
    await page.getByRole('textbox', { name: `Cari ${kind}`, exact: true }).fill('Tidak ditemukan xyz');
    assert.ok(await page.getByRole('heading', { name: 'Tidak ada hasil' }).isVisible());
    checks.push(`${kind}: add, edit status, search empty state, correct active navigation`);
  }
  await open('/admin/pengaturan', 375);
  await page.getByLabel('Rentang prediksi perlu konfirmasi').fill('35');
  await page.getByRole('button', { name: 'Simpan pengaturan' }).click();
  assert.ok((await page.locator('.save-notice').innerText()).includes('disimpan'));
  await page.getByRole('button', { name: 'Kembalikan nilai awal' }).click();
  assert.equal(await page.getByLabel('Rentang prediksi perlu konfirmasi').inputValue(), '30');
  checks.push('Settings: change, save, restore defaults on mobile');
  await open('/admin/jadwal', 768);
  const startTime = page.getByLabel('Mulai dr. Rina Setyaningsih, Sp.PD', { exact: true });
  await startTime.fill('09:15');
  await page.getByRole('button', { name: 'Simpan jadwal' }).click();
  assert.ok((await page.locator('.save-notice').innerText()).includes('berhasil'));
  await startTime.fill('14:00');
  assert.equal(await startTime.evaluate(n => n.validity.valid), false);
  checks.push('Schedule: local save and invalid time rejection');
  // Keep the archive's reference date local to this check. Motion uses a real frame clock.
  const history = await browser.newPage({
    storageState: await context.storageState(), viewport: { width: 375, height: 900 }, reducedMotion: 'reduce',
  });
  await history.clock.setFixedTime(new Date('2026-11-27T12:00:00+07:00'));
  await history.goto(base + '/app/riwayat');
  await history.getByRole('button', {name:'Tanggal, 9 November 2026'}).click();
  assert.ok(await history.locator('[role=grid] button:disabled').count());
  await history.locator('[role=grid] button').filter({hasText:/^10$/}).click();
  assert.ok(await history.getByRole('heading', { name: 'Belum ada sesi pada tanggal ini' }).isVisible());
  await history.getByRole('button', { name: 'Lihat 9 November 2026' }).click();
  assert.equal(await history.locator('.history-row').count(), 5);
  await history.close();
  checks.push('History: date filter and empty state recovery');
  await open('/app/dashboard', 1440);
  await page.getByRole('button', { name: 'Tutup sidebar', exact: true }).click();
  assert.ok(await page.locator('.desktop-sidebar').getByRole('link', { name: 'Lihat jadwal publik', exact: true }).isVisible());
  await page.locator('.desktop-sidebar').getByRole('link', { name: 'Lihat jadwal publik', exact: true }).click();
  await page.waitForURL('**/jadwal');
  await page.locator('.public-schedule').waitFor();
  assert.ok(await page.locator('.public-page').evaluate(n => n.getBoundingClientRect().width) > 1000);
  await page.getByRole('combobox', { name: 'Filter poli publik', exact: true }).click(); await page.getByRole('option', { name: 'Mata', exact: true }).click();
  assert.equal(await page.locator('.public-doctor').count(), 1);
  await page.getByRole('textbox', { name: 'Cari poli atau nama dokter' }).fill('Rina');
  assert.equal(await page.locator('.public-doctor').count(), 0);
  await page.getByRole('button', { name: 'Lihat semua dokter' }).click();
  assert.equal(await page.locator('.public-doctor').count(), 5);
  checks.push('Public schedule: accessible collapsed navigation, desktop layout, combined filters and reset');
  await page.route('https://router.project-osrm.org/**', route => route.fulfill({ json: { code: 'Ok', routes: [{ duration: 1800, distance: 12000 }] } }));
  await open('/k/KD-4812', 375);
  await page.getByRole('button', { name: 'Coba lokasi rumah contoh' }).click();
  await page.getByText('Rute selesai dihitung.', { exact: false }).waitFor();
  assert.ok((await page.locator('.travel-result').innerText()).includes('10.30'));
  assert.ok((await page.locator('.arrival-time .display-time').innerText()).includes('10.30'));
  assert.equal(await page.locator('.patient-message').count(), 0, 'Patient view has no notification preview');
  await page.screenshot({ path: path.join(output, 'p04-rute-otomatis.png'), fullPage: true, animations: 'disabled' });
  const mapRoute = new URL(await page.getByRole('link', { name: 'Lihat rute di Google Maps' }).getAttribute('href'));
  assert.equal(mapRoute.searchParams.get('origin'), '-7.57,110.75');
  await page.evaluate(() => Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: success => success({ coords: { latitude: -7.55, longitude: 110.77 } }) } }));
  await page.getByRole('button', { name: 'Hitung dari lokasi saya' }).click();
  await page.getByText('Rute selesai dihitung.', { exact: false }).waitFor();
  assert.ok((await page.locator('.travel-result').innerText()).includes('Lokasi perangkat'));
  await open('/app/sesi/s-pd-rina', 375);
  await page.locator('.notification-summary').click();
  assert.equal(await page.getByRole('button', { name: 'Hitung dari lokasi saya' }).count(), 0);
  await page.getByRole('button', { name: 'Hitung dari alamat pasien' }).click();
  await page.getByText('Saran dari alamat pasien siap ditinjau.', { exact: true }).waitFor();
  assert.ok((await page.locator('.patient-message').innerText()).includes('Berdasarkan alamat rumah Anda'));
  assert.ok((await page.locator('.patient-message').innerText()).includes('10.30'));
  assert.ok(await page.locator('.staff-notifications').evaluate(n => n.scrollWidth <= n.clientWidth));
  await page.screenshot({ path: path.join(output, 'p11-notifikasi-pasien.png'), fullPage: true, animations: 'disabled' });
  checks.push('POV: no WhatsApp preview on patient page; staff notification calculates from saved address without device geolocation');
  await open('/k/KD-4812', 375);
  await page.unroute('https://router.project-osrm.org/**');
  await page.route('https://router.project-osrm.org/**', route => route.fulfill({ json: { code: 'NoRoute', routes: [] } }));
  await page.getByRole('button', { name: 'Coba lokasi rumah contoh' }).click();
  await page.getByText('Rute tidak ditemukan', { exact: true }).waitFor();
  assert.equal(await page.locator('.travel-result').count(), 0);
  assert.ok((await page.locator('.arrival-time .display-time').innerText()).includes('10.51'));
  await page.evaluate(() => Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (_success, error) => error({ code: 1 }) } }));
  await page.getByRole('button', { name: 'Hitung dari lokasi saya' }).click();
  assert.ok(await page.getByText('Izin lokasi ditolak.', { exact: false }).isVisible());
  checks.push('Travel: automatic route duration, departure/header and WhatsApp preview, route failure clears stale result, location permission denial');
  await open('/', 1440);
  const ticket = page.locator('.ticket-float');
  assert.equal(await ticket.evaluate(el => getComputedStyle(el).transform), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const initialTransform = await ticket.evaluate(el => getComputedStyle(el).transform);
  await page.waitForFunction(first => {
    const el = document.querySelector('.ticket-float');
    return el && getComputedStyle(el).transform !== 'none' && getComputedStyle(el).transform !== first;
  }, initialTransform, { timeout: 5000 });
  await page.locator('.clinic-header nav').getByRole('link', { name: 'Cara kerja', exact: true }).click();
  const steps = page.getByRole('navigation', { name: 'Langkah cara kerja' });
  await steps.getByRole('button', { name: /Keberangkatan/ }).click();
  await page.getByRole('heading', { name: 'Berangkat dari lokasi Anda.' }).waitFor();
  const scene = page.getByRole('figure', { name: 'Jam kunjungan pribadi lewat WhatsApp' });
  assert.match(await scene.innerText(), /10\.51/);
  await scene.getByText('Hadir', { exact: true }).waitFor();
  assert.equal(await scene.locator('button, input, a, form').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open('/', 375);
  // The responsive layout expands the server-rendered chapter after hydration.
  const mobileChapters = page.locator('.work-story article.step-spread');
  await mobileChapters.nth(5).waitFor();
  assert.equal(await mobileChapters.count(), 6);
  const menu = page.getByRole('button', { name: 'Menu beranda' });
  await menu.click();
  const mobileDemo = page.getByRole('navigation', { name: 'Navigasi beranda' }).getByRole('link', { name: 'Alur kunjungan', exact: true });
  await mobileDemo.focus();
  await page.keyboard.press('Escape');
  assert.ok(await menu.evaluate(el => el === document.activeElement));
  await menu.click();
  await mobileDemo.click();
  await page.waitForURL('**/#demo');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  checks.push('Home: animated and reduced-motion ticket, desktop workflow, mobile chapter navigation and keyboard');
  await open('/admin/dokter', 1440);
  const searchInput = page.getByRole('textbox', { name: 'Cari dokter', exact: true });
  await searchInput.focus();
  assert.equal(await searchInput.evaluate(n => getComputedStyle(n).outlineStyle), 'none');
  assert.equal(await page.locator('.management-search').evaluate(n => getComputedStyle(n).outlineStyle), 'solid');
  assert.equal(await page.locator('.desktop-sidebar .nav-items').evaluate(n => getComputedStyle(n).scrollbarWidth), 'none');
  checks.push('Search: focus ring wraps whole field; sidebar scrollbar hidden while scrolling remains available');
  await page.locator('.desktop-sidebar').getByRole('link', { name: 'Tindak lanjut pasien', exact: true }).click();
  await page.waitForURL('**/app/tindak-lanjut');
  await page.getByRole('button', { name: 'Tinjau tindak lanjut' }).click();
  await page.getByRole('button', { name: 'Tandai selesai' }).click();
  assert.ok(await page.getByRole('heading', { name: 'Tindak lanjut pada daftar ini selesai' }).isVisible());
  await page.getByRole('button', { name: 'Atur ulang' }).click();
  assert.equal(await page.locator('.followup-row').count(), 1);
  await page.getByRole('radio', { name: 'Belum membaca (5)' }).click(); await page.waitForURL('**?jenis=terkirim'); await page.locator('.followup-row').nth(4).waitFor();
  assert.equal(await page.locator('.followup-row').count(), 5);
  checks.push('Follow-up: real navigation, review, mark complete, empty state, reset and unread filter');
  await open('/', 375);
  await page.locator('#demo').getByRole('button', { name: 'Ubah keputusan' }).click();
  await page.locator('#demo').getByRole('button', { name: 'Sesuai prediksi' }).click();
  await page.locator('#demo .wa-bubble.out').filter({hasText:'Sesuai prediksi'}).last().waitFor();
  await page.locator('#demo').getByRole('button', {name:'Hadir',exact:true}).click();
  await page.locator('#demo .wa-bubble.out').filter({hasText:'Hadir'}).waitFor();
  checks.push('Phone views: doctor confirmation and patient reply');
  assert.deepEqual(errors, [], 'Browser console must be clean');
  await writeFile(path.join(output, 'verification.json'), JSON.stringify({ base, browser: browser.version(), checks, consoleErrors: errors, screenshots: screens.map(([route, name, width, height]) => ({ route, file: `${name}.png`, viewport: { width, height }, deviceScaleFactor: 2, fullPage: true, provenance: 'Playwright capture of the locally built KapanDok mockup; source data from project docs.' })) }, null, 2));
  process.stdout.write(`${checks.length} browser checks passed; ${screens.length} proposal PNGs saved to ${output}\n`);
} finally { await browser.close(); }
