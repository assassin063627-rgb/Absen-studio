// ---------- efek suara & musik latar manual ----------
const FILTER_TREK = [['none', 'Tanpa filter'], ['lowpass', 'Teredam (suara jauh / di balik dinding)'], ['highpass', 'Tipis (tanpa bass)'], ['bandpass', 'Radio / telepon']];
const TREK_PRESET = [['Di balik dinding', {filter:'lowpass', frek:650, reverb:.08}], ['Radio tua', {filter:'bandpass', frek:1600, reverb:0}], ['Gema aula', {reverb:.55}], ['Bawah air', {filter:'lowpass', frek:420, rate:.9, reverb:.2}], ['Jauh dan pelan', {filter:'lowpass', frek:2600, vol:.45}], ['Kaset lambat', {rate:.8}], ['Kaset cepat', {rate:1.25}]];
function panjangTrek(T){ const B = PUSTAKA[T.berkas]; if (!B) return 3; const r = Math.max(.1, T.rate || 1); let len = T.loop ? Math.max(.1, P.TOTAL - T.t) : Math.max(.1, (B.dur - (T.off || 0))/r); if (T.durS) len = Math.max(.1, Math.min(len, T.durS)); return len; }
function trekDibisukan(T){ return !!T.mute || (P.TRACKS.some(q => q.solo) && !T.solo); }
function miks(){ return P.MIKS = P.MIKS || {}; }
function terapkanMiks(){ const M = miks(); for (const k of ['dlg', 'mus', 'sfx']) if (M[k] != null) MIX[k] = M[k]; MIX.duck = M.duck !== false; if (MIX.master) MIX.master.gain.value = M.master ?? 1; pvVol(); }
let _irGema = null;
function irGema(a){ if (_irGema && _irGema.sampleRate === a.sampleRate) return _irGema; const n = Math.floor(a.sampleRate*1.8), b = a.createBuffer(2, n, a.sampleRate); let sd = 7;
  for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); for (let i = 0; i < n; i++){ sd = (sd*1664525 + 1013904223) >>> 0; d[i] = ((sd/4294967296)*2 - 1)*Math.pow(1 - i/n, 2.6); } } return _irGema = b; }
function rantaiTrek(a, T, bus){
  const g = a.createGain(), simpul = []; if (T.filter && T.filter !== 'none'){ const f = a.createBiquadFilter(); f.type = T.filter; f.frequency.value = T.frek || 1000; f.Q.value = T.filter === 'bandpass' ? 1.2 : .7; simpul.push(f); }
  if (T.pan){ const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, T.pan)); simpul.push(p); }
  simpul.push(g); for (let i = 0; i < simpul.length - 1; i++) simpul[i].connect(simpul[i + 1]); g.connect(bus);
  if (T.reverb > 0){ const cv = a.createConvolver(); cv.buffer = irGema(a); const w = a.createGain(); w.gain.value = T.reverb*1.4; g.connect(w); w.connect(cv); cv.connect(bus); }
  return {masuk:simpul[0], gain:g};
}
const envTrek = (T, x) => { const K = (T.kv || []).slice().sort((p, q) => p[0] - q[0]); if (!K.length) return 1; const r = x - T.t; if (r <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (r <= K[i][0]){ const u = (r - K[i - 1][0])/Math.max(1e-6, K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1])*u; } return K[K.length - 1][1]; };
function jadwalTrek(T, tp, conv, a){
  const B = PUSTAKA[T.berkas]; if (!B || trekDibisukan(T)) return; const r = Math.max(.1, T.rate || 1), len = panjangTrek(T), tE = T.t + len; if (tE <= tp + .01) return;
  const vol = T.vol ?? 1, fi = T.fadeIn || 0, fo = T.fadeOut || 0, xm = Math.max(T.t, tp), bus = T.jenis === 'sfx' ? MIX.sfxBus : MIX.musBus;
  const gAt = x => { let v = vol*envTrek(T, x); if (fi > 0 && x < T.t + fi) v *= Math.max(0, (x - T.t)/fi); if (fo > 0 && x > tE - fo) v *= Math.max(0, (tE - x)/fo); return v; };
  const s = a.createBufferSource(); s.buffer = B.buf; s.playbackRate.value = r; const rn = rantaiTrek(a, T, bus); s.connect(rn.masuk);
  const bp = [...new Set([xm, tE, ...(fi > 0 ? [T.t + fi] : []), ...(fo > 0 ? [tE - fo] : []), ...(T.kv || []).map(k => T.t + k[0])])].filter(x => x >= xm - 1e-6 && x <= tE + 1e-6).sort((p, q) => p - q);
  rn.gain.gain.setValueAtTime(gAt(xm), conv(xm)); bp.forEach(x => { if (x > xm) rn.gain.gain.linearRampToValueAtTime(gAt(x), conv(x)); });
  let o = (T.off || 0) + (xm - T.t)*r; if (T.loop){ s.loop = true; s.loopStart = T.off || 0; s.loopEnd = B.dur; o = (T.off || 0) + (o - (T.off || 0)) % Math.max(.1, B.dur - (T.off || 0)); } else if (o >= B.dur - .01) return;
  s.start(conv(xm), Math.min(o, B.dur - .001)); s.stop(conv(tE)); SRC.push(s);
}
function dengarTrek(T, dur){
  const B = PUSTAKA[T.berkas]; if (!B) return; ac(); AC.resume(); hentikanAudio(); terapkanMiks(); const bus = T.jenis === 'sfx' ? MIX.sfxBus : MIX.musBus; bus.gain.cancelScheduledValues(0); bus.gain.value = T.jenis === 'sfx' ? MIX.sfx : MIX.mus;
  const s = AC.createBufferSource(); s.buffer = B.buf; s.playbackRate.value = Math.max(.1, T.rate || 1); const rn = rantaiTrek(AC, T, bus); rn.gain.gain.value = (T.vol ?? 1)*envTrek(T, T.t); s.connect(rn.masuk);
  s.start(0, Math.min(T.off || 0, B.dur - .01)); s.stop(AC.currentTime + (dur || 8)); SRC.push(s);
}
function grafikTrek(T){
  const W = 600, H = 60, c = el('canvas', {width:W, height:H, style:'width:100%;height:60px;background:#101418;border-radius:6px;cursor:crosshair', title:'Klik untuk menambah kunci volume'}), x = c.getContext('2d'), len = panjangTrek(T), B = PUSTAKA[T.berkas];
  if (B) { x.fillStyle = '#2b5f86'; const r = Math.max(.1, T.rate || 1); for (let i = 0; i < W; i++){ const tt = i/W*len, k = Math.floor(((T.off || 0) + tt*r)*24) % Math.max(1, B.env.length), v = B.env[k] || 0; x.fillRect(i, H - v*(H - 4), 1, v*(H - 4)); } }
  x.strokeStyle = '#ffb347'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= W; i += 4){ const tt = T.t + i/W*len; let v = (T.vol ?? 1)*envTrek(T, tt); const fi = T.fadeIn || 0, fo = T.fadeOut || 0; if (fi > 0 && tt < T.t + fi) v *= (tt - T.t)/fi; if (fo > 0 && tt > T.t + len - fo) v *= (T.t + len - tt)/fo; const y = H - Math.min(1.5, v)/1.5*(H - 4) - 2; if (i) x.lineTo(i, y); else x.moveTo(i, y); } x.stroke();
  (T.kv || []).forEach(k => { x.fillStyle = '#fff'; x.beginPath(); x.arc(k[0]/len*W, H - Math.min(1.5, k[1])/1.5*(H - 4) - 2, 4, 0, 7); x.fill(); });
  const ph = (ED.t - T.t)/len; if (ph >= 0 && ph <= 1){ x.fillStyle = '#fff'; x.fillRect(ph*W - 1, 0, 2, H); }
  c.addEventListener('click', e => { const r = c.getBoundingClientRect(), u = (e.clientX - r.left)/r.width, v = Math.max(0, Math.min(1.5, (1 - (e.clientY - r.top)/r.height)*1.5)); ubah(() => { T.kv = (T.kv || []).filter(k => Math.abs(k[0] - u*len) > len*.02); T.kv.push([r3(u*len), r2(v)]); T.kv.sort((p, q) => p[0] - q[0]); }, true); });
  return c;
}
function pecahTrek(T){ const r = Math.max(.1, T.rate || 1), cut = ED.t - T.t; if (cut < .2 || cut > panjangTrek(T) - .2 || T.loop) return toast('Taruh playhead di dalam trek ini (bukan trek berulang), sisakan 0,2 dtk di tiap sisi.');
  ubah(() => { const c = salinJ(T); c.t = r3(ED.t); c.off = r3((T.off || 0) + cut*r); if (T.durS){ c.durS = r3(Math.max(.1, T.durS - cut)); T.durS = r3(cut); } else T.durS = r3(cut); delete c.fadeIn; T.fadeOut = T.fadeOut || 0; c.kv = (T.kv || []).filter(k => k[0] >= cut).map(k => [r3(k[0] - cut), k[1]]); T.kv = (T.kv || []).filter(k => k[0] <= cut); if (!c.kv.length) delete c.kv; if (!T.kv.length) delete T.kv; P.TRACKS.push(c); ED.sel = {k:'track', i:P.TRACKS.length - 1}; }, true); }
function panelTrekLanjut(p, T){
  const set = (k, v, def) => ubah(() => { if (v == null || v === def || v === '') delete T[k]; else T[k] = v; }, true), sl = (l, k, mn, mx, st, def, fmtv) => p.append(FD(l, el('div', {}, el('input', {type:'range', min:mn, max:mx, step:st, value:T[k] ?? def, onchange:e => set(k, +e.target.value, def)}), el('span', {class:'note', style:'margin-left:8px'}, (fmtv || (v => v))(T[k] ?? def)))));
  p.append(el('h3', {}, 'Efek dan suntingan trek'));
  p.append(FD('Nama', el('input', {type:'text', value:T.nama || '', placeholder:T.berkas, maxlength:30, onchange:e => set('nama', e.target.value.trim())})));
  p.append(FD('Pemutaran', el('div', {style:'display:flex;gap:12px;flex-wrap:wrap'}, el('label', {}, cekIn(T.mute, x => set('mute', x || null)), ' bisukan'), el('label', {}, cekIn(T.solo, x => set('solo', x || null)), ' solo (hanya trek solo yang terdengar)'))));
  sl('Posisi stereo', 'pan', -1, 1, .05, 0, v => v === 0 ? 'tengah' : v < 0 ? 'kiri ' + Math.round(-v*100) + '%' : 'kanan ' + Math.round(v*100) + '%');
  sl('Kecepatan putar', 'rate', .5, 2, .05, 1, v => v + '× (nada ikut berubah)');
  p.append(FD('Filter', pilihIn(FILTER_TREK, T.filter || 'none', x => set('filter', x, 'none'))));
  if (T.filter && T.filter !== 'none') sl('Frekuensi (Hz)', 'frek', 100, 8000, 50, 1000, v => v + ' Hz');
  sl('Gema (reverb)', 'reverb', 0, 1, .05, 0, v => Math.round(v*100) + '%');
  p.append(FD('Batasi panjang (dtk)', numIn(T.durS, x => set('durS', x ? Math.max(.1, x) : null), {step:.5, ph:'penuh'})));
  p.append(el('div', {class:'row2'}, TREK_PRESET.map(([l, v]) => el('button', {class:'btn sm', onclick:() => ubah(() => { for (const k of ['filter', 'frek', 'reverb', 'rate', 'vol', 'pan']) delete T[k]; Object.assign(T, v); }, true)}, l)), el('button', {class:'btn sm', onclick:() => ubah(() => { for (const k of ['filter', 'frek', 'reverb', 'rate', 'pan', 'kv']) delete T[k]; }, true)}, 'Hapus efek')));
  p.append(el('h3', {}, 'Naik-turun volume (kunci)'), grafikTrek(T), el('p', {class:'note'}, 'Klik grafik untuk menambah titik volume. Garis oranye = volume akhir (termasuk fade). Klik titik yang sama lagi untuk menggantinya.'));
  (T.kv || []).forEach((k, j) => p.append(el('div', {class:'f', style:'grid-template-columns:1fr 1fr 30px'}, numIn(k[0], x => ubah(() => { T.kv[j][0] = r3(Math.max(0, x ?? 0)); }, true), {step:.1}), numIn(k[1], x => ubah(() => { T.kv[j][1] = Math.max(0, Math.min(1.5, x ?? 1)); }, true), {step:.05}), el('button', {class:'btn sm', onclick:() => ubah(() => { T.kv.splice(j, 1); if (!T.kv.length) delete T.kv; }, true)}, '×'))));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn sm', onclick:() => ubah(() => { T.kv = (T.kv || []).filter(k => Math.abs(k[0] - (ED.t - T.t)) > .05); T.kv.push([r3(Math.max(0, ED.t - T.t)), T.vol ?? 1]); T.kv.sort((a, b) => a[0] - b[0]); }, true)}, '＋ Kunci di playhead'), (T.kv || []).length ? el('button', {class:'btn sm', onclick:() => set('kv', null)}, 'Hapus semua kunci') : null));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => dengarTrek(T, 8)}, '🔊 Dengar dengan efek'), el('button', {class:'btn', onclick:() => pecahTrek(T)}, '✂ Pecah di playhead'),
    el('button', {class:'btn', onclick:() => ubah(() => { const c = salinJ(T); c.t = r3(T.t + panjangTrek(T)); P.TRACKS.push(c); ED.sel = {k:'track', i:P.TRACKS.length - 1}; }, true)}, 'Gandakan setelahnya')));
}
function panelMikser(p){
  const M = miks(), sl = (l, k, mn, mx, def, fmtv) => p.append(FD(l, el('div', {}, el('input', {type:'range', min:mn, max:mx, step:.05, value:M[k] ?? def, oninput:e => { M[k] = +e.target.value; terapkanMiks(); if (MIX.dlgBus && !ED.play){ MIX.dlgBus.gain.value = MIX.dlg; MIX.musBus.gain.value = MIX.mus; MIX.sfxBus.gain.value = MIX.sfx; } }, onchange:() => { sinkron(); }}), el('span', {class:'note', style:'margin-left:8px'}, (fmtv || (v => Math.round(v*100) + '%'))(M[k] ?? def)))));
  p.append(el('h3', {}, 'Campuran suara'));
  sl('Volume utama', 'master', 0, 1.5, 1); sl('Volume dialog', 'dlg', 0, 1.5, 1); sl('Volume musik', 'mus', 0, 1.5, .8); sl('Volume efek', 'sfx', 0, 1.5, 1);
  p.append(FD('Musik turun saat dialog', el('label', {}, cekIn(M.duck !== false, x => { M.duck = x; terapkanMiks(); sinkron(); segarPanel(); }), ' nyalakan')));
  if (M.duck !== false){ sl('Seberapa turun', 'duckDalam', .05, 1, .32); sl('Cepat turun (dtk)', 'duckSerang', .02, 1, .15, v => v + ' dtk'); sl('Cepat naik lagi (dtk)', 'duckLepas', .05, 2, .45, v => v + ' dtk'); }
  p.append(el('p', {class:'note'}, 'Pengaturan campuran ikut tersimpan di proyek dan dipakai saat merekam.'));
}
PANDUAN.push(['suara2', 'Efek suara dan musik latar manual', 'suara', [
  '# Per trek', 'Pilih blok ungu di timeline lalu atur nama, bisukan atau solo, posisi stereo, kecepatan putar, filter (teredam, tipis, radio), gema, dan panjang yang dipakai.',
  '- Klik grafik untuk membuat naik-turun volume sesuka hati; garis oranye menunjukkan volume akhir.', '- Pecah trek di playhead atau gandakan setelahnya.', '- “Dengar dengan efek” memutar 8 detik dengan semua efek aktif.',
  '# Campuran', 'Volume utama, dialog, musik, dan efek, ditambah seberapa dalam, cepat, dan lamanya musik menurun saat ada dialog.']]);
