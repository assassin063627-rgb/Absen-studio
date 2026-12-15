// ---------- pratinjau & pemutaran manual ----------
function pvS(){ if (!PV.s){ let o = {}; try { o = JSON.parse(localStorage.getItem(PV_KUNCI) || '{}'); } catch (e){} PV.s = {...PV_DEF, ...o, pandu:{...PV_DEF.pandu, ...(o.pandu || {})}}; } return PV.s; }
function pvSimpan(){ try { localStorage.setItem(PV_KUNCI, JSON.stringify(PV.s)); } catch (e){} }
function pvSet(k, v, tulis){ pvS()[k] = v; pvSimpan(); ED.kotor = true; if (tulis !== false) segarPanel(); }
function pvRatio(){ const s = pvS().skala; return s === 'auto' ? Math.min(devicePixelRatio || 1, 1.5) : +s; }
function pvKualitas(paksa){ if (typeof renderer === 'undefined' || (!paksa && typeof _rekam !== 'undefined' && _rekam)) return; const S = pvS();
  try { renderer.setPixelRatio(pvRatio()); if (!paksa) resize();
    const sun = SEK.api.sun, m = S.bayangan; if (m === 0){ sun.castShadow = false; } else { sun.castShadow = true; if (sun.shadow.mapSize.x !== m){ sun.shadow.mapSize.set(m, m); if (sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map = null; } } }
  } catch (e){ console.error(e); } ED.kotor = true; }
function pvVol(){ if (!MIX.master || typeof AC === 'undefined' || !AC || (typeof OfflineAudioContext !== 'undefined' && AC instanceof OfflineAudioContext)) return; const S = pvS(); if (!PV._g){ const ujung = MIX.lim || MIX.master; try { ujung.disconnect(AC.destination); } catch (e){} PV._g = AC.createGain(); ujung.connect(PV._g); PV._g.connect(AC.destination); } PV._g.gain.value = S.bisu ? 0 : S.vol; }
// ---- hook dari tick ----
function pvBolehGambar(){ const n = performance.now(); if (n - PV._w >= 1000){ PV._fps = PV._n; PV._n = 0; PV._w = n; } const f = pvS().fps; if (f && ED.play && !(typeof _rekam !== 'undefined' && _rekam) && n - PV._t < 1000/f - 3) return false; PV._t = n; PV._n++; return true; }
function pvUlang(a){ hentikanAudio(); ED.tp0 = a; ED.j0 = jam(); ED.t = a; ED.kotor = true; if ((ED.laju || 1) === 1) mulaiAudio(Math.max(0, a)); }
function pratinjauTick(){ if (!ED.play || (typeof _rekam !== 'undefined' && _rekam)) return; const S = pvS(), L = PV.loop;
  if (L.on && L.b > L.a + .1 && ED.t >= L.b){ if (L.ulang) pvUlang(Math.max(0, L.a - S.preroll)); else { ED.t = L.b; jeda(); } return; }
  if (S.lewatiKredit && ED.t < 0) pvUlang(0);
  if (S.akhir === 'ulang' && ED.t >= P.TOTAL - .03 && !L.on) pvUlang(0); }
// ---- rentang & titik ----
function pvLine(l){ const F = FILM.LINES.find(x => x.n === l.n && x.id === l.id && x.t0 === l.t0) || {t1:l.t0 + (l.dur || 1.5)}; return [l.t0, F.t1]; }
function pvBlok(j, t){ t = t ?? ED.t; const dlm = (arr, f) => arr.map(f).find(r => t >= r[0] && t < r[1]) || null;
  if (j === 'kamera') return dlm(P.SHOTS, s => [s.t0, s.t1]); if (j === 'dialog') return dlm(P.LINES, pvLine); if (j === 'adegan') return dlm(P.adegan, a => [a.t0, a.t1]); return null; }
function pvTerpilih(){ const s = ED.sel; if (!s) return null; const A = {shot:P.SHOTS, line:P.LINES, scene:P.adegan, card:P.CARDS, benda:P.BENDA}[s.k]; const x = A && A[s.i]; if (x){ if (s.k === 'line') return pvLine(x); return [x.t0, x.t1 ?? x.t0 + 5]; }
  if (s.k === 'track'){ const T = P.TRACKS[s.i]; return T ? [T.t, T.t + panjangTrek(T)] : null; } return null; }
function pvTitik(j){ let a = []; if (j === 'kamera') a = P.SHOTS.map(s => s.t0); else if (j === 'dialog') a = P.LINES.map(l => l.t0); else if (j === 'adegan') a = P.adegan.map(s => s.t0); else if (j === 'aksi') a = P.EV.filter(e => e.id === ED.tokoh).map(e => e.t);
  else if (j === 'kunci') a = [...(P.KURVA || []).flatMap(K => K.keys.map(k => k.t)), ...(P.LOOK || []).map(x => x.t), ...(P.CUACA || []).map(x => x.t), ...(P.LENSA || []).map(x => x.t)];
  return [...new Set(a.map(x => +x.toFixed(3)))].sort((x, y) => x - y); }
function pvLompat(j, d){ const a = pvTitik(j), t = ED.t; const h = d > 0 ? a.find(x => x > t + .05) : [...a].reverse().find(x => x < t - .05); if (h == null) return toast(d > 0 ? 'Tidak ada ' + j + ' berikutnya.' : 'Tidak ada ' + j + ' sebelumnya.'); lompat(h + .02); }
function pvAtur(a, b){ const L = PV.loop; L.a = r3(Math.max(0, a)); L.b = r3(Math.max(L.a + .1, b)); L.on = true; ED.kotor = true; segarPanel(); }
function pvPutarRentang(){ const L = PV.loop; if (!(L.b > L.a + .1)) return toast('Atur titik A dan B dulu.'); L.on = true; jeda(); lompat(Math.max(0, L.a - pvS().preroll)); putar(); }
function pvKunci(e){ if (e.ctrlKey || e.metaKey || e.altKey) return false; const S = pvS(), k = e.key;
  if (k === 'ArrowLeft' || k === 'ArrowRight'){ e.preventDefault(); lompat(ED.t + (k === 'ArrowLeft' ? -1 : 1)*S.langkah*(e.shiftKey ? 10 : 1)); return true; }
  if (k === ',' || k === '.'){ e.preventDefault(); jeda(); lompat(ED.t + (k === ',' ? -1 : 1)/S.fb); return true; }
  if (k === 'PageUp' || k === 'PageDown'){ e.preventDefault(); pvLompat('kamera', k === 'PageDown' ? 1 : -1); return true; }
  if (k === '[' || k === ']'){ e.preventDefault(); const L = PV.loop; if (k === '[') L.a = r3(Math.max(0, ED.t)); else L.b = r3(Math.max(0, ED.t)); if (L.b > L.a + .1) L.on = true; toast('Titik ' + (k === '[' ? 'A ' : 'B ') + fmt(k === '[' ? L.a : L.b) + (L.on ? ' · ulang rentang aktif' : '')); ED.kotor = true; if (ED.tab === 'pratinjau') segarPanel(); return true; }
  if (k === 'f' || k === 'F'){ e.preventDefault(); ganti3Lay(); return true; }
  if (k === '\\'){ e.preventDefault(); const L = PV.loop; if (!(L.b > L.a + .1)) { toast('Atur titik A dan B dulu (tombol [ dan ]).'); return true; } L.on = !L.on; toast('Ulang rentang ' + (L.on ? 'aktif' : 'mati')); ED.kotor = true; if (ED.tab === 'pratinjau') segarPanel(); return true; }
  return false; }
// ---- pemandu di layar (hanya pratinjau) ----
function pvPandu(c, W, H, t){ const G = pvS().pandu, L = PV.loop; if (!Object.values(G).some(Boolean) && !(L.on && L.b > L.a)) return; c.save(); c.lineWidth = Math.max(1, H/360); c.strokeStyle = 'rgba(255,255,255,.7)'; c.fillStyle = 'rgba(255,255,255,.9)'; c.setLineDash([6, 5]);
  const kotak = f => { const w = W*f, h = H*f; c.strokeRect((W - w)/2, (H - h)/2, w, h); };
  if (G.aksi) kotak(.9); if (G.judul){ c.strokeStyle = 'rgba(255,214,0,.8)'; kotak(.8); c.strokeStyle = 'rgba(255,255,255,.7)'; }
  if (G.sepertiga){ c.beginPath(); for (let i = 1; i < 3; i++){ c.moveTo(W*i/3, 0); c.lineTo(W*i/3, H); c.moveTo(0, H*i/3); c.lineTo(W, H*i/3); } c.stroke(); }
  if (G.diagonal){ c.beginPath(); c.moveTo(0, 0); c.lineTo(W, H); c.moveTo(W, 0); c.lineTo(0, H); c.stroke(); }
  if (G.tengah){ c.setLineDash([]); const s = H*.03; c.beginPath(); c.moveTo(W/2 - s, H/2); c.lineTo(W/2 + s, H/2); c.moveTo(W/2, H/2 - s); c.lineTo(W/2, H/2 + s); c.stroke(); }
  c.setLineDash([]); const px = Math.max(11, H/38); c.font = '600 ' + px + 'px ui-monospace,monospace'; c.textBaseline = 'top'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 4;
  if (G.waktu){ const fb = pvS().fb, tt = Math.max(0, t), f = Math.floor((tt - Math.floor(tt))*fb), p2 = n => String(n).padStart(2, '0'); c.textAlign = 'left'; c.fillText(p2(Math.floor(tt/60)) + ':' + p2(Math.floor(tt) % 60) + ':' + p2(f) + '  #' + Math.floor(tt*fb), W*.03, H*.04); }
  if (G.kamera){ const i = P.SHOTS.findIndex(s => t >= s.t0 && t < s.t1); c.textAlign = 'right'; c.fillText(i >= 0 ? 'Kamera ' + (i + 1) + ' · ' + kamLabel(P.SHOTS[i]) : '', W*.97, H*.04); }
  if (L.on && L.b > L.a){ c.textAlign = 'center'; c.fillStyle = '#ffd60a'; c.fillText('⟲ ' + fmt(L.a) + ' – ' + fmt(L.b), W/2, H*.04); }
  c.restore(); }
// ---- panel ----
function panelPratinjau(p){ const S = pvS(), L = PV.loop, set = (k, v) => pvSet(k, v), laju = ED.laju || 1, cek = (v, f) => cekIn(v, f);
  const tmb = (teks, fn, kelas) => el('button', {class:'btn sm' + (kelas ? ' ' + kelas : ''), onclick:fn}, teks), ang = (v, f, o) => numIn(v, f, o);
  p.append(el('h3', {}, 'Pratinjau & pemutaran manual'), el('p', {class:'note'}, 'Pengaturan ini hanya memengaruhi cara kamu menonton di editor. Isi film dan hasil ekspor tidak berubah. Tersimpan di browser ini.'));
  p.append(el('h3', {}, 'Kecepatan dan langkah'), FD('Kecepatan', el('div', {style:'display:flex;gap:4px;flex-wrap:wrap'}, ...[.1, .25, .5, 1, 1.5, 2, 4].map(x => el('button', {class:'btn sm' + (laju === x ? ' pr' : ''), onclick:() => { setLaju(x); segarPanel(); }}, x + '×')))),
    el('p', {class:'note'}, laju === 1 ? 'Kecepatan normal: suara ikut diputar.' : 'Pada kecepatan ' + laju + '× suara dimatikan; hasil rekaman dan render tetap normal.'),
    FD('Langkah panah (dtk)', ang(S.langkah, x => pvSet('langkah', Math.max(.01, x ?? .5), false), {step:.1, min:.01})), el('p', {class:'note'}, 'Panah kiri dan kanan melompat sebesar ini; Shift + panah 10 kali lipat.'),
    FD('Bingkai per detik', pilihIn([[24, '24'], [25, '25'], [30, '30'], [50, '50'], [60, '60']], S.fb, x => set('fb', +x))), el('p', {class:'note'}, 'Dipakai tombol koma dan titik (satu bingkai mundur atau maju) dan kode waktu pemandu.'));
  p.append(el('h3', {}, 'Saat memutar'), FD('Di akhir film', pilihIn([['berhenti', 'Berhenti'], ['ulang', 'Ulang dari awal']], S.akhir, x => set('akhir', x))),
    FD('Lewati kartu kredit awal', cek(S.lewatiKredit, x => set('lewatiKredit', x))), FD('Pra-gulung (dtk)', ang(S.preroll, x => pvSet('preroll', Math.max(0, x ?? 0), false), {step:.5, min:0})), el('p', {class:'note'}, 'Putar rentang dan ulang rentang mulai sekian detik sebelum titik A.'),
    FD('Volume pratinjau', el('input', {type:'range', min:0, max:1, step:.05, value:S.vol, oninput:e => { S.vol = +e.target.value; pvVol(); }, onchange:() => pvSimpan()})), FD('Bisukan pratinjau', cek(S.bisu, x => { S.bisu = x; pvSimpan(); pvVol(); })),
    FD('Tampilkan subtitle', cek(ED.subs !== false, x => { ED.subs = x; ED.kotor = true; })), FD('Tampilkan watermark', cek(ED.wm !== false, x => { ED.wm = x; ED.kotor = true; })),
    el('div', {class:'row2'}, tmb('Kembali ke kamera film', () => { ED.bebas = false; ED.kotor = true; toast('Kamera mengikuti film.'); })));
  p.append(el('h3', {}, 'Ulang rentang (A–B)'), el('p', {class:'note'}, 'Memutar satu bagian saja berulang-ulang, cocok untuk menyetel satu adegan. Pintasan: [ titik A, ] titik B, \\ nyalakan atau matikan.'),
    FD('Titik A (dtk)', ang(L.a, x => { L.a = Math.max(0, x ?? 0); ED.kotor = true; }, {step:.1, min:0})), FD('Titik B (dtk)', ang(L.b, x => { L.b = Math.max(0, x ?? 0); ED.kotor = true; }, {step:.1, min:0})),
    el('div', {class:'row2'}, tmb('A = playhead', () => { L.a = r3(Math.max(0, ED.t)); segarPanel(); }), tmb('B = playhead', () => { L.b = r3(Math.max(0, ED.t)); segarPanel(); })),
    el('div', {class:'row2'}, tmb('Dari blok terpilih', () => { const r = pvTerpilih(); if (!r) return toast('Pilih dulu satu blok di timeline.'); pvAtur(r[0], r[1]); }), tmb('Kamera ini', () => { const r = pvBlok('kamera'); r ? pvAtur(r[0], r[1]) : toast('Tidak ada kamera di playhead.'); }),
      tmb('Dialog ini', () => { const r = pvBlok('dialog'); r ? pvAtur(r[0], r[1]) : toast('Tidak ada dialog di playhead.'); }), tmb('Adegan ini', () => { const r = pvBlok('adegan'); r ? pvAtur(r[0], r[1]) : toast('Tidak ada adegan di playhead.'); })),
    FD('Aktif', cek(L.on, x => { if (x && !(L.b > L.a + .1)) { toast('Atur titik A dan B dulu.'); segarPanel(); return; } L.on = x; ED.kotor = true; })), FD('Ulangi terus', cek(L.ulang, x => { L.ulang = x; })),
    el('p', {class:'note'}, L.ulang ? 'Setelah B, kembali ke A dan terus berputar.' : 'Setelah B, pemutaran berhenti (putar sekali).'),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:pvPutarRentang}, '▶ Putar rentang'), tmb('Hapus rentang', () => { L.on = false; L.a = 0; L.b = 0; segarPanel(); })));
  p.append(el('h3', {}, 'Lompat'), el('div', {style:'display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:6px'},
    ...[['kamera', 'Kamera'], ['dialog', 'Dialog'], ['adegan', 'Adegan'], ['aksi', 'Aksi ' + nm(ED.tokoh)], ['kunci', 'Kunci efek']].flatMap(([j, l]) => [el('span', {style:'font-size:12px;align-self:center'}, l), tmb('◀', () => pvLompat(j, -1)), tmb('▶', () => pvLompat(j, 1))])),
    el('p', {class:'note'}, 'Kunci efek = kunci kurva, cahaya, cuaca, dan efek kamera. PageUp dan PageDown pindah antar kamera.'));
  p.append(el('h3', {}, 'Kualitas pratinjau'), el('p', {class:'note'}, 'Turunkan bila pratinjau patah-patah di perangkat lemah, naikkan untuk menilai detail. Ekspor tidak terpengaruh.'),
    FD('Ketajaman', pilihIn([['auto', 'Otomatis'], [.5, '0,5× (ringan)'], [.75, '0,75×'], [1, '1× (normal)'], [1.5, '1,5×'], [2, '2× (tajam)']], S.skala, x => { S.skala = x === 'auto' ? x : +x; pvSimpan(); pvKualitas(); segarPanel(); })),
    FD('Bayangan', pilihIn([[0, 'Mati (paling ringan)'], [512, 'Rendah'], [1024, 'Normal'], [2048, 'Tinggi'], [4096, 'Sangat tinggi']], S.bayangan, x => { S.bayangan = +x; pvSimpan(); pvKualitas(); segarPanel(); })),
    FD('Batas bingkai/detik', pilihIn([[0, 'Tanpa batas'], [15, '15'], [24, '24'], [30, '30'], [60, '60']], S.fps, x => set('fps', +x))), el('p', {class:'note'}, 'Terukur saat ini: sekitar ' + PV._fps + ' gambar per detik (muncul bila sedang memutar).'));
  p.append(el('h3', {}, 'Pemandu di layar'), el('div', {style:'display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;margin-bottom:6px'}, ...[['aksi', 'Area aman aksi (90%)'], ['judul', 'Area aman judul (80%)'], ['sepertiga', 'Garis sepertiga'], ['tengah', 'Titik tengah'], ['diagonal', 'Diagonal'], ['waktu', 'Kode waktu dan bingkai'], ['kamera', 'Nama kamera']].map(([k, l]) => el('label', {style:'font-size:12px'}, cek(S.pandu[k], x => { S.pandu[k] = x; pvSimpan(); ED.kotor = true; }), ' ' + l))),
    el('p', {class:'note'}, 'Pemandu hanya tampil di pratinjau, tidak ikut ke rekaman atau render. Topeng rasio layar ada di tab Uji.'));
  p.append(el('div', {class:'row2'}, tmb('Kembalikan ke bawaan', () => { PV.s = null; try { localStorage.removeItem(PV_KUNCI); } catch (e){} PV.loop = {on:false, a:0, b:0, ulang:true}; pvKualitas(); pvVol(); ED.laju = 1; segarPanel(); toast('Pengaturan pratinjau dikembalikan.'); }), tmb('Panduan', () => panduan('pratinjau'))));
}
PANDUAN.push(['pratinjau', 'Pratinjau dan pemutaran manual', 'pratinjau', [
  'Tab Pratinjau mengatur cara menonton di editor, bukan isi film: kecepatan, langkah panah, bingkai per detik, perilaku di akhir film, pra-gulung, dan volume.',
  'Ulang rentang (A–B) memutar satu bagian berulang. Atur titik A dan B dengan tombol atau pintasan [ dan ], atau ambil dari blok terpilih, kamera, dialog, atau adegan di playhead. Backslash menyalakan dan mematikan.',
  'Lompat memindahkan playhead ke kamera, dialog, adegan, aksi tokoh, atau kunci efek sebelum dan sesudahnya.',
  'Kualitas pratinjau (ketajaman, bayangan, batas bingkai) membantu di perangkat lemah. Ekspor dan render memakai pengaturannya sendiri.',
  'Pemandu di layar: area aman, garis sepertiga, titik tengah, diagonal, kode waktu, dan nama kamera. Tidak ikut ke rekaman.',
  'Pintasan: spasi putar atau jeda; panah kiri dan kanan lompat; Shift + panah 10 kali lipat; koma dan titik satu bingkai; PageUp dan PageDown pindah kamera; [ ] titik A dan B; \\ ulang rentang.']]);
