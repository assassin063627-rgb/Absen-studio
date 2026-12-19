// ======================= STUDIO ABSEN: keadaan, proyek, audio =======================
const $ = (s, r) => (r || document).querySelector(s);
const el = (tag, at, ...kids) => { const e = document.createElement(tag);
  for (const k in (at || {})){ const v = at[k]; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); }); return e; };
const fmt = t => { const n = t < 0, a = Math.abs(t), m = Math.floor(a/60), s = a - m*60; return (n ? '-' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
const r2 = v => Math.round(v*100)/100, r3 = v => Math.round(v*1000)/1000;
const nm = id => CHARS[IDX[id]]?.name || id;
const ED = {t:0, play:false, rec:false, bebas:false, kotor:true, sel:null, tab:'kamera', mode:'orbit', pps:34, tokoh:'arief', undo:[], redo:[], subs:true, wm:true, pilihEv:null};
const MIX = {dlg:1, mus:.8, sfx:1, duck:true};
let P = null;                                         // proyek (JSON murni)
const KUNCI = 'studio-absen/proyek-v1';

// ---------- daftar ekspresi & gerakan untuk menu ----------
const DAFTAR_EX = FXL.filter(x => !String(x[2]).startsWith('_')).map(x => [x[0], x[1]]);
const DAFTAR_GERAK = MOTL.map(x => [x[0], x[1]]);
const GAYA_JALAN = MOTL.filter(x => /^jalan|^lari/.test(x[0])).map(x => [x[0], x[1]]);

// ---------- pustaka suara (bawaan + unggahan) ----------
const BAWAAN = ['Arief_1','Arief_2','Arief_3','Arief_4','Arief_5','Arief_6','Arief_7','Bu_dini_1','Bu_dini_2','Bu_dini_3','Bu_dini_4','Dhimas_1','Dhimas_2','Dhimas_3','Elsa_1','Pak_bombom_1','Pak_bombom_2','Pak_bombom_3','Pak_budi_1','Pak_budi_2','Pak_mariyadi','Pak_rama_1','Pak_rama_2','Pak_rama_3','Pak_rama_4','Pak_sigit_1','Pak_sigit_2','Rahmat_1','Rahmat_2','Rahmat_3','Rendy_1','Rendy_2','Umi_1','Umi_2','Efek_tawa_siswa','Efek_bel_sekolah','Suasana_halaman_sekolah','Musik_backsound','Musik_between_the_shelves', 'Keramaian_kelas', 'E2_Arief_1', 'E2_Arief_2', 'E2_Arief_3', 'E2_Bu_mela_1', 'E2_Bu_mela_2', 'E2_Bu_mela_3', 'E2_Bu_mela_4', 'E2_Bu_mela_5', 'E2_Dhimas_1', 'E2_Dhimas_2', 'E2_Elsa_1', 'E2_Elsa_2', 'E2_Elsa_3', 'E2_Malik_1', 'E2_Malik_2', 'E2_Malik_3', 'E2_Pak_tono_1', 'E2_Pak_tono_2', 'E2_Pak_tono_3', 'E2_Rahmat_1', 'E2_Rahmat_2', 'E2_Rendy_1', 'E2_Rendy_2', 'E2_Rendy_3', 'E2_Umi_1', 'E2_Umi_2', 'E2_Umi_3','E3_Arief_1','E3_Arief_2','E3_Arief_3','E3_Arief_4','E3_Arief_5','E3_Arief_6','E3_Bu_bela_1','E3_Bu_bela_2','E3_Bu_bela_3','E3_Bu_bela_4','E3_Bu_bela_5','E3_Bu_mela_1','E3_Bu_mela_2','E3_Bu_mela_3','E3_Dhimas_1','E3_Dhimas_2','E3_Dhimas_3','E3_Elsa_1','E3_Malik_1','E3_Malik_2','E3_Pak_budi_1','E3_Pak_mariyadi_1','E3_Pak_mariyadi_2','E3_Rahmat_1','E3_Rahmat_2','E3_Rahmat_3','E3_Rendy_1','E3_Rendy_2','E3_Suara_buku_jatuh','E3_Suara_pensil_jatuh','E3_Umi_1','E4_Arief_1','E4_Arief_2','E4_Arief_3','E4_Arief_4','E4_Arief_5','E4_Bu_melda_1','E4_Dhimas_1','E4_Dhimas_2','E4_Dhimas_3','E4_Elsa_1','E4_Kakek_1','E4_Malik_1','E4_Malik_2','E4_Malik_3','E4_Nenek_1','E4_Pak_budi_1','E4_Pak_budi_2','E4_Pak_doni_1','E4_Rahmat_1','E4_Rahmat_2','E4_Rahmat_3','E4_Rahmat_4','E4_Rendy_1','E4_Rendy_2','E4_Suara_bola_pantul','E4_Suara_ketuk_pintu','E4_Suara_lampu_kedip','E4_Suara_malam','E4_Suara_peluit','E4_Umi_1','E4_Umi_2'];
let AC = null;
function ac(){ if (!AC){ AC = new (window.AudioContext || window.webkitAudioContext)(); const g = AC.createGain(), d = AC.createGain(), m = AC.createGain(), dest = AC.createMediaStreamDestination();
  { const hs = AC.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 3200; hs.gain.value = -5; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9500; lp.Q.value = .5; d.connect(hs); hs.connect(lp); lp.connect(g); } m.connect(g); { const lim = AC.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25; g.connect(lim); lim.connect(AC.destination); lim.connect(dest); MIX.lim = lim; } const sf = AC.createGain(); sf.connect(g); MIX.sfxBus = sf; MIX.master = g; MIX.dlgBus = d; MIX.musBus = m; MIX.dest = dest; } return AC; }
function hitungEnv(b){ const d = b.getChannelData(0), w = Math.round(b.sampleRate/24), n = Math.ceil(d.length/w), e = new Array(n); let mx = 1e-9;
  for (let i = 0; i < n; i++){ let s = 0, k = 0; for (let j = i*w; j < Math.min(d.length, (i + 1)*w); j++){ s += d[j]*d[j]; k++; } e[i] = Math.sqrt(s/Math.max(1, k)); if (e[i] > mx) mx = e[i]; }
  return e.map(v => +(v/mx).toFixed(2)); }
// bentuk mulut per 1/24 detik dari warna suara: suara "terang" (i, e, s) -> mulut melebar, suara "gelap" (o, u) -> mulut membulat
function hitungVis(b){ const d = b.getChannelData(0), w = Math.round(b.sampleRate/24), n = Math.ceil(d.length/w), e = [], r = [];
  for (let i = 0; i < n; i++){ let s = 0, q = 0; for (let j = Math.max(1, i*w); j < Math.min(d.length, (i + 1)*w); j++){ s += d[j]*d[j]; const df = d[j] - d[j-1]; q += df*df; } e.push(s); r.push(s > 1e-9 ? q/s : 0); }
  const mx = Math.max(...e.map(Math.sqrt)) || 1, on = e.map(v => Math.sqrt(v)/mx > .12), rs = r.filter((v, i) => on[i]).sort((a, b) => a - b);
  const lo = rs[Math.floor(rs.length*.3)] ?? 0, hi = rs[Math.floor(rs.length*.72)] ?? 1;
  return e.map((v, i) => { if (!on[i]) return '-'; const a = Math.sqrt(v)/mx, pa = Math.sqrt(e[i-1] || 0)/mx, na = Math.sqrt(e[i+1] || 0)/mx;
    if (a < .3 && pa > a*1.8 && na > a*1.8) return 'm'; return r[i] >= hi ? 'i' : r[i] <= lo ? 'o' : 'a'; }).join(''); }
async function daftarkan(nama, ab, extra){ try { const b = await ac().decodeAudioData(ab.slice(0)); PUSTAKA[nama] = {nama, dur:b.duration, buf:b, env:hitungEnv(b), vis:hitungVis(b), ...(extra || {})}; return true; } catch (e){ console.warn('suara gagal', nama, e); return false; } }
async function muatBawaan(){ try { buatSintetis(); } catch (e){ console.warn('sintesis gagal', e); } await Promise.all(BAWAAN.map(async n => { try { const r = await fetch('suara/' + n + '.mp3'); if (!r.ok) return; await daftarkan(n, await r.arrayBuffer(), {bawaan:true}); } catch (e){} })); sinkron(); segar(); }
// unggahan pengguna disimpan di IndexedDB supaya tidak hilang saat halaman dibuka lagi
const IDB = (() => { let db = null; const buka = () => db ? Promise.resolve(db) : new Promise((ok, no) => { try { const q = indexedDB.open('studio-absen', 1); q.onupgradeneeded = () => q.result.createObjectStore('audio'); q.onsuccess = () => ok(db = q.result); q.onerror = () => no(q.error); } catch (e){ no(e); } });
  return {put:(k, v) => buka().then(d => new Promise(ok => { const t = d.transaction('audio', 'readwrite'); t.objectStore('audio').put(v, k); t.oncomplete = ok; t.onerror = ok; })).catch(() => {}),
    del:k => buka().then(d => new Promise(ok => { const t = d.transaction('audio', 'readwrite'); t.objectStore('audio').delete(k); t.oncomplete = ok; t.onerror = ok; })).catch(() => {}),
    all:() => buka().then(d => new Promise(ok => { const o = {}, q = d.transaction('audio').objectStore('audio').openCursor(); q.onsuccess = () => { const c = q.result; if (c){ o[c.key] = c.value; c.continue(); } else ok(o); }; q.onerror = () => ok(o); })).catch(() => ({}))}; })();
async function tambahSuara(file){
  let nama = file.name.replace(/\.[^.]+$/, '').replace(/[^\w\-. ()]/g, '_'); let i = 2, n0 = nama; while (PUSTAKA[nama]) nama = n0 + '_' + i++;
  const ab = await file.arrayBuffer(); const ok = await daftarkan(nama, ab, {bawaan:false, blob:new Blob([ab], {type:file.type || 'audio/mpeg'})});
  if (!ok){ toast('File ' + file.name + ' tidak bisa dibaca sebagai audio.'); return null; }
  IDB.put(nama, PUSTAKA[nama].blob); return nama; }
async function muatUnggahan(){ const o = await IDB.all(); for (const k in o){ if (!PUSTAKA[k]) await daftarkan(k, await o[k].arrayBuffer(), {bawaan:false, blob:o[k]}); } }
const toast = (txt, ms) => { const t = el('div', {class:'toast', role:'status', 'aria-live':'polite'}, txt); (document.getElementById('ed') || document.body).append(t); setTimeout(() => t.remove(), Math.max(ms || 3200, (ED.toastDtk || 3)*1000)); };

// ---------- proyek: ubah, urungkan, simpan otomatis ----------
function sinkron(){
  P.LOOK = P.LOOK || []; P.CUACA = P.CUACA || []; P.LENSA = P.LENSA || []; P.RAMAI = P.RAMAI || []; P.BENDA = P.BENDA || []; P.POSE = P.POSE || []; P.BIBIR = P.BIBIR || {}; P.WAJAH = P.WAJAH || {}; P.WAJAHSIMPAN = P.WAJAHSIMPAN || []; P.ANIM = P.ANIM || {}; P.KURVA = P.KURVA || []; P.TRACKS = P.TRACKS || []; P.otomatis = {...OTO_DEF(), ...(P.otomatis || {})};
  let F = bangunFilm(P);
  const tot = Math.max(1, ...P.SHOTS.map(s => s.t1), ...F.LINES.map(l => l.t1), ...P.CARDS.map(c => c.t1));
  P.TOTAL = r3(tot); P.adegan.sort((a, b) => a.t0 - b.t0); P.adegan[0].t0 = 0; P.adegan.forEach((a, i) => { a.t1 = P.adegan[i + 1] ? P.adegan[i + 1].t0 : P.TOTAL; });
  FILM = bangunFilm(P); ED.kotor = true; ED.sinkronAt = performance.now(); clearTimeout(sinkron._h); sinkron._h = setTimeout(simpanOtomatis, 700); if (typeof plugTandaiProyek === 'function') plugTandaiProyek(); }
function dorong(){ ED.undo.push(JSON.stringify(P)); if (ED.undo.length > 80) ED.undo.shift(); ED.redo = []; }
function ubah(fn, struktur){ if (ED.kunci){ toast('Proyek sedang dikunci (mode baca). Matikan di tab Kolaborasi.'); segar(); return; } dorong(); fn(); sinkron(); if (struktur) segar(); else segarTL(); }
function urungkan(){ if (ED.kunci || !ED.undo.length) return; ED.redo.push(JSON.stringify(P)); P = JSON.parse(ED.undo.pop()); sinkron(); segar(); }
function ulangi(){ if (ED.kunci || !ED.redo.length) return; ED.undo.push(JSON.stringify(P)); P = JSON.parse(ED.redo.pop()); sinkron(); segar(); }
function simpanOtomatis(){ try { if (localStorage.getItem('studio-absen/oto') === '0') return; localStorage.setItem(KUNCI, JSON.stringify(P)); ED.simpanAt = Date.now(); } catch (e){} }
function muatAwal(){ let s = null; try { s = localStorage.getItem(KUNCI); } catch (e){}
  try { P = s ? JSON.parse(s) : JSON.parse(JSON.stringify(PROYEK_BAWAAN)); if (!P.EV || !P.SHOTS) throw 0; } catch (e){ P = JSON.parse(JSON.stringify(PROYEK_BAWAAN)); }
  // proyek bawaan diperbarui (arahan baru): simpanan lama Eps 1 disimpan ke Versi lalu diganti
  if (s && PROYEK_BAWAAN.rev && P.rev !== PROYEK_BAWAAN.rev && P.judul === PROYEK_BAWAAN.judul){
    try { const d = JSON.parse(localStorage.getItem('studio-absen/versi') || '[]'); d.unshift({nama:'Sebelum pembaruan ' + PROYEK_BAWAAN.rev, waktu:Date.now(), data:s}); localStorage.setItem('studio-absen/versi', JSON.stringify(d.slice(0, 12))); } catch (e){}
    P = JSON.parse(JSON.stringify(PROYEK_BAWAAN)); try { localStorage.setItem(KUNCI, JSON.stringify(P)); } catch (e){}
    setTimeout(() => { try { toast('Eps 1 diperbarui ke arahan terbaru. Proyek lamamu tersimpan di Proyek › Versi.'); } catch (e){} }, 2500); }
  P.TRACKS = P.TRACKS || []; P.LOOK = P.LOOK || []; P.CUACA = P.CUACA || []; P.LENSA = P.LENSA || []; P.BENDA = P.BENDA || []; P.POSE = P.POSE || []; P.BIBIR = P.BIBIR || {}; P.WAJAH = P.WAJAH || {}; P.WAJAHSIMPAN = P.WAJAHSIMPAN || []; P.ANIM = P.ANIM || {}; P.KURVA = P.KURVA || []; P.otomatis = {...OTO_DEF(), ...(P.otomatis || {})}; P.kredit = P.kredit || {teks:'ckr.gondang', dur:3}; if (P.watermark == null) P.watermark = 'ckr.gondang'; }
function nomorBaru(){ return Math.max(0, ...P.EV.map(e => e.n || 0), ...P.LINES.map(l => l.n || 0)) + 1; }
function adegAt(t){ return P.adegan.find(a => t >= a.t0 && t < a.t1) || P.adegan[P.adegan.length - 1]; }

// geser waktu: sisipkan (delta>0) atau hapus (delta<0) waktu mulai dari titik tFrom untuk semua unsur
function geserWaktu(tFrom, delta){
  ubah(() => { const g = v => v >= tFrom - 1e-6 ? r3(Math.max(tFrom, v + delta)) : v;
    P.EV.forEach(e => e.t = g(e.t)); P.LINES.forEach(l => l.t0 = g(l.t0)); P.CARDS.forEach(c => { c.t0 = g(c.t0); c.t1 = g(c.t1); }); P.TRACKS.forEach(t => t.t = g(t.t)); (P.LOOK || []).forEach(l => l.t = g(l.t)); (P.CUACA || []).forEach(l => l.t = g(l.t)); (P.LENSA || []).forEach(l => l.t = g(l.t)); (P.BENDA || []).forEach(l => { l.t0 = g(l.t0); if (l.t1 != null) l.t1 = g(l.t1); });
    P.SHOTS.forEach(s => { if (s.t0 >= tFrom - 1e-6) s.t0 = g(s.t0); if (s.t1 > tFrom + 1e-6) s.t1 = r3(Math.max(s.t0 + .1, s.t1 + delta)); });
    P.EXTRA.forEach(x => { x.t0 = g(x.t0); if (x.berhenti) x.berhenti = x.berhenti.map(g); });
    P.adegan.forEach((a, i) => { if (i > 0) a.t0 = g(a.t0); }); }, true); }

// ---------- mesin audio ----------
const jam = () => AC ? AC.currentTime : performance.now()/1000;
let SRC = [];
function ruangGema(){ const o = {}; (P.adegan || []).forEach(ad => { const id = ad.id, R = (P.RUANG || {})[id];
  o[id] = R !== undefined ? R : /taman|lapangan|gerbang|halaman|luar|jalan|parkir/.test(id) ? null : /guru|kantor|kepsek/.test(id) ? [.6, .45] : /kantin/.test(id) ? [.8, .6] : /kelas|pagi|sore|hook/.test(id) ? [.75, .6] : [.6, .4]; }); return o; }
const _irR = {};
function irRuang(a, dur){ const key = a.sampleRate + ':' + dur; if (_irR[key]) return _irR[key]; const n = Math.floor(a.sampleRate*dur), b = a.createBuffer(2, n, a.sampleRate); let sd = 11;
  for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++){ sd = (sd*1664525 + 1013904223) >>> 0; const r = (sd/4294967296)*2 - 1; lp += (r - lp)*.35; d[i] = lp*Math.exp(-5*i/n)*Math.min(1, i/(a.sampleRate*.012)); }
    for (const [ms, g] of [[7, .09], [13, .07], [19, .05], [29, .04]]){ const j = Math.floor(a.sampleRate*ms/1000) + c*31; if (j < n) d[j] += g*(c ? -1 : 1); } }   // pantulan awal dinding
  return _irR[key] = b; }
function hentikanAudio(){ SRC.forEach(s => { try { s.stop(); } catch (e){} }); SRC = []; }
function mulaiAudio(tp){
  hentikanAudio(); if (!AC) ac(); const a = AC, t0 = a.currentTime + .06; ED.j0 = t0; ED.tp0 = tp;
  MIX.dlgBus.gain.cancelScheduledValues(0); MIX.musBus.gain.cancelScheduledValues(0); MIX.sfxBus.gain.cancelScheduledValues(0); MIX.sfxBus.gain.setValueAtTime(MIX.sfx, t0); MIX.dlgBus.gain.setValueAtTime(MIX.dlg, t0); MIX.musBus.gain.setValueAtTime(MIX.mus, t0);
  const conv = x => t0 + Math.max(0, x - tp);
  const mulai = (buf, tStart, off, panjang, bus, gainFn) => { const akhir = tStart + panjang; if (akhir <= tp + .01) return;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; s.connect(g); g.connect(bus); const o = off + Math.max(0, tp - tStart), when = conv(tStart), sisa = akhir - Math.max(tStart, tp);
    if (gainFn) gainFn(g, Math.max(tStart, tp)); s.start(when, Math.min(o, buf.duration - .001), Math.max(.01, sisa)); SRC.push(s); return s; };
  // gema ruangan untuk dialog: kelas & ruang guru bergema pendek, luar ruangan kering (P.RUANG = {adegan:[panjang detik, basah]} bisa menimpa)
  const RU = ruangGema(), rv = {}, kirim = (g, t) => { const ad = (P.adegan.find(x => t >= x.t0 && t < x.t1) || {}).id, r = RU[ad]; if (!r || !(r[1] > 0)) return; const k = r.join();
    if (!rv[k]){ const cv = a.createConvolver(); cv.buffer = irRuang(a, r[0]); const w = a.createGain(); w.gain.value = r[1]; cv.connect(w); w.connect(MIX.dlgBus); rv[k] = cv; } g.connect(rv[k]); };
  FILM.LINES.filter(L => L.audio && PUSTAKA[L.suara]).forEach(L => mulai(PUSTAKA[L.suara].buf, L.t0, L.off || 0, L.dur, MIX.dlgBus, g => { if (L.vol != null) g.gain.value = L.vol; kirim(g, L.t0); }));
  daftarTransisi().forEach(h => { const B = h.j.suara && PUSTAKA[h.j.suara]; if (B) mulai(B.buf, Math.max(0, h.t0 - h.th/2 - h.d*h.b), 0, Math.min(B.dur, 5), MIX.sfxBus); });
  terapkanMiks(); P.TRACKS.forEach(T => jadwalTrek(T, tp, conv, a));
  // ---- otomatis: langkah kaki, suasana, musik per adegan ----
  { const O = P.otomatis || OTO_DEF(), V = (n, v, bus, t, off, len, loop, fi, fo) => { const B = PUSTAKA[n]; if (!B) return; const akhir = t + len; if (akhir <= tp + .01) return;
      const s = a.createBufferSource(), g = a.createGain(); s.buffer = B.buf; s.connect(g); g.connect(bus); const xm = Math.max(t, tp), gp = g.gain; let o2 = off + Math.max(0, tp - t); if (loop) o2 = o2 % B.dur; else if (o2 >= B.dur) return;
      const gA = x => v*Math.max(0, Math.min(1, fi ? (x - t)/fi : 1, fo ? (akhir - x)/fo : 1)); gp.setValueAtTime(gA(xm), conv(xm)); if (fi && xm < t + fi) gp.linearRampToValueAtTime(v, conv(t + fi)); if (fo){ const xf = Math.max(xm, akhir - fo); gp.setValueAtTime(gA(xf), conv(xf)); gp.linearRampToValueAtTime(0, conv(akhir)); }
      if (loop){ s.loop = true; s.loopStart = 0; s.loopEnd = B.dur; } s.start(conv(xm), o2, Math.max(.01, akhir - xm)); SRC.push(s); };
    if (O.langkah !== 'mati') FILM.EV.forEach(e => { const J = e.o.jalan; if (!J || e.id === undefined) return; if (O.langkah === 'utama' && e.id !== 'arief') return; if (O.langkahNpc === false && /^npc/.test(e.id)) return; const v = J.L/Math.max(.1, J.t1 - J.t0), lari = /lari/.test(J.gaya || ''), gap = (lari ? .95 : .62)/v;
      for (let k = 0, ts = J.t0 + .12; ts < J.t1 - .05; k++, ts += gap) V(k % 2 ? 'Efek: Langkah B' : 'Efek: Langkah A', O.langkahVol*(O.langkah === 'semua' ? .3 : 1)*(.85 + .3*((k*37 % 10)/10)), MIX.sfxBus, ts, 0, .28, false); });
    if (O.suasana){ if (O.suasanaAdegan) P.adegan.forEach(ad => { const n = O.suasanaAdegan[ad.id]; if (n) V(n, O.suasanaVol, MIX.sfxBus, ad.t0, 0, ad.t1 - ad.t0, true, 2, 2); }); else V(O.suasanaJenis, O.suasanaVol, MIX.sfxBus, 0, 0, P.TOTAL, true, 1.5, 1.5); }
    if (O.musik) P.adegan.forEach(ad => { const m = (O.mood || {})[ad.id] ?? (ad.id === 'gerbang' ? 'ceria' : ad.id === 'lapangan' ? 'semangat' : 'tenang'); if (!m) return; V('Musik: ' + m[0].toUpperCase() + m.slice(1), O.musikVol, MIX.musBus, ad.t0, 0, ad.t1 - ad.t0, true, 1.2, 1.2); }); }
  if (MIX.duck){ const bg = MIX.musBus.gain, bawah = MIX.mus*(miks().duckDalam ?? .32), sg = miks().duckSerang ?? .15, ls = miks().duckLepas ?? .45; FILM.LINES.filter(L => L.audio && L.t0 + L.dur > tp).forEach(L => { const a0 = Math.max(tp, L.t0 - .12);
    bg.setValueAtTime(MIX.mus, conv(a0 - .02)); bg.linearRampToValueAtTime(bawah, conv(a0 + sg)); bg.setValueAtTime(bawah, conv(L.t0 + L.dur)); bg.linearRampToValueAtTime(MIX.mus, conv(L.t0 + L.dur + ls)); }); }
}
