// ======================= STUDIO ABSEN: pengujian & simulasi =======================
const UJI = {hasil:null, perf:null, rekam:null, acuan:null, galat:[], jalan:null, topeng:'mati', bandingan:null};
(function(){ const catat = (jenis, pesan) => { UJI.galat.push({w:Date.now(), jenis, pesan:String(pesan).slice(0, 300)}); if (UJI.galat.length > 50) UJI.galat.shift(); };
  addEventListener('error', e => catat('galat', (e.message || 'galat') + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : '')));
  addEventListener('unhandledrejection', e => catat('janji ditolak', e.reason && e.reason.message || e.reason));
  const ce = console.error; console.error = function(...a){ try { catat('console.error', a.map(x => x && x.message || String(x)).join(' ')); } catch (e){} return ce.apply(this, a); }; })();
// ---------- pemeriksaan proyek ----------
function ujiPeriksa(){
  const r = [], T = P.TOTAL, tb = (st, judul, detail, t) => r.push({st, judul, detail, t}), n = id => nm(id), sub = s => String(s).slice(0, 34);
  const tanpa = P.LINES.filter(l => !l.suara); tb(tanpa.length ? 'warn' : 'ok', 'Suara dialog', tanpa.length ? tanpa.length + ' dialog belum bersuara (mulut tetap bergerak sesuai teks?). Contoh: ' + n(tanpa[0].id) + ' “' + sub(tanpa[0].teks) + '”' : 'Semua dialog punya suara.', tanpa[0] && tanpa[0].t0);
  const hilang = [...P.LINES.filter(l => l.suara && !PUSTAKA[l.suara]).map(l => ({k:l.suara, t:l.t0})), ...P.TRACKS.filter(t => !PUSTAKA[t.berkas]).map(t => ({k:t.berkas, t:t.t}))];
  tb(hilang.length ? 'gagal' : 'ok', 'Berkas suara', hilang.length ? hilang.length + ' acuan ke berkas yang tidak ada: ' + [...new Set(hilang.map(h => h.k))].slice(0, 4).join(', ') : 'Semua berkas suara tersedia.', hilang[0] && hilang[0].t);
  const sh = P.SHOTS.slice().sort((a, b) => a.t0 - b.t0), ms = [];
  if (!sh.length) ms.push(['Belum ada kamera', 0]); else { if (sh[0].t0 > .05) ms.push(['Kamera baru mulai di ' + fmt(sh[0].t0), 0]); for (let i = 1; i < sh.length; i++){ const d = sh[i].t0 - sh[i - 1].t1; if (d > .05) ms.push(['Celah kamera ' + d.toFixed(1) + ' dtk', sh[i - 1].t1]); else if (d < -.05) ms.push(['Kamera tumpang tindih ' + (-d).toFixed(1) + ' dtk', sh[i].t0]); } if (sh[sh.length - 1].t1 < T - .05) ms.push(['Kamera berakhir sebelum film selesai', sh[sh.length - 1].t1]); }
  tb(ms.length ? 'warn' : 'ok', 'Kamera', ms.length ? ms.length + ' masalah. ' + ms[0][0] : sh.length + ' shot menutup seluruh film.', ms[0] && ms[0][1]);
  const dup = []; const l2 = FILM.LINES.slice().sort((a, b) => a.t0 - b.t0); for (let i = 1; i < l2.length; i++) if (l2[i].id === l2[i - 1].id && l2[i].t0 < l2[i - 1].t1 - .05) dup.push(l2[i]);
  tb(dup.length ? 'warn' : 'ok', 'Dialog tumpang tindih', dup.length ? dup.length + ' dialog tokoh yang sama saling tumpang tindih. Contoh: ' + n(dup[0].id) : 'Tidak ada tokoh yang bicara dua kali bersamaan.', dup[0] && dup[0].t0);
  const cepat = FILM.LINES.filter(l => { const d = l.t1 - l.t0; return d > 0 && String(l.teks).length/d > 22; }), panjang = P.LINES.filter(l => String(l.teks).length > 110);
  tb(cepat.length ? 'warn' : 'ok', 'Kecepatan baca subtitle', cepat.length ? cepat.length + ' subtitle lebih dari 22 huruf per detik (sulit dibaca). Contoh: “' + sub(cepat[0].teks) + '”' : 'Kecepatan baca subtitle wajar.', cepat[0] && cepat[0].t0);
  tb(panjang.length ? 'warn' : 'ok', 'Panjang subtitle', panjang.length ? panjang.length + ' dialog lebih dari 110 huruf (akan jadi banyak baris).' : 'Panjang subtitle wajar.', panjang[0] && panjang[0].t0);
  const luar = [...P.EV.filter(e => e.t > T).map(e => e.t), ...P.CARDS.filter(c => c.t0 > T).map(c => c.t0), ...(P.BENDA || []).filter(b => b.t0 > T).map(b => b.t0), ...P.LINES.filter(l => l.t0 > T).map(l => l.t0)];
  tb(luar.length ? 'warn' : 'ok', 'Di luar durasi', luar.length ? luar.length + ' unsur dimulai setelah film selesai (' + fmt(T) + ').' : 'Semua unsur berada dalam durasi film.', luar[0]);
  const rusak = [['LOOK', 'Cahaya'], ['CUACA', 'Cuaca'], ['LENSA', 'Efek kamera'], ['BENDA', 'Benda'], ['CARDS', 'Kartu']].flatMap(([k, nama]) => (P[k] || []).filter(x => x.t1 != null && x.t1 <= x.t0).map(x => ({nama, t:x.t0})));
  tb(rusak.length ? 'gagal' : 'ok', 'Rentang waktu', rusak.length ? rusak.length + ' unsur berdurasi nol atau negatif (' + rusak[0].nama + ').' : 'Semua rentang waktu valid.', rusak[0] && rusak[0].t);
  const ad = P.adegan, urut = ad.every((a, i) => i === 0 || a.t0 >= ad[i - 1].t0);
  tb(urut && ad.length ? 'ok' : 'gagal', 'Adegan', urut && ad.length ? ad.length + ' adegan berurutan.' : 'Urutan waktu adegan tidak benar.');
  const E = ek(), s = ukuranEkspor(E), berat = s.H >= 1080 && E.fps >= 60; tb(berat ? 'warn' : 'ok', 'Pengaturan ekspor', s.W + '×' + s.H + ' ' + E.fps + ' fps, ' + E.mbps + ' Mbps' + (berat ? ': sangat berat untuk perekaman waktu nyata, pertimbangkan 30 fps.' : '.'));
  const ukr = Math.round(JSON.stringify(P).length/1024); tb(ukr > 600 ? 'warn' : 'ok', 'Ukuran proyek', ukr + ' KB' + (ukr > 600 ? ' (mendekati batas berbagi ruang bersama).' : '.'));
  UJI.hasil = {w:Date.now(), r}; return r;
}
// ---------- uji performa ----------
async function ujiPerforma(n){
  if (UJI.jalan) return; UJI.jalan = 'perf'; jeda(); const t0 = ED.t, w = [], gl = renderer.getContext(); segarPanel();
  for (let i = 0; i < n; i++){ const t = P.TOTAL*(i + .5)/n; ED.t = t; ED.bebas = false; ED.kotor = false; const a = performance.now(); try { gambar(); gl.finish(); } catch (e){} w.push({t, ms:performance.now() - a}); UJI.perfNow = (i + 1) + '/' + n; if (i % 3 === 2){ await new Promise(r => setTimeout(r, 0)); } }
  const ms = w.map(x => x.ms), rata = ms.reduce((a, b) => a + b, 0)/ms.length, urut = w.slice().sort((a, b) => b.ms - a.ms);
  UJI.perf = {w:Date.now(), n, rata, maks:urut[0].ms, fps:1000/Math.max(1, rata), lambat:urut.slice(0, 5), panggilan:renderer.info.render.calls, segitiga:renderer.info.render.triangles}; UJI.jalan = null; ED.t = t0; ED.kotor = true; segarPanel();
}
// ---------- uji rekam singkat ----------
async function ujiRekam(dtk){ if (UJI.jalan || ED.rec) return; UJI.jalan = 'rekam'; const dari = Math.max(0, Math.min(P.TOTAL - 1, ED.t)); segarPanel(); await rekam({uji:true, dari, sampai:Math.min(P.TOTAL, dari + dtk), kredit:false}); if (!_rekam && UJI.jalan === 'rekam'){ UJI.jalan = null; segarPanel(); } }
function ujiRekamSelesai(blob, R){ const dur = Math.max(.1, (performance.now() - R.mulaiJam)/1000), E = R.E, rencana = Math.max(.5, R.akhir - R.dari);
  UJI.rekam = {w:Date.now(), fps:R.n/dur, fpsTarget:E.fps, mb:blob.size/1048576, dtkRencana:rencana, dtkNyata:dur, perDtk:blob.size/1048576/dur, ext:R.M.ext, W:R.W, H:R.H, perkiraan:blob.size/1048576/rencana*(P.TOTAL + (E.kredit ? P.kredit.dur : 0))}; UJI.jalan = null; segarPanel(); }
// ---------- pembanding visual ----------
const ACUAN_KUNCI = 'studio-absen/acuan', ACUAN_N = 24;
function ambilBingkai(t){ const k = document.createElement('canvas'); k.width = 128; k.height = 72; ED.t = t; ED.bebas = false; ED.kotor = false;
  try { gambar(); k.getContext('2d').drawImage(renderer.domElement, 0, 0, 128, 72); return k; } catch (e){ console.error(e); return null; } }
async function ujiAcuan(simpan){
  if (UJI.jalan) return; UJI.jalan = 'acuan'; jeda(); const t0 = ED.t, hasil = []; segarPanel();
  for (let i = 0; i < ACUAN_N; i++){ const t = P.TOTAL*(i + .5)/ACUAN_N, k = ambilBingkai(t); if (k) hasil.push({t, k}); UJI.perfNow = (i + 1) + '/' + ACUAN_N; if (i % 4 === 3) await new Promise(r => setTimeout(r, 0)); }
  ED.t = t0; ED.kotor = true;
  if (simpan){ const o = {w:Date.now(), total:P.TOTAL, judul:P.judul || '', f:hasil.map(h => ({t:h.t, u:h.k.toDataURL('image/jpeg', .7)}))}; try { localStorage.setItem(ACUAN_KUNCI, JSON.stringify(o)); UJI.acuan = o; toast('Acuan visual disimpan (' + hasil.length + ' bingkai).'); } catch (e){ toast('Penyimpanan browser penuh; acuan tidak tersimpan.'); } UJI.bandingan = null; }
  else { const o = ujiBacaAcuan(); if (!o){ toast('Belum ada acuan.'); } else { const out = []; for (let i = 0; i < o.f.length; i++){ const img = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = o.f[i].u; }); const now = hasil.find(h => Math.abs(h.t - o.f[i].t) < .01); if (!img || !now) continue;
      const a = document.createElement('canvas'); a.width = 128; a.height = 72; const ca = a.getContext('2d'); ca.drawImage(img, 0, 0); const A = ca.getImageData(0, 0, 128, 72).data, B = now.k.getContext('2d').getImageData(0, 0, 128, 72).data; let s = 0; for (let j = 0; j < A.length; j += 4) s += Math.abs(A[j] - B[j]) + Math.abs(A[j + 1] - B[j + 1]) + Math.abs(A[j + 2] - B[j + 2]);
      out.push({t:o.f[i].t, skor:s/(A.length/4*3*255)*100, a:o.f[i].u, b:now.k.toDataURL('image/jpeg', .7)}); }
    UJI.bandingan = {w:Date.now(), acuan:o.w, out}; } }
  UJI.jalan = null; segarPanel();
}
function ujiBacaAcuan(){ if (UJI.acuan) return UJI.acuan; try { const s = localStorage.getItem(ACUAN_KUNCI); if (s) return UJI.acuan = JSON.parse(s); } catch (e){} return null; }
// ---------- topeng rasio (pratinjau saja) ----------
const TOPENG = {mati:null, '16:9':16/9, '9:16':9/16, '1:1':1, '4:3':4/3, '21:9':21/9};
function ujiTopeng(c, W, H){ const r = TOPENG[UJI.topeng]; if (!r) return; let w = W, h = H; if (W/H > r) w = H*r; else h = W/r; const x = (W - w)/2, y = (H - h)/2; c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(0, 0, W, y); c.fillRect(0, y + h, W, H - y - h); c.fillRect(0, y, x, h); c.fillRect(x + w, y, W - x - w, h); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.strokeRect(x, y, w, h); c.fillStyle = '#fff'; c.font = '600 13px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('Rasio ' + UJI.topeng + ' (simulasi)', x + 8, y + 6); }
// ---------- langkah frame & laju ----------
function ujiLangkah(dt){ jeda(); lompat(ED.t + dt); }
function ujiLaporan(){
  const L = ['LAPORAN UJI STUDIO ABSEN', new Date().toLocaleString('id-ID'), 'Proyek: ' + (P.judul || '-') + ' · durasi ' + fmt(P.TOTAL), ''];
  const gl = renderer.getContext(); let gpu = ''; try { const x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch (e){}
  L.push('Perangkat: ' + navigator.userAgent, 'GPU: ' + (gpu || '-'), 'Layar: ' + innerWidth + '×' + innerHeight + ' @' + (devicePixelRatio || 1) + 'x', '');
  const r = UJI.hasil ? UJI.hasil.r : ujiPeriksa(); L.push('PEMERIKSAAN'); r.forEach(x => L.push(' [' + ({ok:'OK', warn:'PERINGATAN', gagal:'GAGAL'})[x.st] + '] ' + x.judul + ': ' + x.detail + (x.t != null ? ' (di ' + fmt(x.t) + ')' : '')));
  if (UJI.perf){ const p = UJI.perf; L.push('', 'PERFORMA (' + p.n + ' sampel)', ' rata-rata ' + p.rata.toFixed(1) + ' ms (~' + p.fps.toFixed(0) + ' fps), terlambat ' + p.maks.toFixed(1) + ' ms, ' + p.panggilan + ' draw call, ' + p.segitiga + ' segitiga', ' terlambat di: ' + p.lambat.map(x => fmt(x.t) + ' (' + x.ms.toFixed(0) + ' ms)').join(', ')); }
  if (UJI.rekam){ const q = UJI.rekam; L.push('', 'UJI REKAM', ' ' + q.W + '×' + q.H + ' ' + q.ext + ': tercapai ' + q.fps.toFixed(1) + ' fps dari target ' + q.fpsTarget + ', perkiraan file seluruh film ' + q.perkiraan.toFixed(1) + ' MB'); }
  if (UJI.bandingan){ const b = UJI.bandingan.out.filter(x => x.skor > 3); L.push('', 'PEMBANDING VISUAL', ' ' + b.length + ' dari ' + UJI.bandingan.out.length + ' bingkai berubah > 3%' + (b.length ? ': ' + b.map(x => fmt(x.t) + ' (' + x.skor.toFixed(0) + '%)').join(', ') : '')); }
  L.push('', 'GALAT TERCATAT (' + UJI.galat.length + ')', ...UJI.galat.map(g => ' ' + new Date(g.w).toLocaleTimeString('id-ID') + ' ' + g.jenis + ': ' + g.pesan)); return L.join('\n');
}
function panelUji(p){
  const lencana = {ok:['✔', '#1f9d6b'], warn:['⚠', '#d98a00'], gagal:['✖', '#c0392b']}, fT = t => fmt(Math.max(0, t || 0));
  p.append(el('h3', {}, 'Pengujian dan simulasi'), el('p', {class:'note'}, 'Alat untuk memeriksa proyek sebelum direkam: pemeriksaan otomatis, uji performa, uji rekam singkat, pembanding visual, simulasi rasio layar, dan pemutaran lambat.'));
  // pemeriksaan
  p.append(el('h3', {}, '1. Pemeriksaan proyek'), el('button', {class:'btn pr', onclick:() => { ujiPeriksa(); segarPanel(); }}, UJI.hasil ? 'Periksa ulang' : 'Jalankan pemeriksaan'));
  if (UJI.hasil){ const r = UJI.hasil.r, g = r.filter(x => x.st === 'gagal').length, w = r.filter(x => x.st === 'warn').length; p.append(el('p', {class:'note'}, g + ' gagal · ' + w + ' peringatan · ' + (r.length - g - w) + ' lolos'),
    ...r.map(x => el('div', {class:'kv'}, el('div', {style:'display:flex;gap:6px;align-items:baseline'}, el('span', {style:'color:' + lencana[x.st][1] + ';font-weight:800'}, lencana[x.st][0]), el('b', {}, x.judul)), el('div', {class:'note', style:'margin:0'}, x.detail), x.t != null && x.st !== 'ok' ? el('button', {class:'btn sm', style:'margin-top:3px', onclick:() => lompat(x.t)}, 'Ke ' + fT(x.t)) : ''))); }
  // performa
  p.append(el('h3', {}, '2. Uji performa'), el('p', {class:'note'}, 'Menggambar sampel bingkai di sepanjang film dan mengukur waktunya di perangkat ini. Ukuran hasil bergantung pada GPU dan ukuran jendela.'),
    el('div', {class:'row2'}, el('button', {class:'btn', disabled:!!UJI.jalan, onclick:() => ujiPerforma(12)}, 'Cepat (12 titik)'), el('button', {class:'btn', disabled:!!UJI.jalan, onclick:() => ujiPerforma(40)}, 'Teliti (40 titik)')));
  if (UJI.jalan === 'perf') p.append(el('p', {class:'note'}, 'Mengukur… ' + (UJI.perfNow || '')));
  if (UJI.perf){ const q = UJI.perf, st = q.fps >= 45 ? 'ok' : q.fps >= 24 ? 'warn' : 'gagal'; p.append(el('div', {class:'kv'}, el('div', {}, el('span', {style:'color:' + lencana[st][1] + ';font-weight:800'}, lencana[st][0] + ' '), el('b', {}, 'Rata-rata ' + q.rata.toFixed(1) + ' ms/bingkai (~' + Math.round(q.fps) + ' fps)')), el('div', {class:'note', style:'margin:0'}, 'Terlambat ' + q.maks.toFixed(0) + ' ms · ' + q.panggilan + ' draw call · ' + Math.round(q.segitiga/1000) + 'k segitiga'),
    el('div', {class:'note', style:'margin:4px 0 0'}, q.fps < 30 ? 'Perekaman waktu nyata mungkin tersendat. Turunkan ukuran atau fps di Ekspor video, atau kurangi cuaca dan keramaian.' : 'Cukup lancar untuk perekaman waktu nyata di pengaturan sekarang.'), el('div', {style:'display:flex;gap:4px;flex-wrap:wrap;margin-top:4px'}, ...q.lambat.map(x => el('button', {class:'btn sm', onclick:() => lompat(x.t)}, fT(x.t) + ' · ' + x.ms.toFixed(0) + ' ms'))))); }
  // uji rekam
  p.append(el('h3', {}, '3. Uji rekam singkat'), el('p', {class:'note'}, 'Merekam beberapa detik dari playhead dengan pengaturan Ekspor video sekarang, lalu melaporkan fps yang benar-benar tercapai dan perkiraan ukuran file. Hasilnya tidak disimpan.'),
    el('div', {class:'row2'}, el('button', {class:'btn', disabled:!!UJI.jalan, onclick:() => ujiRekam(4)}, 'Uji 4 detik'), el('button', {class:'btn', disabled:!!UJI.jalan, onclick:() => ujiRekam(10)}, 'Uji 10 detik')));
  if (UJI.jalan === 'rekam') p.append(el('p', {class:'note'}, 'Merekam… jangan pindah tab.'));
  if (UJI.rekam){ const q = UJI.rekam, st = q.fps >= q.fpsTarget*.9 ? 'ok' : q.fps >= q.fpsTarget*.6 ? 'warn' : 'gagal'; p.append(el('div', {class:'kv'}, el('div', {}, el('span', {style:'color:' + lencana[st][1] + ';font-weight:800'}, lencana[st][0] + ' '), el('b', {}, q.fps.toFixed(1) + ' fps tercapai dari target ' + q.fpsTarget)), el('div', {class:'note', style:'margin:0'}, q.W + '×' + q.H + ' ' + q.ext.toUpperCase() + ' · ' + q.mb.toFixed(2) + ' MB untuk ' + q.dtkRencana.toFixed(0) + ' dtk · perkiraan seluruh film ' + q.perkiraan.toFixed(1) + ' MB'))); }
  // pembanding
  const ac = ujiBacaAcuan();
  p.append(el('h3', {}, '4. Pembanding visual'), el('p', {class:'note'}, 'Simpan acuan ' + ACUAN_N + ' bingkai sebelum mengubah proyek, lalu bandingkan sesudahnya untuk melihat bagian film yang berubah tanpa sengaja. Gunakan ukuran jendela yang sama.'),
    el('div', {class:'row2'}, el('button', {class:'btn', disabled:!!UJI.jalan, onclick:() => ujiAcuan(true)}, ac ? 'Simpan ulang acuan' : 'Simpan acuan'), el('button', {class:'btn pr', disabled:!!UJI.jalan || !ac, onclick:() => ujiAcuan(false)}, 'Bandingkan sekarang')),
    el('p', {class:'note'}, ac ? 'Acuan tersimpan ' + new Date(ac.w).toLocaleString('id-ID') + '.' : 'Belum ada acuan.'));
  if (UJI.jalan === 'acuan') p.append(el('p', {class:'note'}, 'Memotret… ' + (UJI.perfNow || '')));
  if (UJI.bandingan){ const o = UJI.bandingan.out, b = o.filter(x => x.skor > 3); p.append(el('p', {class:'note'}, b.length + ' dari ' + o.length + ' bingkai berubah lebih dari 3%.'), el('div', {style:'display:grid;grid-template-columns:repeat(2,1fr);gap:6px'}, ...o.map(x => el('div', {class:'kv', style:'margin:0;border-color:' + (x.skor > 3 ? '#d98a00' : 'var(--ln)')}, el('div', {style:'display:flex;justify-content:space-between'}, el('b', {}, fT(x.t)), el('span', {style:'color:' + (x.skor > 3 ? '#d98a00' : '#1f9d6b')}, x.skor.toFixed(1) + '%')),
    el('div', {style:'display:flex;gap:2px'}, el('img', {src:x.a, style:'width:50%;border-radius:3px', alt:'acuan'}), el('img', {src:x.b, style:'width:50%;border-radius:3px', alt:'sekarang'})), el('button', {class:'btn sm', style:'margin-top:3px', onclick:() => lompat(x.t)}, 'Ke sana'))))); }
  // simulasi
  p.append(el('h3', {}, '5. Simulasi pratinjau'), FD('Rasio layar', pilihIn([['mati', 'Tanpa topeng'], ['16:9', '16:9 (TV, YouTube)'], ['9:16', '9:16 (Reels, TikTok)'], ['1:1', '1:1 (kotak)'], ['4:3', '4:3'], ['21:9', '21:9 (sinema)']], UJI.topeng, x => { UJI.topeng = x; ED.kotor = true; })),
    FD('Kecepatan putar', pilihIn([[.25, '0,25× (sangat lambat)'], [.5, '0,5×'], [1, '1× (normal)'], [2, '2×']], ED.laju || 1, x => { const was = ED.play; if (was) jeda(); ED.laju = +x; if (was) putar(); toast(+x === 1 ? 'Kecepatan normal (suara aktif).' : 'Pemutaran ' + x + '× (suara dimatikan; rekaman tetap normal).'); })),
    el('div', {style:'display:flex;gap:4px;flex-wrap:wrap;margin:6px 0'}, ...[['−1 dtk', -1], ['◀ 1 bingkai', -1/30], ['bingkai ▶', 1/30], ['+1 dtk', 1]].map(([l, d]) => el('button', {class:'btn sm', onclick:() => ujiLangkah(d)}, l))), el('p', {class:'note'}, 'Pintasan: koma (,) mundur 1 bingkai, titik (.) maju 1 bingkai.'));
  // galat & laporan
  p.append(el('h3', {}, '6. Catatan galat dan laporan'), el('p', {class:'note'}, UJI.galat.length ? UJI.galat.length + ' galat tercatat sejak editor dibuka.' : 'Tidak ada galat tercatat.'),
    ...UJI.galat.slice(-5).reverse().map(g => el('div', {class:'kv', style:'color:#c0392b'}, new Date(g.w).toLocaleTimeString('id-ID') + ' · ' + g.pesan)),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { navigator.clipboard?.writeText(ujiLaporan()).then(() => toast('Laporan uji disalin.'), () => toast('Gagal menyalin; pakai Simpan.')); }}, 'Salin laporan'), el('button', {class:'btn', onclick:() => simpanBerkas('laporan-uji-absen.txt', new Blob([ujiLaporan()], {type:'text/plain'}))}, 'Simpan laporan (.txt)')),
    el('button', {class:'btn sm', onclick:() => { UJI.galat.length = 0; segarPanel(); }}, 'Bersihkan catatan galat'));
}
PANDUAN.push(['uji', 'Pengujian dan simulasi', 'uji', [
  'Tab Uji membantu memastikan film siap direkam. Semua pengujian berjalan di browser ini dan tidak mengubah proyek.',
  '- Pemeriksaan proyek: dialog tanpa suara, berkas suara hilang, celah kamera, dialog tumpang tindih, subtitle terlalu cepat atau panjang, unsur di luar durasi, rentang rusak.',
  '- Uji performa: mengukur waktu menggambar sampel bingkai dan memperkirakan fps.',
  '- Uji rekam singkat: merekam 4 atau 10 detik dengan pengaturan ekspor sekarang untuk melihat fps nyata dan perkiraan ukuran file.',
  '- Pembanding visual: simpan acuan, ubah proyek, lalu bandingkan untuk melihat bingkai mana yang berubah.',
  '- Simulasi: topeng rasio layar (9:16 dan lainnya), pemutaran lambat atau cepat, dan langkah per bingkai.',
  '- Laporan: salin atau simpan ringkasan semua hasil beserta galat untuk dibagikan saat meminta bantuan.',
  'Hasil performa bergantung pada perangkat; ukur di perangkat yang akan dipakai merekam.']]);
