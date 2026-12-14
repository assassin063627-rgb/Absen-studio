// ---------- tab Kurva: keyframe dan kurva animasi manual ----------
const KURVA_PROP = {
  kamera:[['kanan', 'Geser kiri-kanan (m)', -10, 10, .1, 0], ['naik', 'Naik-turun (m)', -10, 10, .1, 0], ['maju', 'Maju-mundur / dolly (m)', -15, 15, .1, 0], ['fov', 'Zoom, tambahan FOV (°)', -40, 60, 1, 0], ['roll', 'Miring / roll (°)', -45, 45, 1, 0]],
  cahaya:[['eksposur', 'Kecerahan (tambahan eksposur)', -.8, .8, .02, 0]],
  tokoh:[['px', 'Geser X (m)', -10, 10, .1, 0], ['py', 'Naik-turun (m)', -5, 8, .1, 0], ['pz', 'Geser Z (m)', -10, 10, .1, 0], ['ry', 'Putar badan (°)', -360, 360, 5, 0], ['skala', 'Ukuran (×)', .2, 3, .05, 1]],
};
const KURVA_EASE = [['mulus', 'Mulus'], ['linear', 'Lurus'], ['masuk', 'Mulai pelan'], ['keluar', 'Melambat di akhir'], ['halus', 'Sangat halus'], ['tahan', 'Tahan (loncat ke kunci berikutnya)'], ['pantul', 'Memantul'], ['lenting', 'Melenting'], ['bezier', 'Kurva bezier manual']];
const BEZIER_PRESET = [['Mulus', [.42, 0, .58, 1]], ['Cepat lalu lambat', [0, .6, .3, 1]], ['Lambat lalu cepat', [.7, 0, 1, .4]], ['Melenting', [.3, 1.6, .6, 1]], ['Tarik mundur dulu', [.5, -.6, .5, 1]]];
const kurvaTargetNama = x => x === 'kamera' ? 'Kamera' : x === 'cahaya' ? 'Cahaya' : nm(x);
const kurvaGrupProp = x => KURVA_PROP[x === 'kamera' || x === 'cahaya' ? x : 'tokoh'];
const kurvaPropInfo = K => kurvaGrupProp(K.target).find(q => q[0] === K.prop) || ['', K.prop, -10, 10, .1, 0];
function kurvaDefNetral(target, prop){ const q = kurvaGrupProp(target).find(z => z[0] === prop); return q ? q[5] : 0; }
function kurvaBaru(target, prop){ const n = kurvaDefNetral(target, prop), t = r3(Math.max(0, ED.t)); return {target, prop, keys:[{t, v:n, i:'mulus'}, {t:r3(t + 2), v:n, i:'mulus'}], ulang:'tidak', tahan:true}; }
function kurvaUrut(K){ K.keys.sort((a, b) => a.t - b.t); }
function kurvaAktif(){ const i = ED.kurva; return i != null && P.KURVA[i] ? i : null; }
// ---- grafik interaktif ----
function grafikKurva(K){
  const W = 640, H = 240, c = el('canvas', {width:W, height:H, style:'width:100%;height:240px;background:#101418;border-radius:8px;touch-action:none;cursor:crosshair'}), x = c.getContext('2d'), info = kurvaPropInfo(K);
  const ts = K.keys.map(k => k.t), vs = K.keys.map(k => k.v); let t0 = Math.min(...ts, ED.t), t1 = Math.max(...ts, ED.t); if (t1 - t0 < 1) t1 = t0 + 1; const pad = (t1 - t0)*.08; t0 -= pad; t1 += pad;
  if (K.ulang && K.ulang !== 'tidak') t1 = Math.max(t1, ts[ts.length - 1] + (ts[ts.length - 1] - ts[0])*1.2);
  let v0 = Math.min(...vs, info[5]), v1 = Math.max(...vs, info[5]); if (v1 - v0 < 1e-6){ v0 -= 1; v1 += 1; } const pv = (v1 - v0)*.18; v0 -= pv; v1 += pv;
  const X = t => (t - t0)/(t1 - t0)*W, Y = v => H - (v - v0)/(v1 - v0)*H, iT = px => t0 + px/W*(t1 - t0), iV = py => v0 + (1 - py/H)*(v1 - v0);
  function gambar(){
    x.clearRect(0, 0, W, H); x.font = '11px system-ui'; x.fillStyle = '#7a8794'; x.strokeStyle = '#243040'; x.lineWidth = 1;
    const st = Math.pow(10, Math.floor(Math.log10((t1 - t0)/5))), kel = [1, 2, 5].map(m => m*st).find(m => (t1 - t0)/m <= 8) || st*10; for (let t = Math.ceil(t0/kel)*kel; t < t1; t += kel){ x.beginPath(); x.moveTo(X(t), 0); x.lineTo(X(t), H); x.stroke(); x.fillText(fmt(t), X(t) + 3, H - 4); }
    const sv = (v1 - v0)/4; for (let i = 0; i <= 4; i++){ const v = v0 + i*sv; x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(W, Y(v)); x.stroke(); x.fillText(r2(v) + '', 3, Y(v) - 3); }
    x.strokeStyle = '#3d5166'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(0, Y(info[5])); x.lineTo(W, Y(info[5])); x.stroke(); x.setLineDash([]);
    x.strokeStyle = K.mati ? '#667' : '#ffb347'; x.lineWidth = 2; x.beginPath(); let mulai = false; for (let px = 0; px <= W; px += 2){ const v = kurvaNilai(K, iT(px)); if (v == null){ mulai = false; continue; } if (!mulai){ x.moveTo(px, Y(v)); mulai = true; } else x.lineTo(px, Y(v)); } x.stroke();
    if (ED.t >= t0 && ED.t <= t1){ x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(ED.t), 0); x.lineTo(X(ED.t), H); x.stroke(); }
    K.keys.forEach((k, j) => { x.fillStyle = j === ED.kunciK ? '#fff' : '#ff5a3c'; x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath(); x.arc(X(k.t), Y(k.v), j === ED.kunciK ? 7 : 5.5, 0, 7); x.fill(); x.stroke(); });
  }
  gambar();
  let seret = null, dorongSekali = false;
  const posisi = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left)/r.width*W, (e.clientY - r.top)/r.height*H]; };
  c.addEventListener('pointerdown', e => { if (ED.kunci) return toast('Proyek sedang dikunci (mode baca).'); const [px, py] = posisi(e); let b = -1, jar = 14; K.keys.forEach((k, j) => { const d = Math.hypot(X(k.t) - px, Y(k.v) - py); if (d < jar){ jar = d; b = j; } });
    if (b < 0){ dorong(); K.keys.push({t:r3(Math.max(0, iT(px))), v:r3(iV(py)), i:'mulus'}); kurvaUrut(K); b = K.keys.findIndex(k => Math.abs(k.t - iT(px)) < .01); ED.kunciK = b; sinkron(); segar(); return; }
    ED.kunciK = b; seret = b; dorongSekali = false; c.setPointerCapture(e.pointerId); gambar(); });
  c.addEventListener('pointermove', e => { if (seret == null) return; if (!dorongSekali){ dorong(); dorongSekali = true; } const [px, py] = posisi(e), k = K.keys[seret]; const lo = seret > 0 ? K.keys[seret - 1].t + .02 : 0, hi = seret < K.keys.length - 1 ? K.keys[seret + 1].t - .02 : 1e9;
    k.t = r3(Math.max(lo, Math.min(hi, iT(px)))); k.v = r3(Math.max(info[2], Math.min(info[3], iV(py)))); sinkron(); ED.kotor = true; gambar(); });
  const akhir = () => { if (seret != null){ seret = null; segar(); } };
  c.addEventListener('pointerup', akhir); c.addEventListener('pointercancel', akhir);
  return c;
}
function panelKurva(p){
  const A = P.KURVA = P.KURVA || [], i = kurvaAktif(), tg = ED.kurvaTarget || 'kamera';
  p.append(el('h3', {}, 'Kurva animasi'), el('p', {class:'note'}, 'Kurva menambah gerak halus di atas film: tiap kurva punya kunci (waktu dan nilai) dan cara bergerak antarkunci. Dipakai untuk kamera, cahaya, dan tokoh.'));
  const tOpt = [['kamera', 'Kamera'], ['cahaya', 'Cahaya'], ...optTokoh()], pOpt = kurvaGrupProp(tg).map(q => [q[0], q[1]]); let pr = ED.kurvaProp && pOpt.some(q => q[0] === ED.kurvaProp) ? ED.kurvaProp : pOpt[0][0];
  p.append(FD('Sasaran', pilihIn(tOpt, tg, x => { ED.kurvaTarget = x; ED.kurvaProp = null; segarPanel(); })), FD('Sifat', pilihIn(pOpt, pr, x => { ED.kurvaProp = x; })),
    el('button', {class:'btn pr', onclick:() => ubah(() => { A.push(kurvaBaru(tg, ED.kurvaProp && pOpt.some(q => q[0] === ED.kurvaProp) ? ED.kurvaProp : pOpt[0][0])); ED.kurva = A.length - 1; ED.kunciK = 0; }, true)}, '＋ Kurva baru di playhead'));
  p.append(el('div', {class:'lst'}, A.length ? A.map((K, k) => el('div', {class:i === k ? 'on' : '', onclick:() => { ED.kurva = k; ED.kunciK = 0; segarPanel(); }}, el('span', {class:'t'}, fmt(K.keys[0].t)), el('span', {class:'x'}, kurvaTargetNama(K.target) + ' · ' + kurvaPropInfo(K)[1] + (K.mati ? ' (mati)' : '')))) : el('div', {}, 'Belum ada kurva.')));
  if (i == null) return; const K = A[i], info = kurvaPropInfo(K); if (ED.kunciK == null || !K.keys[ED.kunciK]) ED.kunciK = 0;
  p.append(el('h3', {}, 'Grafik'), grafikKurva(K), el('p', {class:'note'}, 'Klik ruang kosong untuk menambah kunci. Seret titik merah untuk mengubah waktu dan nilai. Garis putus-putus = nilai netral, garis putih = playhead.'));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { const t = r3(Math.max(0, ED.t)), v = kurvaNilai(K, t) ?? info[5]; K.keys = K.keys.filter(k => Math.abs(k.t - t) > .02); K.keys.push({t, v:r3(v), i:'mulus'}); kurvaUrut(K); ED.kunciK = K.keys.findIndex(k => k.t === t); }, true)}, '＋ Kunci di playhead'),
    el('button', {class:'btn sm', onclick:() => { const t0 = K.keys[0].t; jeda(); lompat(Math.max(0, t0 - .5)); putar(); }}, '▶ Putar dari kurva'), el('button', {class:'btn sm', onclick:() => ubah(() => { K.mati = !K.mati; }, true)}, K.mati ? 'Nyalakan' : 'Matikan'),
    el('button', {class:'btn sm', onclick:() => ubah(() => { A.push(salinJ(K)); ED.kurva = A.length - 1; }, true)}, 'Gandakan'), el('button', {class:'btn sm', onclick:() => ubah(() => { A.splice(i, 1); ED.kurva = null; }, true)}, '🗑 Hapus')));
  const k = K.keys[ED.kunciK], j = ED.kunciK;
  p.append(el('h3', {}, 'Kunci ' + (j + 1) + ' dari ' + K.keys.length));
  p.append(FD('Waktu (dtk)', numIn(k.t, x => ubah(() => { const lo = j > 0 ? K.keys[j - 1].t + .02 : 0, hi = j < K.keys.length - 1 ? K.keys[j + 1].t - .02 : 1e9; k.t = r3(Math.max(lo, Math.min(hi, x ?? k.t))); }, true), {step:.1})),
    FD('Nilai', numIn(k.v, x => ubah(() => { k.v = r3(Math.max(info[2], Math.min(info[3], x ?? k.v))); }, true), {step:info[4]})),
    FD('Gerak ke kunci berikut', pilihIn(KURVA_EASE, k.i || 'mulus', x => ubah(() => { k.i = x; if (x === 'bezier' && !k.h) k.h = [.42, 0, .58, 1]; }, true))));
  if (k.i === 'bezier'){ const h = k.h || (k.h = [.42, 0, .58, 1]); p.append(el('div', {class:'f', style:'grid-template-columns:repeat(4,1fr)'}, ...[0, 1, 2, 3].map(q => numIn(h[q], x => ubah(() => { k.h[q] = q % 2 ? (x ?? h[q]) : Math.max(0, Math.min(1, x ?? h[q])); }, true), {step:.05}))), el('div', {class:'row2'}, BEZIER_PRESET.map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { k.h = v.slice(); }, true)}, l))), el('p', {class:'note'}, 'Empat angka: titik kendali x1, y1, x2, y2 seperti CSS cubic-bezier. y boleh di luar 0–1 untuk efek melenting.')); }
  p.append(el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { const v = kurvaNilai(K, Math.max(0, ED.t)); if (v != null) k.v = r3(v); }, true)}, 'Nilai = kurva di playhead'), el('button', {class:'btn sm', disabled:K.keys.length < 3, onclick:() => ubah(() => { K.keys.splice(j, 1); ED.kunciK = 0; }, true)}, 'Hapus kunci ini'), el('button', {class:'btn sm', onclick:() => { jeda(); lompat(k.t + .02); }}, 'Ke kunci ini')));
  p.append(el('h3', {}, 'Pengulangan dan penyuntingan'));
  p.append(FD('Setelah kunci terakhir', pilihIn([['tidak', 'Berhenti'], ['ulang', 'Ulang dari awal'], ['pingpong', 'Bolak-balik']], K.ulang || 'tidak', x => ubah(() => { K.ulang = x; }, true))),
    FD('Nilai ditahan', el('label', {}, cekIn(K.tahan !== false, x => ubah(() => { K.tahan = x; }, true)), ' pertahankan nilai terakhir (kalau tidak, kembali netral)')));
  let d = .5; const inD = numIn(d, x => { d = x ?? 0; }, {step:.1}), inS = numIn(1, x => { d = x ?? 1; }, {step:.1});
  p.append(FD('Geser semua kunci', el('div', {}, inD, el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { K.keys.forEach(q => { q.t = r3(Math.max(0, q.t + d)); }); }, true)}, 'Geser (dtk)'), el('button', {class:'btn sm', onclick:() => ubah(() => { K.keys.forEach(q => { q.t = r3(Math.max(0, q.t - d)); }); }, true)}, 'Mundurkan')))),
    el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { const t0 = K.keys[0].t; K.keys.forEach(q => { q.t = r3(t0 + (q.t - t0)*2); }); }, true)}, 'Perlambat 2×'), el('button', {class:'btn sm', onclick:() => ubah(() => { const t0 = K.keys[0].t; K.keys.forEach(q => { q.t = r3(t0 + (q.t - t0)/2); }); }, true)}, 'Percepat 2×'),
      el('button', {class:'btn sm', onclick:() => ubah(() => { K.keys.forEach(q => { q.v = r3(info[5]*2 - q.v); }); }, true)}, 'Balik nilai'), el('button', {class:'btn sm', onclick:() => ubah(() => { const T = K.keys[K.keys.length - 1].t, vs = K.keys.map(q => q.v).reverse(), is = K.keys.map(q => q.i); K.keys = K.keys.map((q, n) => ({t:r3(T - K.keys[K.keys.length - 1 - n].t + K.keys[0].t), v:vs[n], i:is[K.keys.length - 1 - n] || 'mulus', ...(q.h ? {h:q.h} : {})})); kurvaUrut(K); }, true)}, 'Balik waktu')));
  p.append(el('button', {class:'btn', onclick:() => panduan('kurva')}, 'Panduan'));
}
PANDUAN.push(['kurva', 'Keyframe dan kurva animasi manual', 'kurva', [
  '# Kurva', 'Tab Kurva menambah gerak halus dengan kunci waktu-nilai. Pilih sasaran (kamera, cahaya, atau satu tokoh) dan sifatnya, lalu buat kurva baru di playhead.',
  '- Kamera: geser kiri-kanan, naik-turun, maju-mundur (dolly), zoom (FOV), dan miring (roll).', '- Tokoh: geser X, Y, Z, putar badan, dan ukuran. Cocok untuk melayang, melompat kecil, atau membesar.', '- Cahaya: kecerahan naik-turun, misalnya untuk petir atau kilatan.',
  '# Grafik', 'Klik ruang kosong menambah kunci, seret titik untuk mengubah waktu dan nilai. Tiap kunci punya cara bergerak ke kunci berikutnya: mulus, lurus, tahan, memantul, melenting, atau kurva bezier manual.',
  'Setelah kunci terakhir kurva bisa berhenti, diulang, atau bolak-balik.', 'Kurva dihitung bersama gerak kamera dan aksi tokoh yang sudah ada, jadi nilainya ditambahkan di atasnya.']]);
