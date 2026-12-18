// ===================== PEMUTAR: menjalankan "proyek film" (data) pada waktu t =====================
// Proyek = JSON: adegan, kejadian tokoh (EV), dialog (LINES), kamera (SHOTS), kartu, trek audio.
const SK = 1.6, FLM = .3;                                    // skala dunia, tinggi lantai bangunan (meter)
const IDX = {}; CHARS.forEach((d, i) => IDX[d.id] = i);
const A = id => { const ud = people[IDX[id]].userData; return {x:ud.base.x/SK, y:ud.base.y/SK, z:ud.base.z/SK, ry:ud.baseRy, k:ud.J.L/5.8, duduk:!!ud.kursiSek || ud.pose === 'makanbubur'}; };
const kepala = a => a.y + (a.duduk ? 1.38 : 1.72)*a.k;
// ---------- jenis kamera: tiap jenis = fungsi yang mengembalikan posisi kamera {p, l, fov, p2, l2} (meter) ----------
const KAM = {
  depan:(id, jarak, naik, geser, fov, tinggiL) => () => { const a = A(id), fx = Math.sin(a.ry), fz = Math.cos(a.ry), h = kepala(a) + (tinggiL || 0), j = jarak*1.55*a.k, g = (geser || 0)*1.5;
    return {p:[a.x + fx*j + fz*g, h + (naik || 0), a.z + fz*j - fx*g], l:[a.x, h - .05, a.z], fov:fov || 32}; },
  ots:(dari, ke, fov, sisi) => () => { sisi = sisi ?? .95; const a = A(dari), b = A(ke), dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, ux = dx/L, uz = dz/L;
    return {p:[a.x - ux*2.3 + uz*sisi, kepala(a) + .3, a.z - uz*2.3 - ux*sisi], l:[b.x, kepala(b) - .12, b.z], fov:fov || 30}; },
  duaDepan:(i1, i2, jarak, fov, naik) => () => { const a = A(i1), b = A(i2), mx = (a.x + b.x)/2, mz = (a.z + b.z)/2;
    let nx = -(b.z - a.z), nz = b.x - a.x; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
    const fx = Math.sin(a.ry) + Math.sin(b.ry), fz = Math.cos(a.ry) + Math.cos(b.ry); if (nx*fx + nz*fz < 0){ nx = -nx; nz = -nz; }
    const h = (kepala(a) + kepala(b))/2; return {p:[mx + nx*jarak, h + (naik ?? .15), mz + nz*jarak], l:[mx, h - .15, mz], fov:fov || 34}; },
  samping:(id, dx, dz, fov) => () => { const a = A(id), h = kepala(a); return {p:[a.x + dx, h + .2, a.z + dz], l:[a.x, h - .08, a.z], fov:fov || 30}; },
  tetap:(p, l, fov, p2, l2, tunda) => () => ({p, l, fov:fov || 40, p2, l2, tunda}),
  ikuti:(id, dx, dy, dz, ly, fov) => () => { const a = A(id); return {p:[a.x + dx, a.y + dy, a.z + dz], l:[a.x, a.y + (ly ?? 1.4), a.z], fov:fov || 38}; },
  rel:(id, dx, y, dz, ly, fov) => () => { const a = A(id); return {p:[a.x + dx, y, a.z + dz], l:[a.x, ly, a.z], fov:fov || 36}; },
  kr:(id, dx, dy, dz, ly, fov) => () => { const a = A(id), h = kepala(a); return {p:[a.x + dx, h + dy, a.z + dz], l:[a.x, h + ly, a.z], fov:fov || 30}; },
};
const kameraDari = sp => KAM[sp.k](...sp.a);

// ---------- membangun struktur film dari data proyek ----------
let FILM = null;
function bangunFilm(P){
  const lib = PUSTAKA, ada = n => !!(n && lib[n] && lib[n].env);
  const sceneAt = t => { const a = P.adegan.find(a => t >= a.t0 && t < a.t1) || P.adegan[P.adegan.length - 1]; return a.id; };
  const EV = [], LINES = [];
  P.LINES.forEach(L => {
    const dur = ada(L.suara) ? (L.durS ?? lib[L.suara].dur - (L.off || 0)) : (L.dur || 1.5);
    LINES.push({...L, t1:L.t0 + dur, dur, audio:ada(L.suara) && !L.lanjut});
    if (L.ex) EV.push({t:L.t0, id:L.id, o:{expr:L.ex}, n:L.n ?? 0});
    if ('pose' in L) EV.push({t:L.t0, id:L.id, o:{pose:L.pose}, n:(L.n ?? 0) + .1});
  });
  P.EV.forEach(e => {
    if (e.o.jalanSpec){ const J = e.o.jalanSpec; let L = 0; for (let i = 1; i < J.pts.length; i++) L += Math.hypot(J.pts[i][0] - J.pts[i-1][0], J.pts[i][1] - J.pts[i-1][1]);
      const t1 = e.t + L/Math.max(.05, J.v); EV.push({...e, o:{jalan:{pts:J.pts, t0:e.t, t1, L, gaya:J.gaya || 'jalanransel', ryAkhir:J.ryAkhir}}});
      EV.push({t:t1, id:e.id, o:{pos:J.pts[J.pts.length - 1], ry:J.ryAkhir, pose:null}, n:(e.n ?? 0) + .5}); }
    else EV.push(e); });
  EV.sort((a, b) => a.t - b.t || (a.n ?? 0) - (b.n ?? 0));
  EV.forEach(e => e.sc = sceneAt(e.t));
  const SHOTS = P.SHOTS.map(x => ({...x, f:kameraDari(x.cam)})).sort((a, b) => a.t0 - b.t0);
  return {EV, LINES, SHOTS, CARDS:P.CARDS, EXTRA:P.EXTRA, TOTAL:P.TOTAL, ADEGAN_WAKTU:P.adegan.map(a => [a.id, a.t0, a.t1]), idx:IDX, S:SK, FLm:FLM, P};
}
// ---------- pemutar: menerapkan keadaan pada waktu t ----------
const _v = new THREE.Vector3();
let ANGKOT = null, HANTU_K = 0, ASAP = null;
function buatAngkot(){
  const g = new THREE.Group(), m = c => new THREE.MeshToonMaterial({color:c, gradientMap:ramp});
  const kot = (w, h, d, c, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m(c)); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  kot(4.4, 1.25, 1.75, 0x2a8fb8, 0, 1.05, 0); kot(3.3, .78, 1.72, 0x2a8fb8, -.45, 2.05, 0); kot(3.36, .1, 1.78, 0xe8e8e8, -.45, 2.48, 0);
  kot(4.42, .14, 1.77, 0xf2f2f2, 0, 1.25, 0);                                       // garis putih
  for (const x of [-1.6, -.75, .1, .85]) for (const z of [-.87, .87]) kot(.72, .52, .02, 0x24303a, x - .45, 2.07, z);
  kot(.02, .6, 1.5, 0x24303a, 1.21, 2.0, 0);                                         // kaca depan
  kot(.02, .55, 1.4, 0x24303a, -2.11, 2.0, 0);                                       // kaca belakang
  kot(.9, 1.55, .03, 0x14191e, -1.55, 1.25, -.89);                                    // pintu samping terbuka (rongga)
  kot(.14, .2, .5, 0xfff1b8, 2.2, 1.15, -.55); kot(.14, .2, .5, 0xfff1b8, 2.2, 1.15, .55);
  const ban = new THREE.CylinderGeometry(.36, .36, .28, 16); ban.rotateX(Math.PI/2);
  for (const x of [-1.35, 1.45]) for (const z of [-.8, .8]){ const b = new THREE.Mesh(ban, m(0x1d1d22)); b.position.set(x, .36, z); g.add(b); }
  g.scale.setScalar(1.6); scene.add(g); return g;
}
// sinkron bibir: pengaturan bawaan (P.BIBIR) ditimpa pengaturan per dialog (L.ls)
// mode: auto (ikut suara), pola (gerak bawaan), manual (kunci [waktu,tingkat]), mati (mulut diam)
// bentuk mulut dari teks naskah: tiap suku kata (vokalnya) dibagikan ke rekaman menurut tenaga suara,
// tiap frasa (dipisah koma/titik) dicocokkan ke potongan suara (dipisah jeda). m/b/p = bibir rapat sebentar.
const VOK = {a:'a', i:'i', e:'e', o:'o', u:'u'};
function sukuKata(teks){
  const w = teks.replace(/\([^)]*\)/g, ' ').toLowerCase().replace(/oo/g, 'u').replace(/ee|ea/g, 'i').replace(/[éè]/g, 'e');
  return w.split(/(?:\.\.\.|…|[,.!?;:—–])+/).map(f => { const out = []; for (const kata of f.split(/[^a-z]+/).filter(Boolean)){ const c = kata.replace(/(ai|au|oi|ei)/g, m => m[0] + '_');
      for (let j = 0; j < c.length; j++){ const v = VOK[c[j]]; if (!v) continue; const pre = c[j-1], nx = c.slice(j + 1).match(/^[^aiueo_]*/)[0];
        out.push({v, lb:/[mbp]/.test(pre || ''), lt:!/[aiueo]/.test(c.slice(j + 1 + nx.length)) && /[mbp]$/.test(nx)}); } } return out; }).filter(f => f.length); }
function visTeks(L){
  const A = PUSTAKA[L.suara]; if (!A || !A.env || !L.teks) return null; const key = L.teks + '|' + (L.off || 0);
  if (A._vt && A._vt.key === key) return A._vt.s;
  const E = A.env, n = E.length, i0 = Math.max(0, Math.floor((L.off || 0)*24)), out = new Array(n).fill('-'), on = E.map(v => v >= .12);
  const seg = []; let a = -1, gap = 0; for (let i = i0; i <= n; i++){ if (i < n && on[i]){ if (a < 0) a = i; gap = 0; } else if (a >= 0){ gap++; if (gap >= 3 || i === n){ seg.push([a, i - gap + 1]); a = -1; gap = 0; } } }
  const fr = sukuKata(L.teks); if (!fr.length || !seg.length){ A._vt = {key, s:null, ix:null}; return null; }
  const grup = fr.length === seg.length ? fr.map((f, j) => [f, [seg[j]]]) : [[fr.flat(), seg]];
  const ix = new Array(n).fill(-1); let base = 0;
  for (const [sk, sg] of grup){ let tot = 0; for (const [b, c] of sg) for (let i = b; i < c; i++) tot += Math.max(.02, E[i] - .08);
    let cum = 0, last = -1; for (const [b, c] of sg) for (let i = b; i < c; i++){ const w = Math.max(.02, E[i] - .08), k = Math.min(sk.length - 1, Math.floor((cum + w/2)/tot*sk.length)); cum += w;
      const sy = sk[k], first = k !== last, nk = Math.min(sk.length - 1, Math.floor((cum + .01)/tot*sk.length)); last = k;
      out[i] = (first && sy.lb) || (nk !== k && sy.lt) ? 'm' : sy.v; ix[i] = base + k; } base += sk.length; }
  for (let i = 0; i < n; i++) if (!on[i] && out[i] !== '-') out[i] = '-';
  const s = out.join(''); A._vt = {key, s, ix}; return s; }
// ekspresi berganti di tengah kalimat: L.exk = [[detik sejak awal kalimat | 'kata', 'ekspresi'], ...]
function waktuKata(L, k){
  if (typeof k === 'number') return k;
  const bersih = L.teks.replace(/\([^)]*\)/g, ' '), j = bersih.toLowerCase().indexOf(String(k).toLowerCase()); if (j < 0) return 0;
  const sebelum = sukuKata(bersih.slice(0, j)).flat().length, tot = Math.max(1, sukuKata(bersih).flat().length);
  if (L.suara && visTeks(L)){ const A = PUSTAKA[L.suara], ix = A._vt.ix, i0 = Math.floor((L.off || 0)*24); for (let i = i0; i < ix.length; i++) if (ix[i] >= sebelum) return (i - i0)/24 - .08; }
  return (L.dur || 1.5)*sebelum/tot;
}
function exkLine(id, t){
  const L = FILM.LINES.find(L => L.id === id && L.exk && t >= L.t0 && t < L.t1 + .8); if (!L) return null;
  let ex = null; for (const [k, e] of L.exk){ if (L._wk === undefined) L._wk = {}; const w = L._wk[k] ?? (L._wk[k] = waktuKata(L, k)); if (t >= L.t0 + w) ex = e; } return ex; }
function bibirTingkat(L, t, g, G){
  const S = {mode:'auto', geser:0, peka:1, maks:2, ...(G || {}), ...(L.ls || {})}, tr = t - L.t0, ada = !!(L.suara && PUSTAKA[L.suara] && PUSTAKA[L.suara].env);
  if (S.mode === 'mati') return {bicara:false, lvl:0};
  if (S.mode === 'manual'){ let v = 0; for (const k of (S.kunci || [])) if (k[0] <= tr) v = k[1]; return {bicara:true, lvl:Math.min(v, S.maks)}; }
  if (S.mode === 'pola' || !ada) return {bicara:L.suara ? true : t < L.t1 - .15, lvl:undefined};
  const E = PUSTAKA[L.suara].env, i = Math.floor((tr + (L.off || 0) + (S.geser || 0))*24), v = Math.max(E[i] || 0, ((E[i-1] || 0) + (E[i+1] || 0))*.5), p = S.peka || 1;
  const vs = (S.teks !== false && visTeks(L)) || PUSTAKA[L.suara].vis, vz = vs ? vs[i] || '-' : 'a', a = Math.max(0, Math.min(1, (v*p - .1)/.62))*Math.min(1, (S.maks || 2)/2);
  return {bicara:true, lvl:Math.min(S.maks, v < (g ? .09 : .14)/p ? 0 : v < .42/p ? 1 : 2), a, vz};
}
function jalanMulus(J){
  if (J._w) return J._w;
  let q = J.pts.map(a => [a[0], a[1]]);
  for (let it = 0; it < 2 && q.length > 2; it++){ const n = [q[0]]; for (let i = 0; i < q.length - 1; i++){ const a = q[i], b = q[i+1]; n.push([a[0]*.75 + b[0]*.25, a[1]*.75 + b[1]*.25], [a[0]*.25 + b[0]*.75, a[1]*.25 + b[1]*.75]); } n.push(q[q.length - 1]); q = n; }
  const c = [0]; for (let i = 1; i < q.length; i++) c.push(c[i-1] + Math.hypot(q[i][0] - q[i-1][0], q[i][1] - q[i-1][1]));
  return J._w = {q, c, L:c[c.length - 1] || .001};
}
function jalanTitik(W, d){
  const {q, c} = W; if (d <= 0) return q[0]; if (d >= W.L) return q[q.length - 1];
  let lo = 1, hi = q.length - 1; while (lo < hi){ const m = (lo + hi) >> 1; if (c[m] >= d) hi = m; else lo = m + 1; }
  const u = (d - c[lo-1])/Math.max(1e-6, c[lo] - c[lo-1]); return [q[lo-1][0] + (q[lo][0] - q[lo-1][0])*u, q[lo-1][1] + (q[lo][1] - q[lo-1][1])*u];
}
function filmTerapkan(t){
  const S = FILM.S, sc = (FILM.ADEGAN_WAKTU.find(a => t >= a[1] && t < a[2]) || FILM.ADEGAN_WAKTU[FILM.ADEGAN_WAKTU.length - 1])[0];
  const st = {};
  const ad = FILM.ADEGAN_WAKTU.find(a => a[0] === sc);
  for (const e of FILM.EV){ if (e.sc !== sc || e.t > t + 1e-6) continue; const s = st[e.id] || (st[e.id] = {}); if ('ry' in e.o && e.o.ry !== undefined && s.ry !== undefined && !e.o.jalan && e.o.pose !== null){ s._rp = s.ry; s._rt = e.t; } else if (e.o.jalan || e.o.pose === null) s._rt = undefined; Object.assign(s, e.o); if ('pos' in e.o) delete s.jalan;
    if ('pose' in e.o || 'duduk' in e.o || 'jalan' in e.o || 'pos' in e.o) s._tp = e.o.jalan ? e.o.jalan.t0 : e.t; }
  if (FILM._sc !== sc){ FILM._sc = sc; people.forEach(p => { if (!p) return; const u = p.userData; u.from = null; u.snap = null; u.lastPs = undefined; }); }
  people.forEach((p, i) => { if (p){ p.visible = false; if (!st[CHARS[i].id]) p.userData._ada = false; } });
  for (const id in st){
    const i = FILM.idx[id], p = people[i], ud = p.userData, s = st[id];
    if (FILM.ovr && FILM.ovr.id === id){ Object.assign(s, FILM.ovr.o); delete s.jalan; s._tp = FILM.ovr.t0; }
    if (s.sembunyi){ p.visible = false; ud._ada = false; continue; }
    if (!ud._ada){ ud._ry = undefined; ud.from = null; ud.snap = null; ud.lastPs = undefined; ud._ada = true; }
    p.visible = true; ud.sekolah = true;
    let x, z, y, ry = s.ry ?? ud.baseRy;
    if (s.jalan && t < s.jalan.t1){
      const J = s.jalan, W = jalanMulus(J), T = J.t1 - J.t0, tau = Math.min(T, Math.max(0, t - J.t0)), r = Math.min(.55, T*.3), vp = 1/Math.max(.01, T - r);
      const d = (tau < r ? vp*tau*tau/(2*r) : tau < T - r ? vp*(r/2 + tau - r) : 1 - vp*(T - tau)*(T - tau)/(2*r))*W.L, p0 = jalanTitik(W, d), pa = jalanTitik(W, Math.max(0, d - .02)), pb = jalanTitik(W, Math.min(W.L, d + .02));
      x = p0[0]; z = p0[1]; ry = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]);
      const sudut = (a, b, k) => { let q = b - a; q = Math.atan2(Math.sin(q), Math.cos(q)); return a + q*k; }, sm = u => u*u*(3 - 2*u);
      if (s.ry !== undefined && tau < .6) ry = sudut(s.ry, ry, sm(tau/.6));
      if (J.ryAkhir !== undefined && T - tau < .7) ry = sudut(ry, J.ryAkhir, sm(1 - (T - tau)/.7));
    } else if (s.pos){ [x, z] = s.pos; y = s.pos[2]; }
    if (x === undefined) continue;
    if (y === undefined) y = s.duduk ? FILM.FLm : tanah(x, z);
    if (!(s.jalan && t < s.jalan.t1) && s._rt !== undefined && s._rp !== undefined){ const u = (t - s._rt)/.75; if (u < 1 && u >= 0){ let d = s.ry - s._rp; d = Math.atan2(Math.sin(d), Math.cos(d)); ry = s._rp + d*u*u*(3 - 2*u); } }
    ud._ry = ry; ud._tr = t;
    ud.base.set(x*S, y*S, z*S); ud.baseRy = ry;
    if (s.duduk){ ud.pose = 'duduk'; ud.kursiSek = true; } else { ud.kursiSek = false; if (s.pose) ud.pose = s.pose; else delete ud.pose; }
    if (s.jalan && t < s.jalan.t1) ud.pose = s.jalan.gaya;
    ud.propsTetap = (s.tas || (s.bp && s.bp.length)) ? [...(s.tas ? ['ransel'] : []), ...(s.bp || [])] : null; ud.filmT0 = s._tp ?? ad[1];
    { const ne = exkLine(id, t) || s.expr || 'netral'; if (ud._exCur !== undefined && ud._exCur !== ne && Math.abs(t - (ud._exLt ?? t)) < .5){ ud._exPrev = ud._exCur; ud._exT = t; } ud._exCur = ne; ud._exLt = t;
      const a = ud._exT !== undefined ? (t - ud._exT)/.4 : 1; ud.exMix = a >= 0 && a < 1 && ud._exPrev !== ne ? {from:ud._exPrev, a:a*a*(3 - 2*a)} : null; }
    ud.expr = ud._exCur || s.expr || 'netral';
    ud.kepDiam = s.kd || null; ud.gzFilm = s.gz ? s.gz.slice() : null; ud.kepFilm = s.kp ? s.kp.slice() : null; ud.badanFilm = s.bd || 0;
    { const m = {...(s.mt || {}), ...(s.fx || {})}; ud.exMan = Object.keys(m).length ? m : null; }
    ud.jariFilm = s.jr || null; ud.buangProp = s.buangProp || null;
    { const A = s.ang, o = {}; if (A){ if (A.aR){ o.shR = [-A.aR.d, A.aR.p, -A.aR.s]; o.elR = [-A.aR.t, 0, 0]; } if (A.aL){ o.shL = [-A.aL.d, -A.aL.p, A.aL.s]; o.elL = [-A.aL.t, 0, 0]; }
      if (A.kR){ o.hipR = [-A.kR.d, 0, -A.kR.s]; o.kneeR = [A.kR.t, 0, 0]; } if (A.kL){ o.hipL = [-A.kL.d, 0, A.kL.s]; o.kneeL = [A.kL.t, 0, 0]; } } ud.lmbFilm = o; }
    { const L = FILM.LINES.find(L => L.id === id && t >= L.t0 && t < L.t1);
      if (L){ const r = bibirTingkat(L, t, ud.lvlFilm ?? 0, FILM.P.BIBIR); ud.lineT0 = L.t0; ud.bicara = r.bicara; ud.lvlFilm = r.lvl; ud.mulutA = r.a; ud.mulutV = r.vz; } else { ud.bicara = false; ud.lvlFilm = undefined; ud.mulutA = undefined; } }
    if (s.mu != null){ ud.bicara = true; ud.lvlFilm = s.mu === 'a' ? undefined : s.mu; ud.mulutA = undefined; }
  }
  // hantu (Malik): hanya terlihat samar saat bicara, memudar masuk/keluar, dengan sedikit asap
  { const H = FILM.P.HANTU, p = H && people[FILM.idx[H.id]]; HANTU_K = 0;
    if (p && p.visible){ const ms = H.masuk ?? .45, ke = H.keluar ?? .6; let a = 0;
      for (const L of FILM.LINES) if (L.id === H.id && !L.gaib) a = Math.max(a, Math.min(Math.min(1, Math.max(0, (t - (L.t0 - ms))/ms)), Math.min(1, Math.max(0, ((L.t1 + ke) - t)/ke))));
      for (const [w0, w1] of (H.jendela || [])) a = Math.max(a, Math.min(Math.min(1, Math.max(0, (t - (w0 - ms))/ms)), Math.min(1, Math.max(0, ((w1 + ke) - t)/ke))));
      const k = (H.opasitas ?? .5)*a; HANTU_K = a; p.visible = a > .01;
      p.traverse(o => { const ms_ = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms_){ if (m.userData._o0 === undefined) m.userData._o0 = m.opacity; m.transparent = true; m.opacity = k; } }); } }
  // angkot
  for (const X of FILM.EXTRA){ if (X.jenis !== 'angkot') continue; if (!ANGKOT) ANGKOT = buatAngkot();
    const [b0, b1] = X.berhenti, mulus = u => u*u*(3 - 2*u); let x;
    if (sc !== 'gerbang' || t < X.t0) x = X.x0 - 100; else if (t < b0) x = X.x0 + (X.xs - X.x0)*mulus(Math.min(1, (t - X.t0)/(b0 - X.t0))); else if (t < b1) x = X.xs; else x = X.xs + (X.x1 - X.xs)*Math.pow(Math.min(1, (t - b1)/5), 1.6);
    ANGKOT.position.set(x*S, .03*S, X.z*S); ANGKOT.visible = x > X.x0 - 50; }
  return sc;
}
// tinggi pijakan (lantai, paving, panggung) di bawah titik x,z (meter), dicari sekali lalu disimpan
const TANAH = new Map(); let RCT = null;
function tanah(x, z){
  const key = Math.round(x*8) + ',' + Math.round(z*8); if (TANAH.has(key)) return TANAH.get(key);
  const S = FILM.S; RCT = RCT || new THREE.Raycaster(); RCT.set(new THREE.Vector3(x*S, .5*S, z*S), new THREE.Vector3(0, -1, 0)); RCT.far = .8*S;
  const h = RCT.intersectObject(SEK.api.root, true).find(h => h.object.visible && !(h.object.material && h.object.material.transparent && h.object.material.opacity < .5));
  const y = h ? Math.max(0, h.point.y/S) : 0; TANAH.set(key, y); return y;
}
function isIndoor(x, z){ // lantai bangunan setinggi FL
  return (x > 22 && x < 46 && z > -21 && z < -9) || (x > 9 && x < 12.6 && z > 48.5 && z < 52.7) || (x > -26 && x < 26 && z > 30 && z < 40.5);
}
// ---- kurva animasi manual (P.KURVA): kunci waktu-nilai dengan interpolasi, kurva bezier, pengulangan ----
const EASE_KURVA = {pantul:u => { const n = 7.5625, d = 2.75; return u < 1/d ? n*u*u : u < 2/d ? n*(u -= 1.5/d)*u + .75 : u < 2.5/d ? n*(u -= 2.25/d)*u + .9375 : n*(u -= 2.625/d)*u + .984375; }, lenting:u => 1 + 2.70158*Math.pow(u - 1, 3) + 1.70158*Math.pow(u - 1, 2)};
function bezierKurva(h, u){ let lo = 0, hi = 1, s = u; for (let i = 0; i < 26; i++){ s = (lo + hi)/2; const x = 3*(1 - s)*(1 - s)*s*h[0] + 3*(1 - s)*s*s*h[2] + s*s*s; if (x < u) lo = s; else hi = s; } return 3*(1 - s)*(1 - s)*s*h[1] + 3*(1 - s)*s*s*h[3] + s*s*s; }
function easeKunci(k, u){ const j = k.i; if (j === 'tahan') return 0; if (j === 'bezier') return bezierKurva(k.h || [.42, 0, .58, 1], u); if (!j || j === 'linear') return u; return (EASE_KURVA[j] || EASE_KAM[j] || EASE_KAM.mulus)(u); }
function kurvaNilai(K, t){
  const ks = K.keys; if (!ks || !ks.length) return null; const a = ks[0], z = ks[ks.length - 1]; let tt = t; if (t < a.t) return null;
  if (t > z.t){ const L = z.t - a.t; if (K.ulang === 'ulang' && L > .01) tt = a.t + (t - a.t) % L; else if (K.ulang === 'pingpong' && L > .01){ const m = (t - a.t) % (2*L); tt = a.t + (m <= L ? m : 2*L - m); } else return K.tahan === false ? null : z.v; }
  let i = 0; while (i < ks.length - 2 && ks[i + 1].t <= tt) i++; const k0 = ks[i], k1 = ks[i + 1]; if (!k1) return k0.v; const u = Math.min(1, Math.max(0, (tt - k0.t)/Math.max(1e-6, k1.t - k0.t)));
  return k0.v + (k1.v - k0.v)*easeKunci(k0, u);
}
function kurvaGrup(target, t){ const K = FILM.P.KURVA; if (!K || !K.length) return null; let o = null; for (const q of K){ if (q.target !== target || q.mati) continue; const v = kurvaNilai(q, t); if (v == null) continue; o = o || {}; o[q.prop] = q.prop === 'skala' ? (o[q.prop] ?? 1)*v : (o[q.prop] || 0) + v; } return o; }
const EASE_KAM = {mulus:u => u*u*(3 - 2*u), linear:u => u, masuk:u => u*u, keluar:u => u*(2 - u), halus:u => u*u*u*(u*(u*6 - 15) + 10), tahan:u => u < .5 ? 0 : (u - .5)*2};
function filmKamera(t){
  const sh = FILM.SHOTS.find(s => t >= s.t0 && t < s.t1) || [...FILM.SHOTS].reverse().find(s => s.t0 <= t) || FILM.SHOTS[0];
  const c = sh.f(), u0 = Math.min(1, Math.max(0, (t - sh.t0)/(sh.t1 - sh.t0))), u = c.tunda ? Math.max(0, (u0 - c.tunda)/(1 - c.tunda)) : u0, e = (EASE_KAM[sh.ease] || EASE_KAM.mulus)(u), S = FILM.S;
  let p = c.p2 ? c.p.map((v, i) => v + (c.p2[i] - v)*e) : c.p.slice();
  const l = c.l2 ? c.l.map((v, i) => v + (c.l2[i] - v)*e) : c.l;
  let fov = c.fov || 36; if (sh.fov2) fov = fov + (sh.fov2 - fov)*e;
  if (sh.vertigo && sh.fov2){ const f0 = c.fov || 36, d0 = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]), d1 = d0*Math.tan(f0*Math.PI/360)/Math.tan(fov*Math.PI/360); if (d0 > 1e-6) p = l.map((v, i) => v + (p[i] - v)*d1/d0); }
  if (sh.orbit){ const a = sh.orbit*Math.PI/180*e, dx = p[0] - l[0], dz = p[2] - l[2], ca = Math.cos(a), sa = Math.sin(a); p = [l[0] + dx*ca + dz*sa, p[1], l[2] - dx*sa + dz*ca]; }
  let l2 = l, rollK = 0; { const KC = kurvaGrup('kamera', t); if (KC){ const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], dl = Math.hypot(dx, dy, dz) || 1, dir = [dx/dl, dy/dl, dz/dl];
    let rx = dir[2], rz = -dir[0]; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl; const sx = (KC.kanan || 0)*rx, sz = (KC.kanan || 0)*rz, sy = KC.naik || 0, mj = KC.maju || 0;
    p = [p[0] + sx + dir[0]*mj, p[1] + sy + dir[1]*mj, p[2] + sz + dir[2]*mj]; l2 = [l[0] + sx, l[1] + sy, l[2] + sz]; fov = Math.max(5, Math.min(120, fov + (KC.fov || 0))); rollK = KC.roll || 0; } }
  camera.fov = fov; camera.position.set(p[0]*S, p[1]*S, p[2]*S); { const d = Math.hypot(l2[0] - p[0], l2[1] - p[1], l2[2] - p[2])*S; camera.near = Math.min(6, Math.max(.12, d*.03)); camera.far = Math.max(900, d*20); } controls.target.set(l2[0]*S, l2[1]*S, l2[2]*S); camera.lookAt(controls.target); if (sh.roll || sh.roll2 || rollK) camera.rotateZ(((sh.roll || 0) + ((sh.roll2 ?? sh.roll ?? 0) - (sh.roll || 0))*e + rollK)*Math.PI/180); camera.updateProjectionMatrix();
}

// ---------- pencahayaan & warna adegan (kunci waktu P.LOOK, peralihan halus) ----------
let LOOK0 = null;
const LOOK_KEYS = ['sunI', 'sunC', 'hemiI', 'hemiC', 'hemiG', 'bg', 'exp', 'az', 'el', 'lampu', 'kamar'], LOOK_WARNA = new Set(['sunC', 'hemiC', 'hemiG', 'bg']);
const warnaHex = c => '#' + c.getHexString();
function lookDasar(){ const a = SEK.api, d = a.sun.userData.dir;
  return {sunI:a.sun.intensity, sunC:warnaHex(a.sun.color), hemiI:a.hemi.intensity, hemiC:warnaHex(a.hemi.color), hemiG:warnaHex(a.hemi.groundColor), bg:warnaHex(scene.background), exp:renderer.toneMappingExposure, az:Math.atan2(d.x, d.z)*180/Math.PI, el:Math.asin(d.y/d.length())*180/Math.PI, lampu:0, kamar:1, fogC:scene.fog ? warnaHex(scene.fog.color) : '#cfe7f2'}; }
function lookCampur(a, b, u){ const o = {...a}; for (const k of LOOK_KEYS) o[k] = LOOK_WARNA.has(k) ? '#' + new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), u).getHexString() : a[k] + (b[k] - a[k])*u; return o; }
function lookPada(t){
  if (!LOOK0) LOOK0 = lookDasar();
  const K = (FILM.P.LOOK || []).slice().sort((x, y) => x.t - y.t); let prev = {...LOOK0}, cur = prev;
  for (const k of K){ if (k.t > t) break; const end = {...prev}; for (const q of LOOK_KEYS) if (k[q] != null) end[q] = k[q];
    const u = k.dur > 0 ? Math.min(1, Math.max(0, (t - k.t)/k.dur)) : 1, e = u*u*(3 - 2*u); cur = lookCampur(prev, end, e); if (u < 1) break; prev = end; cur = end; }
  return cur; }
function filmLook(t){
  const s = lookPada(t), a = SEK.api, r = Math.PI/180;
  a.sun.intensity = s.sunI; a.sun.color.set(s.sunC); a.hemi.intensity = s.hemiI; a.hemi.color.set(s.hemiC); a.hemi.groundColor.set(s.hemiG); renderer.toneMappingExposure = s.exp;
  scene.background.set(s.bg); if (scene.fog){ const f = new THREE.Color(LOOK0.fogC), b0 = new THREE.Color(LOOK0.bg), b1 = new THREE.Color(s.bg); f.r = Math.min(1, Math.max(0, f.r + b1.r - b0.r)); f.g = Math.min(1, Math.max(0, f.g + b1.g - b0.g)); f.b = Math.min(1, Math.max(0, f.b + b1.b - b0.b)); scene.fog.color.copy(f); }
  // lampu malam kampung (rumah Arief): 0 = mati/siang, 1 = menyala; nilai antara untuk redup/kedip
  const kp = a.kampung; if (kp){ const on = s.lampu > .01; if (on !== kp._on){ kp.malam(on); kp._on = on; } if (on){ kp.redupLampu(s.lampu); if (kp.lampuKamar) kp.lampuKamar(s.kamar ?? 1); } }
  const d = a.sun.userData.dir; d.set(Math.cos(s.el*r)*Math.sin(s.az*r), Math.sin(s.el*r), Math.cos(s.el*r)*Math.cos(s.az*r)).normalize();
}

// ---------- partikel & cuaca (kunci waktu P.CUACA; posisi partikel murni fungsi waktu, aman untuk loncat/render per frame) ----------
const PART = {hujan:{kind:0, n:8000, box:[40, 24, 40], size:.8, speed:16, sway:0, wind:7, warna:[.72, .8, .9]}, salju:{kind:1, n:3000, box:[30, 18, 30], size:.045, speed:1.6, sway:.7, wind:3, warna:[1, 1, 1]},
  daun:{kind:2, n:260, box:[30, 14, 30], size:.22, speed:1.1, sway:1.6, wind:4, warna:[.4, .7, .2]}, debu:{kind:3, n:1400, box:[22, 10, 22], size:.05, speed:.06, sway:.8, wind:.6, warna:[1, .95, .8]},
  kunang:{kind:4, n:220, box:[24, 6, 24], size:.35, speed:.03, sway:1.2, wind:0, warna:[.85, 1, .4]}, konfeti:{kind:5, n:600, box:[30, 14, 30], size:.16, speed:2.4, sway:.9, wind:2, warna:[1, 1, 1]}};
const CUACA_JENIS = [...Object.keys(PART), 'kabut', 'petir'];
const PART_VS = `uniform float uT, uInt, uWind, uSize, uSpeed, uSway, uPx; uniform vec3 uCam, uBox; attribute vec4 aS; varying float vA; varying vec3 vC; varying float vP;
void main(){ float on = step(aS.w, uInt); vec3 p = aS.xyz*uBox; p.y -= uSpeed*uT; p.x += uWind*uT + sin(uT*.9 + aS.z*20.)*uSway; p.z += cos(uT*.7 + aS.x*20.)*uSway;
  vec3 w = vec3(mod(p.x - uCam.x, uBox.x) - .5*uBox.x, mod(p.y - uCam.y, uBox.y) - .5*uBox.y, mod(p.z - uCam.z, uBox.z) - .5*uBox.z) + uCam;
  vec4 mv = viewMatrix*vec4(w, 1.); gl_Position = projectionMatrix*mv; float edge = 1. - smoothstep(.35, .5, abs(mod(p.y - uCam.y, uBox.y)/uBox.y - .5)*.0 + abs(w.y - uCam.y)/uBox.y);
  gl_PointSize = clamp(on*uSize*uPx/max(.6, -mv.z), 0., 40.); vA = on*edge; vP = aS.z; vC = vec3(aS.x, aS.y, aS.z); }`;
const PART_FS = `uniform float uKind, uT, uOp; uniform vec3 uCol; varying float vA; varying vec3 vC; varying float vP;
vec3 hsv(float h){ return clamp(abs(mod(h*6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
void main(){ vec2 uv = gl_PointCoord - .5; float a = 0.; vec3 c = uCol;
  if (uKind < .5){ a = (1. - smoothstep(.03, .07, abs(uv.x)))*(1. - smoothstep(.3, .5, abs(uv.y)))*.5; }
  else if (uKind < 1.5){ a = 1. - smoothstep(.25, .5, length(uv)); }
  else if (uKind < 2.5){ float r = vP*6.28 + uT*2.; vec2 q = mat2(cos(r), -sin(r), sin(r), cos(r))*uv; a = 1. - smoothstep(.3, .5, length(vec2(q.x*1.7, q.y*.8))*1.); c = mix(vec3(.35, .6, .15), vec3(.85, .5, .12), vC.x); }
  else if (uKind < 3.5){ a = (1. - smoothstep(.2, .5, length(uv)))*.35; }
  else if (uKind < 4.5){ float d = length(uv)*2.; a = exp(-d*d*5.)*(.55 + .45*sin(uT*3. + vC.x*40.)); }
  else { float r = vP*6.28 + uT*5.; vec2 q = mat2(cos(r), -sin(r), sin(r), cos(r))*uv; a = step(abs(q.x), .22)*step(abs(q.y), .4); c = hsv(vC.x); }
  gl_FragColor = vec4(c, a*vA*uOp); if (gl_FragColor.a < .01) discard; }`;
let CUACA = null;
function cuacaSiapkan(){ CUACA = {g:new THREE.Group(), m:{}}; scene.add(CUACA.g); let sd = 11; const acak = () => { sd = (sd*1664525 + 1013904223) >>> 0; return sd/4294967296; };
  for (const jn in PART){ const D = PART[jn], arr = new Float32Array(D.n*4); for (let i = 0; i < arr.length; i++) arr[i] = acak(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(D.n*3), 3)); geo.setAttribute('aS', new THREE.BufferAttribute(arr, 4));
    const mat = new THREE.ShaderMaterial({vertexShader:PART_VS, fragmentShader:PART_FS, transparent:true, depthWrite:false, blending:D.kind === 4 ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms:{uT:{value:0}, uInt:{value:0}, uWind:{value:0}, uSize:{value:D.size}, uSpeed:{value:D.speed}, uSway:{value:D.sway}, uPx:{value:500}, uCam:{value:new THREE.Vector3()}, uBox:{value:new THREE.Vector3(...D.box)}, uKind:{value:D.kind}, uCol:{value:new THREE.Vector3(...D.warna)}, uOp:{value:1}}});
    const pt = new THREE.Points(geo, mat); pt.frustumCulled = false; pt.visible = false; CUACA.g.add(pt); CUACA.m[jn] = pt; } }
function cuacaPada(t){ const K = FILM.P.CUACA || [], out = {};
  for (const jn of CUACA_JENIS){ let prev = {n:0, a:0}, cur = prev; for (const k of K.filter(k => k.jenis === jn).sort((a, b) => a.t - b.t)){ if (k.t > t) break; const end = {n:k.nilai ?? 1, a:k.angin || 0}; const u = k.dur > 0 ? Math.min(1, Math.max(0, (t - k.t)/k.dur)) : 1, e = u*u*(3 - 2*u);
      cur = {n:prev.n + (end.n - prev.n)*e, a:prev.a + (end.a - prev.a)*e}; if (u < 1) break; prev = end; cur = end; } out[jn] = cur; }
  return out; }
function filmCuaca(t){
  if (!CUACA) cuacaSiapkan(); const S = cuacaPada(t), px = renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)), a = SEK.api;
  for (const jn in PART){ const pt = CUACA.m[jn], s = S[jn], u = pt.material.uniforms; pt.visible = s.n > .004; if (!pt.visible) continue; u.uT.value = t; u.uInt.value = s.n; u.uWind.value = s.a*PART[jn].wind; u.uPx.value = px; u.uCam.value.copy(camera.position); }
  const kb = S.kabut.n; if (scene.fog){ scene.fog.near = 420 + (6 - 420)*Math.min(1, kb); scene.fog.far = 900 + (75 - 900)*Math.min(1, kb); if (kb > .004){ const k = Math.min(1, kb)*.75, c = new THREE.Color('#cdd5da'); scene.fog.color.lerp(c, k); scene.background.lerp(c, k); } }
  const pn = S.petir.n; if (pn > .004){ const per = 3.2/(.4 + pn), h = x => { const s = Math.sin(x*127.1 + 311.7)*43758.5453; return s - Math.floor(s); }; let f = 0, k0 = Math.floor(t/per);
    for (let k = k0 - 1; k <= k0; k++){ if (h(k + 7) > .35 + pn*.4) continue; const te = k*per + h(k)*per*.8, d = t - te; if (d >= 0) f += Math.exp(-d*13) + .6*(d > .13 ? Math.exp(-(d - .13)*13) : 0); }
    f = Math.min(1.5, f); a.hemi.intensity += f*2.2; scene.background.lerp(new THREE.Color('#ffffff'), Math.min(1, f*.45)); }
}

// ---------- efek kamera (kunci waktu P.LENSA): guncangan, napas, miring, zoom + vinyet, bar sinema, grain, warna ----------
const KFX0 = {goyang:0, napas:0, miring:0, zoom:1, vinyet:0, bar:0, grain:0, saturasi:1, kontras:1, sepia:0, blur:0}, KFX_KEYS = Object.keys(KFX0);
function lensaPada(t){ const K = (FILM.P.LENSA || []).slice().sort((a, b) => a.t - b.t); let prev = {...KFX0}, cur = prev;
  for (const k of K){ if (k.t > t) break; const end = {...prev}; for (const q of KFX_KEYS) if (k[q] != null) end[q] = k[q];
    const u = k.dur > 0 ? Math.min(1, Math.max(0, (t - k.t)/k.dur)) : 1, e = u*u*(3 - 2*u); cur = {}; for (const q of KFX_KEYS) cur[q] = prev[q] + (end[q] - prev[q])*e; if (u < 1) break; prev = end; cur = end; }
  return cur; }
function lensaCss(s){ const f = []; if (Math.abs(s.saturasi - 1) > .01) f.push('saturate(' + s.saturasi.toFixed(2) + ')'); if (Math.abs(s.kontras - 1) > .01) f.push('contrast(' + s.kontras.toFixed(2) + ')'); if (s.sepia > .01) f.push('sepia(' + s.sepia.toFixed(2) + ')'); if (s.blur > .05) f.push('blur(' + s.blur.toFixed(1) + 'px)'); return f.join(' ') || 'none'; }
function filmLensa(t){
  const s = lensaPada(t), S = FILM.S, r = Math.PI/180, n = (f, o) => Math.sin(t*f + o);
  if (s.goyang > .004){ const a = s.goyang; camera.translateX((n(37, 1) + n(23, 2.1))*.5*.06*a*S); camera.translateY((n(41, .3) + n(29, 4))*.5*.06*a*S); camera.rotateZ((n(31, 5) + n(19, 1.4))*.5*.012*a); camera.rotateX(n(43, 2)*.006*a); camera.rotateY(n(27, 3)*.006*a); }
  if (s.napas > .004){ const a = s.napas; camera.translateX((n(1.3, 0) + n(.7, 2))*.5*.025*a*S); camera.translateY((n(1.1, 1) + n(.6, 3))*.5*.02*a*S); camera.rotateZ(n(.9, 2)*.004*a); camera.rotateY(n(.8, 0)*.006*a); camera.rotateX(n(1, 4)*.004*a); }
  if (Math.abs(s.miring) > .05) camera.rotateZ(s.miring*r);
  if (Math.abs(s.zoom - 1) > .004){ camera.fov = Math.min(120, Math.max(5, camera.fov*s.zoom)); camera.updateProjectionMatrix(); }
}

// ---------- fokus kamera: latar (dan latar depan) kabur saat shot dekat, subjek tajam. P.FOKUS = {aktif, kuat, jarak} ----------
let DOF = null;
const _fv = new THREE.Vector3();
// titik fokus = kepala tokoh yang tampak di layar: pembicara didahulukan, lalu yang paling dekat & paling tengah
function titikFokus(){ camera.updateMatrixWorld(); let best = null, bs = 1e9;
  people.forEach(p => { if (!p || !p.visible || p.userData.def?.ghost) return; const J = p.userData.J; if (!J) return; J.head.getWorldPosition(_fv); _fv.y += .12*(FILM.S || 1.6);
    _fv.applyMatrix4(camera.matrixWorldInverse); const z = -_fv.z; if (z < camera.near) return; _fv.applyMatrix4(camera.projectionMatrix);
    if (Math.abs(_fv.x) > 1.05 || Math.abs(_fv.y) > 1.1) return; const sc = z*(1 + .8*Math.abs(_fv.x))*(p.userData.bicara ? .6 : 1); if (sc < bs){ bs = sc; best = z; } });
  return best; }
function renderSinema(){
  const O = FILM.P.FOKUS || {}, S = FILM.S || 1.6, fd = titikFokus(), jauh = O.jarak ?? 4.5;
  if (!(fd > 0)){ renderer.render(scene, camera); return; }
  const kuat = (O.aktif === false || window.__fokus === false) ? 0 : Math.max(0, Math.min(1, (jauh - fd/S)/2.5))*(O.kuat ?? 1);
  if (kuat < .04){ renderer.render(scene, camera); return; }
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), w = sz.x, h = sz.y;
  if (!DOF || DOF.w !== w || DOF.h !== h){
    if (DOF){ DOF.c.dispose(); DOF.d.dispose(); }
    const c = renderer.capabilities.isWebGL2 ? new THREE.WebGLMultisampleRenderTarget(w, h) : new THREE.WebGLRenderTarget(w, h); c.texture.encoding = renderer.outputEncoding;
    const d = new THREE.WebGLRenderTarget(Math.ceil(w/2), Math.ceil(h/2)); d.depthTexture = new THREE.DepthTexture(); d.depthTexture.type = THREE.UnsignedIntType;
    const m = new THREE.ShaderMaterial({uniforms:{tC:{value:c.texture}, tD:{value:d.depthTexture}, n:{value:.1}, f:{value:100}, fz:{value:5}, R:{value:6}, res:{value:new THREE.Vector2(w, h)}},
      vertexShader:'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader:`uniform sampler2D tC, tD; uniform float n, f, fz, R; uniform vec2 res; varying vec2 vU;
        float lin(vec2 u){ float z = texture2D(tD, u).x*2. - 1.; return 2.*n*f/(f + n - z*(f - n)); }
        float coc(float z){ float e = z > fz ? (z - fz)/fz : (fz - z)/z; return clamp((e - .35)*1.2, 0., 1.); }
        void main(){ float c0 = coc(lin(vU)), r = c0*R; vec4 acc = texture2D(tC, vU); float ws = 1.;
          if (r > .5){ for (int i = 1; i < 32; i++){ float fi = float(i), a = fi*2.39996, d = sqrt(fi/31.)*r; vec2 o = vec2(cos(a), sin(a))*d/res, u = vU + o;
              float cs = coc(lin(u))*R, wt = clamp(cs - d + 1., 0., 1.); acc += texture2D(tC, u)*wt; ws += wt; } }
          gl_FragColor = acc/ws; }`, depthTest:false, depthWrite:false});
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; const qs = new THREE.Scene(); qs.add(q);
    DOF = {w, h, c, d, m, qs, qc:new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), dm:new THREE.MeshBasicMaterial({colorWrite:false})};
  }
  const prev = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate;
  renderer.setRenderTarget(DOF.c); renderer.clear(); renderer.render(scene, camera);
  renderer.shadowMap.autoUpdate = false; scene.overrideMaterial = DOF.dm; renderer.setRenderTarget(DOF.d); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = au;
  const U = DOF.m.uniforms; U.n.value = camera.near; U.f.value = camera.far; U.fz.value = fd; U.R.value = kuat*(O.maks ?? 5)*h/720; U.res.value.set(w, h);
  renderer.setRenderTarget(prev); renderer.render(DOF.qs, DOF.qc);
}
// ---------- benda bebas di adegan (kotak, bola, silinder, kerucut) ----------
let BENDA = null;
function bendaTekstur(huruf, dasar){ const c = document.createElement('canvas'); c.width = 256; c.height = 256; const q = c.getContext('2d'); q.fillStyle = dasar; q.fillRect(0, 0, 256, 256);
  if (huruf){ q.save(); q.translate(128, 128); q.rotate(-Math.PI/2); q.fillStyle = '#3a1d0e'; q.font = 'bold 150px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(huruf, 0, 8); q.restore(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }
function bendaBentuk(b){ const [w, h, d] = b.ukuran; const S = FILM.S; let g;
  if (b.bentuk === 'pensil'){ const gr = new THREE.Group(), dasar = b.warna || '#d9a53a';
    const m1 = new THREE.MeshStandardMaterial({map:bendaTekstur(b.huruf || '', dasar), roughness:.6}), badan = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .8, 6), m1); badan.position.y = -.1; gr.add(badan);
    const ujung = new THREE.Mesh(new THREE.ConeGeometry(.5, .2, 6), new THREE.MeshStandardMaterial({color:'#e8c9a0', roughness:.7})); ujung.position.y = .4; gr.add(ujung);
    const ujung2 = new THREE.Mesh(new THREE.ConeGeometry(.17, .07, 6), new THREE.MeshStandardMaterial({color:'#3a3a42', roughness:.5})); ujung2.position.y = .465; gr.add(ujung2);
    const hapus = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .08, 6), new THREE.MeshStandardMaterial({color:'#c97b86', roughness:.8})); hapus.position.y = -.54; gr.add(hapus);
    gr.traverse(m => { if (m.isMesh){ m.castShadow = true; m.receiveShadow = true; } }); return gr; }
  if (b.bentuk === 'gorengan'){ const gr = new THREE.Group(); const k = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), new THREE.MeshStandardMaterial({color:b.warna || '#c9822b', roughness:.9})); k.scale.set(1, .55, .8); gr.add(k);
    const a = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), new THREE.MeshStandardMaterial({color:'#e4a64a', roughness:.9})); a.scale.set(.55, .3, .45); a.position.set(.1, .17, .05); gr.add(a);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .06, 18), new THREE.MeshStandardMaterial({color:'#f4efe4', roughness:.6})); p.position.y = -.28; p.scale.set(1.2, 1, 1.2); gr.add(p);
    gr.traverse(m => { if (m.isMesh){ m.castShadow = true; m.receiveShadow = true; } }); return gr; }
  if (b.bentuk === 'basket'){ const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'); q.fillStyle = b.warna || '#d8662a'; q.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 900; i++){ q.fillStyle = 'rgba(80,30,10,' + (Math.random()*.12) + ')'; q.fillRect(Math.random()*256, Math.random()*128, 2, 2); }
    q.strokeStyle = '#1e140f'; q.lineWidth = 4; q.beginPath(); q.moveTo(0, 64); q.lineTo(256, 64); q.stroke(); for (const x of [64, 192]){ q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 128); q.stroke(); }
    for (const x of [0, 128]){ q.beginPath(); q.ellipse(x + 64, 64, 46, 64, 0, 0, Math.PI*2); q.stroke(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const m = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16), new THREE.MeshStandardMaterial({map:t, roughness:.75})); m.castShadow = true; m.receiveShadow = true;
    const gr = new THREE.Group(); gr.add(m); return gr; }
  if (b.bentuk === 'bola') g = new THREE.SphereGeometry(.5, 20, 14); else if (b.bentuk === 'silinder') g = new THREE.CylinderGeometry(.5, .5, 1, 20); else if (b.bentuk === 'kerucut') g = new THREE.ConeGeometry(.5, 1, 20); else g = new THREE.BoxGeometry(1, 1, 1);
  const m = new THREE.Mesh(g, b.tanpaCahaya ? new THREE.MeshBasicMaterial({color:b.warna || '#c0702a'}) : new THREE.MeshStandardMaterial({color:b.warna || '#c0702a', roughness:.7})); m.castShadow = !b.tanpaCahaya; m.receiveShadow = !b.tanpaCahaya; return m; }
function filmBenda(t){
  if (!BENDA){ BENDA = {g:new THREE.Group(), m:{}}; scene.add(BENDA.g); }
  const S = FILM.S, daftar = FILM.P.BENDA || [], ada = new Set();
  const sc = (FILM.ADEGAN_WAKTU.find(a => t >= a[1] && t < a[2]) || FILM.ADEGAN_WAKTU[FILM.ADEGAN_WAKTU.length - 1]);
  daftar.forEach(b => { ada.add(b.id); let o = BENDA.m[b.id]; const kunci = [b.bentuk, !!b.tanpaCahaya, b.huruf || ''].join('|'); if (!o || o.kunci !== kunci){ if (o) BENDA.g.remove(o.mesh); o = BENDA.m[b.id] = {mesh:bendaBentuk(b), kunci}; BENDA.g.add(o.mesh); }
    const t1 = b.t1 == null ? 1e9 : b.t1, dalamAdegan = b.t0 >= sc[1] - 1e-6 && b.t0 < sc[2] + 1e-6, hidup = t >= b.t0 && t < t1 && t < sc[2] && t >= sc[1] && dalamAdegan; o.mesh.visible = hidup; if (!hidup) return;
    const [w, h, d] = b.ukuran; let px = b.pos[0], pz = b.pos[1], yc = b.yc, ryv = b.ry || 0, rxv = b.rx || 0, rzv = b.rz || 0;
    if (b.kf && b.kf.length){ const K = b.kf; let i = 0; while (i < K.length - 1 && t >= K[i + 1].t) i++; const A = K[i], B2 = K[Math.min(i + 1, K.length - 1)], u = B2.t > A.t ? Math.min(1, Math.max(0, (t - A.t)/(B2.t - A.t))) : 1, e = A.e === 's' ? u*u*(3 - 2*u) : u, L = (k, d0) => { const a = A[k] ?? d0, c = B2[k] ?? a; return a + (c - a)*e; };
      px = L('x', px); pz = L('z', pz); yc = L('yc', yc ?? 0); ryv = L('ry', ryv); rxv = L('rx', rxv); rzv = L('rz', rzv); }
    const y = b.yAbs != null ? b.yAbs : tanah(px, pz) + (b.y || 0); o.mesh.scale.set(w*S, h*S, d*S); o.mesh.position.set(px*S, (yc != null ? yc : y + h/2)*S, pz*S); o.mesh.rotation.order = 'YXZ'; o.mesh.rotation.set(rxv*Math.PI/180, ryv*Math.PI/180, rzv*Math.PI/180); if (o.mesh.material) o.mesh.material.color.set(b.warna || '#c0702a'); });
  for (const id in BENDA.m) if (!ada.has(id)){ BENDA.g.remove(BENDA.m[id].mesh); delete BENDA.m[id]; }
}
let _tAkhir = -1;
function hantuAsap(t){
  const H = FILM.P.HANTU, p = H && people[FILM.idx[H.id]];
  if (!H || !p){ if (ASAP) ASAP.visible = false; return; }
  if (!ASAP){ const N = 46, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N*3), 3));
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(210,235,255,.9)'); gr.addColorStop(1, 'rgba(210,235,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
    ASAP = new THREE.Points(g, new THREE.PointsMaterial({map:new THREE.CanvasTexture(c), size:.5, transparent:true, opacity:.5, depthWrite:false, sizeAttenuation:true, color:0xc9e6ff})); ASAP.frustumCulled = false; ASAP.userData.N = N; scene.add(ASAP); }
  ASAP.visible = p.visible && HANTU_K > .01; if (!ASAP.visible) return;
  const S = FILM.S, N = ASAP.userData.N, pos = ASAP.geometry.attributes.position, b = p.userData.base;
  for (let i = 0; i < N; i++){ const ph = (i*0.6180339) % 1, life = 2.6, u = ((t/life + ph) % 1), ang = i*2.399 + t*.25, r = (.28 + .35*u)*S*.5*(.4 + ((i*7)%5)/5);
    pos.setXYZ(i, b.x + Math.cos(ang)*r, b.y + (.25 + 1.7*u)*S*.62, b.z + Math.sin(ang)*r); }
  pos.needsUpdate = true; ASAP.material.opacity = .24*HANTU_K; ASAP.material.size = .2*S; }
function filmFrame(t, opsi){
  opsi = opsi || {};
  FREEZE = t;
  if (t < _tAkhir || t - _tAkhir > .25) people.forEach(p => { if (p){ p.userData.from = null; p.userData.snap = null; p.userData.lastPs = undefined; } });   // loncat waktu: tanpa peleburan gerak lama
  _tAkhir = t;
  filmTerapkan(t); hantuAsap(t); filmDengar(t); if (!opsi.tanpaKamera){ filmKamera(t); filmLensa(t); }
  people.forEach(p => { if (!p || !p.visible) return; { const WK = FILM.P.WAJAH, cid = CHARS[people.indexOf(p)].id, WC = WK && WK.char && WK.char[cid] || {}; window.__wk = WK ? {kedip:WC.kedip ?? WK.kedip ?? 1, dur:WK.dur ?? .13, lirik:WC.lirik ?? WK.lirik} : null; }
  { const AN = FILM.P.ANIM, kc = AN ? (AN.kecAll ?? 1)*((AN.kec || {})[CHARS[people.indexOf(p)].id] ?? 1) : 1; if (kc !== 1){ if (p.userData.filmT0 !== undefined) p.userData.filmT0 *= kc; animate(p, t*kc); } else animate(p, t); }
    { const KT = kurvaGrup(CHARS[people.indexOf(p)].id, t), ud = p.userData; if (ud._sc0 === undefined) ud._sc0 = p.scale.x; if (KT){ const S = FILM.S; p.position.x += (KT.px || 0)*S; p.position.y += (KT.py || 0)*S; p.position.z += (KT.pz || 0)*S; p.rotation.y += (KT.ry || 0)*Math.PI/180; p.scale.setScalar(ud._sc0*(KT.skala ?? 1)); } else if (p.scale.x !== ud._sc0) p.scale.setScalar(ud._sc0); } if (p.userData.kursiSek && p.userData.props?.kursi) p.userData.props.kursi.visible = false; if (p.userData.J.rok) rokUpdate(p.userData.J); });
  filmLook(t); { const KL = kurvaGrup('cahaya', t); if (KL && KL.eksposur) renderer.toneMappingExposure = Math.max(.05, renderer.toneMappingExposure + KL.eksposur); } filmCuaca(t); filmBenda(t);
  SEK.api.update(true);
  if (opsi.sebelum) opsi.sebelum();
  renderSinema();
}
// siapa mendengarkan siapa: tiap tokoh yang tidak bicara menyimak pembicara terdekat (maks 7 m); pembicara menatap pendengar terdekat
function filmDengar(t){
  const vis = people.filter(p => p && p.visible && !p.userData.def.ghost), spk = vis.filter(p => p.userData.bicara), R = 7*(FILM.S || 1.6);
  for (const p of vis){ const u = p.userData; u.dengar = null; u.lawan = null;
    const pool = u.bicara ? vis.filter(q => q !== p && !q.userData.bicara) : spk.filter(q => q !== p); let best = null, bd = R;
    for (const q of pool){ const d = p.position.distanceTo(q.position); if (d < bd){ bd = d; best = q; } }
    if (!best) continue;
    if (u.bicara){ let bs = .9; for (const q of pool){ if (p.position.distanceTo(q.position) > R*.7) continue;   // yang paling ada di depan pembicara (ikut arah hadap dari sutradara)
        let y = Math.atan2(q.position.x - p.position.x, q.position.z - p.position.z) - p.rotation.y; y = Math.abs(Math.atan2(Math.sin(y), Math.cos(y))); if (y < bs){ bs = y; u.lawan = q; } } }
    else u.dengar = {q:best, t0:best.userData.lineT0 ?? t, kat:KAT_EX[best.userData.expr] || ''};
  }
}
function filmSiapkan(w, h){
  if (!SEK.api){ CHARS.forEach((_, i) => build(i)); bangunSekolahDiSini(); }
  setSekolah(true); SEK.api.setAtap(null);
  if (w){ renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w/h; camera.updateProjectionMatrix(); }
  SEK.api.sun.shadow.mapSize.set(2048, 2048); if (SEK.api.sun.shadow.map){ SEK.api.sun.shadow.map.dispose(); SEK.api.sun.shadow.map = null; }
  controls.enabled = false;
  return {total:FILM.TOTAL, lines:FILM.LINES, cards:FILM.CARDS, adegan:FILM.ADEGAN_WAKTU};
}
