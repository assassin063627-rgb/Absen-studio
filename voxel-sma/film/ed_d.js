// ======================= STUDIO ABSEN: panel pengaturan (inspector) =======================
const FD = (lbl, ...kids) => el('div', {class:'f'}, el('label', {}, lbl), el('div', {}, ...kids));
const numIn = (v, fn, o) => { o = o || {}; return el('input', {type:'number', step:o.step || .1, min:o.min, max:o.max, value:v == null ? '' : (typeof v === 'number' ? r3(v) : v), placeholder:o.ph || '', onchange:e => { const s = e.target.value.trim(); fn(s === '' ? (o.kosong ?? null) : +s); }}); };
const pilihIn = (opts, val, fn) => el('select', {onchange:e => fn(e.target.value)}, ...opts.map(([v, l]) => el('option', {value:v, selected:String(v) === String(val ?? '')}, l)));
const optTokoh = () => CHARS.map(d => [d.id, d.name || d.id]);
const cekIn = (v, fn) => el('input', {type:'checkbox', checked:!!v, onchange:e => fn(e.target.checked)});
const v3 = (v, fn) => el('div', {class:'v3'}, [0, 1, 2].map(i => numIn(v ? r2(v[i]) : '', x => { const n = v ? v.slice() : [0, 0, 0]; n[i] = x ?? 0; fn(n); }, {step:.1})));
const derajat = r => Math.round(r*180/Math.PI), radian = d => r3(d*Math.PI/180);
function dengar(nama, off, dur){ const B = PUSTAKA[nama]; if (!B) return; ac(); AC.resume(); hentikanAudio(); const s = AC.createBufferSource(); s.buffer = B.buf; s.connect(MIX.dlgBus); MIX.dlgBus.gain.cancelScheduledValues(0); MIX.dlgBus.gain.value = MIX.dlg; s.start(0, off || 0, dur || undefined); SRC.push(s); }
const tombolHapus = (fn, teks) => el('button', {class:'btn sm', onclick:fn}, teks || '🗑 Hapus');

// ---------- KAMERA ----------
const SKEMA = {
  depan:[['id','Tokoh'],['n','Jarak',.1],['n','Naik',.1],['n','Geser',.1],['n','FOV',1],['n','Tinggi lihat',.1]],
  ots:[['id','Dari bahu'],['id','Melihat ke'],['n','FOV',1],['n','Sisi',.05]],
  duaDepan:[['id','Tokoh 1'],['id','Tokoh 2'],['n','Jarak',.1],['n','FOV',1],['n','Naik',.1]],
  samping:[['id','Tokoh'],['n','Geser X (m)',.1],['n','Geser Z (m)',.1],['n','FOV',1]],
  tetap:[['v','Posisi kamera'],['v','Melihat ke titik'],['n','FOV',1],['vo','Posisi akhir (gerak)'],['vo','Titik lihat akhir'],['n','Tunda gerak 0-1',.05]],
  ikuti:[['id','Tokoh'],['n','Geser X',.1],['n','Tinggi',.1],['n','Geser Z',.1],['n','Tinggi lihat',.1],['n','FOV',1]],
  rel:[['id','Tokoh'],['n','Geser X',.1],['n','Tinggi (m)',.1],['n','Geser Z',.1],['n','Tinggi lihat',.1],['n','FOV',1]],
  kr:[['id','Tokoh'],['n','Geser X',.1],['n','Naik dari kepala',.1],['n','Geser Z',.1],['n','Lihat dari kepala',.1],['n','FOV',1]],
};
const KAM_DEF = {depan:a => [a, 1, 0, 0, null, 0], ots:a => [a, 'budi', null, null], duaDepan:a => [a, 'budi', 1, null, 0], samping:a => [a, 2, 2, 30], tetap:() => null, ikuti:a => [a, 0, 2.5, 5, 1.4, 38], rel:a => [a, 1.5, 1.6, 3, 1.4, 36], kr:a => [a, 1, .1, 2.5, 0, 30]};
const kameraAktif = () => { if (ED.sel && ED.sel.k === 'shot' && P.SHOTS[ED.sel.i]) return ED.sel.i; const t = Math.max(0, ED.t); const i = P.SHOTS.findIndex(s => t >= s.t0 && t < s.t1); return i < 0 ? null : i; };
function ambilTampilan(){ const S = SK; return {p:[r2(camera.position.x/S), r2(camera.position.y/S), r2(camera.position.z/S)], l:[r2(controls.target.x/S), r2(controls.target.y/S), r2(controls.target.z/S)], fov:Math.round(camera.fov)}; }
function panelKamera(p){ panelKamera0(p); const i = kameraAktif(); if (i != null) panelKameraLanjut(p, P.SHOTS[i]); }
function panelKamera0(p){
  const i = kameraAktif(); if (i == null){ p.append(el('p', {class:'note'}, 'Tidak ada kamera di posisi playhead. Klik blok biru di baris Kamera.')); return; }
  const s = P.SHOTS[i]; if (!ED.sel || ED.sel.k !== 'shot') ED.sel = {k:'shot', i};
  p.append(el('h3', {}, 'Kamera ' + (i + 1) + ' dari ' + P.SHOTS.length));
  p.append(FD('Jenis', pilihIn(Object.keys(NAMA_KAM).map(k => [k, NAMA_KAM[k]]), s.cam.k, k => ubah(() => { if (k === 'tetap'){ const v = ambilKameraDari(s); s.cam = {k, a:[v.p, v.l, v.fov, null, null, null]}; } else { const a0 = s.cam.a[0]; const id = typeof a0 === 'string' ? a0 : ED.tokoh; s.cam = {k, a:KAM_DEF[k](id)}; } }, true))));
  p.append(FD('Mulai (dtk)', numIn(s.t0, x => ubah(() => { s.t0 = r3(Math.max(0, x ?? 0)); }), {step:.05})), FD('Selesai (dtk)', numIn(s.t1, x => ubah(() => { s.t1 = r3(Math.max(s.t0 + .1, x ?? s.t1)); }), {step:.05})));
  p.append(el('h3', {}, 'Pengaturan ' + NAMA_KAM[s.cam.k]));
  SKEMA[s.cam.k].forEach(([tp, lbl, st], j) => { const v = s.cam.a[j], set = x => ubah(() => { s.cam.a[j] = x; });
    if (tp === 'id') p.append(FD(lbl, pilihIn(optTokoh(), v, x => set(x))));
    else if (tp === 'n') p.append(FD(lbl, numIn(v, set, {step:st, ph:'otomatis'})));
    else if (tp === 'v') p.append(FD(lbl, v3(v, set)));
    else p.append(FD(lbl, el('div', {}, v ? v3(v, set) : el('button', {class:'btn sm', onclick:() => ubah(() => { s.cam.a[j] = (s.cam.a[j - 3] || [0, 0, 0]).slice(); }, true)}, 'Aktifkan'), v ? el('button', {class:'btn sm', style:'margin-top:4px', onclick:() => ubah(() => { s.cam.a[j] = null; }, true)}, 'Matikan') : null))); });
  p.append(el('h3', {}, 'Ambil dari tampilan 3D'));
  p.append(el('p', {class:'note'}, 'Geser/putar/zoom tampilan 3D dengan mouse (seret = putar, klik kanan seret = geser, roda = zoom), lalu klik tombol di bawah.'),
    el('div', {class:'row2'},
      el('button', {class:'btn pr', onclick:() => { const v = ambilTampilan(); ubah(() => { s.cam = {k:'tetap', a:[v.p, v.l, v.fov, null, null, null]}; ED.bebas = false; }, true); toast('Kamera diganti dengan tampilan sekarang.'); }}, 'Pakai tampilan sekarang'),
      s.cam.k === 'tetap' ? el('button', {class:'btn', title:'Kamera akan bergerak halus dari posisi awal ke posisi ini', onclick:() => { const v = ambilTampilan(); ubah(() => { s.cam.a[3] = v.p; s.cam.a[4] = v.l; }, true); toast('Posisi akhir diisi. Kamera akan bergerak dari awal ke akhir.'); }}, 'Jadikan posisi akhir') : el('button', {class:'btn', title:'Ubah ke kamera bebas agar bisa diatur manual', onclick:() => ubah(() => { const v = ambilKameraDari(s); s.cam = {k:'tetap', a:[v.p, v.l, v.fov, null, null, null]}; }, true)}, 'Ubah ke kamera bebas')));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.t = s.t0 + .05; ED.bebas = false; ED.kotor = true; segar(); }}, 'Ke awal kamera ini'), el('button', {class:'btn', onclick:() => { ED.t = Math.max(s.t0, s.t1 - .05); ED.bebas = false; ED.kotor = true; segar(); }}, 'Ke akhir kamera ini'), tombolHapus(hapusTerpilih)));
}
function ambilKameraDari(s){ const c = kameraDari(s.cam); return {p:c.p.map(r2), l:c.l.map(r2), fov:c.fov || 36}; }

// ---------- DIALOG ----------
const lineAktif = () => { if (ED.sel && ED.sel.k === 'line' && P.LINES[ED.sel.i]) return ED.sel.i; const t = Math.max(0, ED.t); const i = P.LINES.findIndex(l => t >= l.t0 && t < l.t0 + (l.dur || 1)); return i < 0 ? null : i; };
function panelDialog(p){
  const i = lineAktif(), urut = P.LINES.map((l, k) => k).sort((a, b) => P.LINES[a].t0 - P.LINES[b].t0);
  if (i != null){ const l = P.LINES[i]; if (!ED.sel || ED.sel.k !== 'line') ED.sel = {k:'line', i};
    const suaraOpt = [['', '(tanpa suara)'], ...Object.keys(PUSTAKA).filter(k => !PUSTAKA[k].sintetis).sort().map(k => [k, k + ' · ' + PUSTAKA[k].dur.toFixed(1) + ' dtk'])];
    p.append(el('h3', {}, 'Dialog terpilih'), FD('Tokoh', pilihIn(optTokoh(), l.id, x => ubah(() => { l.id = x; }, true))),
      FD('Teks', el('textarea', {onchange:e => ubah(() => { l.teks = e.target.value; }, true)}, l.teks)),
      FD('Ekspresi', pilihIn([['', '(tidak diubah)'], ...DAFTAR_EX], l.ex, x => ubah(() => { l.ex = x || null; }))),
      FD('Gerakan', pilihIn([['__x', '(tidak diubah)'], ['', 'Berdiri biasa'], ...DAFTAR_GERAK], 'pose' in l ? (l.pose || '') : '__x', x => ubah(() => { if (x === '__x') delete l.pose; else l.pose = x || null; }))),
      FD('Suara', pilihIn(suaraOpt, l.suara || '', x => ubah(() => { l.suara = x || null; if (x) l.off = l.off || 0; }, true))),
      FD('Mulai (dtk)', numIn(l.t0, x => ubah(() => { l.t0 = r3(Math.max(0, x ?? 0)); }, true), {step:.05})));
    if (l.suara && PUSTAKA[l.suara]) p.append(FD('Potong awal (dtk)', numIn(l.off || 0, x => ubah(() => { l.off = Math.max(0, x ?? 0); }, true), {step:.05})), FD('Panjang dipakai', numIn(l.durS, x => ubah(() => { l.durS = x; }, true), {step:.05, ph:'penuh'})),
      FD('Tanpa bunyi', el('label', {}, cekIn(l.lanjut, x => ubah(() => { l.lanjut = x; }, true)), ' hanya mulut/teks (suara dilanjutkan dari dialog sebelumnya)')));
    else p.append(FD('Durasi (dtk)', numIn(l.dur, x => ubah(() => { l.dur = Math.max(.3, x ?? 2); }, true), {step:.1})), el('p', {class:'note'}, 'Tanpa suara: mulut bergerak dengan pola bawaan. Pilih file suara agar mulut mengikuti suara.'));
    p.append(el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => { lompat(Math.max(0, l.t0 - .5)); putar(); }}, '▶ Putar dari sini'),
      l.suara ? el('button', {class:'btn', onclick:() => dengar(l.suara, l.off, l.durS)}, '🔊 Dengar suara') : null,
      el('button', {class:'btn', onclick:() => ubah(() => { const c = JSON.parse(JSON.stringify(l)); c.n = nomorBaru(); c.t0 = r3(l.t0 + (FILM.LINES.find(x => x.n === l.n)?.dur || l.dur || 2) + .3); P.LINES.push(c); ED.sel = {k:'line', i:P.LINES.length - 1}; }, true)}, 'Gandakan'), tombolHapus(hapusTerpilih)));
    panelSuntingDialog(p, l, i); panelBibir(p, l);
  } else p.append(el('p', {class:'note'}, 'Pilih blok merah di baris Dialog, atau klik daftar di bawah. Tombol “＋ Dialog” membuat dialog baru di posisi playhead.'));
  panelBibirBawaan(p);
  p.append(el('h3', {}, 'Semua dialog (' + P.LINES.length + ')'), el('div', {class:'lst'}, urut.map(k => { const l = P.LINES[k]; return el('div', {class:i === k ? 'on' : '', onclick:() => pilih('line', k)}, el('span', {class:'t'}, fmt(l.t0)), el('span', {class:'x'}, nm(l.id) + ': ' + bersihTeks(l.teks)), l.suara && PUSTAKA[l.suara] ? el('span', {class:'badge'}, '🔊') : null); })));
}

// ---------- TOKOH ----------
function panelTokoh(p){
  p.append(el('h3', {}, 'Tokoh'), FD('Pilih tokoh', pilihIn(optTokoh(), ED.tokoh, x => { ED.tokoh = x; ED.pilihEv = null; segar(); })),
    el('p', {class:'note'}, 'Tip: pakai tombol “Tempatkan” atau “Jalur” di pojok kiri atas tampilan 3D, lalu klik tanah/lantai untuk menaruh tokoh atau menggambar jalur jalan.'));
  const idx = P.EV.map((e, k) => k).filter(k => P.EV[k].id === ED.tokoh).sort((a, b) => P.EV[a].t - P.EV[b].t);
  p.append(el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => ubah(() => { P.EV.push({t:r3(Math.max(0, ED.t)), id:ED.tokoh, o:{expr:'tenang'}, n:nomorBaru()}); ED.pilihEv = P.EV.length - 1; ED.sel = {k:'ev', i:ED.pilihEv}; }, true)}, '＋ Aksi di playhead'),
    el('button', {class:'btn', onclick:() => ubah(() => { const cur = posisiTokoh(ED.tokoh, Math.max(0, ED.t)), m = cur.pos ? [r2(cur.pos[0]), r2(cur.pos[1])] : [0, 0]; P.EV.push({t:r3(Math.max(0, ED.t)), id:ED.tokoh, o:{jalanSpec:{pts:[m, [r2(m[0] + 2), m[1]]], v:1.3, ryAkhir:Math.PI/2, gaya:'jalan'}}, n:nomorBaru()}); ED.pilihEv = P.EV.length - 1; ED.sel = {k:'ev', i:ED.pilihEv}; }, true)}, '＋ Jalan di playhead')));
  p.append(el('div', {class:'lst'}, idx.length ? idx.map(k => el('div', {class:ED.pilihEv === k ? 'on' : '', onclick:() => pilih('ev', k)}, el('span', {class:'t'}, fmt(P.EV[k].t)), el('span', {class:'x'}, evRingkas(P.EV[k])))) : el('div', {}, 'Belum ada aksi untuk tokoh ini.')));
  const e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null; if (!e || e.id !== ED.tokoh) return;
  p.append(el('h3', {}, 'Aksi terpilih'), FD('Waktu (dtk)', numIn(e.t, x => ubah(() => { e.t = r3(Math.max(0, x ?? 0)); }, true), {step:.05})));
  const o = e.o;
  if (o.jalanSpec){ const J = o.jalanSpec;
    p.append(FD('Kecepatan (m/dtk)', numIn(J.v, x => ubah(() => { J.v = Math.max(.1, x ?? 1.3); }, true), {step:.1})), FD('Gaya jalan', pilihIn(GAYA_JALAN, J.gaya, x => ubah(() => { J.gaya = x; }))),
      FD('Hadap di akhir (°)', numIn(derajat(J.ryAkhir || 0), x => ubah(() => { J.ryAkhir = radian(x ?? 0); }), {step:5})), el('h3', {}, 'Titik jalur (x, z dalam meter)'));
    J.pts.forEach((q, k) => p.append(el('div', {class:'f', style:'grid-template-columns:24px 1fr 1fr 30px'}, el('label', {}, k + 1), numIn(q[0], x => ubah(() => { q[0] = x ?? 0; }), {step:.1}), numIn(q[1], x => ubah(() => { q[1] = x ?? 0; }), {step:.1}), J.pts.length > 2 ? el('button', {class:'btn sm', onclick:() => ubah(() => { J.pts.splice(k, 1); }, true)}, '×') : el('span'))));
    p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => ubah(() => { const a = J.pts[J.pts.length - 1]; J.pts.push([r2(a[0] + 1.5), a[1]]); }, true)}, '＋ Titik'), el('button', {class:'btn', onclick:() => { ED.mode = 'jalur'; segar(); toast('Mode Jalur: klik tanah di tampilan 3D untuk menambah titik.'); }}, 'Tambah titik dengan klik'), el('button', {class:'btn', onclick:() => ubah(() => { J.pts.reverse(); }, true)}, 'Balik arah')),
      el('p', {class:'note'}, 'Titik pertama sebaiknya sama dengan posisi tokoh saat aksi mulai. Setelah selesai, tokoh berdiri di titik terakhir.'));
  } else {
    const prop = (lbl, key, awal, ctrl) => { const ada = key in o; p.append(el('div', {class:'f', style:'grid-template-columns:24px 78px 1fr'}, cekIn(ada, on => ubah(() => { if (on) o[key] = awal; else delete o[key]; }, true)), el('label', {}, lbl), ada ? ctrl() : el('span', {class:'note', style:'margin:0'}, 'tidak diubah'))); };
    prop('Ekspresi', 'expr', 'tenang', () => pilihIn(DAFTAR_EX, o.expr, x => ubah(() => { o.expr = x; })));
    prop('Gerakan', 'pose', null, () => pilihIn([['', 'Berdiri biasa'], ...DAFTAR_GERAK], o.pose || '', x => ubah(() => { o.pose = x || null; })));
    prop('Posisi', 'pos', (posisiTokoh(e.id, e.t).pos || [0, 0]).map(r2), () => el('div', {class:'v3', style:'grid-template-columns:1fr 1fr auto'}, numIn(o.pos[0], x => ubah(() => { o.pos[0] = x ?? 0; }), {step:.1}), numIn(o.pos[1], x => ubah(() => { o.pos[1] = x ?? 0; }), {step:.1}), el('button', {class:'btn sm', title:'Ambil posisi tokoh sekarang', onclick:() => { const q = posisiTokoh(e.id, ED.t).pos; if (q) ubah(() => { o.pos = [r2(q[0]), r2(q[1])]; }, true); }}, 'ambil')));
    prop('Hadap (°)', 'ry', 0, () => numIn(derajat(o.ry), x => ubah(() => { o.ry = radian(x ?? 0); }), {step:5}));
    prop('Tangan/kaki manual', 'ang', {}, () => panelAnggota(o));
    prop('Efek wajah', 'fx', {}, () => panelEfek(o));
    prop('Mata & alis manual', 'mt', {}, () => panelMata(o));
    prop('Jari tangan', 'jr', {}, () => panelJari(o));
    prop('Benda dibawa', 'bp', [], () => panelBendaTokoh(o));
    prop('Mulut', 'mu', 1, () => pilihIn([['', 'Otomatis (ikut suara)'], ['0', 'Bentuk bawaan ekspresi (diam)'], ['1', 'Terbuka kecil'], ['2', 'Terbuka lebar'], ['a', 'Bicara terus (pola)']], o.mu == null ? '' : String(o.mu), x => ubah(() => { o.mu = x === '' ? null : x === 'a' ? 'a' : +x; }, true)));
    prop('Arah kepala', 'kp', [0, 0], () => { const g = o.kp || [0, 0]; const set = (i, x) => ubah(() => { const n = (o.kp || [0, 0]).slice(); n[i] = radian(x); o.kp = n; });
      return el('div', {}, FD('Toleh (°)', el('input', {type:'range', min:-70, max:70, step:5, value:derajat(g[0]), onchange:e => set(0, +e.target.value)})), FD('Angguk (°)', el('input', {type:'range', min:-35, max:35, step:5, value:derajat(g[1]), onchange:e => set(1, +e.target.value)})),
        el('div', {class:'row2'}, [['Lurus', [0, 0]], ['Kiri', [-.8, 0]], ['Kanan', [.8, 0]], ['Tunduk', [0, .45]], ['Dongak', [0, -.4]]].map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { o.kp = v.slice(); }, true)}, l)))); });
    prop('Putar badan', 'bd', 0, () => FD('Putar (°)', el('input', {type:'range', min:-60, max:60, step:5, value:derajat(o.bd || 0), onchange:e => ubah(() => { o.bd = radian(+e.target.value); })})));
    prop('Tatapan mata', 'gz', [0, 0], () => { const g = o.gz; const set = (i, x) => ubah(() => { const n = (o.gz || [0, 0]).slice(); n[i] = x; o.gz = n; });
      return el('div', {}, g ? el('div', {}, FD('Kiri-kanan', el('input', {type:'range', min:-.32, max:.32, step:.04, value:g[0], onchange:e => set(0, +e.target.value)})), FD('Atas-bawah', el('input', {type:'range', min:-.26, max:.24, step:.04, value:g[1], onchange:e => set(1, +e.target.value)})),
        el('div', {class:'row2'}, [['Lurus', [0, 0]], ['Kiri', [-.3, 0]], ['Kanan', [.3, 0]], ['Atas', [0, .22]], ['Bawah', [0, -.24]]].map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { o.gz = v.slice(); }, true)}, l)))) : null,
        el('button', {class:'btn sm', onclick:() => ubah(() => { o.gz = g ? null : [0, 0]; }, true)}, g ? 'Kembali otomatis (acak)' : 'Atur manual')); });
    prop('Duduk', 'duduk', true, () => cekIn(o.duduk, x => ubah(() => { o.duduk = x; })));
    prop('Bawa tas', 'tas', true, () => cekIn(o.tas, x => ubah(() => { o.tas = x; })));
    prop('Tampil', 'sembunyi', false, () => pilihIn([['0', 'Tampil'], ['1', 'Sembunyi']], o.sembunyi ? '1' : '0', x => ubah(() => { o.sembunyi = x === '1'; })));
    p.append(el('p', {class:'note'}, 'Centang bagian yang ingin diubah pada waktu ini. “Hadap” memutar seluruh badan pelan-pelan; “Putar badan” hanya memuntir badan atas; “Arah kepala” menoleh/mengangguk. Sudut 0° menghadap sumbu +Z (ke arah penonton di peta), 90° menghadap +X.'));
  }
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.t = e.t + .05; ED.bebas = false; ED.kotor = true; segar(); }}, 'Ke waktu ini'), el('button', {class:'btn', onclick:() => ubah(() => { const c = JSON.parse(JSON.stringify(e)); c.n = nomorBaru(); c.t = r3(e.t + 1); P.EV.push(c); ED.pilihEv = P.EV.length - 1; ED.sel = {k:'ev', i:ED.pilihEv}; }, true)}, 'Gandakan'), el('button', {class:'btn', onclick:() => { ED.sel = {k:'ev', i:ED.pilihEv}; hapusTerpilih(); }}, '🗑 Hapus')));
}

// ---------- SUARA ----------
function panelSuara(p){
  const T = ED.sel && ED.sel.k === 'track' ? P.TRACKS[ED.sel.i] : null;
  if (T){ const i = ED.sel.i;
    p.append(el('h3', {}, 'Trek terpilih'), FD('Berkas', pilihIn(Object.keys(PUSTAKA).sort().map(k => [k, k]), T.berkas, x => ubah(() => { T.berkas = x; }, true))),
      FD('Jenis', pilihIn([['musik', 'Musik latar (turun saat ada dialog)'], ['sfx', 'Efek suara']], T.jenis, x => ubah(() => { T.jenis = x; }))),
      FD('Mulai (dtk)', numIn(T.t, x => ubah(() => { T.t = r3(Math.max(0, x ?? 0)); }, true), {step:.05})), FD('Volume', el('input', {type:'range', min:0, max:1.5, step:.05, value:T.vol ?? 1, onchange:e => ubah(() => { T.vol = +e.target.value; })})),
      FD('Fade in (dtk)', numIn(T.fadeIn || 0, x => ubah(() => { T.fadeIn = Math.max(0, x ?? 0); }), {step:.5})), FD('Fade out (dtk)', numIn(T.fadeOut || 0, x => ubah(() => { T.fadeOut = Math.max(0, x ?? 0); }), {step:.5})),
      FD('Potong awal (dtk)', numIn(T.off || 0, x => ubah(() => { T.off = Math.max(0, x ?? 0); }, true), {step:.1})), FD('Ulang terus', el('label', {}, cekIn(T.loop, x => ubah(() => { T.loop = x; }, true)), ' sampai film selesai')),
      el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => dengarTrek(T, 8)}, '🔊 Dengar 8 dtk'), tombolHapus(hapusTerpilih)));
    panelTrekLanjut(p, T);
  } else p.append(el('p', {class:'note'}, 'Unggah musik/suara lalu tempatkan di timeline. Klik blok ungu untuk mengubah volume, fade, dan ulang.'));
  panelMikser(p);
  panelOtomatis(p);
  p.append(el('h3', {}, 'Pustaka suara'), el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => $('#fSuara2').click()}, '＋ Unggah file suara…'),
    el('input', {type:'file', id:'fSuara2', accept:'audio/*', multiple:true, hidden:true, onchange:async e => { for (const f of e.target.files) await tambahSuara(f); e.target.value = ''; segar(); toast('Suara ditambahkan ke pustaka.'); }})));
  const kunci = Object.keys(PUSTAKA).sort((a, b) => (PUSTAKA[a].bawaan - PUSTAKA[b].bawaan) || a.localeCompare(b, undefined, {numeric:true}));
  p.append(el('div', {class:'lst'}, kunci.map(k => el('div', {}, el('span', {class:'x', title:k}, k), el('span', {class:'t'}, PUSTAKA[k].dur.toFixed(1) + 's'), el('button', {class:'btn sm', title:'Dengar', onclick:() => dengar(k)}, '🔊'),
    el('button', {class:'btn sm', title:'Taruh di timeline (musik) pada playhead', onclick:() => tambahTrek(k)}, '＋'), PUSTAKA[k].bawaan ? null : el('button', {class:'btn sm', title:'Hapus dari pustaka', onclick:() => { if (P.TRACKS.some(t => t.berkas === k) || P.LINES.some(l => l.suara === k)){ toast('Masih dipakai di proyek. Lepas dulu.'); return; } delete PUSTAKA[k]; IDB.del(k); segar(); }}, '×')))));
  p.append(el('p', {class:'note'}, 'Suara unggahan tersimpan di browser ini. Untuk dialog: buka tab Dialog lalu pilih file di “Suara”.'));
}

// ---------- PROYEK ----------
function panelProyek(p){
  panelBaruProyek(p);
  p.append(el('h3', {}, 'Umum'), FD('Judul', el('input', {value:P.judul || '', onchange:e => ubah(() => { P.judul = e.target.value; })})),
    FD('Watermark', el('input', {value:P.watermark || '', placeholder:'kosong = tanpa watermark', onchange:e => ubah(() => { P.watermark = e.target.value; })})),
    FD('Teks kredit awal', el('input', {value:P.kredit.teks || '', onchange:e => ubah(() => { P.kredit.teks = e.target.value; })})), FD('Lama kredit (dtk)', numIn(P.kredit.dur, x => ubah(() => { P.kredit.dur = Math.max(.5, x ?? 3); }), {step:.5})),
    FD('Tampilkan', el('div', {}, el('label', {}, cekIn(ED.subs, x => { ED.subs = x; ED.kotor = true; }), ' subtitle '), el('label', {style:'margin-left:10px'}, cekIn(ED.wm, x => { ED.wm = x; ED.kotor = true; }), ' watermark'))));
  p.append(el('h3', {}, 'Adegan (lokasi dan waktu mulai)'), el('p', {class:'note'}, 'Waktu mulai adegan menentukan kapan lokasi berganti. Pastikan semua tokoh sudah berada di tempatnya sebelum waktu itu.'));
  P.adegan.forEach((a, i) => p.append(el('div', {class:'f', style:'grid-template-columns:1fr 78px'}, el('input', {value:a.nama || a.id, onchange:e => ubah(() => { a.nama = e.target.value; }, true)}), i === 0 ? el('span', {class:'note', style:'margin:0'}, 'mulai 0') : numIn(a.t0, x => ubah(() => { a.t0 = r3(Math.max(.1, x ?? a.t0)); }, true), {step:.1}))));
  panelTransisi(p); panelEkspor(p);
  panelSimpan(p);
  p.append(el('div', {class:'row2'},
    el('button', {class:'btn', onclick:() => { if (confirm('Kembalikan proyek ke versi awal Episode 1? Perubahanmu akan hilang (bisa diurungkan dengan Ctrl+Z).')) ubah(() => { P = JSON.parse(JSON.stringify(PROYEK_BAWAAN)); P.TRACKS = P.TRACKS || []; ED.sel = null; ED.pilihEv = null; }, true); }}, 'Kembalikan ke awal')));
}

function segarPanel(){
  let tabs = [['kamera', 'Kamera'], ['dialog', 'Dialog'], ['tokoh', 'Tokoh'], ['gerak', 'Gerak'], ['wajah', 'Wajah'], ['kurva', 'Kurva'], ['pratinjau', 'Pratinjau'], ['suara', 'Suara'], ['cahaya', 'Cahaya'], ['cuaca', 'Cuaca'], ['lensa', 'Lensa'], ['ramai', 'Ramai'], ['benda', 'Benda'], ['teks', 'Teks'], ['ekspor', 'Ekspor'], ['hd', 'Render HD'], ['proyek', 'Proyek'], ['uji', 'Uji'], ['kolab', 'Kolaborasi'], ['plugin', 'Plugin'], ['aplikasi', 'Aplikasi'], ...PLUG.tabs.map(t => ['p:' + t.id, t.judul]), ['ui', 'Tampilan']];
  tabs = tabsHp(tabs);
  const tb = $('#tabs'); tb.setAttribute('role', 'tablist'); tb.replaceChildren(...tabs.map(([k, l]) => el('button', {role:'tab', 'aria-selected':String(ED.tab === k), class:ED.tab === k ? 'on' : '', onclick:() => { if (k === '_lain'){ ED.semuaTab = !ED.semuaTab; segar(); return; } ED.tab = k; segar(); }}, l)));
  const p = $('#panel'), st = p.scrollTop; p.replaceChildren(); { const q = tombolPanduanTab(ED.tab); if (q) p.append(q); } (({kamera:panelKamera, dialog:panelDialog, tokoh:panelTokoh, gerak:panelGerak, wajah:panelWajah, kurva:panelKurva, pratinjau:panelPratinjau, hd:panelRenderHD, suara:panelSuara, proyek:panelProyek, cahaya:panelCahaya, cuaca:panelCuaca, lensa:panelLensa, ramai:panelRamai, benda:panelBenda, teks:panelTeks, ui:panelTampilan, kolab:panelKolab, plugin:panelPlugin, uji:panelUji, ekspor:panelEkspor2, aplikasi:panelAplikasi})[ED.tab] || panelPluginTab)(p); rapikanPanel(p); p.scrollTop = st;
}

// ---------- tangan & kaki manual ----------
const ANG_DEF = {aR:{d:0, s:.1, p:0, t:.12}, aL:{d:0, s:.1, p:0, t:.12}, kR:{d:0, s:0, t:0}, kL:{d:0, s:0, t:0}};
const ANG_PRESET = {aR:[['Turun', {d:0, s:.1, p:0, t:.12}], ['Depan', {d:1.5, s:.1, p:0, t:.1}], ['Atas', {d:2.9, s:.15, p:0, t:.1}], ['Samping', {d:0, s:1.55, p:0, t:.1}], ['Tekuk siku', {d:.5, s:.2, p:0, t:1.6}], ['Pinggang', {d:-.1, s:.5, p:0, t:1.7}]]};
ANG_PRESET.aL = ANG_PRESET.aR;
const ANG_NAMA = {aR:'Tangan kanan', aL:'Tangan kiri', kR:'Kaki kanan', kL:'Kaki kiri'};
const ANG_SLIDER = {aR:[['d', 'Angkat depan (°)', -60, 170], ['s', 'Buka samping (°)', 0, 170], ['p', 'Putar lengan (°)', -90, 90], ['t', 'Tekuk siku (°)', 0, 150]], kR:[['d', 'Angkat depan (°)', -60, 90], ['s', 'Buka samping (°)', -20, 60], ['t', 'Tekuk lutut (°)', 0, 150]]};
ANG_SLIDER.aL = ANG_SLIDER.aR; ANG_SLIDER.kL = ANG_SLIDER.kR;
function panelAnggota(o){
  const A = o.ang, w = el('div', {});
  w.append(el('button', {class:'btn sm', onclick:() => ubah(() => { o.ang = A ? null : {}; }, true)}, A ? 'Kembali otomatis (ikut gerakan)' : 'Atur manual'));
  if (!A) return w;
  for (const k of ['aR', 'aL', 'kR', 'kL']){ const v = A[k];
    w.append(el('div', {style:'margin:8px 0 2px;display:flex;align-items:center;gap:8px'}, el('label', {style:'font-weight:700'}, cekIn(!!v, on => ubah(() => { if (on) A[k] = {...ANG_DEF[k]}; else delete A[k]; }, true)), ' ' + ANG_NAMA[k])));
    if (!v) continue;
    ANG_SLIDER[k].forEach(([f, l, mn, mx]) => w.append(FD(l, el('input', {type:'range', min:mn, max:mx, step:5, value:derajat(v[f]), onchange:e => ubah(() => { v[f] = radian(+e.target.value); })}))));
    if (ANG_PRESET[k]) w.append(el('div', {class:'row2'}, ANG_PRESET[k].map(([l, val]) => el('button', {class:'btn sm', onclick:() => ubah(() => { A[k] = {...val}; }, true)}, l)))); }
  w.append(el('p', {class:'note'}, 'Anggota yang tidak dicentang tetap mengikuti gerakan biasa. Perpindahan dilakukan halus.')); return w;
}

// ---------- jari manual ----------
const JARI_PRESET = [['Santai', [.18, .18, .18, .18, .18]], ['Terbuka', [0, 0, 0, 0, 0]], ['Mengepal', [1, 1, 1, 1, 1]], ['Menunjuk', [.7, 0, .95, 1, 1]], ['Jempol', [0, 1, 1, 1, 1]], ['Capit', [.75, .72, .15, .1, .1]], ['Peace', [.7, 0, 0, 1, 1]]];
const JARI_NAMA = ['Jempol', 'Telunjuk', 'Jari tengah', 'Jari manis', 'Kelingking'];
function panelJari(o){
  const A = o.jr, w = el('div', {});
  w.append(el('button', {class:'btn sm', onclick:() => ubah(() => { o.jr = A ? null : {}; }, true)}, A ? 'Kembali otomatis (ikut gerakan)' : 'Atur manual'));
  if (!A) return w;
  for (const sd of ['R', 'L']){ const v = A[sd];
    w.append(el('div', {style:'margin:8px 0 2px;font-weight:700'}, el('label', {}, cekIn(!!v, on => ubah(() => { if (on) A[sd] = [.18, .18, .18, .18, .18]; else delete A[sd]; }, true)), sd === 'R' ? ' Tangan kanan' : ' Tangan kiri')));
    if (!v) continue;
    JARI_NAMA.forEach((l, i) => w.append(FD(l + ' (%)', el('input', {type:'range', min:0, max:100, step:5, value:Math.round(v[i]*100), onchange:e => ubah(() => { v[i] = +e.target.value/100; })}))));
    w.append(el('div', {class:'row2'}, JARI_PRESET.map(([l, val]) => el('button', {class:'btn sm', onclick:() => ubah(() => { A[sd] = val.slice(); }, true)}, l)))); }
  w.append(el('p', {class:'note'}, '0% = jari lurus, 100% = jari menekuk penuh. Tangan yang tidak dicentang tetap mengikuti gerakan biasa.')); return w;
}

// ---------- mata & alis manual ----------
const MODE_MATA = [['o', 'Terbuka (berkedip biasa)'], ['h', 'Senang (melengkung ke atas)'], ['c', 'Tertutup'], ['k', 'Bulat polos'], ['x', 'Silang (pusing)'], ['w', 'Spiral (pusing)']];
function panelMata(o){
  const M = o.mt, w = el('div', {});
  w.append(el('button', {class:'btn sm', onclick:() => ubah(() => { o.mt = M ? null : {}; }, true)}, M ? 'Kembali otomatis (ikut ekspresi)' : 'Atur manual'));
  if (!M) return w;
  const grup = (judul, kunci, awal, isi) => { const ada = kunci[0] in M; w.append(el('div', {style:'margin:8px 0 2px;font-weight:700'}, el('label', {}, cekIn(ada, on => ubah(() => { for (const k of kunci){ if (on) M[k] = JSON.parse(JSON.stringify(awal[k])); else delete M[k]; } }, true)), ' ' + judul))); if (ada) isi(); };
  const sl = (l, mn, mx, st, v, fn) => w.append(FD(l, el('input', {type:'range', min:mn, max:mx, step:st, value:v, onchange:e => ubah(() => fn(+e.target.value))})));
  grup('Alis', ['b', 'bR'], {b:[0, -.05], bR:[0, -.05]}, () => { [['b', 'kiri'], ['bR', 'kanan']].forEach(([k, n]) => { sl('Alis ' + n + ' dalam', -.6, .9, .05, M[k][0], x => { M[k][0] = x; }); sl('Alis ' + n + ' luar', -.6, .9, .05, M[k][1], x => { M[k][1] = x; }); });
    w.append(el('div', {class:'row2'}, [['Netral', [0, -.05]], ['Marah', [-.3, .3]], ['Sedih', [.5, -.1]], ['Kaget', [.6, .6]], ['Curiga', [-.1, .5]]].map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { M.b = v.slice(); M.bR = v.slice(); }, true)}, l)))); });
  grup('Bentuk mata', ['e', 'eR'], {e:'o', eR:'o'}, () => { w.append(FD('Mata kiri', pilihIn(MODE_MATA, M.e, x => ubah(() => { M.e = x; })))); w.append(FD('Mata kanan', pilihIn(MODE_MATA, M.eR, x => ubah(() => { M.eR = x; })))); w.append(el('p', {class:'note'}, 'Beda kiri dan kanan = mengedip sebelah mata.')); });
  grup('Ukuran mata', ['eh', 'i'], {eh:1, i:1}, () => { sl('Tinggi mata', .3, 1.4, .05, M.eh, x => { M.eh = x; }); sl('Ukuran pupil', .3, 1.3, .05, M.i, x => { M.i = x; }); });
  grup('Kelopak atas', ['lid'], {lid:[.9, .9]}, () => { sl('Kelopak dalam', -.6, 1, .05, M.lid[0], x => { M.lid[0] = x; }); sl('Kelopak luar', -.6, 1, .05, M.lid[1], x => { M.lid[1] = x; }); w.append(el('p', {class:'note'}, 'Angka kecil = kelopak turun (mengantuk, marah). 0,9 = terbuka penuh.')); });
  w.append(el('p', {class:'note'}, 'Bagian yang tidak dicentang tetap ikut ekspresi yang dipilih.')); return w;
}

// ---------- efek wajah manual ----------
const EFEK = [['Keringat dingin', [['sweat', 'Keringat (pelipis)'], ['sweat2', 'Keringat (sisi kiri)'], ['sweatS', 'Keringat kecil']]],
  ['Tangis', [['tearS', 'Setetes air mata'], ['tears', 'Air mata mengalir'], ['flood', 'Air mata deras'], ['hiks', 'Tulisan “hiks”']]],
  ['Marah & tegang', [['anger', 'Tanda marah'], ['vein', 'Urat kesal'], ['fire', 'Api'], ['steam', 'Uap hidung'], ['huff', 'Hembus kesal'], ['shake', 'Garis getar'], ['shout', 'Garis teriak']]],
  ['Takut & lesu', [['pale', 'Pucat'], ['lines', 'Garis takut'], ['gloom', 'Suram'], ['pain', 'Meringis sakit'], ['rasp', 'Napas serak'], ['inhale', 'Tarik napas'], ['breath', 'Embusan napas'], ['glek', 'Tulisan “glek”'], ['stut', 'Tulisan gagap']]],
  ['Senang & ide', [['spark', 'Bintang kilau'], ['heart', 'Hati'], ['note', 'Not musik'], ['bulb', 'Lampu ide'], ['glint', 'Kilau di mata'], ['hehe', 'Tulisan “hehe”']]],
  ['Bingung', [['q', 'Tanda tanya'], ['qq', 'Dua tanda tanya'], ['ex', 'Tanda seru'], ['exq', 'Seru-tanya'], ['dots', 'Titik-titik'], ['dizzy', 'Pusing berputar'], ['zzz', 'Tidur (z)'], ['swish', 'Garis kibas']]]];
function panelEfek(o){
  const M = o.fx, w = el('div', {});
  w.append(el('button', {class:'btn sm', onclick:() => ubah(() => { o.fx = M ? null : {x:[]}; }, true)}, M ? 'Kembali otomatis (ikut ekspresi)' : 'Atur manual'));
  if (!M) return w;
  M.x = M.x || []; w.append(el('p', {class:'note'}, 'Efek yang dicentang menggantikan efek bawaan ekspresi. Kosongkan semua untuk wajah tanpa efek.'));
  EFEK.forEach(([jd, arr]) => { w.append(el('div', {style:'margin:8px 0 2px;font-weight:700;font-size:12px;color:var(--mut)'}, jd)); w.append(el('div', {style:'display:grid;grid-template-columns:1fr 1fr;gap:2px 8px'}, arr.map(([k, l]) => el('label', {style:'display:flex;gap:5px;align-items:center'}, cekIn(M.x.includes(k), on => ubah(() => { M.x = M.x.filter(q => q !== k); if (on) M.x.push(k); }, true)), l)))); });
  w.append(el('div', {style:'margin:10px 0 2px;font-weight:700;font-size:12px;color:var(--mut)'}, 'Pipi & mata'));
  const grup = (l, kunci, awal, isi) => { const ada = kunci in M; w.append(el('div', {style:'margin:4px 0'}, el('label', {}, cekIn(ada, on => ubah(() => { if (on) M[kunci] = awal; else delete M[kunci]; }, true)), ' ' + l))); if (ada) isi(); };
  grup('Rona pipi', 'bl', .4, () => w.append(FD('Kemerahan (%)', el('input', {type:'range', min:0, max:90, step:5, value:Math.round(M.bl*100), onchange:e => ubah(() => { M.bl = +e.target.value/100; })}))));
  grup('Mata berkaca-kaca', 'wet', true, () => {});
  grup('Mata berbinar besar', 'hi', true, () => {});
  grup('Mata bintang', 'st', true, () => {});
  return w;
}

// ---------- pencahayaan & warna ----------
const LOOK_PRESET = {Siang:{sunI:1.3, sunC:'#fff0d6', hemiI:.78, hemiC:'#e4f2ff', hemiG:'#8f9b72', bg:'#b9def2', exp:.9, az:310, el:57},
  Pagi:{sunI:1.15, sunC:'#ffe0b0', hemiI:.8, hemiC:'#dfeeff', hemiG:'#93a07a', bg:'#cfe3f2', exp:.95, az:80, el:28},
  Sore:{sunI:1.05, sunC:'#ff9d52', hemiI:.62, hemiC:'#ffd9b0', hemiG:'#8a7a58', bg:'#f0b98c', exp:.92, az:260, el:14},
  Mendung:{sunI:.3, sunC:'#dfe6ee', hemiI:1.05, hemiC:'#cfd8e2', hemiG:'#8a9382', bg:'#aab4be', exp:.9, az:310, el:60},
  Malam:{sunI:.14, sunC:'#8fa8ff', hemiI:.32, hemiC:'#5a6fa8', hemiG:'#2a3040', bg:'#141b30', exp:.85, az:300, el:40}};
function panelCahaya(p){
  if (!P.LOOK) P.LOOK = [];
  const urut = P.LOOK.map((l, i) => i).sort((a, b) => P.LOOK[a].t - P.LOOK[b].t), i = ED.look != null && P.LOOK[ED.look] ? ED.look : null;
  p.append(el('h3', {}, 'Kunci cahaya'), el('p', {class:'note'}, 'Tiap kunci mengubah suasana cahaya mulai waktunya dan berlaku sampai kunci berikutnya. Tanpa kunci, cahaya siang bawaan dipakai.'),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => ubah(() => { const s = lookPada(Math.max(0, ED.t)); const k = {t:r3(Math.max(0, ED.t)), dur:1.5}; for (const q of LOOK_KEYS) k[q] = LOOK_WARNA.has(q) ? s[q] : r2(s[q]); P.LOOK.push(k); ED.look = P.LOOK.length - 1; ED.sel = {k:'look', i:ED.look}; }, true)}, '＋ Kunci cahaya di playhead')),
    el('div', {class:'lst'}, urut.length ? urut.map(k => el('div', {class:i === k ? 'on' : '', onclick:() => pilih('look', k)}, el('span', {class:'t'}, fmt(P.LOOK[k].t)), el('span', {class:'x'}, 'peralihan ' + (P.LOOK[k].dur || 0) + ' dtk'), el('span', {style:'width:14px;height:14px;border-radius:50%;border:1px solid var(--ln);background:' + (P.LOOK[k].bg || '#b9def2')}))) : el('div', {}, 'Belum ada kunci.')));
  if (i == null) return; const k = P.LOOK[i]; if (!ED.sel || ED.sel.k !== 'look') ED.sel = {k:'look', i};
  const nilai = q => k[q] != null ? k[q] : lookPada(k.t + (k.dur || 0) + .01)[q];
  p.append(el('h3', {}, 'Kunci terpilih'), el('div', {class:'row2'}, Object.keys(LOOK_PRESET).map(n => el('button', {class:'btn sm', onclick:() => ubah(() => { Object.assign(k, LOOK_PRESET[n]); }, true)}, n))),
    FD('Waktu mulai (dtk)', numIn(k.t, x => ubah(() => { k.t = r3(Math.max(0, x ?? 0)); }, true), {step:.1})), FD('Lama peralihan', numIn(k.dur, x => ubah(() => { k.dur = Math.max(0, x ?? 0); }), {step:.5, min:0})));
  const sl = (l, q, mn, mx, st) => p.append(FD(l, el('input', {type:'range', min:mn, max:mx, step:st, value:nilai(q), onchange:e => ubah(() => { k[q] = +e.target.value; }, true)}))),
    wr = (l, q) => p.append(FD(l, el('input', {type:'color', value:nilai(q), style:'height:30px;padding:1px', onchange:e => ubah(() => { k[q] = e.target.value; }, true)})));
  p.append(el('h3', {}, 'Matahari')); sl('Terang', 'sunI', 0, 3, .05); wr('Warna', 'sunC'); sl('Arah (°)', 'az', 0, 360, 5); sl('Tinggi (°)', 'el', 5, 90, 1);
  p.append(el('h3', {}, 'Cahaya langit & bayangan')); sl('Terang', 'hemiI', 0, 2, .05); wr('Warna langit', 'hemiC'); wr('Warna tanah', 'hemiG');
  p.append(el('h3', {}, 'Latar & kamera')); wr('Warna langit/latar', 'bg'); sl('Eksposur', 'exp', .3, 2, .05);
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.t = k.t + (k.dur || 0) + .05; ED.bebas = false; ED.kotor = true; segar(); }}, 'Lihat hasilnya'), tombolHapus(hapusTerpilih)));
}

// ---------- efek suara & musik otomatis ----------
function panelOtomatis(p){
  const O = P.otomatis, set = fn => ubah(() => { fn(); }, true), sl = (l, v, mn, mx, fn) => FD(l, el('input', {type:'range', min:mn, max:mx, step:.05, value:v, onchange:e => ubah(() => fn(+e.target.value))}));
  p.append(el('h3', {}, 'Efek & musik otomatis'), el('p', {class:'note'}, 'Dibuat otomatis oleh editor (suara sintetis), tanpa file. Cocok untuk draf cepat; untuk hasil akhir bisa diganti musik sendiri.'));
  p.append(FD('Langkah kaki', pilihIn([['mati', 'Mati'], ['utama', 'Tokoh utama (Arief)'], ['semua', 'Semua yang berjalan']], O.langkah, x => set(() => { O.langkah = x; }))));
  if (O.langkah !== 'mati') p.append(sl('Volume langkah', O.langkahVol, 0, 1.5, x => { O.langkahVol = x; }));
  p.append(FD('Suasana latar', el('label', {}, cekIn(O.suasana, x => set(() => { O.suasana = x; })), ' nyalakan')));
  if (O.suasana) p.append(FD('Jenis suasana', pilihIn([['Suasana: Burung & angin', 'Burung & angin'], ['Suasana: Keramaian', 'Keramaian']], O.suasanaJenis, x => ubah(() => { O.suasanaJenis = x; }))), sl('Volume suasana', O.suasanaVol, 0, 1.5, x => { O.suasanaVol = x; }));
  p.append(FD('Musik per adegan', el('label', {}, cekIn(O.musik, x => set(() => { O.musik = x; })), ' nyalakan')));
  if (O.musik){ p.append(sl('Volume musik', O.musikVol, 0, 1.5, x => { O.musikVol = x; }));
    P.adegan.forEach(ad => p.append(FD(ad.nama || ad.id, pilihIn(MOOD_DAFTAR, (O.mood || {})[ad.id] ?? (ad.id === 'gerbang' ? 'ceria' : ad.id === 'lapangan' ? 'semangat' : 'tenang'), x => ubah(() => { O.mood = O.mood || {}; O.mood[ad.id] = x; }))))); }
  p.append(el('p', {class:'note'}, 'Efek tambahan (bel sekolah, ketukan pintu, tepuk tangan, klakson) ada di Pustaka suara di bawah. Tekan ＋ untuk menaruhnya di timeline.'));
}

// ---------- transisi antar adegan ----------
const TR_PRESET = [['Esok harinya', {jenis:'hitam', dur:1.6, tahan:1.2, teks:'Esok harinya', ease:'halus'}], ['Kilas balik', {jenis:'putih', dur:1.8, ease:'halus'}], ['Tegang', {jenis:'kisi', dur:.9, jumlah:12, warna:'#000000'}], ['Lucu', {jenis:'jam', dur:1, warna:'#ffd23f'}], ['Gangguan', {jenis:'glitch', dur:.7, jumlah:12}], ['Geser cepat', {jenis:'geser', dur:.6, warna:'#e8431e', warna2:'#ffd23f', arah:'kanan'}]];
function namaSfx(){ return Object.keys(PUSTAKA).filter(k => PUSTAKA[k].sintetis || !BAWAAN.includes(k)).sort(); }
function barisTransisi(judul, T, simpan, waktu){
  const w = el('div', {style:'border:1px solid var(--ln);border-radius:8px;padding:6px 8px;margin:6px 0'}, el('div', {style:'font-weight:700;margin-bottom:4px'}, judul));
  w.append(FD('Jenis', pilihIn(TRANSISI, T?.jenis || 'potong', x => ubah(() => { simpan({...(T || {dur:1}), jenis:x}); }, true))));
  if (T && T.jenis && T.jenis !== 'potong'){ const jn = T.jenis, set = (k, v, def) => ubah(() => { if (v == null || v === def || v === '') delete T[k]; else T[k] = v; }), tengah = waktu != null;
    w.append(FD('Lama (dtk)', numIn(T.dur ?? 1, x => ubah(() => { T.dur = Math.max(.2, x ?? 1); }), {step:.1, min:.2})));
    if (jn !== 'hitam' && jn !== 'putih') w.append(FD('Warna', el('input', {type:'color', value:T.warna || '#000000', style:'height:30px;padding:1px', onchange:e => set('warna', e.target.value)})));
    if (jn === 'geser') w.append(FD('Warna tepi', el('input', {type:'color', value:T.warna2 || '#ffffff', style:'height:30px;padding:1px', onchange:e => set('warna2', e.target.value)})));
    if (['sapu', 'geser', 'kisi'].includes(jn)) w.append(FD('Arah', pilihIn(ARAH_TR, T.arah || 'kanan', x => set('arah', x, 'kanan'))));
    if (['kisi', 'kotak', 'zigzag', 'glitch'].includes(jn)) w.append(FD('Jumlah', numIn(T.jumlah ?? 10, x => set('jumlah', x), {step:1, min:2})));
    w.append(FD('Gaya gerak', pilihIn(EASE_NAMA, T.ease || 'mulus', x => set('ease', x, 'mulus'))));
    if (tengah){ w.append(FD('Tahan penuh (dtk)', numIn(T.tahan ?? 0, x => set('tahan', Math.max(0, x ?? 0), 0), {step:.1, min:0})),
      FD('Porsi sebelum cut', el('div', {}, el('input', {type:'range', min:.1, max:.9, step:.05, value:T.bagi ?? .5, onchange:e => set('bagi', +e.target.value, .5)}), el('span', {class:'note', style:'margin-left:8px'}, Math.round((T.bagi ?? .5)*100) + '%'))),
      FD('Geser titik (dtk)', numIn(T.geser ?? 0, x => set('geser', x, 0), {step:.1}))); }
    w.append(FD('Teks di tengah', el('textarea', {rows:2, placeholder:'mis. Esok harinya', onchange:e => set('teks', e.target.value.trim())}, T.teks || '')));
    if (T.teks) w.append(FD('Ukuran teks', el('input', {type:'range', min:.03, max:.16, step:.01, value:T.ukuran ?? .07, onchange:e => set('ukuran', +e.target.value, .07)})), FD('Warna teks', el('input', {type:'color', value:T.warnaTeks || '#ffffff', style:'height:30px;padding:1px', onchange:e => set('warnaTeks', e.target.value, '#ffffff')})));
    w.append(FD('Suara', el('div', {}, pilihIn([['', '(tanpa suara)'], ...namaSfx().map(k => [k, k])], T.suara || '', x => set('suara', x || null)), T.suara ? el('button', {class:'btn sm', onclick:() => dengar(T.suara, 0, 3)}, '🔊') : null)));
    w.append(el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => { const h = daftarTransisi().find(q => q.j === T); if (!h) return; lompat(Math.max(0, h.t0 - h.th/2 - h.d*h.b - .6)); putar(); }}, '▶ Coba'), el('button', {class:'btn sm', title:'Salin pengaturan ini ke semua pergantian adegan', onclick:() => ubah(() => { P.adegan.forEach((a, i) => { if (i > 0) a.trans = JSON.parse(JSON.stringify(T)); }); }, true)}, 'Terapkan ke semua adegan'), el('button', {class:'btn sm', onclick:() => ubah(() => { simpan(null); }, true)}, 'Hapus')));
  }
  if (!T || !T.jenis || T.jenis === 'potong') w.append(el('div', {class:'row2'}, TR_PRESET.map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { simpan(JSON.parse(JSON.stringify(v))); }, true)}, l))));
  return w; }
function panelTransisi(p){
  p.append(el('h3', {}, 'Transisi adegan'), el('p', {class:'note'}, 'Transisi menutup gambar menjelang pergantian adegan lalu membukanya lagi. Lama dibagi sebelum dan sesudah titik pergantian (bawaan 50:50). “Tahan penuh” menahan layar tertutup, cocok untuk teks seperti “Esok harinya”.'));
  p.append(barisTransisi('Awal film', P.transAwal, v => { P.transAwal = v || undefined; }));
  P.adegan.forEach((a, i) => { if (i > 0) p.append(barisTransisi('Menuju ' + (a.nama || a.id) + ' (' + fmt(a.t0) + ')', a.trans, v => { if (v) a.trans = v; else delete a.trans; }, a.t0)); });
  p.append(barisTransisi('Akhir film', P.transAkhir, v => { P.transAkhir = v || undefined; }));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => { const a = adegAt(ED.t); lompat(Math.max(0, a.t0 - 1.2)); putar(); }}, '▶ Putar sekitar adegan ini')));
}

// ---------- partikel & cuaca ----------
const CUACA_PRESET = {'Hujan ringan':[['hujan', .35, .3]], 'Hujan deras':[['hujan', 1, .5]], 'Badai':[['hujan', 1, .8], ['petir', .8, 0], ['kabut', .35, 0]], 'Salju turun':[['salju', .8, .2]], 'Daun gugur':[['daun', .7, .4]], 'Debu cahaya':[['debu', .8, 0]], 'Kunang-kunang':[['kunang', .8, 0]], 'Konfeti':[['konfeti', .9, 0]], 'Berkabut':[['kabut', .6, 0]]};
function panelCuaca(p){
  if (!P.CUACA) P.CUACA = [];
  const urut = P.CUACA.map((l, i) => i).sort((a, b) => P.CUACA[a].t - P.CUACA[b].t), i = ED.cuaca != null && P.CUACA[ED.cuaca] ? ED.cuaca : null;
  p.append(el('h3', {}, 'Efek partikel & cuaca'), el('p', {class:'note'}, 'Tiap efek dinyalakan atau diubah oleh kunci di timeline (baris Cuaca) dan berlaku sampai kunci berikutnya untuk efek yang sama. Intensitas 0 berarti mati. Beberapa efek bisa menyala bersamaan.'));
  p.append(el('div', {class:'row2'}, Object.keys(CUACA_PRESET).map(n => el('button', {class:'btn sm', onclick:() => ubah(() => { CUACA_PRESET[n].forEach(([j, v, a]) => P.CUACA.push({t:r3(Math.max(0, ED.t)), dur:1.5, jenis:j, nilai:v, angin:a})); ED.cuaca = P.CUACA.length - 1; ED.sel = {k:'cuaca', i:ED.cuaca}; }, true)}, n))));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => ubah(() => { P.CUACA.push({t:r3(Math.max(0, ED.t)), dur:1.5, jenis:'hujan', nilai:.7, angin:0}); ED.cuaca = P.CUACA.length - 1; ED.sel = {k:'cuaca', i:ED.cuaca}; }, true)}, '＋ Kunci di playhead')),
    el('div', {class:'lst'}, urut.length ? urut.map(k => el('div', {class:i === k ? 'on' : '', onclick:() => pilih('cuaca', k)}, el('span', {class:'t'}, fmt(P.CUACA[k].t)), el('span', {class:'x'}, (NAMA_CUACA[P.CUACA[k].jenis] || P.CUACA[k].jenis) + ' · ' + Math.round((P.CUACA[k].nilai ?? 1)*100) + '%'))) : el('div', {}, 'Belum ada kunci.')));
  if (i == null) return; const k = P.CUACA[i]; if (!ED.sel || ED.sel.k !== 'cuaca') ED.sel = {k:'cuaca', i};
  p.append(el('h3', {}, 'Kunci terpilih'), FD('Efek', pilihIn(CUACA_JENIS.map(j => [j, NAMA_CUACA[j]]), k.jenis, x => ubah(() => { k.jenis = x; }, true))),
    FD('Waktu mulai (dtk)', numIn(k.t, x => ubah(() => { k.t = r3(Math.max(0, x ?? 0)); }, true), {step:.1})), FD('Lama peralihan', numIn(k.dur, x => ubah(() => { k.dur = Math.max(0, x ?? 0); }), {step:.5, min:0})),
    FD('Intensitas (%)', el('input', {type:'range', min:0, max:100, step:5, value:Math.round((k.nilai ?? 1)*100), onchange:e => ubah(() => { k.nilai = +e.target.value/100; }, true)})));
  if (!['kabut', 'petir', 'kunang'].includes(k.jenis)) p.append(FD('Angin', el('input', {type:'range', min:-100, max:100, step:10, value:Math.round((k.angin || 0)*100), onchange:e => ubah(() => { k.angin = +e.target.value/100; })})), el('p', {class:'note'}, 'Angin menggeser partikel ke samping: negatif ke kiri, positif ke kanan.'));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.t = k.t + (k.dur || 0) + .2; ED.bebas = false; ED.kotor = true; segar(); }}, 'Lihat hasilnya'), tombolHapus(hapusTerpilih)));
}

// ---------- efek kamera ----------
const LENSA_PRESET = {'Kamera genggam':{napas:.6}, 'Guncangan':{goyang:1}, 'Gempa kecil':{goyang:.45}, 'Miring dramatis':{miring:12}, 'Zoom masuk':{zoom:.7}, 'Zoom keluar':{zoom:1.4},
  'Gaya film':{vinyet:.55, bar:.12, grain:.3, kontras:1.1}, 'Hitam putih':{saturasi:0, kontras:1.15, vinyet:.3}, 'Kenangan (sepia)':{sepia:.8, saturasi:.8, vinyet:.5, blur:.8}, 'Mimpi':{blur:2, saturasi:1.35, vinyet:.4}, 'Reset semua':{...KFX0}};
const LENSA_FORM = [['goyang', 'Guncangan cepat', 0, 1, .05], ['napas', 'Goyang kamera genggam', 0, 1, .05], ['miring', 'Miring (°)', -30, 30, 1], ['zoom', 'Zoom (kecil = dekat)', .5, 1.6, .05], ['vinyet', 'Pinggir gelap (vinyet)', 0, 1, .05], ['bar', 'Bar sinema atas-bawah', 0, .25, .01], ['grain', 'Butiran film', 0, 1, .05], ['saturasi', 'Warna (0 = hitam putih)', 0, 2, .05], ['kontras', 'Kontras', .5, 1.6, .05], ['sepia', 'Sepia', 0, 1, .05], ['blur', 'Buram lembut (px)', 0, 8, .5]];
function panelLensa(p){
  if (!P.LENSA) P.LENSA = [];
  const urut = P.LENSA.map((l, i) => i).sort((a, b) => P.LENSA[a].t - P.LENSA[b].t), i = ED.lensa != null && P.LENSA[ED.lensa] ? ED.lensa : null;
  p.append(el('h3', {}, 'Efek kamera'), el('p', {class:'note'}, 'Tiap kunci mengubah efek mulai waktunya dengan peralihan halus, dan berlaku sampai kunci berikutnya. Bagian yang tidak dicentang di kunci itu tidak berubah. Guncangan, miring, dan zoom hanya aktif saat kamera mengikuti film (bukan kamera bebas).'));
  p.append(el('div', {class:'row2'}, Object.keys(LENSA_PRESET).map(n => el('button', {class:'btn sm', onclick:() => ubah(() => { P.LENSA.push({t:r3(Math.max(0, ED.t)), dur:1, ...LENSA_PRESET[n]}); ED.lensa = P.LENSA.length - 1; ED.sel = {k:'lensa', i:ED.lensa}; }, true)}, n))));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => ubah(() => { P.LENSA.push({t:r3(Math.max(0, ED.t)), dur:1, goyang:0}); ED.lensa = P.LENSA.length - 1; ED.sel = {k:'lensa', i:ED.lensa}; }, true)}, '＋ Kunci kosong di playhead')),
    el('div', {class:'lst'}, urut.length ? urut.map(k => el('div', {class:i === k ? 'on' : '', onclick:() => pilih('lensa', k)}, el('span', {class:'t'}, fmt(P.LENSA[k].t)), el('span', {class:'x'}, KFX_KEYS.filter(q => P.LENSA[k][q] != null).join(', ')))) : el('div', {}, 'Belum ada kunci.')));
  if (i == null) return; const k = P.LENSA[i]; if (!ED.sel || ED.sel.k !== 'lensa') ED.sel = {k:'lensa', i};
  p.append(el('h3', {}, 'Kunci terpilih'), FD('Waktu mulai (dtk)', numIn(k.t, x => ubah(() => { k.t = r3(Math.max(0, x ?? 0)); }, true), {step:.1})), FD('Lama peralihan', numIn(k.dur, x => ubah(() => { k.dur = Math.max(0, x ?? 0); }), {step:.5, min:0})));
  LENSA_FORM.forEach(([q, l, mn, mx, st]) => { const ada = k[q] != null; p.append(el('div', {class:'f', style:'grid-template-columns:24px 1fr'}, cekIn(ada, on => ubah(() => { if (on) k[q] = KFX0[q]; else delete k[q]; }, true)), ada ? el('div', {}, el('div', {style:'font-size:12px;color:var(--mut)'}, l + ': ' + k[q]), el('input', {type:'range', min:mn, max:mx, step:st, value:k[q], style:'width:100%', onchange:e => ubah(() => { k[q] = +e.target.value; }, true)})) : el('label', {style:'color:var(--mut)'}, l))); });
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.t = k.t + (k.dur || 0) + .2; ED.bebas = false; ED.kotor = true; segar(); }}, 'Lihat hasilnya'), tombolHapus(hapusTerpilih)));
}

// ---------- karakter pendukung & keramaian ----------
const RAMAI_JENIS = [['baris', 'Barisan rapi (upacara, antre)'], ['kumpul', 'Kelompok ngobrol'], ['jalan', 'Arus orang berjalan']];
const RAMAI_DEF = () => ({jenis:'baris', n:12, pusat:[0, 0], arah:0, kol:6, jarakKol:1.1, jarakBaris:1.3, radius:6, ujung:[8, 0], lebar:2.4, selang:.9, v:1.3, hilang:true, pose:'', expr:'', sumber:'npc'});
function bebasTokoh(t0, sumber){
  const a = adegAt(t0), pakai = new Set(); P.EV.forEach(e => { if (e.t >= a.t0 - 1e-6 && e.t < a.t1) pakai.add(e.id); }); P.LINES.forEach(l => { if (l.t0 >= a.t0 && l.t0 < a.t1) pakai.add(l.id); });
  const kandidat = CHARS.map(d => d.id).filter(id => sumber === 'npc' ? /^npc\d+$/.test(id) : !/^npc/.test(id));
  return kandidat.filter(id => !pakai.has(id)); }
function buatRamai(R){
  const ids = bebasTokoh(R.t, R.sumber).slice(0, R.n); if (!ids.length){ toast('Semua tokoh ' + (R.sumber === 'npc' ? 'figuran' : 'pendukung') + ' sudah terpakai di adegan ini.'); return; }
  const grp = 'g' + Date.now().toString(36); let sd = ids.length*131 + Math.round(R.pusat[0]*7 + R.pusat[1]*13); const acak = () => { sd = (sd*1664525 + 1013904223) >>> 0; return sd/4294967296; };
  const rad = R.arah*Math.PI/180, fx = Math.sin(rad), fz = Math.cos(rad), lx = fz, lz = -fx, ev = [];
  const tambah = (t, id, o) => ev.push({t:r3(t), id, o, n:0, grp});
  const dasar = id => { const o = {sembunyi:false}; if (R.expr) o.expr = R.expr; return o; };
  if (R.jenis === 'baris'){ const kol = Math.max(1, R.kol);
    ids.forEach((id, i) => { const c = i % kol, r = Math.floor(i/kol), off = (c - (Math.min(kol, ids.length) - 1)/2)*R.jarakKol, x = R.pusat[0] + lx*off - fx*r*R.jarakBaris, z = R.pusat[1] + lz*off - fz*r*R.jarakBaris;
      const o = {...dasar(id), pos:[r2(x), r2(z)], ry:r3(rad)}; o.pose = R.pose || null; tambah(R.t, id, o); }); }
  else if (R.jenis === 'kumpul'){ const nk = Math.max(1, Math.ceil(ids.length/3.5)), pusatK = [];
    for (let k = 0; k < nk; k++){ const ang = k*2.399 + acak(), rr = Math.sqrt((k + .5)/nk)*R.radius; pusatK.push([R.pusat[0] + Math.cos(ang)*rr, R.pusat[1] + Math.sin(ang)*rr]); }
    ids.forEach((id, i) => { const k = i % nk, m = Math.floor(i/nk), cnt = Math.ceil((ids.length - k)/nk), a2 = (m/cnt)*Math.PI*2 + acak()*.5, c = pusatK[k], x = c[0] + Math.cos(a2)*.8, z = c[1] + Math.sin(a2)*.8;
      const o = {...dasar(id), pos:[r2(x), r2(z)], ry:r3(Math.atan2(c[0] - x, c[1] - z))}; o.pose = R.pose || null; if (m === 0) o.mu = 'a'; tambah(R.t, id, o); }); }
  else { const dx = R.ujung[0] - R.pusat[0], dz = R.ujung[1] - R.pusat[1], L = Math.hypot(dx, dz) || 1, ux = dx/L, uz = dz/L, nx = uz, nz = -ux, ry = Math.atan2(ux, uz);
    ids.forEach((id, i) => { const off = (acak() - .5)*R.lebar, v = R.v*(.9 + acak()*.2), t0 = R.t + i*R.selang*(.7 + acak()*.6), a = [r2(R.pusat[0] + nx*off), r2(R.pusat[1] + nz*off)], b = [r2(R.ujung[0] + nx*off), r2(R.ujung[1] + nz*off)];
      ev.push({t:r3(t0), id, o:{jalanSpec:{pts:[a, b], v:r2(v), ryAkhir:r3(ry), gaya:R.pose || 'jalan'}, ...(R.expr ? {expr:R.expr} : {})}, n:0, grp});
      if (R.hilang) ev.push({t:r3(t0 + L/v + .06), id, o:{sembunyi:true}, n:0, grp}); }); }
  ubah(() => { ev.forEach(e => { e.n = nomorBaru(); P.EV.push(e); }); P.RAMAI = P.RAMAI || []; P.RAMAI.push({grp, jenis:R.jenis, n:ids.length, t:R.t, ids, nama:(RAMAI_JENIS.find(j => j[0] === R.jenis) || [])[1]}); }, true);
  toast(ids.length + ' tokoh ditambahkan' + (ids.length < R.n ? ' (hanya ' + ids.length + ' tokoh bebas)' : '') + '.'); }
function panelRamai(p){
  const R = ED.ramai || (ED.ramai = {...RAMAI_DEF(), pusat:[r2(controls.target.x/SK), r2(controls.target.z/SK)], t:0}); R.t = r3(Math.max(0, ED.t)); const ubahR = (k, v) => { R[k] = v; segar(); };
  p.append(el('h3', {}, 'Buat keramaian / karakter pendukung'), el('p', {class:'note'}, 'Menaruh banyak tokoh sekaligus di adegan pada waktu playhead. Hasilnya berupa aksi biasa yang tetap bisa diubah satu per satu di tab Tokoh.'));
  p.append(FD('Jenis', pilihIn(RAMAI_JENIS, R.jenis, x => ubahR('jenis', x))), FD('Sumber tokoh', pilihIn([['npc', 'Siswa figuran (npc1–npc20)'], ['pendukung', 'Karakter pendukung lain']], R.sumber, x => ubahR('sumber', x))),
    FD('Jumlah', numIn(R.n, x => { R.n = Math.max(1, Math.min(40, Math.round(x ?? 6))); }, {step:1})), FD('Waktu mulai', el('span', {}, fmt(R.t) + ' (posisi playhead)')));
  p.append(FD(R.jenis === 'jalan' ? 'Titik awal (x, z)' : 'Pusat (x, z)', el('div', {class:'v3', style:'grid-template-columns:1fr 1fr'}, numIn(R.pusat[0], x => { R.pusat[0] = x ?? 0; }), numIn(R.pusat[1], x => { R.pusat[1] = x ?? 0; }))));
  if (R.jenis === 'jalan') p.append(FD('Titik tujuan', el('div', {class:'v3', style:'grid-template-columns:1fr 1fr'}, numIn(R.ujung[0], x => { R.ujung[0] = x ?? 0; }), numIn(R.ujung[1], x => { R.ujung[1] = x ?? 0; }))), FD('Lebar arus (m)', numIn(R.lebar, x => { R.lebar = x ?? 2; }, {step:.2})), FD('Jeda antar orang', numIn(R.selang, x => { R.selang = x ?? .9; }, {step:.1})), FD('Kecepatan (m/dtk)', numIn(R.v, x => { R.v = x ?? 1.3; }, {step:.1})), FD('Hilang di tujuan', el('label', {}, cekIn(R.hilang, x => { R.hilang = x; }), ' sembunyi setelah sampai')));
  else if (R.jenis === 'baris') p.append(FD('Menghadap (°)', numIn(R.arah, x => { R.arah = x ?? 0; }, {step:5})), FD('Orang per baris', numIn(R.kol, x => { R.kol = Math.max(1, Math.round(x ?? 6)); }, {step:1})), FD('Jarak samping (m)', numIn(R.jarakKol, x => { R.jarakKol = x ?? 1.1; }, {step:.1})), FD('Jarak antar baris', numIn(R.jarakBaris, x => { R.jarakBaris = x ?? 1.3; }, {step:.1})));
  else p.append(FD('Radius sebaran (m)', numIn(R.radius, x => { R.radius = x ?? 6; }, {step:.5})));
  p.append(FD(R.jenis === 'jalan' ? 'Gaya jalan' : 'Gerakan', pilihIn(R.jenis === 'jalan' ? GAYA_JALAN : [['', 'Berdiri biasa'], ...DAFTAR_GERAK], R.pose, x => { R.pose = x; })), FD('Ekspresi', pilihIn([['', '(biarkan)'], ...DAFTAR_EX], R.expr, x => { R.expr = x; })));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => buatRamai({...R, pusat:R.pusat.slice(), ujung:R.ujung.slice()})}, '＋ Buat keramaian'), el('button', {class:'btn', onclick:() => { ED.mode = 'ramai'; ED.ramaiKlik = 0; segar(); toast(R.jenis === 'jalan' ? 'Klik tanah: titik awal, lalu klik lagi: titik tujuan.' : 'Klik tanah untuk memilih pusat.'); }}, 'Pilih titik dengan klik')));
  p.append(el('p', {class:'note'}, 'Tokoh bebas di adegan ini: ' + bebasTokoh(R.t, R.sumber).length + '.'));
  const G = P.RAMAI || []; p.append(el('h3', {}, 'Keramaian yang sudah dibuat (' + G.length + ')'));
  p.append(el('div', {class:'lst'}, G.length ? G.map((g, gi) => el('div', {}, el('span', {class:'t'}, fmt(g.t)), el('span', {class:'x'}, g.nama + ' · ' + g.n + ' orang'), el('button', {class:'btn sm', onclick:() => { lompat(g.t + .3); }}, 'Lihat'), el('button', {class:'btn sm', onclick:() => ubah(() => { P.EV = P.EV.filter(e => e.grp !== g.grp); P.RAMAI.splice(gi, 1); ED.pilihEv = null; ED.sel = null; }, true)}, '🗑'))) : el('div', {}, 'Belum ada.')));
}

// ---------- properti & benda adegan ----------
const LABEL_BENDA = {ransel:'Ransel', buku:'Buku (di dada)', bukuKiri:'Buku di tangan kiri', bukuTulis:'Buku tulis', bukuPeluk:'Buku dipeluk', bukuAbsen:'Buku absen', bukuTumpuk:'Tumpukan buku', hp:'HP', hpTelinga:'HP di telinga', piring:'Piring', sendok:'Sendok', pena:'Pena', botol:'Botol', penghapus:'Penghapus', piala:'Piala', basket:'Bola basket', bolaVoli:'Bola voli', bolaPP:'Bola pingpong', raket:'Raket', payung:'Payung', sapu:'Sapu', pel:'Pel', ember:'Ember', gelas:'Gelas', mangkuk:'Mangkuk', nampan:'Nampan', gitar:'Gitar', suling:'Suling', angklung:'Angklung', toa:'Toa', peluit:'Peluit', bendera:'Bendera', kertas:'Kertas', koran:'Koran', senter:'Senter', kardus:'Kardus', kursi:'Kursi', bangku:'Bangku', meja:'Meja', pohon:'Pohon', jam:'Jam', cermin:'Cermin', sisir:'Sisir', palu:'Palu', gunting:'Gunting', sepeda:'Sepeda', layangan:'Layangan', yoyo:'Yoyo', jaring:'Jaring', busur:'Busur', dayung:'Dayung', matras:'Matras', sajadah:'Sajadah', tasTenteng:'Tas tenteng', teko:'Teko', wajan:'Wajan', kunci:'Kunci', pensilGenggam:'Pensil digenggam', tripod:'Tripod kamera', kameraHP:'HP memotret', pesawat:'Pesawat kertas', mik:'Mikrofon', drum:'Drum', sikat:'Sikat gigi', kuas:'Kuas', kanvas:'Kanvas', peti:'Peti', karung:'Karung', hoop:'Hula hoop', tambang:'Tali tambang'};
const namaBenda = k => LABEL_BENDA[k] || k;
function panelBendaTokoh(o){
  const w = el('div', {}), arr = o.bp || [];
  w.append(el('div', {style:'display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px'}, arr.length ? arr.map(k => el('span', {class:'badge', style:'display:inline-flex;gap:4px;align-items:center'}, namaBenda(k), el('b', {style:'cursor:pointer', onclick:() => ubah(() => { o.bp = o.bp.filter(q => q !== k); }, true)}, '×'))) : el('span', {class:'note', style:'margin:0'}, 'tidak membawa benda')));
  const urut = DAFTAR_BENDA.slice().sort((a, b) => namaBenda(a).localeCompare(namaBenda(b))), sel = el('select', {}, ...urut.map(k => el('option', {value:k}, namaBenda(k) + (LABEL_BENDA[k] ? '' : ' (' + k + ')'))));
  w.append(el('div', {style:'display:flex;gap:6px'}, sel, el('button', {class:'btn sm', onclick:() => ubah(() => { o.bp = (o.bp || []).filter(q => q !== sel.value).concat(sel.value); }, true)}, '＋ Tambah')));
  w.append(el('p', {class:'note'}, 'Benda menempel di tubuh tokoh sesuai tempat bawaannya (tangan kanan, dada, punggung, atau di depan tokoh). Posisi tangan diatur lewat “Tangan/kaki manual” dan “Jari tangan”.'));
  return w; }
const BENTUK_BENDA = [['kotak', 'Kotak'], ['bola', 'Bola'], ['silinder', 'Silinder'], ['kerucut', 'Kerucut']];
const BENDA_PRESET = {'Meja':{bentuk:'kotak', ukuran:[1.4, .75, .7], warna:'#9a6a45'}, 'Kotak kardus':{bentuk:'kotak', ukuran:[.6, .5, .5], warna:'#c19a63'}, 'Bola':{bentuk:'bola', ukuran:[.4, .4, .4], warna:'#e0782a'}, 'Tiang':{bentuk:'silinder', ukuran:[.15, 2.5, .15], warna:'#6b7280'}, 'Tong sampah':{bentuk:'silinder', ukuran:[.45, .7, .45], warna:'#2f7d4f'}, 'Kerucut lalu lintas':{bentuk:'kerucut', ukuran:[.4, .6, .4], warna:'#e8431e'}, 'Papan':{bentuk:'kotak', ukuran:[1.6, 1.0, .06], warna:'#ffffff'}};
function panelBenda(p){
  if (!P.BENDA) P.BENDA = [];
  const i = ED.benda != null && P.BENDA[ED.benda] ? ED.benda : null;
  p.append(el('h3', {}, 'Benda di adegan'), el('p', {class:'note'}, 'Benda bebas (kotak, bola, silinder, kerucut) yang berdiri di lantai atau tanah pada adegan. Benda hanya muncul di adegan tempat ia dibuat. Untuk benda yang dibawa tokoh (ransel, buku, piala, dan lain-lain), buka tab Tokoh lalu centang “Benda dibawa”.'));
  p.append(el('div', {class:'row2'}, Object.keys(BENDA_PRESET).map(n => el('button', {class:'btn sm', onclick:() => ubah(() => { const c = r2(controls.target.x/SK), z = r2(controls.target.z/SK), a = adegAt(Math.max(0, ED.t)); P.BENDA.push({id:'b' + Date.now().toString(36) + P.BENDA.length, nama:n, ...JSON.parse(JSON.stringify(BENDA_PRESET[n])), pos:[c, z], y:0, ry:0, t0:r3(Math.max(0, ED.t)), t1:null}); ED.benda = P.BENDA.length - 1; ED.sel = {k:'benda', i:ED.benda}; }, true)}, '＋ ' + n))));
  p.append(el('div', {class:'lst'}, P.BENDA.length ? P.BENDA.map((b, k) => el('div', {class:i === k ? 'on' : '', onclick:() => pilih('benda', k)}, el('span', {class:'t'}, fmt(b.t0)), el('span', {class:'x'}, b.nama || b.bentuk), el('span', {style:'width:14px;height:14px;border-radius:3px;border:1px solid var(--ln);background:' + b.warna}))) : el('div', {}, 'Belum ada benda.')));
  if (i == null) return; const b = P.BENDA[i]; if (!ED.sel || ED.sel.k !== 'benda') ED.sel = {k:'benda', i};
  p.append(el('h3', {}, 'Benda terpilih'), FD('Nama', el('input', {value:b.nama || '', onchange:e => ubah(() => { b.nama = e.target.value; })})), FD('Bentuk', pilihIn(BENTUK_BENDA, b.bentuk, x => ubah(() => { b.bentuk = x; }, true))),
    FD('Warna', el('input', {type:'color', value:b.warna, style:'height:30px;padding:1px', onchange:e => ubah(() => { b.warna = e.target.value; }, true)})),
    FD('Posisi (x, z)', el('div', {class:'v3', style:'grid-template-columns:1fr 1fr'}, numIn(b.pos[0], x => ubah(() => { b.pos[0] = x ?? 0; })), numIn(b.pos[1], x => ubah(() => { b.pos[1] = x ?? 0; })))),
    FD('Ketinggian dari lantai (m)', numIn(b.y || 0, x => ubah(() => { b.y = x ?? 0; }), {step:.1})), FD('Ukuran (lebar, tinggi, tebal m)', v3(b.ukuran, x => ubah(() => { b.ukuran = x.map(q => Math.max(.02, q)); }))), FD('Putar (°)', numIn(b.ry || 0, x => ubah(() => { b.ry = x ?? 0; }), {step:5})),
    FD('Muncul (dtk)', numIn(b.t0, x => ubah(() => { b.t0 = r3(Math.max(0, x ?? 0)); }, true), {step:.1})), FD('Hilang (dtk)', el('div', {}, numIn(b.t1, x => ubah(() => { b.t1 = x == null ? null : r3(x); }, true), {step:.1, ph:'sampai adegan selesai'}))));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.mode = 'benda'; segar(); toast('Klik tanah untuk memindahkan benda.'); }}, 'Pindahkan dengan klik'), el('button', {class:'btn', onclick:() => { ED.t = b.t0 + .1; ED.bebas = false; ED.kotor = true; segar(); }}, 'Ke waktu muncul'), tombolHapus(hapusTerpilih)));
}


// ---------- tab Teks: kartu teks, judul adegan, gaya subtitle ----------
function panelTeks(p){
  const wr = (v, fn) => el('input', {type:'color', value:v, style:'height:30px;padding:1px', onchange:e => fn(e.target.value)});
  const rg = (v, mn, mx, st, fn) => el('input', {type:'range', min:mn, max:mx, step:st, value:v, oninput:e => { fn(+e.target.value); ED.kotor = true; }, onchange:e => ubah(() => { fn(+e.target.value); }, true)});
  p.append(el('h3', {}, 'Kartu teks'), el('p', {class:'note'}, 'Teks bebas di layar: judul, keterangan, nama tempat, atau tulisan apa saja. Klik kartu di timeline (baris Kartu) untuk mengubahnya.'),
    el('div', {class:'row2'}, ...[['judul', '＋ Judul'], ['bawah', '＋ Keterangan'], ['sepertiga', '＋ Nama/jabatan'], ['bebas', '＋ Teks bebas']].map(([g, l]) => el('button', {class:'btn sm', onclick:() => ubah(() => { const t = r3(Math.max(0, ED.t)); P.CARDS.push({t0:t, t1:t + 3, teks:g === 'sepertiga' ? 'Nama\\NJabatan' : 'Teks baru', gaya:g}); ED.sel = {k:'card', i:P.CARDS.length - 1}; }, true)}, l))));
  const c = ED.sel && ED.sel.k === 'card' ? P.CARDS[ED.sel.i] : null;
  if (!c) p.append(el('p', {class:'note'}, 'Belum ada kartu dipilih.'));
  else { const G = {...(GAYA_TEKS[c.gaya] || GAYA_TEKS.judul), ...c};
    const set = (k, v) => ubah(() => { if (v === '' || v == null) delete c[k]; else c[k] = v; }, true);
    p.append(FD('Teks', el('textarea', {onchange:e => ubah(() => { c.teks = e.target.value.replace(/\n/g, '\\N'); }, true)}, String(c.teks).replace(/\\N/g, '\n'))),
      el('p', {class:'note'}, 'Baris kedua tampil sebagai sub-judul (ukuran dan warna terpisah).'),
      FD('Gaya dasar', pilihIn([['judul', 'Judul besar'], ['bawah', 'Kotak keterangan'], ['sepertiga', 'Nama / jabatan (kiri bawah)'], ['bebas', 'Teks bebas']], c.gaya, x => ubah(() => { c.gaya = x; ['x', 'y', 'ukuran', 'ukuran2', 'warna', 'warna2', 'garis', 'rata', 'latar', 'latarOp', 'bar'].forEach(k => delete c[k]); }, true))),
      FD('Mulai (dtk)', numIn(c.t0, x => ubah(() => { c.t0 = r3(Math.max(0, x ?? 0)); }, true), {step:.1})), FD('Selesai (dtk)', numIn(c.t1, x => ubah(() => { c.t1 = r3(Math.max(c.t0 + .3, x ?? c.t1)); }, true), {step:.1})),
      FD('Posisi mendatar', rg(G.x, 0, 1, .01, v => { c.x = v; })), FD('Posisi tegak', rg(G.y, 0, 1, .01, v => { c.y = v; })),
      FD('Ukuran baris 1', numIn(G.ukuran, x => set('ukuran', x), {step:2, min:8, max:300})), FD('Ukuran baris 2', numIn(G.ukuran2, x => set('ukuran2', x), {step:2, min:8, max:300})),
      FD('Warna baris 1', wr(G.warna, v => set('warna', v))), FD('Warna baris 2', wr(G.warna2, v => set('warna2', v))),
      FD('Huruf', pilihIn([['inter', 'Standar'], ['serif', 'Serif (klasik)'], ['mono', 'Mesin ketik'], ['komik', 'Komik'], ['tebal', 'Tebal sempit']], c.huruf || 'inter', x => set('huruf', x))),
      FD('Rata', pilihIn([['tengah', 'Tengah'], ['kiri', 'Kiri'], ['kanan', 'Kanan']], G.rata, x => set('rata', x))), FD('Tebal huruf', cekIn(G.tebal !== false, x => set('tebal', x))),
      FD('Garis tepi', numIn(G.garis, x => set('garis', x), {step:1, min:0, max:20})), FD('Miring (°)', numIn(c.putar || 0, x => set('putar', x || ''), {step:1, min:-45, max:45})),
      FD('Kotak latar', el('div', {}, cekIn(!!G.latar, x => set('latar', x ? '#000000' : '')), G.latar ? wr(G.latar, v => set('latar', v)) : '')),
      G.latar ? FD('Kepekatan latar', rg(G.latarOp ?? .6, 0, 1, .05, v => { c.latarOp = v; })) : '',
      FD('Animasi', pilihIn([['pudar', 'Memudar'], ['naik', 'Naik sambil memudar'], ['zoom', 'Membesar'], ['ketik', 'Diketik huruf demi huruf'], ['tanpa', 'Langsung (tanpa animasi)']], c.anim || 'pudar', x => set('anim', x))),
      el('div', {class:'row2'}, tombolHapus(hapusTerpilih)));
  }
  p.append(el('h3', {}, 'Judul tiap adegan'), el('p', {class:'note'}, 'Teks otomatis muncul saat adegan dimulai. Kosongkan untuk tanpa judul.'));
  P.adegan.forEach(a => { const j = a.judul || null; const sv = (k, v) => ubah(() => { a.judul = a.judul || {gaya:'judul', dur:3}; if (v === '' || v == null) delete a.judul[k]; else a.judul[k] = v; if (!a.judul.teks) delete a.judul; }, true);
    p.append(el('div', {class:'f', style:'grid-template-columns:70px 1fr'}, el('label', {}, a.nama || a.id), el('input', {value:j?.teks || '', placeholder:'judul adegan…', onchange:e => sv('teks', e.target.value)})));
    if (j) p.append(el('div', {class:'f', style:'grid-template-columns:70px 1fr 62px 1fr'}, el('label', {}, ''), el('input', {value:j.sub || '', placeholder:'sub-judul', onchange:e => sv('sub', e.target.value)}), numIn(j.dur || 3, x => sv('dur', Math.max(.5, x ?? 3)), {step:.5}), pilihIn([['judul', 'Judul besar'], ['bawah', 'Kotak'], ['sepertiga', 'Kiri bawah'], ['bebas', 'Bebas']], j.gaya, x => sv('gaya', x)))); });
  const SB = P.SUB = P.SUB || {}, ss = (k, v) => ubah(() => { if (v === '' || v == null) delete SB[k]; else SB[k] = v; }, true);
  p.append(el('h3', {}, 'Gaya subtitle dialog'),
    FD('Ukuran', numIn(SB.ukuran || 33, x => ss('ukuran', x), {step:1, min:16, max:70})), FD('Posisi', pilihIn([['bawah', 'Bawah'], ['tengah', 'Tengah'], ['atas', 'Atas']], SB.posisi || 'bawah', x => ss('posisi', x))),
    FD('Warna teks', wr(SB.warna || '#ffffff', v => ss('warna', v))), FD('Warna nama', wr(SB.warnaNama || '#ffe37f', v => ss('warnaNama', v))), FD('Kotak gelap di belakang', cekIn(!!SB.latar, x => ss('latar', x || ''))));
  const WM = P.WM = P.WM || {}, sw = (k, v) => ubah(() => { if (v === '' || v == null) delete WM[k]; else WM[k] = v; }, true);
  p.append(el('h3', {}, 'Watermark'), FD('Sudut', el('div', {class:'row2'}, pilihIn([['atas', 'Atas'], ['bawah', 'Bawah']], WM.y || 'atas', x => sw('y', x)), pilihIn([['kanan', 'Kanan'], ['kiri', 'Kiri']], WM.x || 'kanan', x => sw('x', x)))),
    FD('Ukuran', numIn(WM.ukuran || 26, x => sw('ukuran', x), {step:1, min:10, max:80})), FD('Kejelasan', rg(WM.opasitas ?? .62, .1, 1, .05, v => { WM.opasitas = v; })), FD('Warna', wr(WM.warna || '#ffffff', v => sw('warna', v))),
    el('p', {class:'note'}, 'Teks watermark sendiri diubah di tab Proyek.'));
}


// ---------- pengaturan ekspor video ----------
function panelEkspor(p){
  const E = ek(), set = (k, v) => ubah(() => { P.EKSPOR = P.EKSPOR || {}; if (v === '' || v == null) delete P.EKSPOR[k]; else P.EKSPOR[k] = v; }, true), {W, H} = ukuranEkspor(E);
  const dur = Math.max(1, (E.sampai ? Math.min(P.TOTAL, E.sampai) : P.TOTAL) - (E.dari || 0)) + (E.kredit && !(E.dari > 0) ? P.kredit.dur : 0), mb = (E.mbps*1e6 + (E.audio ? E.abps*1000 : 0))*dur/8/1048576;
  const mp4 = typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/mp4');
  p.append(el('h3', {}, 'Ekspor video (tombol Rekam video)'),
    FD('Ukuran', el('div', {class:'row2'}, pilihIn([[360, '360p'], [480, '480p'], [720, '720p HD'], [1080, '1080p Full HD'], [1440, '1440p']], E.tinggi, x => set('tinggi', +x)), pilihIn([['16:9', '16:9 lebar'], ['9:16', '9:16 vertikal (Reels/TikTok)'], ['1:1', '1:1 kotak'], ['4:3', '4:3'], ['21:9', '21:9 sinema']], E.rasio, x => set('rasio', x)))),
    FD('Kecepatan frame', pilihIn([[24, '24 fps (sinema)'], [30, '30 fps'], [60, '60 fps (perlu perangkat kuat)']], E.fps, x => set('fps', +x))),
    FD('Kualitas video', el('div', {}, pilihIn([[2, 'Rendah (2 Mbps)'], [4, 'Sedang (4 Mbps)'], [6, 'Baik (6 Mbps)'], [10, 'Tinggi (10 Mbps)'], [16, 'Sangat tinggi (16 Mbps)']].concat([2, 4, 6, 10, 16].includes(E.mbps) ? [] : [[E.mbps, 'Manual (' + E.mbps + ' Mbps)']]), E.mbps, x => set('mbps', +x)), numIn(E.mbps, x => set('mbps', Math.max(.5, Math.min(40, x ?? 6))), {step:.5, min:.5, max:40}))),
    FD('Format', pilihIn([['webm', 'WebM (paling aman)'], ['mp4', 'MP4' + (mp4 ? '' : ' (browser ini belum mendukung)')]], E.format, x => set('format', x))),
    E.format === 'webm' ? FD('Kodek', pilihIn([['auto', 'Otomatis'], ['vp9', 'VP9 (lebih kecil)'], ['vp8', 'VP8 (lebih kompatibel)'], ['h264', 'H.264']], E.kodek, x => set('kodek', x))) : '',
    FD('Suara', el('div', {}, el('label', {}, cekIn(E.audio, x => set('audio', x)), ' sertakan suara '), E.audio ? pilihIn([[96, '96 kbps'], [128, '128 kbps'], [192, '192 kbps'], [256, '256 kbps']], E.abps, x => set('abps', +x)) : '')),
    FD('Tampilkan', el('div', {}, el('label', {}, cekIn(E.subs, x => set('subs', x)), ' subtitle '), el('label', {style:'margin-left:10px'}, cekIn(E.wm, x => set('wm', x)), ' watermark '), el('label', {style:'margin-left:10px'}, cekIn(E.kredit, x => set('kredit', x)), ' kredit awal'))),
    FD('Rentang (dtk)', el('div', {class:'row2'}, numIn(E.dari || 0, x => set('dari', x && x > 0 ? x : ''), {step:.5, min:0}), numIn(E.sampai, x => set('sampai', x && x > 0 ? x : ''), {step:.5, placeholder:'sampai akhir'}))),
    el('p', {class:'note'}, 'Hasil: ' + W + '×' + H + ', ' + E.fps + ' fps, perkiraan ' + Math.round(dur) + ' dtk ≈ ' + (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' MB. Merekam berjalan waktu nyata; perangkat lambat bisa membuat frame tersendat, turunkan ukuran atau fps. Rentang kosong = seluruh film.'),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => rekam()}, 'Mulai rekam'), el('button', {class:'btn', onclick:() => fotoFrame()}, 'Simpan frame ini (PNG)')));
}
