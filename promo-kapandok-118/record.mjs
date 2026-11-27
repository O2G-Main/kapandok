import { chromium } from '../web/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
mkdirSync('work', { recursive: true });
const origin = process.env.KAPANDOK_URL || 'http://localhost:3000';
const rehearse = process.argv.includes('--rehearse');
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || '/usr/bin/brave' });
try {
  const size = { width: 1280, height: 720 };
  const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce',
    ...(!rehearse && {recordVideo: {dir: 'work', size}}) });
  await context.route('**/api/v1/**', route => route.abort());
  const p = await context.newPage();
  p.setDefaultTimeout(7500);
  await p.goto(origin + '/masuk');
  await p.getByRole('button', {name: /^Admin/}).click();
  await p.locator('.overview-hero').waitFor();
  await p.goto(origin);
  await p.locator('.visit-ticket').waitFor();
  await p.evaluate(() => document.fonts.ready);
  // Crop to the product in the capture tab. Keep the underlying application intact.
  await p.addStyleTag({content: '.topbar,.wa-lock,.wa-day,[data-nextjs-toast]{visibility:hidden!important}'});
  const nav = async (path, selector) => {
    await p.evaluate(path => window.next.router.push(path), path);
    await p.locator(selector).first().waitFor();
  };
  const start = performance.now();
  const at = async (t) => p.waitForTimeout(rehearse ? 100 : Math.max(0,start + t*1000-performance.now()));
  const btn = name => p.getByRole('button',{name,exact:true}).click();
  const doctor = () => nav('/dokter/s-pd-rina?tampilan=wa','.wa');
  const patient = () => nav('/k/KD-4812?tampilan=wa','.wa');
  const detail = () => nav('/app/sesi/s-pd-rina','.session-head');
  await at(13); await detail();
  await at(30); await doctor(); await btn('Ubah keputusan');
  await at(36); await btn('Sesuai prediksi');
  await at(43); await patient();
  await at(58); await btn('Hadir');
  await at(61); await btn('Buka tampilan pasien');
  await at(64); await detail();
  await at(70); await p.locator('.queue-controls').scrollIntoViewIfNeeded();
  await at(74); await p.getByRole('textbox',{name:'Cari di antrean'}).fill('KD-4812');
  await at(79); await doctor(); await btn('Ubah keputusan'); await btn('Batal praktik');
  await at(84); await btn('Ya, batalkan praktik');
  await at(86); await patient();
  await p.getByText(/Praktik hari ini dibatalkan/).first().waitFor();
  await btn('Jadwal ulang'); await p.getByRole('link',{name:'Pilih slot pengganti'}).click();
  await p.getByRole('radio').first().check();
  await at(94); await nav('/admin/laporan','.report-heading');
  await p.getByText('16,8',{exact:true}).first().waitFor();
  await at(107); await p.goto(origin);
  await p.locator('.visit-ticket').getByText('10.51', {exact:true}).waitFor();
  await at(118);
  const video = p.video();
  await context.close();
  if (video) {
    const file = await video.path();
    const duration = Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file]));
    execFileSync('ffmpeg',['-loglevel','error','-y','-ss',String(Math.max(0,duration-118)),'-i',file,'-vf','fps=30,tpad=stop_mode=clone:stop_duration=1','-t','118','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','work/recorded.mp4']);
    renameSync('work/recorded.mp4','cadangan-gambar.mp4');
    unlinkSync(file);
  }
} finally {await browser.close();}
