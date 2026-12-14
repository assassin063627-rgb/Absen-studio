// ---------- dialog: penyuntingan & sinkronisasi bibir manual ----------
const BIBIR_MODE = [['auto', 'Otomatis (ikut suara)'], ['pola', 'Pola bawaan (bicara terus)'], ['manual', 'Manual (kunci buatan sendiri)'], ['mati', 'Mulut diam']];
const BIBIR_NAMA = ['Tertutup', 'Terbuka kecil', 'Terbuka lebar'];
function durL(l){ const f = FILM && FILM.LINES.find(x => x.n === l.n && x.id === l.id && Math.abs(x.t0 - l.t0) < .01); if (f) return f.dur; return l.suara && PUSTAKA[l.suara] ? (l.durS ?? PUSTAKA[l.suara].dur - (l.off || 0)) : (l.dur || 1.5); }
function pecahDialog(l){
  const d = durL(l), cut = r3(ED.t - l.t0); if (cut < .2 || cut > d - .2) return toast('Taruh playhead di dalam dialog ini (sisakan 0,2 dtk di tiap sisi).');
  ubah(() => { const c = salinJ(l), w = (l.teks || '').split(/\s+/).filter(Boolean), n = Math.max(1, Math.min(w.length - 1, Math.round(w.length*cut/d)));
    c.n = nomorBaru(); c.t0 = r3(l.t0 + cut); delete c.ex; delete c.pose;
    if (l.suara && PUSTAKA[l.suara]){ c.off = r3((l.off || 0) + cut); c.durS = r3(d - cut); l.durS = cut; } else { l.dur = cut; c.dur = r3(d - cut); }
    if (w.length > 1){ l.teks = w.slice(0, n).join(' '); c.teks = w.slice(n).join(' '); }
    P.LINES.push(c); ED.sel = {k:'line', i:P.LINES.length - 1}; }, true);
}
function dialogBerikut(l){ return P.LINES.filter(x => x !== l && x.t0 > l.t0).sort((a, b) => a.t0 - b.t0)[0]; }
function bisaGabung(l){ const n = dialogBerikut(l); if (!n || n.id !== l.id) return null; const sa = !!(l.suara && PUSTAKA[l.suara]), sb = !!(n.suara && PUSTAKA[n.suara]);
  if (!sa && !sb) return n; if (sa && sb && l.suara === n.suara && Math.abs((n.off || 0) - ((l.off || 0) + durL(l))) < .05) return n; return null; }
function gabungDialog(l){ const n = bisaGabung(l); if (!n) return;
  ubah(() => { const d = durL(l), dn = durL(n); l.teks = (l.teks || '') + ' ' + (n.teks || ''); if (l.suara && PUSTAKA[l.suara]) l.durS = r3(d + dn); else l.dur = r3(Math.max(d, n.t0 - l.t0) + dn);
    P.LINES.splice(P.LINES.indexOf(n), 1); ED.sel = {k:'line', i:P.LINES.indexOf(l)}; }, true);
}
function panelSuntingDialog(p, l, i){
  p.append(el('h3', {}, 'Penyuntingan dialog'));
  p.append(el('div', {class:'row2'}, [[-1, '−1'], [-.1, '−0,1'], [.1, '+0,1'], [1, '+1']].map(([d, lb]) => el('button', {class:'btn sm', onclick:() => ubah(() => { l.t0 = r3(Math.max(0, l.t0 + d)); }, true)}, lb + ' dtk'))));
  if (l.suara && PUSTAKA[l.suara]) p.append(FD('Volume dialog ini', el('div', {}, el('input', {type:'range', min:0, max:1.5, step:.05, value:l.vol ?? 1, onchange:e => ubah(() => { if (+e.target.value === 1) delete l.vol; else l.vol = +e.target.value; })}), el('span', {class:'note', style:'margin-left:8px'}, (l.vol ?? 1) + '×'))));
  else p.append(el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { l.dur = r3(Math.max(.8, (l.teks || '').length/14)); }, true)}, 'Durasi otomatis dari panjang teks')));
  const g = bisaGabung(l);
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', title:'Taruh playhead di dalam dialog ini', onclick:() => pecahDialog(l)}, '✂ Pecah di playhead'), el('button', {class:'btn', disabled:!g, title:g ? 'Gabung dengan dialog berikutnya milik tokoh yang sama' : 'Hanya untuk dialog berikutnya milik tokoh yang sama, sama-sama tanpa suara atau suara bersambung', onclick:() => gabungDialog(l)}, '⧉ Gabung dengan berikutnya')));
  let delta = 0.5; const inp = numIn(delta, x => { delta = x ?? 0; }, {step:.1});
  p.append(FD('Geser dialog setelah ini', el('div', {}, inp, el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { P.LINES.forEach(x => { if (x.t0 >= l.t0 - 1e-6) x.t0 = r3(Math.max(0, x.t0 + delta)); }); }, true)}, 'Geser (dtk)'),
    el('button', {class:'btn sm', onclick:() => ubah(() => { P.LINES.forEach(x => { if (x.t0 >= l.t0 - 1e-6) x.t0 = r3(Math.max(0, x.t0 - delta)); }); }, true)}, 'Mundurkan')), el('p', {class:'note'}, 'Hanya dialog yang bergeser; kamera dan aksi tokoh tidak ikut.'))));
}
// ---- sinkron bibir ----
function bibirGlobal(){ return P.BIBIR = P.BIBIR || {}; }
function lintasBibir(l){ // tingkat mulut tiap 1/24 dtk selama dialog, memakai fungsi pemutar yang sama
  const Lf = FILM.LINES.find(x => x.n === l.n && x.id === l.id && Math.abs(x.t0 - l.t0) < .01) || {...l, t1:l.t0 + durL(l)}, d = durL(l), out = []; let g = 0;
  for (let k = 0; k < Math.ceil(d*24); k++){ const r = bibirTingkat({...Lf, ls:l.ls}, Lf.t0 + k/24 + .0001, g, P.BIBIR); g = r.lvl ?? 0; out.push(r.lvl ?? -1); } return out;
}
function gambarMeter(l){
  const c = el('canvas', {width:600, height:70, style:'width:100%;height:70px;background:#101418;border-radius:6px;cursor:pointer', title:'Klik untuk lompat ke titik itu'}), x = c.getContext('2d'), d = durL(l), tr = lintasBibir(l), W = 600, H = 70, E = l.suara && PUSTAKA[l.suara] ? PUSTAKA[l.suara].env : null, s = l.ls || {};
  const warna = ['#3a4450', '#f0a93b', '#ff5a3c'];
  tr.forEach((v, k) => { const bw = W/tr.length, ev = E ? Math.min(1, E[Math.floor(((k/24) + (l.off || 0) + (s.geser || 0))*24)] || 0) : 0;
    if (E){ x.fillStyle = '#2b5f86'; x.fillRect(k*bw, H - ev*(H - 4), Math.max(1, bw - .5), ev*(H - 4)); }
    x.fillStyle = v < 0 ? '#5a6a3a' : warna[v]; x.fillRect(k*bw, 0, Math.max(1, bw - .5), 8 + (v < 0 ? 2 : v)*4); });
  const pt = (ED.t - l.t0)/d; if (pt >= 0 && pt <= 1){ x.fillStyle = '#fff'; x.fillRect(pt*W - 1, 0, 2, H); }
  c.addEventListener('click', e => { const r = c.getBoundingClientRect(); jeda(); lompat(l.t0 + (e.clientX - r.left)/r.width*d); });
  return c;
}
function kunciDariSuara(l){ const t = lintasBibir({...l, ls:{...(l.ls || {}), mode:'auto'}}); const K = []; let p = -1; t.forEach((v, k) => { const lv = v < 0 ? 0 : v; if (lv !== p){ K.push([r3(k/24), lv]); p = lv; } }); return K; }
function panelBibir(p, l){
  const s = l.ls || {}, mode = s.mode || (bibirGlobal().mode || 'auto'), set = (fn, st) => ubah(() => { l.ls = l.ls || {}; fn(l.ls); if (!Object.keys(l.ls).length) delete l.ls; }, st);
  p.append(el('h3', {}, 'Sinkronisasi bibir'));
  p.append(FD('Mode', pilihIn([['', 'Ikut pengaturan bawaan (' + (BIBIR_MODE.find(m => m[0] === (P.BIBIR.mode || 'auto'))[1]) + ')'], ...BIBIR_MODE], s.mode || '', x => set(o => { if (x) o.mode = x; else delete o.mode; }, true))));
  if (l.suara && PUSTAKA[l.suara] && (mode === 'auto')){
    p.append(FD('Geser sinkron (dtk)', el('div', {}, el('input', {type:'range', min:-.4, max:.4, step:.02, value:s.geser || 0, onchange:e => set(o => { if (+e.target.value) o.geser = +e.target.value; else delete o.geser; }, true)}), el('span', {class:'note', style:'margin-left:8px'}, (s.geser || 0) + ' dtk')),
      el('p', {class:'note'}, 'Positif: mulut bergerak lebih lambat dari suara. Negatif: lebih cepat. Kalau bibir terasa mendahului suara, geser ke positif.')),
      FD('Kepekaan', el('div', {}, el('input', {type:'range', min:.4, max:2.5, step:.05, value:s.peka || 1, onchange:e => set(o => { if (+e.target.value === 1) delete o.peka; else o.peka = +e.target.value; }, true)}), el('span', {class:'note', style:'margin-left:8px'}, (s.peka || 1) + '×')),
        el('p', {class:'note'}, 'Besar: mulut mudah terbuka walau suara pelan. Kecil: hanya terbuka pada suara keras.')));
  }
  if (mode !== 'mati') p.append(FD('Bukaan maksimal', pilihIn([['', 'Ikut bawaan'], ['1', 'Terbuka kecil saja'], ['2', 'Boleh lebar']], s.maks ?? '', x => set(o => { if (x) o.maks = +x; else delete o.maks; }, true))));
  if (mode === 'manual'){
    const K = s.kunci || [];
    p.append(el('h3', {}, 'Kunci mulut manual'), el('p', {class:'note'}, 'Waktu dihitung dari awal dialog. Tingkat berlaku sampai kunci berikutnya.'));
    K.forEach((k, j) => p.append(el('div', {class:'f', style:'grid-template-columns:1fr 1.4fr 30px'}, numIn(k[0], x => set(o => { o.kunci[j][0] = r3(Math.max(0, x ?? 0)); o.kunci.sort((a, b) => a[0] - b[0]); }, true), {step:.04}), pilihIn(BIBIR_NAMA.map((n, v) => [v, n]), k[1], x => set(o => { o.kunci[j][1] = +x; }, true)), el('button', {class:'btn sm', onclick:() => set(o => { o.kunci.splice(j, 1); }, true)}, '×'))));
    p.append(el('div', {class:'row2'}, BIBIR_NAMA.map((n, v) => el('button', {class:'btn sm', title:'Tambah kunci di playhead', onclick:() => set(o => { o.kunci = o.kunci || []; const tr = r3(Math.max(0, Math.min(durL(l), ED.t - l.t0))); o.kunci = o.kunci.filter(q => Math.abs(q[0] - tr) > .01); o.kunci.push([tr, v]); o.kunci.sort((a, b) => a[0] - b[0]); }, true)}, '＋ ' + n))));
    p.append(el('div', {class:'row2'}, l.suara && PUSTAKA[l.suara] ? el('button', {class:'btn', onclick:() => { const k = kunciDariSuara(l); set(o => { o.kunci = k; }, true); toast(k.length + ' kunci dibuat dari suara. Silakan rapikan.'); }}, 'Buat dari suara') : null,
      el('button', {class:'btn', onclick:() => set(o => { o.kunci = []; }, true)}, 'Kosongkan kunci')));
  }
  if (mode !== 'mati' || true) p.append(el('div', {style:'margin-top:8px'}, gambarMeter(l)), el('p', {class:'note'}, 'Biru: kerasnya suara. Batang atas: bukaan mulut (abu tertutup, kuning kecil, merah lebar). Putih: playhead.'));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => { lompat(Math.max(0, l.t0 - .3)); if (!ED.play) putar(); }}, '▶ Uji bibir'), s && Object.keys(s).length ? el('button', {class:'btn', onclick:() => set(o => { for (const k in o) delete o[k]; }, true)}, 'Kembalikan ke bawaan') : null));
}
function panelBibirBawaan(p){
  const G = bibirGlobal(), set = fn => ubah(() => { fn(G); }, true);
  p.append(el('h3', {}, 'Sinkron bibir bawaan (semua dialog)'));
  p.append(FD('Mode', pilihIn(BIBIR_MODE, G.mode || 'auto', x => set(o => { if (x === 'auto') delete o.mode; else o.mode = x; }))),
    FD('Geser sinkron (dtk)', el('div', {}, el('input', {type:'range', min:-.4, max:.4, step:.02, value:G.geser || 0, onchange:e => set(o => { if (+e.target.value) o.geser = +e.target.value; else delete o.geser; })}), el('span', {class:'note', style:'margin-left:8px'}, (G.geser || 0) + ' dtk'))),
    FD('Kepekaan', el('div', {}, el('input', {type:'range', min:.4, max:2.5, step:.05, value:G.peka || 1, onchange:e => set(o => { if (+e.target.value === 1) delete o.peka; else o.peka = +e.target.value; })}), el('span', {class:'note', style:'margin-left:8px'}, (G.peka || 1) + '×'))),
    FD('Bukaan maksimal', pilihIn([['2', 'Boleh lebar'], ['1', 'Terbuka kecil saja']], G.maks ?? 2, x => set(o => { if (+x === 2) delete o.maks; else o.maks = +x; }))),
    el('p', {class:'note'}, 'Berlaku untuk semua dialog, kecuali dialog yang punya pengaturan sendiri.'));
}
PANDUAN.push(['bibir', 'Penyuntingan dialog dan sinkron bibir', 'dialog', [
  '# Penyuntingan', '- Pecah dialog di posisi playhead; teks ikut terbagi menurut perbandingan waktu.', '- Gabung dengan dialog berikutnya milik tokoh yang sama.', '- Geser dialog setelah ini, volume per dialog, durasi otomatis untuk dialog tanpa suara.',
  '# Sinkron bibir', 'Mode otomatis mengikuti kerasnya suara. Geser sinkron memajukan atau memundurkan mulut terhadap suara; kepekaan mengatur seberapa mudah mulut terbuka.',
  'Mode manual memakai kunci buatanmu (tertutup, kecil, lebar). Tombol "Buat dari suara" menyalin hasil otomatis sebagai titik awal yang bisa dirapikan.', 'Pengaturan bawaan di bawah daftar dialog berlaku untuk semua dialog.']]);
