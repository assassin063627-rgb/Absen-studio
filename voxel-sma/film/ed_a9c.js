// ---------- tab Wajah: ekspresi wajah dan mata manual ----------
const WAJAH_KUNCI = ['expr', 'mt', 'fx', 'gz', 'kp'];
const MULUT = {
  c:['Garis (senyum / datar)', [['Lebar', .1, .6, .01, .3], ['Lengkung (+ senyum, − cemberut)', -.3, .3, .01, .1], ['Miring', -.15, .15, .01, 0]]],
  open:['Terbuka bulat', [['Lebar', .05, .5, .01, .2], ['Tinggi', .04, .4, .01, .15]]],
  grin:['Menyeringai (setengah lingkaran)', [['Lebar', .15, .6, .01, .32], ['Tinggi', .08, .4, .01, .22]]],
  sqgrin:['Seringai kotak', [['Lebar', .15, .6, .01, .3], ['Tinggi', .08, .4, .01, .2]]],
  teeth:['Gigi (menggertak)', [['Lebar', .15, .6, .01, .3], ['Tinggi', .05, .3, .01, .12]]],
  tri:['Segitiga', [['Lebar', .1, .5, .01, .25], ['Tinggi', .08, .5, .01, .25]]],
  wail:['Meraung / menangis', [['Lebar', .2, .7, .01, .4], ['Tinggi', .1, .6, .01, .3]]],
  wobo:['Bergelombang (gemas)', [['Lebar', .1, .5, .01, .25], ['Tinggi', .06, .4, .01, .15]]],
  wave:['Garis bergetar (gugup)', [['Lebar', .1, .5, .01, .25], ['Getaran', .01, .12, .01, .04], ['Jumlah gelombang', 2, 10, 1, 5]]],
  tilde:['Garis bergelombang', [['Lebar', .1, .5, .01, .25]]],
  cat:['Mulut kucing', [['Lebar', .1, .5, .01, .3]]],
  tongue:['Menjulurkan lidah', [['Lebar', .1, .5, .01, .3]]],
};
const MULUT_CEPAT = [['Datar', ['c', .22, 0, 0]], ['Senyum', ['c', .3, .14, 0]], ['Senyum lebar', ['grin', .35, .22]], ['Cemberut', ['c', .24, -.1, 0]], ['Ternganga', ['open', .22, .26]], ['Gemetar', ['wave', .25, .04, 5]], ['Menangis', ['wail', .4, .3]], ['Menggertak', ['teeth', .3, .12]]];
const FOKUS_WAJAH = 'wajah';
function salinWajah(o){ const r = {}; for (const k of WAJAH_KUNCI) if (k in o) r[k] = salinJ(o[k]); return r; }
function cerminWajah(o){
  const r = salinWajah(o);
  if (r.mt){ const m = r.mt; for (const [a, b] of [['b', 'bR'], ['e', 'eR']]){ const x = m[a], y = m[b]; delete m[a]; delete m[b]; if (y !== undefined) m[a] = y; if (x !== undefined) m[b] = x; } if (m.hd) m.hd = [m.hd[0], -m.hd[1]]; if (m.dx) m.dx = -m.dx; }
  if (r.gz) r.gz = [-r.gz[0], r.gz[1]]; if (r.kp) r.kp = [-r.kp[0], r.kp[1]]; return r;
}
function terapkanWajah(w){ ubah(() => { const e = aksiPose(); for (const k of WAJAH_KUNCI) delete e.o[k]; for (const k of WAJAH_KUNCI) if (k in w) e.o[k] = salinJ(w[k]); }, true); }
function zoomWajah(){
  const i = IDX[ED.tokoh], pr = people[i]; if (!pr) return toast('Tokoh tidak ditemukan.');
  if (!pr.visible){ const ts = FILM.EV.filter(e => e.id === ED.tokoh && !e.o.sembunyi && ('pos' in e.o || e.o.jalan)).map(e => e.t).sort((a, b) => a - b); if (!ts.length) return toast('Tokoh ini belum muncul di film.'); jeda(); ED.t = ts[0] + .1; gambar(); if (!pr.visible) return toast('Tokoh belum tampil di waktu ini.'); toast('Melompat ke saat tokoh pertama muncul.'); }
  const J = pr.userData.J; pr.updateMatrixWorld(true); const fm = J.face.mesh, h = fm.getWorldPosition(new THREE.Vector3()), nrm = new THREE.Vector3(0, 0, 1).transformDirection(fm.matrixWorld); let d = 9*(FILM.S || 1.6)/1.6;
  { const rc = new THREE.Raycaster(h, nrm, 0, d); const hit = rc.intersectObject(SEK.api.root, true).find(q => q.object.visible && q.distance > .6*(FILM.S || 1.6)/1.6); if (hit) d = Math.max(3.2, hit.distance - .5); }
  controls.target.copy(h); camera.position.copy(h).addScaledVector(nrm, d); camera.position.y += .3; camera.fov = 30; camera.updateProjectionMatrix(); controls.update(); ED.bebas = true; ED.kotor = true; segar();
}
function panelWajah(p){
  const A = P.WAJAH = P.WAJAH || {}, S = P.WAJAHSIMPAN = P.WAJAHSIMPAN || [];
  p.append(el('h3', {}, 'Wajah tokoh'), FD('Tokoh', pilihIn(optTokoh(), ED.tokoh, x => { ED.tokoh = x; ED.pilihEv = null; segar(); })),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:zoomWajah}, '🔍 Zoom ke wajah'), el('button', {class:'btn', onclick:() => { ED.bebas = false; ED.kotor = true; segar(); }}, '↩ Kamera film')));
  const e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null, ok = e && e.id === ED.tokoh && !e.o.jalanSpec;
  p.append(el('p', {class:'note'}, ok ? 'Sasaran: aksi ' + fmt(e.t) + ' milik ' + ED.tokoh + '.' : 'Perubahan pertama akan membuat aksi baru di playhead untuk tokoh ini.'));
  // ekspresi
  p.append(el('h3', {}, 'Ekspresi dasar'));
  const cur = ok ? e.o.expr : (posisiEkspr() || ''); 
  p.append(el('div', {style:'display:flex;flex-wrap:wrap;gap:4px'}, DAFTAR_EX.map(([k, l]) => el('button', {class:'btn sm' + (cur === k ? ' pr' : ''), onclick:() => ubah(() => { aksiPose().o.expr = k; }, true)}, l))));
  const o = ok ? e.o : null;
  if (!o) return p.append(el('p', {class:'note'}, 'Pilih ekspresi di atas atau pilih sebuah aksi di tab Tokoh untuk membuka pengaturan mata, mulut, dan efek.'), panelKedip(p, A));
  // bentuk mulut
  const M = o.mt && o.mt.m;
  p.append(el('h3', {}, 'Bentuk mulut'));
  p.append(el('div', {class:'row2'}, MULUT_CEPAT.map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { o.mt = o.mt || {}; o.mt.m = v.slice(); }, true)}, l))));
  p.append(FD('Manual', el('label', {}, cekIn(!!M, on => ubah(() => { o.mt = o.mt || {}; if (on) o.mt.m = ['c', .3, .1, 0]; else { delete o.mt.m; if (!Object.keys(o.mt).length) o.mt = null; } }, true)), ' atur bentuk mulut sendiri (saat tidak bicara)')));
  if (M){ const def = MULUT[M[0]] || MULUT.c;
    p.append(FD('Jenis', pilihIn(Object.entries(MULUT).map(([k, v]) => [k, v[0]]), M[0], x => ubah(() => { o.mt.m = [x, ...MULUT[x][1].map(q => q[4])]; }, true))));
    def[1].forEach(([l, mn, mx, st, d], j) => p.append(FD(l, el('input', {type:'range', min:mn, max:mx, step:st, value:M[j + 1] ?? d, onchange:ev => ubah(() => { o.mt.m[j + 1] = +ev.target.value; })}))));
    p.append(el('p', {class:'note'}, 'Saat tokoh bicara, mulut mengikuti suara atau pengaturan sinkron bibir; bentuk ini dipakai saat diam.')); }
  // gerak wajah
  p.append(el('h3', {}, 'Kepala & mata (gerak halus)'));
  const mt = () => (o.mt = o.mt || {}), sl = (l, k, mn, mx, st, d, cv) => { const v = o.mt && k in o.mt ? o.mt[k] : null;
    p.append(el('div', {class:'f', style:'grid-template-columns:24px 1fr 1.4fr'}, cekIn(v != null, on => ubah(() => { if (on) mt()[k] = d; else { delete o.mt[k]; if (!Object.keys(o.mt).length) o.mt = null; } }, true)), el('label', {}, l), v != null ? el('input', {type:'range', min:mn, max:mx, step:st, value:cv ? cv[0](v) : v, onchange:ev => ubah(() => { o.mt[k] = cv ? cv[1](+ev.target.value) : +ev.target.value; })}) : el('span', {class:'note', style:'margin:0'}, 'ikut ekspresi'))); };
  sl('Getar tubuh', 'sh', 0, 2, .1, .5); sl('Mengangguk-angguk', 'bob', 0, 1.5, .1, .5); sl('Mata bergeser ke samping', 'dx', -.4, .4, .02, .15);
  const hd = o.mt && o.mt.hd; p.append(el('div', {class:'f', style:'grid-template-columns:24px 1fr 1.4fr'}, cekIn(!!hd, on => ubah(() => { if (on) mt().hd = [0, 0]; else { delete o.mt.hd; if (!Object.keys(o.mt).length) o.mt = null; } }, true)), el('label', {}, 'Kemiringan kepala'), hd ? el('div', {}, FD('Angguk (°)', el('input', {type:'range', min:-20, max:20, step:1, value:derajat(hd[0]), onchange:ev => ubah(() => { o.mt.hd[0] = radian(+ev.target.value); })})), FD('Miring (°)', el('input', {type:'range', min:-20, max:20, step:1, value:derajat(hd[1]), onchange:ev => ubah(() => { o.mt.hd[1] = radian(+ev.target.value); })}))) : el('span', {class:'note', style:'margin:0'}, 'ikut ekspresi')));
  // mata, alis, efek
  p.append(el('h3', {}, 'Mata dan alis'));
  p.append(FD('Manual', el('div', {}, panelMata(o))));
  p.append(el('h3', {}, 'Efek wajah'), panelEfek(o));
  p.append(el('h3', {}, 'Arah tatapan'));
  { const g = o.gz; const set = (i, x) => ubah(() => { const n = (o.gz || [0, 0]).slice(); n[i] = x; o.gz = n; });
    p.append(g ? el('div', {}, FD('Kiri-kanan', el('input', {type:'range', min:-.32, max:.32, step:.04, value:g[0], onchange:ev => set(0, +ev.target.value)})), FD('Atas-bawah', el('input', {type:'range', min:-.26, max:.24, step:.04, value:g[1], onchange:ev => set(1, +ev.target.value)}))) : el('span', {}),
      el('button', {class:'btn sm', onclick:() => ubah(() => { o.gz = g ? null : [0, 0]; }, true)}, g ? 'Kembali otomatis (acak)' : 'Atur tatapan manual')); }
  // pustaka
  p.append(el('h3', {}, 'Salin dan simpan wajah'));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => ubah(() => { const m = cerminWajah(o); for (const k of WAJAH_KUNCI) delete o[k]; Object.assign(o, m); }, true)}, '↔ Cermin mata dan alis'), el('button', {class:'btn', onclick:() => ubah(() => { for (const k of WAJAH_KUNCI) delete o[k]; }, true)}, 'Kosongkan wajah')));
  let tujuan = optTokoh().find(x => x[0] !== ED.tokoh)[0]; const selT = pilihIn(optTokoh(), tujuan, x => { tujuan = x; });
  p.append(FD('Salin ke tokoh', el('div', {}, selT, el('button', {class:'btn sm', onclick:() => ubah(() => { P.EV.push({t:e.t, id:tujuan, o:salinWajah(o), n:nomorBaru()}); }, true)}, 'Salin'))));
  const nm = el('input', {type:'text', placeholder:'Nama wajah', maxlength:30});
  p.append(el('div', {class:'row2'}, nm, el('button', {class:'btn', onclick:() => { const n = nm.value.trim(); if (!n) return toast('Isi nama wajah dulu.'); ubah(() => { S.push({nama:n, o:salinWajah(o)}); }, true); }}, 'Simpan')));
  p.append(el('div', {class:'lst'}, S.length ? S.map((q, i) => el('div', {}, el('span', {class:'x'}, q.nama), el('button', {class:'btn sm', onclick:() => terapkanWajah(q.o)}, 'Pakai'), el('button', {class:'btn sm', onclick:() => terapkanWajah(cerminWajah(q.o))}, 'Cermin'), el('button', {class:'btn sm', onclick:() => ubah(() => { S.splice(i, 1); }, true)}, '×'))) : el('div', {}, 'Belum ada wajah tersimpan.')));
  panelKedip(p, A);
}
function posisiEkspr(){ let ex = null; const t = Math.max(0, ED.t); for (const e of FILM.EV) if (e.id === ED.tokoh && e.t <= t + 1e-6 && e.o.expr) ex = e.o.expr; return ex; }
function panelKedip(p, A){
  p.append(el('h3', {}, 'Kedipan dan lirikan otomatis'));
  const set = fn => ubah(() => { fn(); }, true), C = A.char = A.char || {}, id = ED.tokoh, kc = C[id] || {};
  p.append(FD('Kedipan (semua)', el('div', {}, el('input', {type:'range', min:0, max:3, step:.1, value:A.kedip ?? 1, onchange:ev => set(() => { if (+ev.target.value === 1) delete A.kedip; else A.kedip = +ev.target.value; })}), el('span', {class:'note', style:'margin-left:8px'}, (A.kedip ?? 1) === 0 ? 'tidak berkedip' : (A.kedip ?? 1) + '× sering'))),
    FD('Lama kedip (dtk)', el('div', {}, el('input', {type:'range', min:.05, max:.4, step:.01, value:A.dur ?? .13, onchange:ev => set(() => { if (+ev.target.value === .13) delete A.dur; else A.dur = +ev.target.value; })}), el('span', {class:'note', style:'margin-left:8px'}, (A.dur ?? .13) + ' dtk'))),
    FD('Lirikan acak', el('label', {}, cekIn(A.lirik !== false, x => set(() => { if (x) delete A.lirik; else A.lirik = false; })), ' mata melirik sendiri saat tidak diatur manual')));
  p.append(FD('Kedipan tokoh ' + id, el('div', {}, el('input', {type:'range', min:0, max:3, step:.1, value:kc.kedip ?? (A.kedip ?? 1), onchange:ev => set(() => { C[id] = {...kc, kedip:+ev.target.value}; })}), el('button', {class:'btn sm', style:'margin-left:8px', onclick:() => set(() => { delete C[id]; })}, 'Ikut semua'))));
  p.append(el('p', {class:'note'}, 'Kedip tidak berlaku saat mata diatur manual tertutup atau berbentuk khusus. 0 = tidak pernah berkedip (cocok untuk tatapan kosong atau hantu).'), el('button', {class:'btn', onclick:() => panduan('wajah')}, 'Panduan'));
}
PANDUAN.push(['wajah', 'Ekspresi wajah dan mata manual', 'wajah', [
  '# Wajah', 'Tab Wajah mengumpulkan semua pengaturan wajah satu tokoh: ekspresi dasar, bentuk mulut, mata, alis, efek, tatapan, dan gerak halus kepala.',
  '- Pilih ekspresi dasar, lalu timpa bagian yang ingin diubah.', '- Bentuk mulut manual dipakai saat tokoh tidak bicara.', '- Cermin menukar mata dan alis kiri-kanan. Wajah bisa disimpan, dipakai ulang, dan disalin ke tokoh lain.',
  '# Kedipan', 'Atur seberapa sering mata berkedip, berapa lama, dan apakah mata melirik acak. Bisa per tokoh. Kedipan 0 membuat tokoh tidak pernah berkedip.']]);
