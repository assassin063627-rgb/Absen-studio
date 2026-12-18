// ===== Sistem baju berlapis untuk Arief (kain 3D berkulit/skinned, bukan gambar di badan) =====
// Satuan geometri: voxel (1 voxel = 0.1 unit dunia), koordinat akar tokoh. y relatif pinggul = "rel".
// Tiap pakaian = jaring kain (tabung superelips) yang berbobot ke tulang yang sama dengan tubuh, jadi ikut tertekuk.
// Lapisan: 1 dalaman/bawahan, 2 luaran, 3 mantel; 4 = aksesori. Jarak antarlapisan (cm) bisa diatur.
(function(){
const V = .1, OT = .13;
const CM = .18;                      // 1 cm = 0.18 voxel (tinggi tokoh ±31 voxel ≈ 1,7 m)
let S = null;                        // status

function tunggu(){ const p = window.__people && window.__people.find(x => x); if (!p || !p.userData.J){ requestAnimationFrame(tunggu); return; } mulai(p); }
tunggu();

function mulai(root){
  const J = root.userData.J, H = J.hipY ?? J.hips.position.y/V;
  const NAMA = ['hips','spine','head','shL','shR','elL','elR','wrL','wrR','hipL','hipR','kneeL','kneeR'];
  const IDX = {}; NAMA.forEach((n, i) => IDX[n] = i);
  const bones = NAMA.map(n => J[n]);
  const rest = o => { const p = new THREE.Vector3(); for (let q = o; q && q !== root; q = q.parent) p.add(q.position); return p; };   // posisi diam di koordinat akar (satuan dunia)
  const inv = bones.map(b => { const r = rest(b); return new THREE.Matrix4().makeTranslation(-r.x, -r.y, -r.z); });
  const skeleton = new THREE.Skeleton(bones, inv);
  const RP = {}; NAMA.forEach((n, i) => RP[n] = rest(bones[i]).multiplyScalar(1/V));
  const TW = RP.shL.x - 1.6, LX = RP.hipL.x, SH = RP.shL.y - H, EL = RP.elL.y - H, WR = RP.wrL.y - H, KN = RP.kneeL.y - H;   // rel pinggul

  // ---------- bahan ----------
  const ramp = new THREE.DataTexture(new Uint8Array([110,110,110,255, 180,180,180,255, 240,240,240,255]), 3, 1, THREE.RGBAFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.generateMipmaps = false; ramp.needsUpdate = true;
  const outMat = new THREE.MeshBasicMaterial({color:0x1e1b2a, side:THREE.BackSide, skinning:true});   // three r128: skinning harus dinyalakan di bahan
  const texC = {};
  function bumpTex(k){ if (texC[k]) return texC[k]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 64, 64);
    let s = 5; const r = () => (s = (s*16807) % 2147483647)/2147483647;
    if (k === 'denim'){ g.strokeStyle = '#989898'; g.lineWidth = 2; for (let i = -64; i < 128; i += 5){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); } }
    else if (k === 'katun'){ g.strokeStyle = '#909090'; g.lineWidth = 1; for (let i = 0; i < 64; i += 4){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } }
    else if (k === 'rajut'){ g.strokeStyle = '#9a9a9a'; g.lineWidth = 3; for (let i = 0; i < 64; i += 6){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); } }
    else if (k === 'wol'){ for (let i = 0; i < 900; i++){ const v = 120 + r()*22|0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r()*64, r()*64, 2, 2); } }
    else if (k === 'kulit'){ for (let i = 0; i < 160; i++){ const v = 112 + r()*30|0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(r()*64, r()*64, 2 + r()*3, 0, 6.3); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return texC[k] = t; }
  const FAB = {katun:{bump:'katun', bs:.12}, denim:{bump:'denim', bs:.18}, rajut:{bump:'rajut', bs:.2}, wol:{bump:'wol', bs:.1}, kulit:{bump:'kulit', bs:.15}, logam:{}, polos:{}};
  const matC = {};
  function mat(color, fab, dbl){ const key = color + '|' + fab + '|' + dbl; if (matC[key]) return matC[key];
    const f = FAB[fab || 'polos'] || {}, m = new THREE.MeshToonMaterial({color, gradientMap:ramp, side:dbl ? THREE.DoubleSide : THREE.FrontSide, skinning:true});
    if (f.bump){ m.bumpMap = bumpTex(f.bump); m.bumpScale = f.bs; }
    m.userData.fab = fab || 'polos'; return matC[key] = m; }

  // ---------- util geometri ----------
  const sp2 = (v, p) => Math.sign(v)*Math.pow(Math.abs(v), p);
  const lerp = (a, b, t) => a + (b - a)*t;
  const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a)/(b - a))); return u*u*(3 - 2*u); };
  function keysAt(K, y){ if (y >= K[0].y) return K[0]; const e = K[K.length - 1]; if (y <= e.y) return e;
    let i = 0; while (K[i + 1].y > y) i++; const A = K[i], B = K[i + 1], t = (A.y - y)/(A.y - B.y); const o = {y};
    for (const k of ['a','b','n','cx','cz']) o[k] = lerp(A[k] ?? 0, B[k] ?? 0, t); return o; }
  const norm = w => { const e = Object.entries(w).filter(([, v]) => v > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((a, [, v]) => a + v, 0) || 1; return e.map(([k, v]) => [IDX[k], v/s]); };
  const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = (a[k] || 0)*(1 - t); for (const k in b) o[k] = (o[k] || 0) + b[k]*t; return o; };

  // Tabung superelips. rows: [{y,a,b,cx,cz,n}] dari atas ke bawah. th: sudut (0 = depan +z, + ke +x). cut: {top(th), bot(th)} penjepit y.
  function tube(o){
    const K = o.rows.map(r => ({n:2.8, cx:0, cz:0, ...r})), inf = o.infl || 0, th0 = o.th ? o.th[0] : -Math.PI, th1 = o.th ? o.th[1] : Math.PI, full = !o.th;
    const nT = Math.max(6, Math.round((o.nT || 44)*(th1 - th0)/(2*Math.PI))), ys = [];
    const dy = o.dy || .55; for (let i = 0; i < K.length - 1; i++){ const n = Math.max(1, Math.ceil((K[i].y - K[i + 1].y)/dy)); for (let j = 0; j < n; j++) ys.push(lerp(K[i].y, K[i + 1].y, j/n)); } ys.push(K[K.length - 1].y);
    const pos = [], nor = [], uv = [], si = [], sw = [], idx = [], NR = ys.length, NC = nT + 1;
    for (let r = 0; r < NR; r++){
      const y0 = ys[r], k = keysAt(K, y0), k2 = keysAt(K, y0 - .3), k1 = keysAt(K, y0 + .3), slope = ((k1.a + k1.b) - (k2.a + k2.b))/2/.6;   // dr/dy
      for (let c = 0; c < NC; c++){
        const th = th0 + (th1 - th0)*c/nT, s = Math.sin(th), co = Math.cos(th), p = 2/k.n, A = k.a + inf, B = k.b + inf;
        const x = k.cx + A*sp2(s, p), z = k.cz + B*sp2(co, p);
        let y = y0; if (o.cut){ if (o.cut.top) y = Math.min(y, o.cut.top(th)); if (o.cut.bot) y = Math.max(y, o.cut.bot(th)); }
        let nx = sp2((x - k.cx)/A, k.n - 1)/A, nz = sp2((z - k.cz)/B, k.n - 1)/B;
        const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L; const ny = -slope*.8, NL = Math.hypot(nx, ny, nz);
        pos.push(x*V, (H + y)*V, z*V); nor.push(nx/NL, ny/NL, nz/NL); uv.push(c/nT*(o.uRep || 3), (H + y)*.18);
        const w = o.wf({y:y0, yc:y, x, z, th, r}); const e = norm(w); for (let q = 0; q < 4; q++){ si.push(e[q] ? e[q][0] : 0); sw.push(e[q] ? e[q][1] : 0); }
      } }
    for (let r = 0; r < NR - 1; r++) for (let c = 0; c < nT; c++){ const a = r*NC + c, b = a + 1, d = a + NC, e = d + 1; idx.push(a, d, b, b, d, e); }
    return build(pos, nor, uv, si, sw, idx);
  }
  function build(pos, nor, uv, si, sw, idx){ const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); return g; }
  // pita datar di permukaan (dasi, lapel): rows [{y, xc, hw, z}]
  function ribbon(rows, w, flip){ const pos = [], nor = [], uv = [], si = [], sw = [], idx = []; const e = norm(w);
    rows.forEach((r, i) => { for (const sd of [-1, 1]){ pos.push((r.xc + sd*r.hw)*V, (H + r.y)*V, (r.z + (sd*(r.tilt || 0)))*V); nor.push(0, 0, flip ? -1 : 1); uv.push(sd > 0 ? 1 : 0, i/4); for (let q = 0; q < 4; q++){ si.push(e[q] ? e[q][0] : 0); sw.push(e[q] ? e[q][1] : 0); } } });
    for (let i = 0; i < rows.length - 1; i++){ const a = i*2, b = a + 1, c = a + 2, d = a + 3; flip ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); } return build(pos, nor, uv, si, sw, idx); }
  // bentuk padat kaku (kancing, saku, pelat) lewat geometri THREE, dikalikan matriks, 1 tulang
  function solid(geo, bone, M){ const g = geo.clone(); g.applyMatrix4(M); g.applyMatrix4(new THREE.Matrix4().makeScale(V, V, V)); const n = g.attributes.position.count, si = [], sw = [];
    for (let i = 0; i < n; i++){ si.push(IDX[bone], 0, 0, 0); sw.push(1, 0, 0, 0); }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n*2), 2)); return g.index ? g : (g.setIndex([...Array(n).keys()]), g); }
  const mt = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, H + y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  function rbx(w, h, d, r){ r = Math.min(r, w/2 - .01, h/2 - .01, d/2 - .01); const m = 3, g = new THREE.BoxGeometry(w, h, d, 2*m + 1, 2*m + 1, 2*m + 1), p = g.attributes.position, hs = [w/2, h/2, d/2];
    for (let i = 0; i < p.count; i++){ const v = [p.getX(i), p.getY(i), p.getZ(i)], q = v.map((a, k) => Math.max(-(hs[k] - r), Math.min(hs[k] - r, a))), dv = v.map((a, k) => a - q[k]), L = Math.hypot(...dv) || 1;
      p.setXYZ(i, q[0] + dv[0]/L*r, q[1] + dv[1]/L*r, q[2] + dv[2]/L*r); }
    g.computeVertexNormals(); return g; }
  const geoC = {};
  const G = {
    box:(w, h, d, r = .25) => { const k = ['b', w, h, d, r].join(); return geoC[k] || (geoC[k] = rbx(w, h, d, r)); },
    sph:(r) => { const k = 's' + r; return geoC[k] || (geoC[k] = new THREE.SphereGeometry(r, 14, 10)); },
    cyl:(r, h) => { const k = ['c', r, h].join(); return geoC[k] || (geoC[k] = new THREE.CylinderGeometry(r, r, h, 14, 1)); },
  };
  // manik/tabung mengikuti lintasan 3D (voxel, rel pinggul pada y)
  function bead(pts, rad, bone, closed){ const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], H + p[1], p[2])), !!closed), g = new THREE.TubeGeometry(cu, Math.max(8, pts.length*6), rad, 6, !!closed);
    g.applyMatrix4(new THREE.Matrix4().makeScale(V, V, V)); const n = g.attributes.position.count, si = [], sw = []; for (let i = 0; i < n; i++){ si.push(IDX[bone], 0, 0, 0); sw.push(1, 0, 0, 0); }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); return g; }

  // ---------- bobot tulang ----------
  const W = {
    torso: y => y > 3 ? {spine:1} : y > 0 ? mix({hips:1}, {spine:1}, sm(0, 3, y)) : {hips:1},
    arm: (s, y) => { const sh = 'sh' + s, el = 'el' + s, wr = 'wr' + s; let w = y > SH + .6 ? mix({[sh]:1}, {spine:1}, sm(SH + .6, SH + 1.5, y)) : {[sh]:1};
      if (y < EL + 1.1) w = mix(w, {[el]:1}, sm(EL + 1.1, EL - 1.1, y)); if (y < WR + 1.2) w = mix(w, {[wr]:1}, sm(WR + 1.2, WR - .5, y)); return w; },
    leg: (s, y) => { const hp = 'hip' + s, kn = 'knee' + s; return y < KN + 1.2 ? mix({[hp]:1}, {[kn]:1}, sm(KN + 1.3, KN - 1.3, y)) : {[hp]:1}; },
    // bagian bawah pinggang yang menggantung (mantel, tabard): sisi kiri/kanan ikut paha
    hang: (y, x, kuat) => { const t = sm(-.5, -6.5, y)*(kuat ?? .6), s = x > 0 ? 'L' : 'R', f = Math.min(1, Math.abs(x)/2.2); return y > 0 ? W.torso(y) : mix({hips:1}, {['hip' + s]:1}, t*f); },
  };

  // ---------- ukuran tubuh dasar (rel pinggul) ----------
  const body = { a:4, b:2.5, armR:1.55, thighA:1.8, thighB:1.9, shinA:1.7, shinB:1.8 };
  const torsoKeys = (add, ...bawah) => [
    {y:10.1, a:1.85 + add*.3, b:1.8 + add*.3, n:2.4}, {y:9.55, a:3.1 + add*.8, b:2.35 + add*.7, n:2.6}, {y:8.8, a:body.a + add, b:body.b + add*.85, n:3.2},
    {y:2.4, a:body.a + add, b:body.b + add*.85, n:3.2}, ...bawah];
  const bwh = (add, y, ex = 0) => ({y, a:body.a + add + ex, b:body.b + add*.85 + ex*.8, n:3.2});

  // ---------- perakit set ----------
  const GRUP = new THREE.Group(); GRUP.name = 'Pakaian'; root.add(GRUP);
  const lapisanMesh = {1:[], 2:[], 3:[], 4:[]};
  let SET = null, gapCm = 1;
  const offs = (T = [.2, .3, .45]) => { const g = gapCm*CM, o = [0]; let s = 0; for (let l = 1; l <= 3; l++){ s += g + (l > 1 ? T[l - 2] : 0); o.push(s); } return o; };

  function pasang(geo, m, lap, nama, opts = {}){
    const mesh = new THREE.SkinnedMesh(geo, m); mesh.name = nama; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.lapisan = lap;
    GRUP.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(skeleton, new THREE.Matrix4());
    lapisanMesh[lap].push(mesh);
    if (opts.outline !== false){ const hg = geo.clone(), p = hg.attributes.position, n = hg.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*OT*V, p.getY(i) + n.getY(i)*OT*V, p.getZ(i) + n.getZ(i)*OT*V);
      const h = new THREE.SkinnedMesh(hg, outMat); h.name = nama + '_garis'; h.userData.garis = true; h.frustumCulled = false; GRUP.add(h); h.updateMatrixWorld(true); h.bind(skeleton, new THREE.Matrix4()); lapisanMesh[lap].push(h); }
    return mesh; }
  function kosongkan(){ for (const l in lapisanMesh){ lapisanMesh[l].forEach(m => { GRUP.remove(m); m.geometry.dispose(); }); lapisanMesh[l] = []; } }

  // tubuh polos dikecilkan di bawah pakaian supaya sudut kotaknya tidak menembus kain (dipulihkan saat baju dilepas)
  const kulit = [];
  (function(){ const tinggi = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.getSize(new THREE.Vector3()); };
    root.traverse(m => { if (!m.isMesh || m.name === 'outline' || m.parent === GRUP) return; const pn = m.parent.name || '', sz = tinggi(m), j = pn.replace(/_[LR]$/, '');
      let k = null; if (pn === 'spine' && sz.x > .6) k = 'torso'; else if (j === 'hip') k = 'paha'; else if (j === 'knee' && sz.y > .3) k = 'betis'; else if (j === 'shoulder') k = sz.y > .27 ? 'bahu' : 'lenganAtas'; else if (j === 'elbow') k = 'lenganBawah';
      if (k) kulit.push({m, k, s:m.scale.clone()}); }); })();
  function kecilkan(daftar, f){ kulit.forEach(o => { const on = daftar.includes(o.k); o.m.scale.set(o.s.x*(on ? f : 1), o.s.y, o.s.z*(on ? f : 1)); }); }
  // ===== definisi set =====
  const SETS = {};
  const L_ = (s) => s;   // pembantu pembacaan
  // pembantu bagian umum
  function lengan(ctx, o){   // o: {lap, warna, fab, y0 (atas), y1 (ujung), r0, r1, dbl}
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1, cx = sg*(TW + 1.6), off = ctx.off[o.lap];
      const rows = [{y:o.y0, a:o.r0*.78, b:o.r0*.82, cx:cx - sg*.15, n:2.4}, {y:o.y0 - 1.3, a:o.r0, b:o.r0 + .05, cx, n:2.7}, {y:EL + .5, a:o.r1 + .15, b:o.r1 + .2, cx, n:2.7}].filter(r => r.y > o.y1 + .4).concat([{y:o.y1, a:o.r1, b:o.r1 + .05, cx, n:2.7}]);
      ctx.add(tube({rows, infl:off, wf:q => W.arm(s, q.y), uRep:2}), mat(o.warna, o.fab), o.lap, (o.nama || 'lengan') + s); } }
  function kaki(ctx, o){   // o: {lap, warna, fab, y1, r (lebar bawah), top}
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1, cx = sg*LX, off = ctx.off[o.lap];
      ctx.add(tube({rows:[{y:-.4, a:body.thighA + .15, b:body.thighB + .15, cx, n:3}, {y:KN, a:body.thighA - .05, b:body.thighB - .05, cx, n:3}, {y:KN - 1.2, a:(o.rk ?? 1.75), b:(o.rk ?? 1.75) + .1, cx, n:3}, {y:o.y1, a:o.r, b:o.r + .1, cx, n:3}], infl:off, wf:q => W.leg(s, q.y), uRep:2}), mat(o.warna, o.fab), o.lap, (o.nama || 'kaki') + s); } }

  SETS.seragam = { tutup:['torso','paha','betis','bahu'], nama:'1. Seragam sekolah', info:'Kemeja putih + dasi + ikat pinggang + celana abu-abu', T:[.12, .2, .3], build(c){
    const o = c.off, putih = 0xfbfbf8, abu = 0x868a93, hitam = 0x26262d;
    // lapis 1: kemeja (dimasukkan ke celana) & celana
    c.add(tube({rows:torsoKeys(o[1], bwh(o[1], .8)), infl:0, wf:q => W.torso(q.y), uRep:3}), mat(putih, 'katun'), 1, 'kemeja');
    lengan(c, {lap:1, warna:putih, fab:'katun', y0:SH + .85, y1:SH - 3.1, r0:1.7, r1:1.65, nama:'lengan'});
    // kerah: ban leher + dua sayap
    c.add(tube({rows:[{y:10.55, a:1.95 + o[1], b:1.95 + o[1], n:2.4}, {y:9.55, a:2.15 + o[1], b:2.1 + o[1], n:2.4}], th:[.5, 2*Math.PI - .5], wf:q => ({spine:1}), uRep:2}), mat(putih, 'katun', true), 1, 'kerahBan');
    for (const sg of [1, -1]) c.add(solid(G.box(2.5, 1.4, .5, .25), 'spine', mt(sg*1.45, 9.2, body.b + o[1] + .6, .15, 0, -sg*.5)), mat(putih, 'katun'), 1, 'kerah' + (sg > 0 ? 'L' : 'R'));
    // lajur kancing + kancing
    c.add(solid(G.box(.95, 7.6, .3, .12), 'spine', mt(0, 5.2, body.b*.95 + o[1] + .28)), mat(0xeeeeea, 'katun'), 1, 'lajurKancing');
    for (let i = 0; i < 5; i++) c.add(solid(G.sph(.26), 'spine', mt(0, 8.4 - i*1.55, body.b*.95 + o[1] + .5)), mat(0xdcdcd8), 1, 'kancing' + i);
    // saku dada + lencana + papan nama
    c.add(solid(G.box(2.3, 2.4, .3, .15), 'spine', mt(2.2, 6.0, body.b*.95 + o[1] + .22)), mat(0xf1f1ee, 'katun'), 1, 'saku');
    c.add(solid(G.box(1.1, 1.3, .25, .2), 'spine', mt(2.2, 6.2, body.b*.95 + o[1] + .5)), mat(0xd9a42b), 4, 'lencana');
    c.add(solid(G.box(2.4, .7, .22, .1), 'spine', mt(-2.2, 7.1, body.b*.95 + o[1] + .22)), mat(0x1f2a44), 4, 'papanNama');
    // celana (ujung kemeja di bawah pinggang celana)
    const op = o[1] + .3;
    c.add(tube({rows:[{y:2.9, a:body.a + op, b:body.b + op*.9, n:3.2}, {y:.5, a:body.a + op + .1, b:body.b + op*.9, n:3.2}, {y:-1.5, a:body.a + op + .15, b:body.b + op*.9, n:3.2}], wf:q => W.torso(q.y), uRep:3}), mat(abu, 'wol'), 1, 'celanaPinggul');
    kaki(c, {lap:1, warna:abu, fab:'wol', y1:-11.0, r:1.95, nama:'celana'});
    // ikat pinggang
    c.add(tube({rows:[{y:2.6, a:body.a + op + .22, b:body.b + op*.9 + .22, n:3.2}, {y:1.5, a:body.a + op + .22, b:body.b + op*.9 + .22, n:3.2}], wf:q => W.torso(q.y), uRep:3}), mat(hitam, 'kulit'), 4, 'ikatPinggang');
    c.add(solid(G.box(1.5, 1.05, .35, .12), 'spine', mt(0, 2.05, body.b + op*.9 + .55)), mat(0xc5c9d1), 4, 'gesper');
    // dasi (di atas kemeja)
    const zd = body.b*.95 + o[1] + .75;
    c.add(ribbon([{y:8.3, xc:0, hw:.55, z:zd}, {y:7.6, xc:0, hw:.85, z:zd + .05}, {y:5.0, xc:0, hw:.95, z:zd + .08}, {y:3.7, xc:0, hw:.5, z:zd + .08}], {spine:1}), mat(0x767a83, 'katun', true), 4, 'dasi');
    c.add(solid(G.box(1.5, 1.1, .7, .3), 'spine', mt(0, 8.75, zd + .1)), mat(0x767a83, 'katun'), 4, 'dasiSimpul');
  }};

  SETS.varsity = { tutup:['torso','paha','betis','bahu','lenganAtas','lenganBawah'], nama:'3. Jaket varsity', info:'Kaus putih + jaket varsity (kerah rib, lengan krem) + jins', T:[.12, .2, .3], build(c){
    const o = c.off, navy = 0x1f2f66, krem = 0xf3efe2, merah = 0xc23b3b;
    // lapis 1: kaus dalam + jins
    c.add(tube({rows:torsoKeys(o[1], bwh(o[1], .8)), wf:q => W.torso(q.y), uRep:3}), mat(0xfbfbf8, 'rajut'), 1, 'kaus');
    lengan(c, {lap:1, warna:0xfbfbf8, fab:'rajut', y0:SH + .85, y1:SH - 2.6, r0:1.7, r1:1.65, nama:'lenganKaus'});
    c.add(tube({rows:[{y:10.2, a:2.0 + o[1], b:1.95 + o[1], n:2.4}, {y:9.55, a:2.3 + o[1], b:2.2 + o[1], n:2.4}], wf:q => ({spine:1}), uRep:2}), mat(0xeeeeea, 'rajut'), 1, 'kerahKaus');
    const op = o[1] + .3, jin = 0x5b78a8;
    c.add(tube({rows:[{y:2.7, a:body.a + op, b:body.b + op*.9, n:3.2}, {y:.5, a:body.a + op + .1, b:body.b + op*.9, n:3.2}, {y:-1.5, a:body.a + op + .15, b:body.b + op*.9, n:3.2}], wf:q => W.torso(q.y), uRep:3}), mat(jin, 'denim'), 1, 'jinsPinggul');
    kaki(c, {lap:1, warna:jin, fab:'denim', y1:-11.0, r:1.9, nama:'jins'});
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1; c.add(tube({rows:[{y:-10.3, a:1.9 + o[1] + .08, b:2.0 + o[1] + .08, cx:sg*LX, n:3}, {y:-11.05, a:1.9 + o[1] + .08, b:2.0 + o[1] + .08, cx:sg*LX, n:3}], wf:q => W.leg(s, q.y), infl:o[1]}), mat(0x6d89b8, 'denim'), 1, 'lipatanJins' + s); }
    c.add(solid(G.box(1.1, .8, .3, .12), 'hips', mt(0, 2.0, body.b + op*.9 + .25)), mat(0xc5c9d1), 1, 'kancingJins');
    // lapis 2: jaket (depan terbuka)
    const open = .24, th = [open, 2*Math.PI - open], rowsJ = torsoKeys(o[2], bwh(o[2], -.25, .1));
    rowsJ[0].y = 10.0; rowsJ[0].a = 2.1 + o[2]; rowsJ[0].b = 2.05 + o[2];
    c.add(tube({rows:rowsJ, th, wf:q => W.torso(q.y), uRep:3}), mat(navy, 'wol', true), 2, 'jaket');
    lengan(c, {lap:2, warna:krem, fab:'wol', y0:SH + .95, y1:WR + .9, r0:1.55, r1:1.5, nama:'lenganJaket', dbl:true});
    // rib: kerah, manset, pinggang
    c.add(tube({rows:[{y:10.9, a:2.15 + o[2], b:2.1 + o[2], n:2.4}, {y:9.7, a:2.5 + o[2], b:2.4 + o[2], n:2.4}], th, wf:q => ({spine:1}), uRep:6}), mat(navy, 'rajut', true), 2, 'kerahRib');
    c.add(tube({rows:[{y:10.55, a:2.2 + o[2] + .02, b:2.15 + o[2] + .02, n:2.4}, {y:10.25, a:2.25 + o[2] + .02, b:2.2 + o[2] + .02, n:2.4}], th, wf:q => ({spine:1}), uRep:6}), mat(0xeeeeee, 'rajut', true), 2, 'kerahGaris');
    c.add(tube({rows:[{y:-.15, a:body.a + o[2] + .32, b:body.b + o[2]*.85 + .32, n:3.2}, {y:-1.3, a:body.a + o[2] + .32, b:body.b + o[2]*.85 + .32, n:3.2}], th, wf:q => W.torso(q.y), uRep:8}), mat(navy, 'rajut', true), 2, 'pinggangRib');
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1;
      c.add(tube({rows:[{y:WR + 1.5, a:1.7 + o[2] + .1, b:1.75 + o[2] + .1, cx:sg*(TW + 1.6), n:2.7}, {y:WR + .1, a:1.7 + o[2] + .1, b:1.75 + o[2] + .1, cx:sg*(TW + 1.6), n:2.7}], wf:q => W.arm(s, q.y), uRep:5}), mat(navy, 'rajut'), 2, 'mansetRib' + s);
      c.add(tube({rows:[{y:WR + .85, a:1.7 + o[2] + .13, b:1.75 + o[2] + .13, cx:sg*(TW + 1.6), n:2.7}, {y:WR + .65, a:1.7 + o[2] + .13, b:1.75 + o[2] + .13, cx:sg*(TW + 1.6), n:2.7}], wf:q => W.arm(s, q.y), uRep:5}), mat(merah, 'rajut'), 2, 'mansetGaris' + s); }
    // kancing jepret di tepi kanan jaket
    const sp = (t, y) => { const A = body.a + o[2], B = body.b + o[2]*.85; return [A*sp2(Math.sin(t), 2/3.2), B*sp2(Math.cos(t), 2/3.2)]; };
    for (let i = 0; i < 4; i++){ const [x, z] = sp(open + .02, 0); c.add(solid(G.sph(.34), 'spine', mt(x, 8.3 - i*2.1, z + .1)), mat(0xe2c25a), 2, 'jepret' + i); }
    // huruf A di dada kiri-nya
    const zA = body.b + o[2]*.85 + .18, xA = 3.0;
    c.add(solid(G.box(1.0, 4.0, .3, .15), 'spine', mt(xA - .85, 6.2, zA, 0, 0, -.33)), mat(krem), 2, 'hurufA1');
    c.add(solid(G.box(1.0, 4.0, .3, .15), 'spine', mt(xA + .85, 6.2, zA, 0, 0, .33)), mat(krem), 2, 'hurufA2');
    c.add(solid(G.box(2.2, .8, .3, .12), 'spine', mt(xA, 5.55, zA + .02)), mat(krem), 2, 'hurufA3');
  }};

  SETS.dokter = { tutup:['torso','paha','betis','bahu','lenganAtas','lenganBawah'], nama:'13. Dokter', info:'Scrub hijau + jas lab putih panjang + stetoskop', T:[.12, .2, .3], build(c){
    const o = c.off, teal = 0x3aa89a, tealG = 0x2f8f84, putih = 0xf7f7f4;
    // lapis 1: celana scrub
    const op = o[1];
    c.add(tube({rows:[{y:2.7, a:body.a + op, b:body.b + op*.9, n:3.2}, {y:.5, a:body.a + op + .1, b:body.b + op*.9, n:3.2}, {y:-1.5, a:body.a + op + .15, b:body.b + op*.9, n:3.2}], wf:q => W.torso(q.y), uRep:3}), mat(tealG, 'katun'), 1, 'celanaPinggul');
    kaki(c, {lap:1, warna:tealG, fab:'katun', y1:-11.0, r:1.95, nama:'celana'});
    // lapis 2: baju scrub (leher V, di luar celana)
    const o2 = o[2], cutV = th => { const a = Math.abs(th); return a < .95 ? 10.2 - (1 - a/.95)*3.4 : 99; };
    c.add(tube({rows:torsoKeys(o2, bwh(o2, -1.9, .3)), cut:{top:cutV}, wf:q => W.hang(q.y, q.x, .35), uRep:3}), mat(teal, 'katun', true), 2, 'scrubAtas');
    lengan(c, {lap:2, warna:teal, fab:'katun', y0:SH + .85, y1:SH - 2.9, r0:1.7, r1:1.7, nama:'lenganScrub'});
    const A2 = body.a + o2, B2 = body.b + o2*.85, vp = [];   // garis tepi V (manik)
    for (let i = 0; i <= 8; i++){ const th = (i/8)*.95, y = 10.2 - (1 - th/.95)*3.4, x = A2*sp2(Math.sin(th), 2/3.2)*1.0, z = B2*sp2(Math.cos(th), 2/3.2); vp.push([x, y, z + .05]); }
    c.add(bead(vp.slice().reverse().map(p => [-p[0], p[1], p[2]]).concat(vp.slice(1)), .22, 'spine'), mat(0x2a8277), 2, 'tepiV');
    c.add(solid(G.box(2.2, 2.2, .28, .12), 'spine', mt(2.6, 4.2, body.b + o2*.85 + .22)), mat(0x35998c, 'katun'), 2, 'sakuScrub');
    // lapis 3: jas lab (terbuka lebar, panjang)
    const o3 = o[3], open = .5, th = [open, 2*Math.PI - open], A3 = body.a + o3, B3 = body.b + o3*.85;
    const coatRows = [{y:10.2, a:2.0 + o3, b:2.0 + o3, n:2.4}, {y:9.55, a:3.3 + o3*.7, b:2.45 + o3*.7, n:2.6}, {y:8.8, a:A3, b:B3, n:3.2}, {y:2.4, a:A3 + .15, b:B3 + .1, n:3.2}, {y:-1.5, a:A3 + .5, b:B3 + .35, n:3.2}, {y:-7.2, a:A3 + 1.0, b:B3 + .6, n:3}];
    c.add(tube({rows:coatRows, th, wf:q => W.hang(q.y, q.x, .7), uRep:3, dy:.7}), mat(putih, 'katun', true), 3, 'jasLab');
    lengan(c, {lap:3, warna:putih, fab:'katun', y0:SH + 1.0, y1:WR + .7, r0:1.5, r1:1.5, nama:'lenganJas', dbl:true});
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1; c.add(tube({rows:[{y:WR + 1.5, a:1.8 + o3 + .08, b:1.85 + o3 + .08, cx:sg*(TW + 1.6), n:2.7}, {y:WR + .55, a:1.8 + o3 + .08, b:1.85 + o3 + .08, cx:sg*(TW + 1.6), n:2.7}], wf:q => W.arm(s, q.y), uRep:5}), mat(0xeaeae6, 'katun'), 3, 'mansetJas' + s); }
    c.add(tube({rows:[{y:10.9, a:2.15 + o3, b:2.15 + o3, n:2.4}, {y:9.55, a:2.55 + o3, b:2.5 + o3, n:2.4}], th:[.9, 2*Math.PI - .9], wf:q => ({spine:1}), uRep:3}), mat(putih, 'katun', true), 3, 'kerahJas');
    for (const sg of [1, -1]){ // lapel bertakik
      c.add(ribbon([{y:9.5, xc:sg*1.5, hw:.9, z:B3 + .1}, {y:8.2, xc:sg*2.3, hw:1.25, z:B3 + .22}, {y:6.4, xc:sg*2.6, hw:1.3, z:B3 + .26}, {y:5.0, xc:sg*2.35, hw:.95, z:B3 + .24}], {spine:1}, false), mat(0xefefeb, 'katun', true), 3, 'lapel' + (sg > 0 ? 'L' : 'R'));
      c.add(solid(G.box(2.6, 2.7, .35, .15), 'hips', mt(sg*2.85, -2.6, B3 + .5 + .1, 0, 0, 0)), mat(0xf0f0ec, 'katun'), 3, 'sakuJas' + (sg > 0 ? 'L' : 'R')); }
    c.add(solid(G.box(1.3, 1.9, .2, .1), 'spine', mt(3.1, 6.3, B3 + .4)), mat(0xffffff), 4, 'idCard');
    c.add(solid(G.box(1.0, .5, .22, .08), 'spine', mt(3.1, 6.85, B3 + .5)), mat(0x3a6fc4), 4, 'idPita');
    // stetoskop
    const zf = B3 + .55, st = [[-2.3, 9.3, 1.6], [-2.9, 8.2, zf], [-2.0, 6.0, zf + .1], [0, 4.6, zf + .2], [2.0, 6.0, zf + .1], [2.9, 8.2, zf], [2.3, 9.3, 1.6], [0, 10.3, -2.5], [-2.3, 9.3, 1.6]];
    c.add(bead(st, .24, 'spine', false), mat(0x30343b), 4, 'stetoskop');
    c.add(solid(G.cyl(.85, .45), 'spine', mt(.4, 3.7, zf + .4, Math.PI/2)), mat(0xc9ced6), 4, 'stetoskopDada');
  }};

  SETS.ksatria = { tutup:['torso','paha','betis','bahu','lenganAtas','lenganBawah'], nama:'8. Ksatria', info:'Tunik putih-biru + jubah + pelindung bahu + sarung tangan + bot', T:[.12, .2, .3], build(c){
    const o = c.off, navy = 0x2a3550, hitam = 0x24272f, putih = 0xf4f2ec, biru = 0x2a63c9, coklat = 0x6b4a2e, logam = 0x8d98a8, emas = 0xd4af37;
    // lapis 1: baju dalam lengan panjang, celana, bot
    c.add(tube({rows:torsoKeys(o[1], bwh(o[1], .8)), wf:q => W.torso(q.y), uRep:3}), mat(navy, 'wol'), 1, 'bajuDalam');
    lengan(c, {lap:1, warna:navy, fab:'wol', y0:SH + .85, y1:WR + .4, r0:1.7, r1:1.65, nama:'lenganDalam'});
    const op = o[1] + .25;
    c.add(tube({rows:[{y:2.9, a:body.a + op, b:body.b + op*.9, n:3.2}, {y:.5, a:body.a + op + .1, b:body.b + op*.9, n:3.2}, {y:-1.5, a:body.a + op + .15, b:body.b + op*.9, n:3.2}], wf:q => W.torso(q.y), uRep:3}), mat(hitam, 'wol'), 1, 'celanaPinggul');
    kaki(c, {lap:1, warna:hitam, fab:'wol', y1:-8.4, r:1.9, nama:'celana'});
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1, cx = sg*LX, off = o[2] + .15;
      c.add(tube({rows:[{y:-7.6, a:2.0, b:2.1, cx, n:3}, {y:-8.2, a:2.0, b:2.1, cx, n:3}, {y:-11.35, a:2.0, b:2.2, cx, n:3}], infl:o[1] + .45, wf:q => W.leg(s, q.y), uRep:3}), mat(0x5a3b26, 'kulit'), 2, 'bot' + s);
      c.add(tube({rows:[{y:-7.6, a:2.0, b:2.1, cx, n:3}, {y:-8.0, a:2.0, b:2.1, cx, n:3}], infl:o[1] + .6, wf:q => W.leg(s, q.y), uRep:3}), mat(0x7a5434, 'kulit'), 2, 'botKerah' + s);
      c.add(solid(G.box(3.9, 2.1, 5.9, .6), 'knee' + s, mt(sg*LX, KN - 6.1 + .55, .65)), mat(0x5a3b26, 'kulit'), 2, 'botKaki' + s);
      c.add(solid(G.box(2.5, 3.3, .9, .35), 'knee' + s, mt(sg*LX, KN - 3.6, 2.6)), mat(logam), 2, 'pelindungBetis' + s);
      c.add(solid(G.sph(1.15), 'knee' + s, mt(sg*LX, KN + .4, 2.3, 0, 0, 0, 1, .8, .8)), mat(logam), 2, 'tempurungLutut' + s); }
    // lapis 2: tabard (panel depan & belakang, sisi terbuka)
    const o2 = o[2], A2 = body.a + o2, B2 = body.b + o2*.85, tab = [{y:10.0, a:2.2 + o2, b:2.1 + o2, n:2.4}, {y:9.5, a:3.2 + o2*.7, b:2.4 + o2*.7, n:2.6}, {y:8.8, a:A2, b:B2, n:3.2}, {y:2.4, a:A2 + .1, b:B2 + .05, n:3.2}, {y:-1.5, a:A2 + .35, b:B2 + .25, n:3.2}, {y:-5.2, a:A2 + .7, b:B2 + .45, n:3}];
    for (const [nm, c0] of [['Depan', 0], ['Belakang', Math.PI]]){
      c.add(tube({rows:tab, th:[c0 - .85, c0 + .85], wf:q => W.hang(q.y, q.x, .6), uRep:2, dy:.7}), mat(putih, 'katun', true), 2, 'tabard' + nm);
      c.add(tube({rows:tab, th:[c0 - .32, c0 + .32], infl:.06, wf:q => W.hang(q.y, q.x, .6), uRep:1, dy:.7}), mat(biru, 'katun', true), 2, 'tabardJalur' + nm); }
    // lambang perisai di dada
    c.add(solid(G.box(2.4, 2.8, .3, .35), 'spine', mt(0, 6.8, B2 + .3, 0, 0, 0, 1, 1, 1)), mat(0x2a4a8a), 4, 'perisai');
    c.add(solid(G.box(.7, 1.9, .25, .1), 'spine', mt(0, 6.8, B2 + .55)), mat(emas), 4, 'perisaiEmas');
    c.add(solid(G.box(1.7, .6, .25, .1), 'spine', mt(0, 7.2, B2 + .56)), mat(emas), 4, 'perisaiEmas2');
    // lapis 3: ikat pinggang, tali selempang, pelindung bahu, sarung tangan, jubah
    const o3 = o[3];
    c.add(tube({rows:[{y:1.6, a:A2 + .4 + o3*.3, b:B2 + .4 + o3*.3, n:3.2}, {y:.5, a:A2 + .55 + o3*.3, b:B2 + .5 + o3*.3, n:3.2}], wf:q => W.torso(q.y), uRep:3}), mat(coklat, 'kulit'), 4, 'ikatPinggang');
    c.add(solid(G.box(1.8, 1.3, .35, .15), 'hips', mt(0, 1.05, B2 + .9)), mat(emas), 4, 'gesper');
    const P = (t, y) => [ (A2 + .3)*sp2(Math.sin(t), 2/3.2), y, (B2 + .3)*sp2(Math.cos(t), 2/3.2) ];
    c.add(bead([P(.95, 9.0), P(.5, 7.2), P(0, 5.3), P(-.5, 3.5), P(-.95, 1.7)], .34, 'spine'), mat(coklat, 'kulit'), 4, 'selempangDepan');
    c.add(bead([P(Math.PI - .95, 9.0), P(Math.PI - .5, 7.2), P(Math.PI, 5.3), P(Math.PI + .5, 3.5), P(Math.PI + .95, 1.7)], .34, 'spine'), mat(coklat, 'kulit'), 4, 'selempangBelakang');
    for (const s of ['L', 'R']){ const sg = s === 'L' ? 1 : -1;
      c.add(solid(G.sph(2.6), 'sh' + s, mt(sg*(TW + 1.7), SH + .7, 0, 0, 0, 0, 1.05, .5, 1.05)), mat(logam, 'logam'), 4, 'bahu' + s);
      c.add(solid(G.sph(2.9), 'sh' + s, mt(sg*(TW + 2.0), SH - .3, 0, 0, 0, sg*.12, .85, .35, 1.0)), mat(0x7a8696, 'logam'), 4, 'bahu2' + s);
      c.add(solid(G.sph(.32), 'sh' + s, mt(sg*(TW + 2.2), SH + 1.2, 1.7)), mat(emas), 4, 'pakuBahu' + s);
      // sarung tangan: pelindung lengan bawah + telapak sebagai satu kesatuan
      c.add(tube({rows:[{y:EL + 1.0, a:1.55, b:1.6, cx:sg*(TW + 1.6), n:2.7}, {y:WR - .2, a:1.5, b:1.55, cx:sg*(TW + 1.6), n:2.7}], infl:o[2] - .1, wf:q => W.arm(s, q.y), uRep:2}), mat(0x2b2420, 'kulit'), 4, 'pelindungLengan' + s);
      c.add(solid(G.box(2.5, 4.2, 3.1, .55), 'wr' + s, mt(sg*(TW + 1.6), WR - 1.7, .15)), mat(0x2b2420, 'kulit'), 4, 'sarungTangan' + s);
      c.add(solid(G.box(2.7, .6, 3.3, .2), 'wr' + s, mt(sg*(TW + 1.6), WR - .1, .15)), mat(coklat, 'kulit'), 4, 'sarungTanganManset' + s); }
    // jubah
    const ZB = -(B2 + .35), cape = [], NJ = 14, NI = 11;
    const pos = [], nor = [], uv = [], si = [], sw = [], idx = [];
    for (let r = 0; r <= NJ; r++){ const t = r/NJ, y = lerp(9.4, -6.4, t), half = lerp(3.9, 6.6, t), zb = ZB - 1.7*t*t - .4*t;
      for (let k = 0; k <= NI; k++){ const u = k/NI*2 - 1, x = u*half, z = zb + .5*Math.abs(u)*(1 + t) ; pos.push(x*V, (H + y)*V, z*V); nor.push(0, .08*t, -1); uv.push(k/NI*3, t*3);
        const e = norm(mix({spine:1}, {hips:1, spine:.5}, sm(1, -3.5, y))); for (let q = 0; q < 4; q++){ si.push(e[q] ? e[q][0] : 0); sw.push(e[q] ? e[q][1] : 0); } } }
    for (let r = 0; r < NJ; r++) for (let k = 0; k < NI; k++){ const a = r*(NI + 1) + k, b = a + 1, d = a + NI + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
    c.add(build(pos, nor, uv, si, sw, idx), mat(biru, 'katun', true), 3, 'jubah');
    for (const sg of [1, -1]) c.add(solid(G.box(1.5, 1.3, .6, .3), 'spine', mt(sg*3.2, 9.0, 1.9)), mat(emas), 4, 'pengaitJubah' + (sg > 0 ? 'L' : 'R'));
    c.add(bead([[-3.2, 9.0, 2.2], [-1.6, 8.2, 3.0], [0, 8.0, B2 + .8], [1.6, 8.2, 3.0], [3.2, 9.0, 2.2]], .22, 'spine'), mat(emas), 4, 'rantaiJubah');
  }};

  // ---------- terapkan set ----------
  function terapkan(id){
    kosongkan(); kecilkan([], 1); SET = id; if (!id || !SETS[id]) return;
    const def = SETS[id], ctx = { off:offs(def.T), add:(geo, m, lap, nama) => pasang(geo, m, lap, nama) };
    def.build(ctx); kecilkan(def.tutup || [], .8);
    for (const l of [1, 2, 3, 4]) lapisanMesh[l].forEach(m => m.visible = S.tampil[l]);
  }
  const restLokal = bones.map(b => b.position.clone());
  // ekspor GLB (pose diam/rangka, tanpa garis tepi); bahan toon diganti StandardMaterial agar terbaca di Godot
  function ekspor(){ return new Promise((res, rej) => {
    if (!THREE.GLTFExporter) return rej(new Error('GLTFExporter tidak dimuat'));
    const sembunyi = [], simpanMat = [], simpanUd = [], simpanB = bones.map(b => [b.position.clone(), b.quaternion.clone()]), tr = [root.position.clone(), root.quaternion.clone(), root.scale.clone()];
    const std = m => { if (m.isMeshStandardMaterial) return m; const f = m.userData && m.userData.fab, lg = f === 'logam', kl = f === 'kulit';
      const o = new THREE.MeshStandardMaterial({color:m.color ? m.color.clone() : 0xffffff, roughness:lg ? .35 : kl ? .6 : .92, metalness:lg ? .7 : 0, side:m.side, map:m.map || null, transparent:!!m.transparent, opacity:m.opacity ?? 1}); o.name = (f || 'kain'); return o; };
    root.traverse(o => { simpanUd.push([o, o.userData]); if (o.name === 'outline' || o.userData.garis){ if (o.visible){ o.visible = false; sembunyi.push(o); } }
      if (o.isMesh && o.material && !Array.isArray(o.material)){ simpanMat.push([o, o.material]); o.material = std(o.material); } });
    simpanUd.forEach(([o]) => o.userData = {});
    bones.forEach((b, i) => { b.position.copy(restLokal[i]); b.quaternion.identity(); });
    root.position.set(0, 0, 0); root.quaternion.identity(); root.scale.set(1, 1, 1); root.updateMatrixWorld(true);
    const pulih = () => { sembunyi.forEach(o => o.visible = true); simpanMat.forEach(([o, m]) => o.material = m); simpanUd.forEach(([o, u]) => o.userData = u); bones.forEach((b, i) => { b.position.copy(simpanB[i][0]); b.quaternion.copy(simpanB[i][1]); }); root.position.copy(tr[0]); root.quaternion.copy(tr[1]); root.scale.copy(tr[2]); };
    try { new THREE.GLTFExporter().parse(root, buf => { pulih(); res(buf); }, {binary:true, onlyVisible:true, truncateDrawRange:true}); } catch (e){ pulih(); rej(e); } }); }
  S = { J, root, SETS, ekspor, tampil:{1:true, 2:true, 3:true, 4:true}, terapkan, setGap:v => { gapCm = v; if (SET) terapkan(SET); }, gap:() => gapCm, aktif:() => SET, grup:GRUP, lapisanMesh,
    lapisan:(l, on) => { S.tampil[l] = on; lapisanMesh[l].forEach(m => m.visible = on); } };
  window.__baju = S;
  document.dispatchEvent(new Event('baju-siap'));
}
})();
