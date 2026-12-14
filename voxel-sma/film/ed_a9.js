// ---------- tab Gerak: pengaturan pemutar animasi & pose karakter manual ----------
const POSE_KUNCI = ['pose', 'ang', 'jr', 'kp', 'bd', 'gz', 'mt', 'fx', 'expr'];
const POSE_BAWAAN = [
  ['Tegap', {ang:{aR:{d:0, s:.1, p:0, t:.12}, aL:{d:0, s:.1, p:0, t:.12}}, kp:[0, 0], bd:0}],
  ['Berkacak pinggang', {ang:{aR:{d:-.1, s:.5, p:0, t:1.7}, aL:{d:-.1, s:.5, p:0, t:1.7}}, kp:[0, 0]}],
  ['Tangan menyilang', {ang:{aR:{d:1, s:0, p:0, t:2.2}, aL:{d:1, s:0, p:0, t:2.2}}}],
  ['Menyerah (tangan naik)', {ang:{aR:{d:2.9, s:.3, p:0, t:.4}, aL:{d:2.9, s:.3, p:0, t:.4}}, expr:'takut'}],
  ['Melambai', {ang:{aR:{d:2.6, s:.35, p:0, t:1}}, expr:'senang'}],
  ['Menunjuk depan', {ang:{aR:{d:1.55, s:.1, p:0, t:.1}}, jr:{R:[.7, 0, .95, 1, 1]}}],
  ['Berpikir', {ang:{aR:{d:1.2, s:.2, p:0, t:2.3}}, kp:[.3, .2], gz:[.2, .2]}],
  ['Hormat', {ang:{aR:{d:2.5, s:.9, p:0, t:2.2}}}],
  ['Tunduk lesu', {ang:{aR:{d:0, s:.1, p:0, t:.12}, aL:{d:0, s:.1, p:0, t:.12}}, kp:[0, .45], gz:[0, -.24], expr:'lesu'}],
  ['Kaki terbuka', {ang:{kR:{d:0, s:.3, t:0}, kL:{d:0, s:.3, t:0}}}],
];
function gerakDef(){ const a = P.ANIM = P.ANIM || {}; a.kec = a.kec || {}; a.kecAll = a.kecAll ?? 1; a.peralihan = a.peralihan ?? 1; a.ulang = a.ulang || {on:false, a:0, b:10}; P.POSE = P.POSE || []; return a; }
function salinJ(x){ return x == null ? x : JSON.parse(JSON.stringify(x)); }
// cermin kiri-kanan untuk satu set bidang pose
function cerminPose(o){
  const r = {}; for (const k of POSE_KUNCI) if (k in o) r[k] = salinJ(o[k]);
  if (r.ang){ const A = r.ang, n = {}; for (const [a, b] of [['aR', 'aL'], ['kR', 'kL']]){ if (A[a]) n[b] = {...A[a]}; if (A[b]) n[a] = {...A[b]}; }
    for (const k of ['aR', 'aL']) if (n[k]) n[k].p = -n[k].p; r.ang = n; }
  if (r.jr){ const n = {}; if (r.jr.R) n.L = r.jr.R.slice(); if (r.jr.L) n.R = r.jr.L.slice(); r.jr = n; }
  if (r.kp) r.kp = [-r.kp[0], r.kp[1]]; if (r.bd) r.bd = -r.bd; if (r.gz) r.gz = [-r.gz[0], r.gz[1]];
  return r;
}
function polaKec(id){ const a = (FILM && FILM.P && FILM.P.ANIM) || {}; return (a.kecAll ?? 1)*((a.kec || {})[id] ?? 1); }
// aksi yang sedang jadi sasaran pose: aksi terpilih milik tokoh, atau buat baru di playhead
function aksiPose(){
  let e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null;
  if (!e || e.id !== ED.tokoh){ e = {t:r3(Math.max(0, ED.t)), id:ED.tokoh, o:{}, n:nomorBaru()}; P.EV.push(e); ED.pilihEv = P.EV.length - 1; ED.sel = {k:'ev', i:ED.pilihEv}; }
  if (e.o.jalanSpec) { e = {t:r3(Math.max(0, ED.t)), id:ED.tokoh, o:{}, n:nomorBaru()}; P.EV.push(e); ED.pilihEv = P.EV.length - 1; ED.sel = {k:'ev', i:ED.pilihEv}; }
  return e;
}
function terapkanPose(o){ ubah(() => { const e = aksiPose(); for (const k of POSE_KUNCI) delete e.o[k]; for (const k of POSE_KUNCI) if (k in o) e.o[k] = salinJ(o[k]); }, true); }
function setLaju(x){ const was = ED.play; if (was) jeda(); ED.laju = +x; if (was) putar(); }
function langkahAksi(arah){
  const ts = [...new Set(P.EV.map(e => r3(e.t)))].sort((a, b) => a - b), t = ED.t;
  const n = arah > 0 ? ts.find(x => x > t + .06) : [...ts].reverse().find(x => x < t - .06);
  if (n == null) return toast('Tidak ada aksi ' + (arah > 0 ? 'berikutnya' : 'sebelumnya') + '.'); lompat(n + .05);
}
function pratinjauGerak(id, gerak){
  const M = typeof MOT !== 'undefined' ? MOT[gerak] : null, dur = M ? M.dur : 3;
  ED.pr = {id, o:{pose:gerak, duduk:false}, t0:Math.max(0, ED.t), dur:Math.max(.6, dur)}; ED.laju = 1; lompat(ED.pr.t0); if (!ED.play) putar(); segarPanel();
}
function akhiriPratinjau(){ ED.pr = null; jeda(); ED.kotor = true; segarPanel(); }
// dipanggil tiap tick saat memutar: ulang rentang A–B atau pratinjau gerakan
function gerakTick(){
  if (!ED.play || typeof _rekam !== 'undefined' && _rekam) return;
  let a = null, b = null; const U = P.ANIM && P.ANIM.ulang;
  if (ED.pr){ a = ED.pr.t0; b = a + ED.pr.dur; } else if (U && U.on && U.b > U.a + .1){ a = U.a; b = U.b; }
  if (a == null || ED.t < b) return;
  hentikanAudio(); ED.tp0 = a; ED.j0 = jam(); ED.t = a; if ((ED.laju || 1) === 1 && !ED.pr) mulaiAudio(a);
}
function terapkanGerakPemutar(){ const a = gerakDef(); window.__peralihan = Math.max(.1, a.peralihan); if (FILM) FILM.ovr = (ED.pr && !(typeof _rekam !== 'undefined' && _rekam)) ? {id:ED.pr.id, o:ED.pr.o, t0:ED.pr.t0} : null; }

function panelGerak(p){
  const A = gerakDef(), W = (arr, ...k) => arr;
  // ---- pemutar ----
  p.append(el('h3', {}, 'Pemutar animasi'));
  const lab = el('span', {class:'note', style:'margin-left:8px'}, (ED.laju || 1) + '×');
  p.append(FD('Kecepatan putar', el('div', {}, el('input', {type:'range', min:.1, max:4, step:.05, value:ED.laju || 1, oninput:e => { lab.textContent = (+e.target.value) + '×'; }, onchange:e => setLaju(e.target.value)}), lab,
    el('div', {class:'row2'}, [.25, .5, 1, 1.5, 2, 4].map(v => el('button', {class:'btn sm', onclick:() => { setLaju(v); segarPanel(); }}, v + '×')))),
    el('p', {class:'note'}, 'Selain 1× suara dimatikan saat pemutaran. Rekaman dan ekspor selalu 1×.')));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn sm', title:'Aksi sebelumnya', onclick:() => { jeda(); langkahAksi(-1); }}, '⏮ Aksi'), el('button', {class:'btn sm', onclick:() => { jeda(); lompat(ED.t - 1/24); }}, '◀ 1 frame'),
    el('button', {class:'btn sm', onclick:() => { jeda(); lompat(ED.t + 1/24); }}, '1 frame ▶'), el('button', {class:'btn sm', title:'Aksi berikutnya', onclick:() => { jeda(); langkahAksi(1); }}, 'Aksi ⏭'),
    el('button', {class:'btn sm', onclick:() => lompat(ED.t - 1)}, '−1 dtk'), el('button', {class:'btn sm', onclick:() => lompat(ED.t + 1)}, '+1 dtk')));
  const U = A.ulang;
  p.append(FD('Ulang rentang', el('label', {}, cekIn(U.on, x => ubah(() => { U.on = x; if (x && !(U.b > U.a + .1)){ U.a = r3(Math.max(0, ED.t)); U.b = r3(U.a + 5); } }, true)), ' putar berulang antara A dan B')));
  if (U.on) p.append(FD('A (dtk)', numIn(U.a, x => ubah(() => { U.a = r3(Math.max(0, x ?? 0)); }), {step:.1})), FD('B (dtk)', numIn(U.b, x => ubah(() => { U.b = r3(Math.max(0, x ?? 0)); }), {step:.1})),
    el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { U.a = r3(Math.max(0, ED.t)); }, true)}, 'A = playhead'), el('button', {class:'btn sm', onclick:() => ubah(() => { U.b = r3(Math.max(0, ED.t)); }, true)}, 'B = playhead'),
      el('button', {class:'btn sm', onclick:() => { lompat(U.a); if (!ED.play) putar(); }}, '▶ Putar rentang')));
  p.append(FD('Peralihan antar gerakan', el('div', {}, el('input', {type:'range', min:.1, max:2.5, step:.05, value:A.peralihan, onchange:e => ubah(() => { A.peralihan = +e.target.value; }, true)}), el('span', {class:'note', style:'margin-left:8px'}, A.peralihan + '×')),
    el('p', {class:'note'}, 'Di bawah 1× perpindahan gerakan lebih cepat (tegas), di atas 1× lebih lambat dan halus.')));
  p.append(el('h3', {}, 'Kecepatan gerak tokoh'));
  p.append(FD('Semua tokoh', el('div', {}, el('input', {type:'range', min:.4, max:2, step:.05, value:A.kecAll, onchange:e => ubah(() => { A.kecAll = +e.target.value; }, true)}), el('span', {class:'note', style:'margin-left:8px'}, A.kecAll + '×'))));
  const kid = ED.tokoh, kv = A.kec[kid] ?? 1;
  p.append(FD('Tokoh', pilihIn(optTokoh(), kid, x => { ED.tokoh = x; ED.pilihEv = null; segar(); })), FD('Khusus tokoh ini', el('div', {}, el('input', {type:'range', min:.4, max:2, step:.05, value:kv, onchange:e => ubah(() => { if (+e.target.value === 1) delete A.kec[kid]; else A.kec[kid] = +e.target.value; }, true)}), el('span', {class:'note', style:'margin-left:8px'}, kv + '×'))),
    el('p', {class:'note'}, 'Mempercepat atau memperlambat ayunan langkah dan gerakan berulang. Perpindahan tempat tetap ikut jalur.'));
  // ---- pratinjau ----
  p.append(el('h3', {}, 'Pratinjau gerakan'));
  ED.prGerak = ED.prGerak || DAFTAR_GERAK[0][0];
  p.append(FD('Gerakan', pilihIn(DAFTAR_GERAK, ED.prGerak, x => { ED.prGerak = x; })),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => pratinjauGerak(ED.tokoh, ED.prGerak)}, '▶ Putar ulang gerakan ini'), ED.pr ? el('button', {class:'btn', onclick:akhiriPratinjau}, '■ Selesai') : null,
      el('button', {class:'btn', onclick:() => ubah(() => { const e = aksiPose(); e.o.pose = ED.prGerak; delete e.o.duduk; }, true)}, 'Pakai di aksi')),
    el('p', {class:'note'}, 'Memainkan gerakan pada tokoh terpilih di posisi playhead tanpa mengubah proyek, diulang sampai kamu menekan Selesai.'));
  // ---- pose manual ----
  p.append(el('h3', {}, 'Pose manual'));
  const e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null, ok = e && e.id === ED.tokoh && !e.o.jalanSpec;
  p.append(el('p', {class:'note'}, ok ? 'Sasaran: aksi ' + fmt(e.t) + ' milik ' + ED.tokoh + '. Atur detail tangan, kaki, jari, kepala dan mata di tab Tokoh.' : 'Belum ada aksi terpilih untuk tokoh ini; pose akan dibuat sebagai aksi baru di playhead.'));
  p.append(el('div', {class:'row2'}, POSE_BAWAAN.map(([l, v]) => el('button', {class:'btn sm', onclick:() => terapkanPose(v)}, l))));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', disabled:!ok, onclick:() => ubah(() => { const m = cerminPose(e.o); for (const k of POSE_KUNCI) delete e.o[k]; Object.assign(e.o, m); }, true)}, '↔ Cermin kiri-kanan'),
    el('button', {class:'btn', disabled:!ok, onclick:() => ubah(() => { for (const k of POSE_KUNCI) delete e.o[k]; }, true)}, 'Kosongkan pose')));
  // salin ke tokoh lain
  let tujuan = ED.tokoh === optTokoh()[0][0] && optTokoh()[1] ? optTokoh()[1][0] : optTokoh()[0][0]; const selT = pilihIn(optTokoh(), tujuan, x => { tujuan = x; });
  p.append(FD('Salin ke tokoh', el('div', {}, selT, el('div', {class:'row2'}, el('button', {class:'btn sm', disabled:!ok, onclick:() => ubah(() => { const o = {}; for (const k of POSE_KUNCI) if (k in e.o) o[k] = salinJ(e.o[k]); P.EV.push({t:e.t, id:tujuan, o, n:nomorBaru()}); }, true)}, 'Salin'),
    el('button', {class:'btn sm', disabled:!ok, onclick:() => ubah(() => { const o = cerminPose(e.o); P.EV.push({t:e.t, id:tujuan, o, n:nomorBaru()}); }, true)}, 'Salin dan cermin')))));
  // perpustakaan
  p.append(el('h3', {}, 'Pose tersimpan'));
  const nm = el('input', {type:'text', placeholder:'Nama pose', maxlength:30});
  p.append(el('div', {class:'row2'}, nm, el('button', {class:'btn', disabled:!ok, onclick:() => { const n = nm.value.trim(); if (!n) return toast('Isi nama pose dulu.'); ubah(() => { const o = {}; for (const k of POSE_KUNCI) if (k in e.o) o[k] = salinJ(e.o[k]); P.POSE.push({nama:n, o}); }, true); }}, 'Simpan dari aksi')));
  p.append(el('div', {class:'lst'}, P.POSE.length ? P.POSE.map((q, i) => el('div', {}, el('span', {class:'x'}, q.nama), el('button', {class:'btn sm', onclick:() => terapkanPose(q.o)}, 'Pakai'), el('button', {class:'btn sm', onclick:() => terapkanPose(cerminPose(q.o))}, 'Cermin'), el('button', {class:'btn sm', onclick:() => ubah(() => { P.POSE.splice(i, 1); }, true)}, '×'))) : el('div', {}, 'Belum ada pose tersimpan.')));
  p.append(el('button', {class:'btn', onclick:() => panduan('gerak')}, 'Panduan'));
}
PANDUAN.push(['gerak', 'Pemutar animasi dan pose manual', 'gerak', [
  '# Pemutar', 'Tab Gerak mengatur cara animasi diputar tanpa mengubah isi film.',
  '- Kecepatan putar 0,1× sampai 4×; selain 1× suara dimatikan.', '- Ulang rentang A–B untuk menonton satu bagian berulang kali.', '- Lompat per aksi atau per frame.',
  '- Peralihan antar gerakan dan kecepatan gerak per tokoh ikut tersimpan di proyek dan dipakai saat merekam.',
  '# Pose manual', 'Pose bawaan menaruh tangan, kaki dan kepala sekali klik. Cermin menukar kiri dan kanan. Pose bisa disimpan dengan nama, dipakai ulang, dan disalin ke tokoh lain.',
  'Pratinjau gerakan memainkan satu gerakan berulang pada tokoh tanpa menambah aksi.']]);
