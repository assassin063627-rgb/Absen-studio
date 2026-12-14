// ======================= STUDIO ABSEN: timeline =======================
const TL = {lbl:100};
const NAMA_CUACA = {hujan:'Hujan', salju:'Salju', daun:'Daun gugur', debu:'Debu cahaya', kunang:'Kunang-kunang', konfeti:'Konfeti', kabut:'Kabut', petir:'Petir'};
const NAMA_KAM = {depan:'Close-up', ots:'Over-shoulder', duaDepan:'Dua tokoh', samping:'Samping', tetap:'Bebas', ikuti:'Ikuti', rel:'Dekat tokoh', kr:'Dari kepala'};
const kamLabel = s => (NAMA_KAM[s.cam.k] || s.cam.k) + (typeof s.cam.a[0] === 'string' ? ' · ' + nm(s.cam.a[0]) : '');
const evRingkas = e => { const o = e.o, r = []; if (o.jalanSpec) return 'Jalan ' + o.jalanSpec.pts.length + ' titik'; if (o.sembunyi) r.push('sembunyi'); else if (o.sembunyi === false) r.push('muncul'); if (o.pos) r.push('pos ' + r2(o.pos[0]) + ',' + r2(o.pos[1]));
  if (o.ry != null) r.push('hadap ' + Math.round(o.ry*180/Math.PI) + '°'); if ('pose' in o) r.push(o.pose ? 'gerak ' + o.pose : 'berdiri'); if (o.expr) r.push(o.expr); if (o.duduk) r.push('duduk'); if (o.tas) r.push('tas'); if ('fx' in o) r.push(o.fx ? 'efek wajah' : 'efek otomatis'); if ('mt' in o) r.push(o.mt ? 'mata/alis manual' : 'mata/alis otomatis'); if ('jr' in o) r.push(o.jr ? 'jari manual' : 'jari otomatis'); if ('ang' in o) r.push(o.ang ? 'tangan/kaki manual' : 'tangan/kaki otomatis'); if ('bp' in o) r.push('benda ' + (o.bp && o.bp.length ? o.bp.join('+') : 'kosong')); if ('mu' in o) r.push(o.mu == null ? 'mulut otomatis' : 'mulut ' + ({0:'tutup', 1:'kecil', 2:'lebar', a:'ngoceh'}[o.mu])); if ('kp' in o) r.push('kepala'); if ('bd' in o) r.push('badan'); if ('gz' in o) r.push(o.gz ? 'mata ' + o.gz[0] + ',' + o.gz[1] : 'mata otomatis'); return r.join(' · ') || '(kosong)'; };
const snap = (v, e) => e.altKey ? r3(v) : Math.round(v*20)/20;

function pilih(k, i, opsi){
  ED.sel = {k, i}; opsi = opsi || {};
  if (k === 'shot'){ ED.tab = 'kamera'; const s = P.SHOTS[i]; if (!opsi.tanpaLompat && !(ED.t >= s.t0 && ED.t < s.t1)) { ED.t = Math.min(P.TOTAL, s.t0 + .05); ED.bebas = false; } }
  else if (k === 'line'){ ED.tab = 'dialog'; const l = P.LINES[i]; if (!opsi.tanpaLompat) { ED.t = l.t0 + .05; ED.bebas = false; } }
  else if (k === 'ev'){ ED.tab = 'tokoh'; ED.tokoh = P.EV[i].id; ED.pilihEv = i; if (!opsi.tanpaLompat) { ED.t = P.EV[i].t + .05; ED.bebas = false; } }
  else if (k === 'benda'){ ED.tab = 'benda'; ED.benda = i; } else if (k === 'lensa'){ ED.tab = 'lensa'; ED.lensa = i; } else if (k === 'cuaca'){ ED.tab = 'cuaca'; ED.cuaca = i; } else if (k === 'look'){ ED.tab = 'cahaya'; ED.look = i; } else if (k === 'card'){ ED.tab = 'teks'; } else if (k === 'track'){ ED.tab = 'suara'; } else if (k === 'scene'){ ED.tab = 'proyek'; }
  if (k !== 'ev') ED.pilihEv = null; ED.kotor = true; segar(); }

function segarTL(){
  const c = $('#tlc'); if (!c) return; const pps = ED.pps, W = (P.TOTAL + 8)*pps; c.replaceChildren(); c.style.width = (TL.lbl + W) + 'px';
  const baris = (nama, cls) => { const r = el('div', {class:'row' + (cls ? ' ' + cls : '')}, el('div', {class:'lbl', title:nama}, nama)); c.append(r); return r; };
  const X = t => TL.lbl + t*pps;
  // penggaris waktu
  const rr = baris('Waktu', 'ruler'); const stepT = pps >= 60 ? 1 : pps >= 28 ? 5 : pps >= 14 ? 10 : 30;
  for (let t = 0; t <= P.TOTAL + 8; t += stepT){ rr.append(el('div', {class:'tick', style:'left:' + X(t) + 'px'}, fmt(t).replace('.0', ''))); }
  const geserMulai = (ev, fn) => { ev.preventDefault(); ev.stopPropagation(); };
  const blok = (r, cls, t0, t1, teks, sel, o) => { const b = el('div', {class:'blk ' + cls + (sel ? ' sel' : ''), title:teks, style:'left:' + X(t0) + 'px;width:' + Math.max(8, (t1 - t0)*pps) + 'px'}, teks);
    if (o.lebar){ b.append(el('span', {class:'rs'})); }
    b.addEventListener('pointerdown', e => { if (e.button) return; e.stopPropagation(); if (ED.kunci){ o.pilih(); return; } const rs = e.target.classList.contains('rs'); const x0 = e.clientX, a0 = o.baca(); let gerak = false; b.setPointerCapture(e.pointerId);
      const mv = ev => { const dx = (ev.clientX - x0)/pps; if (!gerak && Math.abs(ev.clientX - x0) < 3) return; if (!gerak){ gerak = true; if (o.kk){ ED.sel = {k:o.kk[0], i:o.kk[1]}; $('#tlc').querySelectorAll('.blk.sel').forEach(q => q.classList.remove('sel')); b.classList.add('sel'); } dorong(); }
        if (rs && o.resize) o.resize(a0, snap(dx, ev)); else if (o.gerak) o.gerak(a0, snap(dx, ev)); const [n0, n1] = o.rentang(); b.style.left = X(n0) + 'px'; b.style.width = Math.max(8, (n1 - n0)*pps) + 'px'; };
      const up = () => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); if (gerak){ sinkron(); segar(); } else o.pilih(); };
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); });
    b.setAttribute('tabindex', '0'); b.setAttribute('role', 'button'); b.setAttribute('aria-label', teks); b.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); o.pilih(); } });
    b.addEventListener('dblclick', () => lompat(t0 + .02)); r.append(b); return b; };
  const sel = (k, i) => ED.sel && ED.sel.k === k && ED.sel.i === i;
  // adegan
  const ra = baris('Adegan'); P.adegan.forEach((a, i) => blok(ra, 's', a.t0, a.t1, (a.nama || a.id) + (a.trans && a.trans.jenis && a.trans.jenis !== 'potong' ? '  ⇄ ' + a.trans.jenis : ''), sel('scene', i), {kk:['scene', i], pilih:() => pilih('scene', i, {tanpaLompat:true}), baca:() => a.t0, gerak:(a0, dx) => { if (i > 0) a.t0 = r3(Math.max(.1, a0 + dx)); }, rentang:() => [a.t0, a.t1]}));
  // kamera
  const rk = baris('Kamera'); P.SHOTS.forEach((s, i) => blok(rk, 'k', s.t0, s.t1, kamLabel(s), sel('shot', i), {lebar:true, kk:['shot', i], pilih:() => pilih('shot', i), baca:() => [s.t0, s.t1],
    gerak:(a0, dx) => { const d = Math.max(-a0[0], dx); s.t0 = r3(a0[0] + d); s.t1 = r3(a0[1] + d); }, resize:(a0, dx) => { s.t1 = r3(Math.max(a0[0] + .2, a0[1] + dx)); }, rentang:() => [s.t0, s.t1]}));
  // dialog
  const rd = baris('Dialog'); P.LINES.forEach((l, i) => { const F = FILM.LINES.find(x => x.n === l.n && x.id === l.id && x.t0 === l.t0) || {t1:l.t0 + (l.dur || 1.5), audio:false};
    blok(rd, 'd', l.t0, F.t1, nm(l.id) + ': ' + bersihTeks(l.teks), sel('line', i), {lebar:!PUSTAKA[l.suara], kk:['line', i], pilih:() => pilih('line', i), baca:() => [l.t0, l.dur], gerak:(a0, dx) => { l.t0 = r3(Math.max(0, a0[0] + dx)); }, resize:(a0, dx) => { l.dur = r3(Math.max(.3, a0[1] + dx)); }, rentang:() => [l.t0, l.t0 + (PUSTAKA[l.suara] ? (l.durS ?? PUSTAKA[l.suara].dur - (l.off || 0)) : l.dur)]}); });
  // aksi tokoh terpilih
  const ru = baris('Aksi ' + nm(ED.tokoh)); P.EV.forEach((e, i) => { if (e.id !== ED.tokoh) return;
    if (e.o.jalanSpec){ let L = 0; const pts = e.o.jalanSpec.pts; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k-1][0], pts[k][1] - pts[k-1][1]); const dur = L/Math.max(.05, e.o.jalanSpec.v);
      blok(ru, 'a', e.t, e.t + dur, 'Jalan', sel('ev', i), {kk:['ev', i], pilih:() => pilih('ev', i), baca:() => e.t, gerak:(a0, dx) => { e.t = r3(Math.max(0, a0 + dx)); }, rentang:() => [e.t, e.t + dur]}); }
    else { const p = el('div', {class:'pt' + (sel('ev', i) ? ' sel' : ''), title:fmt(e.t) + ' · ' + evRingkas(e), style:'left:' + X(e.t) + 'px'});
      p.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.button) return; const x0 = ev.clientX, t00 = e.t; let gerak = false; p.setPointerCapture(ev.pointerId);
        const mv = q => { if (!gerak && Math.abs(q.clientX - x0) < 3) return; if (!gerak){ gerak = true; dorong(); } e.t = r3(Math.max(0, t00 + snap((q.clientX - x0)/pps, q))); p.style.left = X(e.t) + 'px'; };
        const up = () => { p.removeEventListener('pointermove', mv); p.removeEventListener('pointerup', up); if (gerak){ sinkron(); segar(); } else pilih('ev', i); }; p.addEventListener('pointermove', mv); p.addEventListener('pointerup', up); });
      ru.append(p); } });
  // kartu
  const rc = baris('Kartu'); P.CARDS.forEach((cd, i) => blok(rc, 'c', cd.t0, cd.t1, bersihTeks(String(cd.teks).replace(/\\N/g, ' · ')), sel('card', i), {lebar:true, kk:['card', i], pilih:() => pilih('card', i, {tanpaLompat:true}), baca:() => [cd.t0, cd.t1],
    gerak:(a0, dx) => { const d = Math.max(-a0[0], dx); cd.t0 = r3(a0[0] + d); cd.t1 = r3(a0[1] + d); }, resize:(a0, dx) => { cd.t1 = r3(Math.max(a0[0] + .3, a0[1] + dx)); }, rentang:() => [cd.t0, cd.t1]}));
  // cahaya
  { const rl = baris('Cahaya'); (P.LOOK || []).forEach((l, i) => blok(rl, 'l', l.t, l.t + Math.max(.3, l.dur || 0), 'Cahaya ' + fmt(l.t), sel('look', i), {kk:['look', i], pilih:() => pilih('look', i, {tanpaLompat:true}), baca:() => l.t, gerak:(a0, dx) => { l.t = r3(Math.max(0, a0 + dx)); }, rentang:() => [l.t, l.t + Math.max(.3, l.dur || 0)]})); }
  { const rw = baris('Cuaca'); (P.CUACA || []).forEach((l, i) => blok(rw, 'w', l.t, l.t + Math.max(.4, l.dur || 0), (NAMA_CUACA[l.jenis] || l.jenis) + ' ' + Math.round((l.nilai ?? 1)*100) + '%', sel('cuaca', i), {kk:['cuaca', i], pilih:() => pilih('cuaca', i, {tanpaLompat:true}), baca:() => l.t, gerak:(a0, dx) => { l.t = r3(Math.max(0, a0 + dx)); }, rentang:() => [l.t, l.t + Math.max(.4, l.dur || 0)]})); }
  { const rl2 = baris('Lensa'); (P.LENSA || []).forEach((l, i) => blok(rl2, 'z', l.t, l.t + Math.max(.4, l.dur || 0), 'Lensa ' + fmt(l.t), sel('lensa', i), {kk:['lensa', i], pilih:() => pilih('lensa', i, {tanpaLompat:true}), baca:() => l.t, gerak:(a0, dx) => { l.t = r3(Math.max(0, a0 + dx)); }, rentang:() => [l.t, l.t + Math.max(.4, l.dur || 0)]})); }
  { const rb = baris('Benda'); (P.BENDA || []).forEach((l, i) => blok(rb, 'b', l.t0, l.t1 ?? Math.min(P.TOTAL, l.t0 + 5), l.nama || l.bentuk, sel('benda', i), {lebar:true, kk:['benda', i], pilih:() => pilih('benda', i, {tanpaLompat:true}), baca:() => [l.t0, l.t1 ?? Math.min(P.TOTAL, l.t0 + 5)], gerak:(a0, dx) => { const d = Math.max(-a0[0], dx); l.t0 = r3(a0[0] + d); if (l.t1 != null) l.t1 = r3(a0[1] + d); }, resize:(a0, dx) => { l.t1 = r3(Math.max(a0[0] + .3, a0[1] + dx)); }, rentang:() => [l.t0, l.t1 ?? Math.min(P.TOTAL, l.t0 + 5)]})); }
  if (KOL.catatan.length){ const rn = baris('Catatan'); KOL.catatan.forEach(n => blok(rn, 'z', n.t, n.t + 1.2, n.teks, false, {pilih:() => { lompat(n.t); ED.tab = 'kolab'; segar(); }, baca:() => [n.t], rentang:() => [n.t, n.t + 1.2]})); }
  // musik & efek
  P.TRACKS.forEach((T, i) => { const B = PUSTAKA[T.berkas], len = panjangTrek(T);
    const r = baris((T.jenis === 'sfx' ? 'Efek ' : 'Musik ') + (i + 1)); blok(r, 'm', T.t, T.t + len, (T.mute ? '🔇 ' : T.solo ? '★ ' : '') + (T.nama || T.berkas) + (B ? '' : ' (file belum ada)'), sel('track', i), {kk:['track', i], pilih:() => pilih('track', i, {tanpaLompat:true}), baca:() => T.t, gerak:(a0, dx) => { T.t = r3(Math.max(0, a0 + dx)); }, rentang:() => [T.t, T.t + len]}); });
  // kurva animasi: satu baris per kurva, titik = kunci
  (P.KURVA || []).forEach((K, k) => { if (!K.keys || !K.keys.length) return; const nmK = 'Kurva ' + kurvaTargetNama(K.target) + ' · ' + kurvaPropInfo(K)[1];
    const rv = baris(nmK, 'kurva'); const t0 = K.keys[0].t, t1 = K.keys[K.keys.length - 1].t;
    rv.append(el('div', {class:'kspan', title:nmK + (K.mati ? ' (mati)' : ''), style:'position:absolute;top:13px;height:3px;border-radius:2px;background:' + (K.mati ? '#8a8a8a' : '#d9534f') + ';opacity:.45;left:' + X(t0) + 'px;width:' + Math.max(2, (t1 - t0)*pps) + 'px'}));
    K.keys.forEach(kk => { const aktif = ED.tab === 'kurva' && ED.kurva === k && ED.kunciK === K.keys.indexOf(kk);
      const p = el('div', {class:'pt' + (aktif ? ' sel' : ''), title:nmK + ' · ' + fmt(kk.t) + ' · nilai ' + kk.v + ' · ' + (kk.i || 'mulus'), style:'left:' + X(kk.t) + 'px;background:' + (K.mati ? '#8a8a8a' : '#d9534f')});
      const buka = () => { ED.tab = 'kurva'; ED.kurva = k; ED.kunciK = K.keys.indexOf(kk); ED.sel = null; segar(); };
      p.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.button) return; if (ED.kunci){ buka(); return; } const x0 = ev.clientX, a0 = kk.t; let gerak = false; p.setPointerCapture(ev.pointerId);
        const mv = q => { if (!gerak && Math.abs(q.clientX - x0) < 3) return; if (!gerak){ gerak = true; dorong(); } kk.t = r3(Math.max(0, a0 + snap((q.clientX - x0)/pps, q))); p.style.left = X(kk.t) + 'px'; };
        const up = () => { p.removeEventListener('pointermove', mv); p.removeEventListener('pointerup', up); if (gerak){ K.keys.sort((a, b) => a.t - b.t); sinkron(); buka(); } else buka(); };
        p.addEventListener('pointermove', mv); p.addEventListener('pointerup', up); });
      p.addEventListener('dblclick', () => lompat(kk.t + .02)); rv.append(p); }); });
  if (modeSederhana()) c.querySelectorAll('.row').forEach(r => { const l = (r.firstChild.textContent || ''); if (['Waktu', 'Adegan', 'Kamera', 'Dialog', 'Kartu'].includes(l) || l.startsWith('Aksi') || r.querySelector('.blk,.pt')) return; r.remove(); });
  // kepala putar
  c.append(el('div', {id:'ph'})); perbaruiPH();
}
function perbaruiPH(){ const ph = $('#ph'); if (!ph) return; const x = TL.lbl + Math.max(0, ED.t)*ED.pps; ph.style.left = x + 'px';
  if (ED.play){ const s = $('#tls'); if (x > s.scrollLeft + s.clientWidth - 40 || x < s.scrollLeft + TL.lbl) s.scrollLeft = Math.max(0, x - TL.lbl - 80); } }
function barTL(){
  const b = $('#tlbar'); b.replaceChildren(
    el('span', {class:'note', style:'margin:0'}, 'Zoom'), el('input', {type:'range', min:8, max:140, value:ED.pps, style:'width:110px;accent-color:var(--ac)', oninput:e => { ED.pps = +e.target.value; segarTL(); }}),
    el('button', {class:'btn sm', title:'Pecah kamera di posisi playhead', onclick:pecahKamera}, '✂ Pecah kamera'),
    el('button', {class:'btn sm', onclick:tambahDialog}, '＋ Dialog'), el('button', {class:'btn sm', onclick:tambahKartu}, '＋ Kartu'),
    el('button', {class:'btn sm', onclick:() => $('#fSuara').click()}, '＋ Musik / suara…'),
    el('button', {class:'btn sm lanjut', title:'Sisipkan 1 detik di playhead (semua unsur setelahnya bergeser)', onclick:() => geserWaktu(Math.max(0, ED.t), 1)}, '＋1 dtk'),
    el('button', {class:'btn sm lanjut', title:'Hapus 1 detik setelah playhead', onclick:() => geserWaktu(Math.max(0, ED.t) + 1, -1)}, '−1 dtk'),
    el('button', {class:'btn sm', onclick:hapusTerpilih}, '🗑 Hapus terpilih'),
    el('span', {class:'sp', style:'flex:1'}),
    el('label', {class:'note', style:'margin:0;display:flex;gap:5px;align-items:center'}, 'Baris aksi:', el('select', {onchange:e => { ED.tokoh = e.target.value; ED.pilihEv = null; segar(); }}, ...tokohOpsi(ED.tokoh))));
  const f = $('#fSuara') || el('input', {type:'file', id:'fSuara', accept:'audio/*', multiple:true, hidden:true, onchange:async e => { for (const f of e.target.files){ const n = await tambahSuara(f); if (n) tambahTrek(n); } e.target.value = ''; segar(); }}); if (!f.isConnected) b.append(f);
}
function tokohOpsi(val){ const dipakai = new Set([...P.EV.map(e => e.id), ...P.LINES.map(l => l.id)]); const all = CHARS.map(d => d.id).sort((a, b) => (dipakai.has(b) - dipakai.has(a)) || nm(a).localeCompare(nm(b)));
  return all.map(id => el('option', {value:id, selected:id === val}, nm(id) + (dipakai.has(id) ? '' : ' ·'))); }
function pecahKamera(){ const t = Math.max(0, ED.t), i = P.SHOTS.findIndex(s => t > s.t0 + .1 && t < s.t1 - .1); if (i < 0){ toast('Taruh playhead di tengah blok kamera dulu.'); return; }
  ubah(() => { const s = P.SHOTS[i], n = JSON.parse(JSON.stringify(s)); n.t0 = r3(t); s.t1 = r3(t); P.SHOTS.push(n); ED.sel = {k:'shot', i:P.SHOTS.length - 1}; }, true); }
function tambahDialog(){ ubah(() => { const t = r3(Math.max(0, ED.t)); P.LINES.push({n:nomorBaru(), id:ED.tokoh, teks:'Dialog baru', t0:t, dur:2, suara:null, off:0, lanjut:false, ex:'tenang'}); ED.sel = {k:'line', i:P.LINES.length - 1}; ED.tab = 'dialog'; }, true); }
function tambahKartu(){ ubah(() => { const t = r3(Math.max(0, ED.t)); P.CARDS.push({t0:t, t1:t + 3, teks:'Judul baru', gaya:'judul'}); ED.sel = {k:'card', i:P.CARDS.length - 1}; ED.tab = 'teks'; }, true); }
function tambahTrek(nama){ ubah(() => { P.TRACKS.push({berkas:nama, t:r3(Math.max(0, ED.t)), vol:1, fadeIn:0, fadeOut:0, off:0, loop:false, jenis:'musik'}); ED.sel = {k:'track', i:P.TRACKS.length - 1}; ED.tab = 'suara'; }, true); }
function hapusTerpilih(){ const s = ED.sel; if (!s) return; if (ED.kunci) return toast('Proyek sedang dikunci (mode baca).'); const arr = {shot:'SHOTS', line:'LINES', ev:'EV', card:'CARDS', track:'TRACKS', look:'LOOK', cuaca:'CUACA', lensa:'LENSA', benda:'BENDA'}[s.k]; if (!arr){ toast('Adegan tidak bisa dihapus dari sini.'); return; }
  if (s.k === 'shot' && P.SHOTS.length <= 1){ toast('Minimal satu kamera.'); return; }
  ubah(() => { P[arr].splice(s.i, 1); ED.sel = null; if (s.k === 'ev') ED.pilihEv = null; }, true); }
// klik / seret di penggaris atau ruang kosong untuk pindah waktu
function pasangSeekTL(){ const s = $('#tls'); const tAt = e => { const r = $('#tlc').getBoundingClientRect(); return Math.max(0, (e.clientX - r.left - TL.lbl)/ED.pps); };
  s.addEventListener('pointerdown', e => { if (e.target.closest('.blk,.pt') || e.target.classList.contains('lbl')) return; if (e.target.closest('.row') === null && e.target.id !== 'tlc') return; let tg = true; lompat(tAt(e), {pertahankanKamera:false}); s.setPointerCapture(e.pointerId);
    const mv = q => { if (tg) lompat(tAt(q)); }; const up = () => { tg = false; s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); }; s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); }); }
