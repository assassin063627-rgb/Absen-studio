// ---------- Render HD manual: pengaturan, bingkai berkualitas tinggi, audio offline, perintah ffmpeg ----------
const HD_DEF = {tinggi:1080, rasio:'16:9', fps:24, ss:1, blur:1, sudut:180, bingkai:'jpg', mutuJpg:.93, kodek:'h264', crf:17, preset:'slow', pix:'yuv420p', bitrate:0, audio:'ya', akodek:'aac', abit:192, sr:48000, norm:true, kredit:true, dari:0, sampai:0, nama:'absen-hd', subs:true, wm:true};
const HD_RASIO = {'16:9':16/9, '9:16':9/16, '1:1':1, '4:3':4/3, '21:9':21/9, '4:5':4/5};
const HD_PRESET_UKURAN = [['720p', 720], ['1080p', 1080], ['1440p', 1440], ['4K (2160p)', 2160]];
const HD_KODEK = [['h264', 'H.264 (MP4, paling kompatibel)'], ['h265', 'H.265 / HEVC (MP4, lebih kecil)'], ['vp9', 'VP9 (WebM)'], ['av1', 'AV1 (MP4, kecil, lambat)'], ['prores', 'ProRes 422 (MOV, untuk disunting lagi)']];
const HD_PRESET_ENC = ['ultrafast', 'veryfast', 'fast', 'medium', 'slow', 'slower', 'veryslow'];
function hd(){ P.HD = P.HD || {}; for (const k in HD_DEF) if (P.HD[k] === undefined) P.HD[k] = HD_DEF[k]; return P.HD; }
function hdUkuran(H){ H = H || hd(); const t = Math.max(2, Math.round(H.tinggi/2)*2); return {W:Math.max(2, Math.round(t*(HD_RASIO[H.rasio] || 16/9)/2)*2), H:t}; }
function hdRentang(H){ H = H || hd(); const t0 = H.dari > 0 ? H.dari : (H.kredit ? -P.kredit.dur : 0), t1 = H.sampai > 0 ? Math.min(P.TOTAL, H.sampai) : P.TOTAL; return [Math.min(t0, t1 - .1), t1]; }
function hdJumlahBingkai(H){ const [a, b] = hdRentang(H); return Math.max(1, Math.ceil((b - a)*(H || hd()).fps)); }
function hdEkstensi(H){ return {h264:'mp4', h265:'mp4', av1:'mp4', vp9:'webm', prores:'mov'}[H.kodek] || 'mp4'; }
// argumen ffmpeg; {bingkai} {audio} {keluar} diganti oleh pemanggil
function hdFfmpeg(H, adaAudio){
  H = H || hd(); const a = ['-y', '-framerate', String(H.fps), '-i', '{bingkai}/%06d.' + (H.bingkai === 'png' ? 'png' : 'jpg')]; if (adaAudio) a.push('-i', '{audio}');
  const k = H.kodek;
  if (k === 'h264') a.push('-c:v', 'libx264', '-preset', H.preset, '-crf', String(H.crf), '-profile:v', H.pix === 'yuv420p' ? 'high' : 'high444', '-pix_fmt', H.pix);
  else if (k === 'h265') a.push('-c:v', 'libx265', '-preset', H.preset, '-crf', String(H.crf), '-pix_fmt', H.pix === 'yuv420p' ? 'yuv420p' : H.pix, '-tag:v', 'hvc1');
  else if (k === 'vp9') a.push('-c:v', 'libvpx-vp9', '-crf', String(H.crf + 8), '-b:v', '0', '-row-mt', '1', '-pix_fmt', H.pix);
  else if (k === 'av1') a.push('-c:v', 'libsvtav1', '-crf', String(H.crf + 10), '-preset', '6', '-pix_fmt', 'yuv420p');
  else a.push('-c:v', 'prores_ks', '-profile:v', '3', '-pix_fmt', 'yuv422p10le');
  if (H.bitrate > 0 && k !== 'prores') a.push('-maxrate', H.bitrate + 'k', '-bufsize', H.bitrate*2 + 'k');
  if (adaAudio){ const ac = k === 'vp9' ? 'libopus' : H.akodek === 'flac' ? 'flac' : H.akodek === 'pcm' ? 'pcm_s16le' : H.akodek === 'opus' ? 'libopus' : 'aac';
    a.push('-c:a', ac); if (ac === 'aac' || ac === 'libopus') a.push('-b:a', H.abit + 'k'); a.push('-ar', String(H.sr), '-shortest'); }
  if (k === 'h264' || k === 'h265' || k === 'av1' || k === 'prores') a.push('-movflags', '+faststart'); a.push('{keluar}'); return a;
}
const hdTeksPerintah = H => 'ffmpeg ' + hdFfmpeg(H, H.audio !== 'tidak').map(x => /[\s{]/.test(x) && !/^\{/.test(x) ? JSON.stringify(x) : x).join(' ');
function hdPerkiraanMB(H){ const {W, Ht} = {W:hdUkuran(H).W, Ht:hdUkuran(H).H}, d = Math.max(1, hdRentang(H)[1] - hdRentang(H)[0]); let kbps = W*Ht*H.fps*.05*Math.pow(2, (23 - H.crf)/6)/1000; if (H.kodek === 'h265') kbps *= .65; if (H.kodek === 'av1') kbps *= .55; if (H.kodek === 'prores') kbps = W*Ht*H.fps*.9/1000; if (H.bitrate > 0 && H.kodek !== 'prores') kbps = Math.min(kbps, H.bitrate); return (kbps + (H.audio === 'tidak' ? 0 : H.abit))*d/8/1024; }
function lengkapiProyek(){ for (const k of ['adegan', 'EV', 'LINES', 'SHOTS', 'CARDS', 'TRACKS', 'LOOK', 'CUACA', 'LENSA', 'RAMAI', 'BENDA', 'POSE', 'WAJAHSIMPAN', 'KURVA']) P[k] = P[k] || [];
  for (const k of ['BIBIR', 'WAJAH', 'ANIM']) P[k] = P[k] || {}; P.otomatis = {...OTO_DEF(), ...(P.otomatis || {})}; P.kredit = P.kredit || {teks:'ckr.gondang', dur:3}; }
function setProyek(o){ P = JSON.parse(JSON.stringify(o)); lengkapiProyek(); ED.sel = null; ED.pilihEv = null; ED.t = 0; sinkron(); segar(); }
// ---- bingkai ----
let _hd = null;
function hdMulai(H){ H = H || hd(); const {W, H:Ht} = hdUkuran(H), ss = Math.max(1, Math.min(3, H.ss)); ED.play = false; ED.bebas = false; siapRender(Math.round(W*ss/2)*2, Math.round(Ht*ss/2)*2);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Ht; const oc = document.createElement('canvas'); oc.width = W; oc.height = Ht; const o = oc.getContext('2d'); o.canvas = oc; const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high';
  const acc = H.blur > 1 ? document.createElement('canvas') : null; if (acc){ acc.width = W; acc.height = Ht; }
  _hd = {H, W, Ht, cv, ctx, o, acc, E:{subs:H.subs, wm:H.wm}}; return {W, H:Ht, fps:H.fps}; }
function hdSelesai(){ if (_hd){ _hd = null; pulihRender(); } }
function hdGambarSatu(t){ _rekam = {c2:_hd.ctx, o:_hd.o, W:_hd.W, H:_hd.Ht, E:_hd.E, foto:true}; ED.t = t; try { gambar(); } finally { _rekam = null; } }
function bingkaiHD(t){
  if (!_hd) hdMulai(); const h = _hd, H = h.H, N = Math.max(1, Math.round(H.blur));
  if (N <= 1) hdGambarSatu(t);
  else { const a = h.acc.getContext('2d'), lebar = (H.sudut/360)/H.fps; a.clearRect(0, 0, h.W, h.Ht); for (let k = 0; k < N; k++){ hdGambarSatu(t + ((k + .5)/N - .5)*lebar); a.globalAlpha = 1/(k + 1); a.drawImage(h.cv, 0, 0); } a.globalAlpha = 1; }
  const sumber = N > 1 ? h.acc : h.cv; return sumber.toDataURL(H.bingkai === 'png' ? 'image/png' : 'image/jpeg', H.mutuJpg);
}
// ---- audio offline ----
async function audioHDBuffer(t0, t1, sr){
  ac(); sr = sr || 48000; const dur = t1 - t0, oc = new OfflineAudioContext(2, Math.ceil((dur + .2)*sr), sr), simpan = {a:AC, d:MIX.dlgBus, m:MIX.musBus, s:MIX.sfxBus, g:MIX.master, x:MIX.dest};
  hentikanAudio(); AC = oc; const g = oc.createGain(), d = oc.createGain(), m = oc.createGain(), sf = oc.createGain(); { const hs = oc.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 3200; hs.gain.value = -5; const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9500; lp.Q.value = .5; d.connect(hs); hs.connect(lp); lp.connect(g); } m.connect(g); sf.connect(g); { const lim = oc.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25; g.connect(lim); lim.connect(oc.destination); } MIX.master = g; MIX.dlgBus = d; MIX.musBus = m; MIX.sfxBus = sf;
  let buf; try { mulaiAudio(t0); buf = await oc.startRendering(); } finally { SRC = []; AC = simpan.a; MIX.dlgBus = simpan.d; MIX.musBus = simpan.m; MIX.sfxBus = simpan.s; MIX.master = simpan.g; MIX.dest = simpan.x; }
  return buf;
}
function bufferKeWav(buf, t0, t1, norm){
  const sr = buf.sampleRate, mulai = Math.round(.06*sr), n = Math.min(buf.length - mulai, Math.round((t1 - t0)*sr)), L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L; let pk = 0;
  if (norm) for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[mulai + i]), Math.abs(R[mulai + i])); const k = norm && pk > .001 ? Math.min(4, .89/pk) : 1;
  const ab = new ArrayBuffer(44 + n*4), v = new DataView(ab), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n*4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr*4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n*4, true);
  for (let i = 0; i < n; i++){ v.setInt16(44 + i*4, Math.max(-1, Math.min(1, L[mulai + i]*k))*32767, true); v.setInt16(46 + i*4, Math.max(-1, Math.min(1, R[mulai + i]*k))*32767, true); }
  return new Blob([ab], {type:'audio/wav'});
}
async function audioHD(t0, t1){ const H = hd(); const buf = await audioHDBuffer(t0, t1, H.sr), blob = bufferKeWav(buf, t0, t1, H.norm); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(blob); }); }
function infoHD(){ const H = hd(), s = hdMulai(H), [t0, t1] = hdRentang(H); return {W:s.W, H:s.H, fps:H.fps, t0, t1, n:hdJumlahBingkai(H), ext:H.bingkai === 'png' ? 'png' : 'jpg', adaAudio:H.audio !== 'tidak', keluar:H.nama + '.' + hdEkstensi(H), ffmpeg:hdFfmpeg(H, H.audio !== 'tidak')}; }
// ---- UI ----
async function hdUji(){ ED.hdMs = null; segarPanel(); const t = ED.t, H = hd(); hdMulai(H); const w = performance.now(); const n = 3; for (let i = 0; i < n; i++){ bingkaiHD(Math.max(0, t) + i/H.fps); await new Promise(r => setTimeout(r, 0)); } ED.hdMs = (performance.now() - w)/n; hdSelesai(); ED.t = t; ED.kotor = true; segarPanel(); }
async function hdBingkaiUji(){ const H = hd(), t = ED.t; hdMulai(H); const d = bingkaiHD(t), png = H.bingkai === 'png'; hdSelesai(); ED.t = t; ED.kotor = true; const b = await (await fetch(d)).blob(); simpanBerkas(H.nama + '-uji-' + fmt(Math.max(0, t)).replace(/[:.]/g, '-') + (png ? '.png' : '.jpg'), b); }
async function hdUnduhAudio(){ ED.hdBusy = 'Merender audio…'; segarPanel(); try { const H = hd(), [t0, t1] = hdRentang(H), buf = await audioHDBuffer(t0, t1, H.sr); await simpanBerkas(H.nama + '-audio.wav', bufferKeWav(buf, t0, t1, H.norm)); } catch (e){ toast('Audio gagal: ' + e.message, 5000); } ED.hdBusy = ''; segarPanel(); }
async function hdUnduhPaket(){ ED.hdBusy = 'Mengumpulkan berkas…'; segarPanel(); try { const enc = new TextEncoder(), H = hd(), files = [{nama:'proyek.json', data:enc.encode(JSON.stringify(P))}, {nama:'render_hd.js', data:await ambilBerkas('app/render_hd.js')}, {nama:'offline.html', data:await ambilBerkas('app/offline.html')},
    {nama:'BACA-RENDER.txt', data:enc.encode(hdBacaRender(H))}]; await simpanBerkas('paket-render-hd.zip', buatZip(files)); } catch (e){ toast('Gagal: ' + e.message + (adaDiApp() ? ' (di aplikasi offline, pakai versi artefak untuk membuat paket)' : ''), 6000); } ED.hdBusy = ''; segarPanel(); }
function hdBacaRender(H){ const {W, H:Ht} = hdUkuran(H); return `PAKET RENDER HD, STUDIO ABSEN
=============================
Hasil: ${H.nama}.${hdEkstensi(H)}  (${W}x${Ht}, ${H.fps} fps, ${hdJumlahBingkai(H)} bingkai)

Perlu terpasang: Node.js 18+, ffmpeg, dan Playwright:
  npm i playwright && npx playwright install chromium

Jalankan di folder ini:
  node render_hd.js --proyek proyek.json --keluar hasil

Pilihan:
  --dari 10 --sampai 20     render sebagian (detik) untuk uji
  --lebar-ketik / --tinggi 720   timpa ukuran sementara
  --gpu                     pakai GPU bila ada (lebih cepat)
  --tanpa-ffmpeg            hanya hasilkan bingkai dan audio

Perintah ffmpeg yang dipakai:
  ${hdTeksPerintah(H)}

Render berurutan, bisa dihentikan lalu diulang: bingkai yang sudah jadi dilewati.
Transisi, efek lensa, kartu, subtitle, dan watermark sama persis dengan di editor.
`; }
function panelRenderHD(p){
  const H = hd(), {W, H:Ht} = hdUkuran(H), n = hdJumlahBingkai(H), [t0, t1] = hdRentang(H), set = (k, v) => ubah(() => { H[k] = v; }, true);
  const sl = (l, k, mn, mx, st, fm) => p.append(FD(l, el('div', {}, el('input', {type:'range', min:mn, max:mx, step:st, value:H[k], onchange:e => set(k, +e.target.value)}), el('span', {class:'note', style:'margin-left:8px'}, (fm || (v => v))(H[k])))));
  p.append(el('h3', {}, 'Render HD manual'), el('p', {class:'note'}, 'Render bingkai demi bingkai dengan kualitas penuh, lalu disusun jadi video oleh ffmpeg. Jauh lebih tajam daripada “Rekam video”, tapi dijalankan di komputer (atau minta Claude merendernya), bukan di browser ini.'));
  p.append(el('h3', {}, 'Ukuran dan kecepatan'), FD('Resolusi', el('div', {}, el('div', {class:'row2'}, HD_PRESET_UKURAN.map(([l, v]) => el('button', {class:'btn sm' + (H.tinggi === v ? ' pr' : ''), onclick:() => set('tinggi', v)}, l))), numIn(H.tinggi, x => set('tinggi', Math.max(144, Math.min(4320, Math.round(x || 1080)))), {step:2}))),
    FD('Rasio', pilihIn(Object.keys(HD_RASIO).map(k => [k, k]), H.rasio, x => set('rasio', x))), FD('Bingkai per detik', pilihIn([24, 25, 30, 48, 60].map(v => [v, v + ' fps']), H.fps, x => set('fps', +x))));
  p.append(el('p', {class:'note'}, 'Ukuran hasil: ' + W + ' × ' + Ht + ' piksel.'));
  p.append(el('h3', {}, 'Kualitas bingkai'));
  sl('Penghalus tepi (supersampling)', 'ss', 1, 3, .5, v => v + '×' + (v > 1 ? ' (render ' + Math.round(W*v) + '×' + Math.round(Ht*v) + ', lalu dikecilkan)' : ''));
  sl('Kabur gerak (sub-bingkai)', 'blur', 1, 8, 1, v => v === 1 ? 'mati' : v + ' sub-bingkai'); if (H.blur > 1) sl('Sudut rana', 'sudut', 45, 360, 15, v => v + '° (180° = film)');
  p.append(FD('Format bingkai', pilihIn([['jpg', 'JPEG (cepat, kecil)'], ['png', 'PNG (tanpa kehilangan, besar)']], H.bingkai, x => set('bingkai', x))));
  if (H.bingkai === 'jpg') sl('Mutu JPEG', 'mutuJpg', .7, 1, .01, v => Math.round(v*100) + '%');
  p.append(el('h3', {}, 'Pengodean video'), FD('Kodek', pilihIn(HD_KODEK, H.kodek, x => set('kodek', x))));
  if (H.kodek !== 'prores'){ sl('Mutu (CRF, kecil = bagus)', 'crf', 10, 30, 1, v => v + (v <= 16 ? ' (nyaris tanpa kehilangan)' : v <= 20 ? ' (sangat bagus)' : v <= 24 ? ' (bagus)' : ' (hemat ruang)'));
    if (H.kodek === 'h264' || H.kodek === 'h265') p.append(FD('Kecepatan enkode', pilihIn(HD_PRESET_ENC.map(v => [v, v]), H.preset, x => set('preset', x))));
    p.append(FD('Format warna', pilihIn([['yuv420p', 'yuv420p (kompatibel di semua pemutar)'], ['yuv444p', 'yuv444p (warna penuh, tidak semua pemutar)'], ['yuv420p10le', 'yuv420p10le (10-bit)']], H.pix, x => set('pix', x))), FD('Batas bitrate (kb/dtk)', numIn(H.bitrate || null, x => set('bitrate', Math.max(0, Math.round(x || 0))), {step:500, ph:'tanpa batas'}))); }
  p.append(el('h3', {}, 'Audio'), FD('Audio', pilihIn([['ya', 'Sertakan (dirender dari mixer editor)'], ['tidak', 'Tanpa audio']], H.audio, x => set('audio', x))));
  if (H.audio !== 'tidak') p.append(FD('Kodek audio', pilihIn([['aac', 'AAC'], ['opus', 'Opus'], ['flac', 'FLAC (tanpa kehilangan)'], ['pcm', 'PCM (WAV)']], H.akodek, x => set('akodek', x))), FD('Bitrate audio', pilihIn([128, 192, 256, 320].map(v => [v, v + ' kb/dtk']), H.abit, x => set('abit', +x))), FD('Sample rate', pilihIn([[44100, '44,1 kHz'], [48000, '48 kHz']], H.sr, x => set('sr', +x))),
    FD('Normalisasi', el('label', {}, cekIn(H.norm, x => set('norm', x)), ' naikkan volume puncak ke sekitar −1 dB')));
  p.append(el('h3', {}, 'Rentang dan isi'), FD('Kartu pembuka (kredit)', el('label', {}, cekIn(H.kredit, x => set('kredit', x)), ' sertakan di awal hasil')), FD('Subtitle', el('label', {}, cekIn(H.subs, x => set('subs', x)), ' tampilkan')), FD('Watermark', el('label', {}, cekIn(H.wm, x => set('wm', x)), ' tampilkan')),
    FD('Dari (dtk)', numIn(H.dari || null, x => set('dari', Math.max(0, x || 0)), {step:1, ph:'awal'})), FD('Sampai (dtk)', numIn(H.sampai || null, x => set('sampai', Math.max(0, x || 0)), {step:1, ph:'akhir'})),
    el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { H.dari = r3(Math.max(0, ED.t)); }, true)}, 'Dari = playhead'), el('button', {class:'btn sm', onclick:() => ubah(() => { H.sampai = r3(Math.max(0, ED.t)); }, true)}, 'Sampai = playhead'), el('button', {class:'btn sm', onclick:() => ubah(() => { H.dari = 0; H.sampai = 0; }, true)}, 'Seluruh film')),
    FD('Nama berkas', el('input', {type:'text', value:H.nama, onchange:e => set('nama', (e.target.value.trim() || 'absen-hd').replace(/[^\w\-]+/g, '-'))})));
  const mb = hdPerkiraanMB(H), dtk = ED.hdMs ? n*ED.hdMs*(H.blur > 1 ? 1 : 1)/1000 : null;
  p.append(el('h3', {}, 'Perkiraan'), el('div', {class:'lst'}, el('div', {}, el('span', {class:'x'}, 'Bingkai'), el('span', {class:'t'}, n + ' (' + fmt(t0) + ' – ' + fmt(t1) + ')')), el('div', {}, el('span', {class:'x'}, 'Ukuran berkas hasil (kasar)'), el('span', {class:'t'}, '≈ ' + (mb >= 1024 ? (mb/1024).toFixed(1) + ' GB' : Math.round(mb) + ' MB'))),
    el('div', {}, el('span', {class:'x'}, 'Ruang bingkai sementara'), el('span', {class:'t'}, '≈ ' + Math.round(n*(H.bingkai === 'png' ? W*Ht*1.2 : W*Ht*.28)/1048576/1024*10)/10 + ' GB')), el('div', {}, el('span', {class:'x'}, 'Waktu render di browser ini'), el('span', {class:'t'}, dtk ? '≈ ' + (dtk > 90 ? Math.round(dtk/60) + ' menit' : Math.round(dtk) + ' dtk') + ' (' + Math.round(ED.hdMs) + ' ms/bingkai)' : 'tekan “Uji kecepatan”'))));
  p.append(el('h3', {}, 'Aksi'), ED.hdBusy ? el('p', {class:'note'}, ED.hdBusy) : null,
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:hdBingkaiUji}, '🖼 Bingkai uji di playhead'), el('button', {class:'btn', onclick:hdUji}, '⏱ Uji kecepatan'), el('button', {class:'btn', disabled:!!ED.hdBusy, onclick:hdUnduhAudio}, '🔊 Unduh audio (WAV)')),
    el('div', {class:'row2'}, el('button', {class:'btn', disabled:!!ED.hdBusy, onclick:hdUnduhPaket}, '📦 Unduh paket render'), el('button', {class:'btn', onclick:() => { const tx = hdBacaRender(H); try { navigator.clipboard.writeText(tx).then(() => toast('Petunjuk tersalin.')); } catch (e){ toast('Tidak bisa menyalin di sini.'); } }}, 'Salin petunjuk')));
  p.append(el('h3', {}, 'Perintah ffmpeg'), el('pre', {style:'white-space:pre-wrap;word-break:break-all;font-size:11px;background:var(--bg2,#0003);padding:8px;border-radius:6px;margin:0'}, hdTeksPerintah(H)),
    el('p', {class:'note'}, 'Paket render berisi proyek ini, skrip render_hd.js, dan versi offline editor. Tidak ada yang dikirim ke server. Atau cukup minta Claude: “render HD proyek ini”.'), el('button', {class:'btn', onclick:() => panduan('hd')}, 'Panduan'));
}
PANDUAN.push(['hd', 'Render dan ekspor HD manual', 'hd', [
  '# Beda dengan Rekam video', '“Rekam video” merekam layar secara langsung, jadi kualitasnya bergantung pada kecepatan komputer. Render HD menggambar tiap bingkai satu per satu dengan kualitas penuh, lalu menyusunnya dengan ffmpeg.',
  '# Pengaturan', '- Resolusi sampai 4K, rasio, dan fps.', '- Supersampling menghaluskan tepi; kabur gerak menggabungkan beberapa sub-bingkai.', '- Kodek H.264, H.265, VP9, AV1, atau ProRes, mutu (CRF), dan batas bitrate.', '- Audio dirender dari mixer editor (efek, kurva volume, musik) ke WAV, lalu dikodekan.',
  '# Cara menjalankan', 'Tekan “Unduh paket render”, ikuti BACA-RENDER.txt, atau minta Claude merendernya. “Bingkai uji” dan “Uji kecepatan” membantu mencoba pengaturan sebelum render panjang.']]);
