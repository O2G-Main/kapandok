import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
try {
  for (const base of [process.env.MOCK_URL ?? 'http://127.0.0.1:3000', process.env.API_WEB_URL ?? 'http://127.0.0.1:3001']) {
    for (const width of [390, 1440]) {
      for (const role of ['Petugas poli', 'Admin']) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: role === 'Admin' ? 'reduce' : 'no-preference' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const main = page.locator('main#konten');
        const mobile = width < 1200;
        async function menu() {
          if (!mobile) return page.locator('.desktop-sidebar');
          await page.getByRole('button', { name: 'Buka menu', exact: true }).click();
          return page.getByRole('dialog', { name: 'Navigasi' });
        }
        async function select(label) {
          await (await menu()).getByRole('link', { name: label, exact: true }).click();
        }
        await page.goto(base + '/masuk');
        await page.getByRole('button', { name: new RegExp('^' + role) }).click();
        await main.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();

        assert.equal(await main.getByRole('link', { name: /Pasien terjadwal/ }).count(), 0);
        await main.getByRole('link', { name: 'Lihat semua sesi' }).click();
        await page.waitForURL('**/app');
        await main.getByRole('heading', { name: /Sesi praktik/ }).waitFor();
        assert.equal(await main.locator('.session-row,.normal-row').count(), 5);
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth), 'none');
        for (const label of ['Filter poli', 'Filter status sesi']) {
          const filter = main.getByRole('combobox', { name: label, exact: true });
          await filter.click();
          const listbox = main.getByRole('listbox', { name: label });
          const bounds = await listbox.boundingBox();
          assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width + 1, label);
          const options = listbox.getByRole('option');
          for (const option of await options.all()) await option.click({ trial: true, timeout: 3000 });
          await filter.press('Escape');
        }
        await main.getByRole('combobox', { name: 'Filter poli', exact: true }).click();
        await main.getByRole('option', { name: 'Bedah', exact: true }).click();
        await page.waitForURL('**?poli=Bedah');
        await main.locator('.session-row').filter({hasText: 'dr. Agus'}).waitFor();
        await main.getByRole('link', {name:'Riwayat sesi'}).click();
        await main.getByRole('heading', {name:'Riwayat sesi'}).waitFor();
        await select('Dashboard');
        await main.getByRole('link', {name:/Perlu perhatian/}).click();
        await page.waitForURL('**?status=perhatian');
        await page.reload();
        await main.locator('#perhatian .session-row').first().waitFor();
        assert.equal(await main.locator('.session-row').count(), 3);
        await page.goBack();
        await main.getByRole('link', {name:/Pantau konfirmasi/}).click();
        await page.waitForURL('**?status=konfirmasi-batal');
        await main.locator('#perhatian .session-row').first().waitFor();
        assert.equal(await main.locator('.session-row').count(), 2);
        await select('Dashboard');
        await main.getByRole('link', {name:/Lihat antrean dr/}).click();
        await main.getByRole('heading', {name:'Detail sesi'}).waitFor();
        const nav = await menu();
        assert.equal(await nav.locator('[aria-current=page]').innerText(), 'Sesi praktik');
        assert.equal(await nav.getByRole('button',{name:'Administrasi'}).count(), role === 'Admin' ? 1 : 0);
        await nav.getByRole('link',{name:'Tindak lanjut pasien',exact:true}).click();
        await main.getByText('6 pasien menunggu tindak lanjut').waitFor();
        await main.getByRole('button',{name:'Tinjau tindak lanjut'}).click();
        await main.getByRole('button',{name:'Tandai selesai'}).click();
        await main.getByText('5 pasien menunggu tindak lanjut').waitFor();
        const after = await menu();
        assert.equal(await after.getByRole('link',{name:'Tindak lanjut pasien',exact:true}).getAttribute('aria-description'), '5 pasien menunggu tindak lanjut');
        await after.getByRole('link',{name:'Dashboard',exact:true}).click();
        await main.getByRole('link',{name:'Tindak lanjut pasien (5)'}).waitFor();
        await main.getByRole('link',{name:/Tindak lanjuti permintaan jadwal ulang.*0 pasien/}).click();
        await main.getByRole('radio',{name:'Minta jadwal ulang (0)'}).waitFor();
        await page.getByRole('textbox',{name:'Cari pasien atau kode booking',exact:true}).first().fill('KD-4812');
        await page.locator('.topbar input').press('Enter');
        await main.getByText('1 pasien ditemukan').waitFor();
        await main.getByRole('link',{name:'Status pesan',exact:true}).click();
        await main.getByRole('heading',{name:'Status pesan'}).waitFor();
        await main.locator('.directory-row').filter({hasText:'KD-6976'}).getByText('Jadwal ulang').waitFor();

        if (role === 'Admin') {
          await page.goto(base + '/admin/dokter/baru');
          const admin = await menu();
          await admin.getByRole('link',{name:'Dokter',exact:true}).waitFor();
          assert.equal(await admin.locator('[aria-current=page]').innerText(),'Dokter');
          await admin.getByRole('button',{name:'Administrasi'}).click();
          await admin.getByRole('link',{name:'Integrasi'}).click();
          await main.getByLabel('File CSV').setInputFiles({
            name:'kunjungan.csv', mimeType:'text/csv',
            buffer:Buffer.from('nama_pasien,no_wa,poli,dokter,tanggal,slot_awal\nPasien contoh,0800000000,Mata,Dokter contoh,2026-11-09,09.00'),
          });
          await main.getByRole('button',{name:'Lihat pratinjau'}).click();
          await main.getByRole('button',{name:'Impor 1 baris valid'}).click();
          await main.getByText('1 kunjungan tersimpan di sesi ini.').waitFor();
          await select('Pasien');
          await main.getByText(/Pasien contoh/).waitFor();
          await main.getByRole('link',{name:'Status pesan'}).click();
          await main.getByText('Sumber ini belum menyediakan status pesan per kunjungan.').waitFor();
          await select('Tindak lanjut pasien');
          await main.getByText('Sumber ini belum menyediakan daftar pasien yang perlu dihubungi.').waitFor();
        } else {
          await page.goto(base + '/admin/log');
          await page.waitForURL('**/403');
        }
        assert.deepEqual(errors, []);
        await page.close();
        console.log(base, width, role, 'lulus');
      }
    }
  }
} finally {
  await browser.close();
}
