// ======================= STUDIO ABSEN: efek suara & musik buatan (sintesis di browser) =======================
const SR = 22050;
let _sd = 1; const acak = () => { _sd = (_sd*1664525 + 1013904223) >>> 0; return _sd/4294967296; };
const NOTA = n => 440*Math.pow(2, (n - 69)/12);
function bufBaru(detik){ return new Float32Array(Math.ceil(detik*SR)); }
function noteTambah(d, t0, f, dur, amp, jenis){
  const i0 = Math.floor(t0*SR), n = Math.floor(dur*SR), w = 2*Math.PI*f/SR;
  for (let i = 0; i < n && i0 + i < d.length; i++){ const t = i/SR; let e, v;
    if (jenis === 'piano'){ e = Math.exp(-t*3.2)*Math.min(1, t*400); v = Math.sin(w*i) + .45*Math.sin(2*w*i)*Math.exp(-t*4) + .2*Math.sin(3*w*i); }
    else if (jenis === 'pad'){ e = Math.min(1, t*3)*Math.min(1, (dur - t)*3)*.8; v = Math.sin(w*i) + .5*Math.sin(w*i*1.004) + .25*Math.sin(2*w*i); }
    else if (jenis === 'bass'){ e = Math.exp(-t*2.2)*Math.min(1, t*200); v = Math.sin(w*i) + .3*Math.sin(2*w*i); }
    else if (jenis === 'pluck'){ e = Math.exp(-t*7)*Math.min(1, t*500); v = (((w*i/(2*Math.PI)) % 1)*2 - 1)*.5 + Math.sin(w*i)*.6; }
    else { e = Math.exp(-t*4)*Math.min(1, t*300); v = Math.sin(w*i) > 0 ? .5 : -.5; v += Math.sin(w*i)*.3; }
    d[i0 + i] += v*e*amp; } }
function ketuk(d, t0, f, amp, redam){ const i0 = Math.floor(t0*SR), n = Math.floor(.25*SR); let lp = 0; for (let i = 0; i < n && i0 + i < d.length; i++){ const t = i/SR, e = Math.exp(-t*(redam || 30)); lp += (acak()*2 - 1 - lp)*.25; d[i0 + i] += (lp*.8 + Math.sin(2*Math.PI*f*t)*.8)*e*amp; } }
function desir(d, t0, dur, amp, lpf, hpf){ const i0 = Math.floor(t0*SR), n = Math.floor(dur*SR); let lp = 0, hp = 0; for (let i = 0; i < n && i0 + i < d.length; i++){ const x = acak()*2 - 1; lp += (x - lp)*lpf; hp += (lp - hp)*(hpf || .0); const t = i/n; d[i0 + i] += (lp - hp)*amp*Math.sin(Math.PI*Math.min(1, t))**1; } }
const MOOD = {
  ceria:{bpm:122, akor:[[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], melodi:[0, 2, 1, 2, 0, 1, 2, 1], pad:false, jenis:'pluck', basJenis:'bass', ritme:true},
  tenang:{bpm:72, akor:[[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], melodi:[0, 1, 2, 3, 2, 1], pad:true, jenis:'piano', basJenis:'bass', ritme:false},
  tegang:{bpm:96, akor:[[45, 52, 57], [45, 52, 58], [43, 50, 55], [44, 51, 56]], melodi:[0, 0, 1, 0, 2, 0, 1, 0], pad:true, jenis:'saw', basJenis:'bass', ritme:true, denyut:true},
  sedih:{bpm:58, akor:[[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], melodi:[0, 2, 1, 2, 0, 1], pad:true, jenis:'piano', basJenis:'bass', ritme:false},
  semangat:{bpm:128, akor:[[55, 59, 62], [60, 64, 67], [62, 66, 69], [55, 59, 62]], melodi:[0, 1, 2, 1, 2, 1, 0, 1], pad:false, jenis:'pluck', basJenis:'bass', ritme:true, drum:true}};
function buatMusik(nama){
  const M = MOOD[nama], bt = 60/M.bpm, bar = bt*4, dur = bar*8; _sd = 7 + nama.length*13; const d = bufBaru(dur);
  for (let c = 0; c < 4; c++){ const A = M.akor[c], t0 = c*2*bar;
    for (let b = 0; b < 2; b++){ const tb = t0 + b*bar;
      if (M.pad) A.forEach(n => noteTambah(d, tb, NOTA(n), bar, .08, 'pad'));
      noteTambah(d, tb, NOTA(A[0] - 12), bt*(M.denyut ? .5 : 2), .22, M.basJenis); if (!M.denyut) noteTambah(d, tb + bt*2, NOTA(A[0] - 12), bt*2, .2, M.basJenis);
      if (M.denyut) for (let k = 1; k < 8; k++) noteTambah(d, tb + k*bt*.5, NOTA(A[0] - 12), bt*.4, .14, M.basJenis);
      const langkah = M.ritme ? .5 : 1, n8 = Math.round(4/langkah);
      for (let k = 0; k < n8; k++){ const m = M.melodi[(k + b*3) % M.melodi.length], nt = A[Math.min(m, A.length - 1)] + (m >= A.length ? 12 : 0) + 12; noteTambah(d, tb + k*bt*langkah, NOTA(nt), bt*langkah*1.6, .13, M.jenis); }
      if (M.drum) for (let k = 0; k < 4; k++){ ketuk(d, tb + k*bt, 70, .5, 18); if (k % 2) desir(d, tb + k*bt, .12, .22, .6, .1); }
      else if (M.ritme && !M.denyut) for (let k = 0; k < 8; k++) desir(d, tb + k*bt*.5 + bt*.25, .04, .05, .8, .3); } }
  let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v)); const g = .55/(mx || 1), N = d.length, f = Math.floor(.03*SR); for (let i = 0; i < N; i++){ d[i] *= g*Math.min(1, i/f, (N - i)/f); } return d; }
function buatEfek(nama){ _sd = 3 + nama.length*7;
  if (nama === 'langkahA' || nama === 'langkahB'){ const d = bufBaru(.28); desir(d, 0, .09, .9, nama === 'langkahA' ? .22 : .3, .05); ketuk(d, 0, nama === 'langkahA' ? 85 : 100, .5, 38); return d; }
  if (nama === 'bel'){ const d = bufBaru(4); for (let i = 0; i < d.length; i++){ const t = i/SR, e = Math.exp(-t*.9), m = .6 + .4*Math.abs(Math.sin(2*Math.PI*9*t)); d[i] = (Math.sin(2*Math.PI*880*t) + .6*Math.sin(2*Math.PI*1320*t + 1) + .4*Math.sin(2*Math.PI*1760*t) + .25*Math.sin(2*Math.PI*2490*t))*e*m*.3*Math.min(1, t*200); } return d; }
  if (nama === 'ketuk'){ const d = bufBaru(1.2); [0, .3, .6].forEach(t => ketuk(d, t, 150, .9, 26)); return d; }
  if (nama === 'tepuk'){ const d = bufBaru(3); for (let k = 0; k < 90; k++){ const t = .1 + acak()*2.4*(1 - .25*acak()); desir(d, t, .035 + acak()*.03, .5*(1 - t/3.4), .6 + acak()*.3, .1); } return d; }
  if (nama === 'klakson'){ const d = bufBaru(1); for (let i = 0; i < d.length; i++){ const t = i/SR, e = Math.min(1, t*40)*Math.min(1, (.8 - t)*30 + 1)*(t < .8 ? 1 : 0); d[i] = ((Math.sin(2*Math.PI*420*t) > 0 ? 1 : -1)*.3 + (Math.sin(2*Math.PI*520*t) > 0 ? 1 : -1)*.3)*e*.5; } return d; }
  if (nama === 'burung'){ const d = bufBaru(14); desir(d, 0, 14, .05, .02, .0); for (let k = 0; k < 26; k++){ const t0 = acak()*13, f0 = 2400 + acak()*2200, n = 2 + Math.floor(acak()*4); for (let c = 0; c < n; c++){ const ts = t0 + c*.11, L = Math.floor(.08*SR), i0 = Math.floor(ts*SR); for (let i = 0; i < L && i0 + i < d.length; i++){ const u = i/L, f = f0*(1 + .35*Math.sin(u*Math.PI*(1.5 + c))), ph = 2*Math.PI*f*i/SR; d[i0 + i] += Math.sin(ph)*Math.sin(u*Math.PI)*.08; } } } fadeRata(d); return d; }
  if (nama === 'ramai'){ const d = bufBaru(14); for (let k = 0; k < 40; k++) desir(d, acak()*13, .6 + acak()*1.2, .05, .06 + acak()*.08, .01); fadeRata(d); return d; }
  return bufBaru(1); }
function fadeRata(d){ const f = Math.floor(.5*SR), N = d.length; for (let i = 0; i < f; i++){ const k = i/f; d[i] *= k; d[N - 1 - i] *= k; } let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v)); const g = .5/(mx || 1); for (let i = 0; i < N; i++) d[i] *= g; }
const SINTETIS = [['Efek: Langkah A', () => buatEfek('langkahA'), 'sfx'], ['Efek: Langkah B', () => buatEfek('langkahB'), 'sfx'], ['Efek: Bel sekolah', () => buatEfek('bel'), 'sfx'], ['Efek: Ketukan pintu', () => buatEfek('ketuk'), 'sfx'], ['Efek: Tepuk tangan', () => buatEfek('tepuk'), 'sfx'], ['Efek: Klakson angkot', () => buatEfek('klakson'), 'sfx'],
  ['Suasana: Burung & angin', () => buatEfek('burung'), 'sfx'], ['Suasana: Keramaian', () => buatEfek('ramai'), 'sfx'],
  ...Object.keys(MOOD).map(m => ['Musik: ' + m[0].toUpperCase() + m.slice(1), () => buatMusik(m), 'musik'])];
function buatSintetis(){ ac(); for (const [nama, fn, jenis] of SINTETIS){ if (PUSTAKA[nama]) continue; const d = fn(); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); if (pk > .8) for (let i = 0; i < d.length; i++) d[i] *= .8/pk; const b = AC.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); PUSTAKA[nama] = {nama, dur:b.duration, buf:b, env:[], bawaan:true, sintetis:true, jenis}; } }
const MOOD_DAFTAR = [['', 'Hening'], ...Object.keys(MOOD).map(m => [m, m[0].toUpperCase() + m.slice(1)])];
const OTO_DEF = () => ({langkah:'mati', langkahVol:.6, suasana:false, suasanaJenis:'Suasana: Burung & angin', suasanaVol:.3, musik:false, musikVol:.4, mood:{}});
