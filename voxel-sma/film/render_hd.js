// Render HD Studio Absen: node render_hd.js --proyek proyek.json --keluar hasil [--dari 0 --sampai 10] [--tinggi 720] [--gpu] [--tanpa-ffmpeg] [--html offline.html]
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {spawnSync} = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
(async () => {
  const html = path.resolve(arg('html', fs.existsSync(path.join(__dirname, 'offline.html')) ? path.join(__dirname, 'offline.html') : path.join(__dirname, 'app', 'offline.html')));
  const keluar = path.resolve(arg('keluar', 'hasil')), dir = path.join(keluar, 'bingkai'); fs.mkdirSync(dir, {recursive:true});
  const args = arg('gpu', false) ? [] : ['--use-gl=angle', '--use-angle=swiftshader'];
  const b = await chromium.launch({args}), p = await b.newPage({viewport:{width:1280, height:720}});
  p.on('pageerror', e => console.log('PE', e.message)); await p.addInitScript(() => { localStorage.setItem('studio-absen/oto', '0'); localStorage.setItem('studio-absen/pref', JSON.stringify({sambutan:true})); });
  await p.goto('file://' + html); await p.waitForFunction(() => window.__studioSiap, null, {timeout:180000});
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });   // hentikan putaran tampilan; render dipicu manual
  const pr = arg('proyek', null); if (pr) await p.evaluate(j => __studio.setProyek(JSON.parse(j)), fs.readFileSync(pr, 'utf8'));
  const ov = {}; for (const [k, f] of [['dari', 'dari'], ['sampai', 'sampai'], ['tinggi', 'tinggi'], ['fps', 'fps'], ['ss', 'ss'], ['blur', 'blur']]){ const v = arg(k, null); if (v !== null && v !== true) ov[f] = +v; }
  if (Object.keys(ov).length) await p.evaluate(o => Object.assign(__studio.P.HD = __studio.P.HD || {}, o), ov);
  const info = await p.evaluate(() => __studio.infoHD()); console.log('Render', info.W + 'x' + info.H, info.fps + 'fps', info.n, 'bingkai', info.t0.toFixed(1) + '–' + info.t1.toFixed(1) + 's');
  const t0 = Date.now();
  for (let f = 0; f < info.n; f++){ const fn = path.join(dir, String(f).padStart(6, '0') + '.' + info.ext); if (fs.existsSync(fn)) continue;
    const d = await p.evaluate(t => __studio.bingkaiHD(t), info.t0 + f/info.fps); fs.writeFileSync(fn + '.tmp', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(fn + '.tmp', fn);
    if (f % 25 === 0) console.log('bingkai', f + '/' + info.n, ((Date.now() - t0)/1000).toFixed(0) + ' dtk'); }
  let audio = null; if (info.adaAudio){ audio = path.join(keluar, 'audio.wav'); if (!fs.existsSync(audio)){ console.log('audio…'); const w = await p.evaluate(([a, z]) => __studio.audioHD(a, z), [info.t0, info.t1]); fs.writeFileSync(audio, Buffer.from(w, 'base64')); } }
  await b.close();
  if (arg('tanpa-ffmpeg', false)){ console.log('Selesai (tanpa ffmpeg). Bingkai di', dir); return; }
  const out = path.join(keluar, info.keluar), a = info.ffmpeg.map(x => x.replace('{bingkai}', dir).replace('{audio}', audio || '').replace('{keluar}', out));
  console.log('ffmpeg', a.join(' ')); const r = spawnSync('ffmpeg', a, {stdio:'inherit'}); console.log(r.status === 0 ? 'SELESAI: ' + out : 'ffmpeg gagal (kode ' + r.status + ')');
})();
