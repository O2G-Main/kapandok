import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { performance } from 'node:perf_hooks';

const web = process.env.API_WEB_URL ?? 'http://127.0.0.1:3001';
const api = process.env.KAPANDOK_API ?? 'http://127.0.0.1:8011/api/v1';
assert.ok(['127.0.0.1','localhost'].includes(new URL(api).hostname));
assert.equal((await (await fetch(api + '/meta')).json()).mode,'demo');
if (!process.argv.includes('--reset-demo')) throw new Error('Tambahkan --reset-demo untuk menguji dataset lokal khusus demo.');

async function reset() {
  const response = await fetch(api+'/demo/reset', {method:'POST',headers:{'X-Demo-Role':'admin'}});
  assert.equal(response.status,200);
}

const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH});
const errors=[];
try {
  for (let round=1;round<=2;round++) {
    await reset();
    const contexts=await Promise.all(Array.from({length:4},()=>browser.newContext({reducedMotion:'reduce'})));
    try {
      const [doctor,patient,staff,lobby]=await Promise.all(contexts.map(c=>c.newPage()));
      for(const page of [doctor,patient,staff,lobby]) page.on('pageerror',e=>errors.push(e.message));
      const start=performance.now();
      await Promise.all([
        doctor.goto(web+'/dokter/s-pd-rina?tampilan=wa',{waitUntil:'domcontentloaded'}),
        patient.goto(web+'/k/KD-4812?tampilan=wa',{waitUntil:'domcontentloaded'}),
        staff.goto(web+'/app/sesi/s-pd-rina',{waitUntil:'domcontentloaded'}),
        lobby.goto(web+'/layar/ruang-tunggu',{waitUntil:'domcontentloaded'}),
      ]);
      await patient.locator('.wa-bubble').filter({hasText:'Berangkat pukul 10.51'}).waitFor();
      await doctor.getByRole('button',{name:'Ubah keputusan'}).click();
      await doctor.getByRole('button',{name:'Ubah jam mulai'}).click();
      await doctor.getByRole('button',{name:'+30 menit',exact:true}).click();
      await patient.locator('.wa-bubble').filter({hasText:'Berangkat pukul 11.21, tiba di poli 11.45, dan perkiraan dipanggil 12.00'}).waitFor();
      await staff.locator('.session-head .display-time').filter({hasText:'10.45'}).waitFor();
      await lobby.getByRole('row').filter({hasText:'Rina Setyaningsih'}).getByText('10.45').waitFor();
      const [reply] = await Promise.all([
        patient.waitForResponse(response => response.url().endsWith('/demo/pasien/KD-4812/balasan') && response.request().method() === 'POST'),
        patient.getByRole('button',{name:'Hadir',exact:true}).click(),
      ]);
      assert.equal(reply.status(), 200);
      assert.equal((await reply.json()).log.kind, 'pesan.dibalas');
      await staff.reload({waitUntil:'domcontentloaded'});
      await staff.locator('.session-head .display-time').filter({hasText:'10.45'}).waitFor();
      const visit=await (await fetch(api+'/kunjungan?kode=KD-4812')).json();
      assert.equal(visit.kunjungan.status_pesan,'hadir');
      assert.ok(performance.now()-start<180000);
      console.log('Putaran '+round+' · 4 profil browser · '+((performance.now()-start)/1000).toFixed(1)+' detik');
    } finally { await Promise.all(contexts.map(c=>c.close())); }
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await reset(); }
