// ======================= STUDIO ABSEN: tampilan 3D, pemutaran, rekam =======================
const VP = {box:null, ov:null, ctx:null};
const GIZ = new THREE.Group();
const bersihTeks = s => String(s || '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
const WARNA_NAMA = '#ffe37f';

function siapkanViewport(){
  VP.box = $('#vpbox'); VP.ov = $('#ov'); VP.ctx = VP.ov.getContext('2d');
  VP.box.insertBefore(stage, VP.ov);
  stage.style.cssText = 'position:relative;width:640px;height:360px;flex:none';
  const fit = () => { if (window.__edLock) return; const bw = VP.box.clientWidth, bh = VP.box.clientHeight; let w = bw, h = bw*9/16; if (h > bh){ h = bh; w = bh*16/9; } w = Math.floor(w); h = Math.floor(h);
    stage.style.width = w + 'px'; stage.style.height = h + 'px'; const dpr = Math.min(devicePixelRatio, 2);
    VP.ov.style.left = stage.offsetLeft + 'px'; VP.ov.style.top = stage.offsetTop + 'px'; VP.ov.style.width = w + 'px'; VP.ov.style.height = h + 'px'; VP.ov.width = Math.round(w*dpr); VP.ov.height = Math.round(h*dpr); ED.kotor = true; };
  new ResizeObserver(fit).observe(VP.box); fit(); setTimeout(fit, 50);
  window.__edOn = true; filmSiapkan(); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  SEK.api.sun.shadow.mapSize.set(1024, 1024); if (SEK.api.sun.shadow.map){ SEK.api.sun.shadow.map.dispose(); SEK.api.sun.shadow.map = null; }
  controls.enabled = true; controls.enableDamping = false; controls.minDistance = .3; controls.maxDistance = 400; controls.maxPolarAngle = 3.1;
  controls.addEventListener('change', () => { if (!ED.play && !ED.rec && !ED.bebas){ ED.bebas = true; segarToolbar(); } ED.kotor = true; });
  scene.add(GIZ);
  const cv = renderer.domElement; let dn = null;
  cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 4){ dn = null; return; } dn = null; klikViewport(e); });
}
const RC = new THREE.Raycaster();
function sinar(e){ const r = renderer.domElement.getBoundingClientRect(); RC.setFromCamera(new THREE.Vector2(((e.clientX - r.left)/r.width)*2 - 1, -((e.clientY - r.top)/r.height)*2 + 1), camera); return RC; }
function hitTokoh(e){ const rc = sinar(e); let best = null; people.forEach((p, i) => { if (!p || !p.visible) return; const h = rc.intersectObject(p, true)[0]; if (h && (!best || h.distance < best.d)) best = {d:h.distance, id:CHARS[i].id}; }); return best && best.id; }
function hitTanah(e){ const rc = sinar(e), o = rc.ray.origin, d = rc.ray.direction; if (Math.abs(d.y) < 1e-4) return null; const k = (.12*SK - o.y)/d.y; if (k < 0 || k > 900) return null; const p = o.clone().addScaledVector(d, k); return [r2(p.x/SK), r2(p.z/SK)]; }
function klikViewport(e){
  if (ED.play || ED.rec) return;
  if (ED.mode === 'orbit'){ const id = hitTokoh(e); if (id){ ED.tokoh = id; ED.tab = 'tokoh'; ED.pilihEv = null; segar(); } return; }
  const xz = hitTanah(e); if (!xz){ toast('Klik pada tanah atau lantai.'); return; }
  if (ED.mode === 'benda'){ const B = P.BENDA[ED.benda]; if (B){ ubah(() => { B.pos = xz; }, true); } return; }
  if (ED.mode === 'ramai'){ const R = ED.ramai; if (R){ if (R.jenis === 'jalan' && ED.ramaiKlik === 1){ R.ujung = xz; ED.mode = 'orbit'; ED.ramaiKlik = 0; } else if (R.jenis === 'jalan'){ R.pusat = xz; ED.ramaiKlik = 1; } else { R.pusat = xz; ED.mode = 'orbit'; } segar(); } return; }
  if (ED.mode === 'tempat') tempatkanDi(xz); else if (ED.mode === 'jalur') titikJalur(xz);
}
function posisiTokoh(id, t){ const a = adegAt(t).id; let pos = null, ry = 0; for (const e of FILM.EV){ if (e.id !== id || e.t > t + 1e-6 || e.sc !== a) continue; if (e.o.pos){ pos = e.o.pos; } if (e.o.ry != null) ry = e.o.ry; if (e.o.jalan){ const J = e.o.jalan; const f = Math.min(1, Math.max(0, (t - J.t0)/(J.t1 - J.t0)))*J.L; let acc = 0; for (let k = 1; k < J.pts.length; k++){ const L = Math.hypot(J.pts[k][0] - J.pts[k-1][0], J.pts[k][1] - J.pts[k-1][1]); if (acc + L >= f || k === J.pts.length - 1){ const u = Math.min(1, (f - acc)/(L || 1)); pos = [J.pts[k-1][0] + (J.pts[k][0] - J.pts[k-1][0])*u, J.pts[k-1][1] + (J.pts[k][1] - J.pts[k-1][1])*u]; break; } acc += L; } } }
  return {pos, ry}; }
function tempatkanDi(xz){
  const id = ED.tokoh; let e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null;
  ubah(() => { if (e && e.id === id && !e.o.jalanSpec) e.o.pos = xz; else { e = {t:r3(Math.max(0, ED.t)), id, o:{pos:xz, sembunyi:false}, n:nomorBaru()}; P.EV.push(e); ED.pilihEv = P.EV.length - 1; } }, true);
  toast(nm(id) + ' ditempatkan di ' + xz.join(', ') + '.'); }
function titikJalur(xz){
  const id = ED.tokoh; let e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null;
  ubah(() => { if (e && e.id === id && e.o.jalanSpec) e.o.jalanSpec.pts.push(xz);
    else { const cur = posisiTokoh(id, Math.max(0, ED.t)); const mulai = cur.pos ? [r2(cur.pos[0]), r2(cur.pos[1])] : xz; e = {t:r3(Math.max(0, ED.t)), id, o:{jalanSpec:{pts:[mulai, xz], v:1.3, ryAkhir:Math.atan2(xz[0] - mulai[0], xz[1] - mulai[1]), gaya:'jalan'}}, n:nomorBaru()}; P.EV.push(e); ED.pilihEv = P.EV.length - 1; } }, true); }

// ---------- gizmo: cincin tokoh terpilih dan jalur jalan ----------
const gzMat = c => new THREE.MeshBasicMaterial({color:c, depthTest:false, transparent:true, opacity:.9});
function perbaruiGizmo(){
  while (GIZ.children.length){ const o = GIZ.children.pop(); o.geometry?.dispose(); o.material?.dispose?.(); }
  GIZ.visible = !ED.play && !ED.rec && !_rekam; if (!GIZ.visible) return;
  const p = people[IDX[ED.tokoh]];
  if (p && p.visible){ const r = new THREE.Mesh(new THREE.RingGeometry(.42*SK, .52*SK, 40), gzMat(0xe8431e)); r.rotation.x = -Math.PI/2; r.position.set(p.userData.base.x, p.userData.base.y + .03*SK, p.userData.base.z); r.renderOrder = 99; GIZ.add(r); }
  const e = ED.pilihEv != null ? P.EV[ED.pilihEv] : null;
  if (e && e.o.jalanSpec){ const pts = e.o.jalanSpec.pts, ys = pts.map(q => tanah(q[0], q[1]) + .12);
    const g = new THREE.BufferGeometry().setFromPoints(pts.map((q, i) => new THREE.Vector3(q[0]*SK, ys[i]*SK, q[1]*SK))); const ln = new THREE.Line(g, new THREE.LineBasicMaterial({color:0x1f9d6b, depthTest:false})); ln.renderOrder = 98; GIZ.add(ln);
    pts.forEach((q, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.12*SK, 10, 8), gzMat(i === 0 ? 0x1f6fe5 : i === pts.length - 1 ? 0xe8431e : 0x1f9d6b)); s.position.set(q[0]*SK, ys[i]*SK, q[1]*SK); s.renderOrder = 100; GIZ.add(s); }); }
}

// ---------- lapisan teks: subtitle, kartu, watermark, kredit (dipakai pratinjau dan rekaman) ----------
function gambarOverlay(c, W, H, t, o){
  o = o || {}; const u = H/720; c.clearRect(0, 0, W, H); const FONT = '"Inter",system-ui,sans-serif';
  const teksTengah = (s, x, y, px, bold, alpha, warna, garis) => { c.font = (bold ? '800 ' : '500 ') + px*u + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = alpha; if (garis){ c.lineWidth = garis*u; c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = warna || '#fff'; c.fillText(s, x, y); c.globalAlpha = 1; };
  if (t < 0){ const dur = P.kredit.dur, k = (t + dur)/dur, al = Math.max(0, Math.min(1, k*5, (1 - k)*4)); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    teksTengah('dibuat oleh', W/2, H/2 - 52*u, 30, false, al, '#bbb'); teksTengah(P.kredit.teks || '', W/2, H/2 + 12*u, 76, true, al); return; }
  gambarTransisi(c, W, H, t);
  gambarLensa(c, W, H, t);
  semuaKartu().forEach(cd => gambarKartu(c, W, H, t, u, cd, FONT));
  if (o.subs !== false){ const L = FILM.LINES.find(l => t >= l.t0 && t < l.t1); if (L){ const SB = P.SUB || {}, nama = nm(L.id), isi = bersihTeks(L.teks), px = (SB.ukuran || 33)*u; c.font = '700 ' + px + 'px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const lebar = W*.78, kata = (nama + ': ' + isi).split(' '), baris = []; let cur = '';
    kata.forEach(k => { const uji = cur ? cur + ' ' + k : k; if (c.measureText(uji).width > lebar && cur){ baris.push(cur); cur = k; } else cur = uji; }); if (cur) baris.push(cur);
    const lh = px*1.28; let y = SB.posisi === 'atas' ? 40*u + px : SB.posisi === 'tengah' ? H/2 - (baris.length - 1)*lh/2 : H - 38*u - (baris.length - 1)*lh;
    if (SB.latar){ const bw = Math.max(...baris.map(q => c.measureText(q).width)) + 36*u; c.globalAlpha = .6; c.fillStyle = '#000'; c.fillRect((W - bw)/2, y - px - 6*u, bw, baris.length*lh + 14*u); c.globalAlpha = 1; }
    baris.forEach((b, i) => { const lw = c.measureText(b).width, x = (W - lw)/2; c.lineWidth = 7*u; c.strokeStyle = 'rgba(0,0,0,.88)'; c.lineJoin = 'round'; c.strokeText(b, x, y + i*lh);
      if (i === 0){ const pre = nama + ':'; c.fillStyle = SB.warnaNama || WARNA_NAMA; c.fillText(pre, x, y); c.fillStyle = SB.warna || '#fff'; c.fillText(b.slice(pre.length), x + c.measureText(pre).width, y); } else { c.fillStyle = SB.warna || '#fff'; c.fillText(b, x, y + i*lh); } }); } }
  if (o.wm !== false && P.watermark){ const W2 = P.WM || {}, kiri = W2.x === 'kiri', bawah = W2.y === 'bawah', px = (W2.ukuran || 26)*u; c.font = '700 ' + px + 'px ' + FONT; c.textAlign = kiri ? 'left' : 'right'; c.textBaseline = bawah ? 'bottom' : 'top'; c.globalAlpha = W2.opasitas ?? .62;
    const x = kiri ? 34*u : W - 34*u, y = bawah ? H - 26*u : 26*u; c.lineWidth = 3*u; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(P.watermark, x, y); c.fillStyle = W2.warna || '#fff'; c.fillText(P.watermark, x, y); c.globalAlpha = 1; }
  plugOverlay(c, W, H, t, u, o); if (!(o && o.rekam)){ ujiTopeng(c, W, H); pvPandu(c, W, H, t); }
}


// ---------- transisi antar adegan (digambar di atas tampilan 3D) ----------
const TRANSISI = [['potong', 'Potong langsung'], ['hitam', 'Memudar lewat hitam'], ['putih', 'Memudar lewat putih'], ['warna', 'Memudar lewat warna pilihan'], ['sapu', 'Sapuan warna'], ['geser', 'Panel bergeser (dua warna)'], ['lingkaran', 'Lingkaran menutup dan membuka'], ['tirai', 'Tirai atas-bawah (kedip)'],
  ['kisi', 'Kisi-kisi (jalusi)'], ['kotak', 'Kotak-kotak acak'], ['jam', 'Sapuan jarum jam'], ['diagonal', 'Diagonal'], ['zigzag', 'Tepi bergerigi'], ['glitch', 'Gangguan digital (glitch)']];
const ARAH_TR = [['kanan', 'Ke kanan'], ['kiri', 'Ke kiri'], ['bawah', 'Ke bawah'], ['atas', 'Ke atas']];
function daftarTransisi(){
  const hal = [], tambah = (j, t0, mode) => { if (j && j.jenis && j.jenis !== 'potong') hal.push({j, t0:t0 + (j.geser || 0), d:Math.max(.2, j.dur || 1), th:Math.max(0, j.tahan || 0), b:j.bagi ?? .5, mode}); };
  P.adegan.forEach((a, i) => { if (i > 0) tambah(a.trans, a.t0, 'tengah'); }); tambah(P.transAwal, 0, 'awal'); tambah(P.transAkhir, P.TOTAL, 'akhir'); return hal;
}
// seberapa tertutup gambar (0..1) pada waktu t, dan apakah sedang menutup (sebelum) atau membuka
function tutupanTransisi(h, t){
  const {t0, d, th, b, mode} = h;
  if (mode === 'awal') return {k:t < th ? 1 : 1 - (t - th)/d, sebelum:false};
  if (mode === 'akhir') return {k:(t - (t0 - d))/d, sebelum:true};
  const dc = d*b, db = d*(1 - b), a0 = t0 - th/2 - dc, a1 = t0 - th/2, b0 = t0 + th/2, b1 = b0 + db;
  if (t < a0 || t > b1) return {k:0}; if (t < a1) return {k:(t - a0)/dc, sebelum:true}; if (t <= b0) return {k:1, sebelum:false}; return {k:1 - (t - b0)/db, sebelum:false};
}
const hashTr = (a, b) => ((Math.imul(a + 1, 73856093) ^ Math.imul(b + 7, 19349663)) >>> 0) % 1000/1000;
function bentukTransisi(c, W, H, j, e, sebelum, t){
  const jn = j.jenis, w1 = j.warna || '#000000', arah = j.arah || 'kanan', n = Math.max(2, Math.round(j.jumlah || 10)), horiz = arah === 'kanan' || arah === 'kiri', dari0 = arah === 'kanan' || arah === 'bawah';
  c.fillStyle = jn === 'putih' ? '#fff' : jn === 'hitam' ? '#000' : w1;
  const strip = (ee, fs) => { const L = horiz ? W : H, z = ee*L, st = fs ? 0 : L - z; if (horiz) c.fillRect(st, 0, z, H); else c.fillRect(0, st, W, z); };
  if (jn === 'sapu') strip(e, sebelum ? dari0 : !dari0);
  else if (jn === 'geser'){ c.fillStyle = j.warna2 || '#ffffff'; strip(Math.min(1, e*1.18), sebelum ? dari0 : !dari0); c.fillStyle = w1; strip(e, sebelum ? dari0 : !dari0); }
  else if (jn === 'lingkaran'){ const R = Math.hypot(W, H)/2, r = (1 - e)*R; c.beginPath(); c.rect(0, 0, W, H); c.arc(W/2, H/2, Math.max(0, r), 0, Math.PI*2, true); c.fill('evenodd'); }
  else if (jn === 'tirai'){ c.fillRect(0, 0, W, e*H/2); c.fillRect(0, H - e*H/2, W, e*H/2); }
  else if (jn === 'kisi'){ const L = horiz ? H : W, M = horiz ? W : H; for (let i = 0; i < n; i++){ const z = e*M, fs = (i % 2 === 0) === (sebelum ? dari0 : !dari0), st = fs ? 0 : M - z, a = i*L/n, b = (i + 1)*L/n + .6; if (horiz) c.fillRect(st, a, z, b - a); else c.fillRect(a, st, b - a, z); } }
  else if (jn === 'kotak'){ const cols = n + 2, rows = Math.max(2, Math.round(cols*H/W)), cw = W/cols, ch = H/rows; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (hashTr(x, y) < e*1.001) c.fillRect(x*cw - .3, y*ch - .3, cw + .6, ch + .6); }
  else if (jn === 'jam'){ const R = Math.hypot(W, H), a0 = -Math.PI/2, sw = e*Math.PI*2, st = sebelum ? a0 : a0 + (1 - e)*Math.PI*2; c.beginPath(); c.moveTo(W/2, H/2); c.arc(W/2, H/2, R, st, st + sw); c.closePath(); c.fill(); }
  else if (jn === 'diagonal'){ c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); const s = e*2; c.beginPath(); if (sebelum){ c.moveTo(0, 0); c.lineTo(s*W, 0); c.lineTo(0, s*H); } else { c.moveTo(W, H); c.lineTo(W - s*W, H); c.lineTo(W, H - s*H); } c.closePath(); c.fill(); c.restore(); }
  else if (jn === 'zigzag'){ c.save(); if (!sebelum){ c.translate(W, 0); c.scale(-1, 1); } const amp = W*.06, m = n*2; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= m; i++) c.lineTo(e*(W + amp) - (i % 2 ? amp : 0), i*H/m); c.lineTo(0, H); c.closePath(); c.fill(); c.restore(); }
  else if (jn === 'glitch'){ const f = Math.floor(t*30), cols = [w1, '#ff2bd6', '#25f4ee', '#ffffff', '#000000']; for (let i = 0; i < n + 6; i++){ const hv = hashTr(i, f), hh = H/(n + 6); if (hv < e*1.15){ c.fillStyle = cols[Math.floor(hashTr(i + 50, f)*cols.length)]; const off = (hashTr(i, f + 9) - .5)*W*.18*(1 - e*.6); c.fillRect(off, i*hh, W, hh + .6); } } if (e > .93){ c.globalAlpha = (e - .93)/.07; c.fillStyle = w1; c.fillRect(0, 0, W, H); } }
  else { c.globalAlpha = e; c.fillRect(0, 0, W, H); }
  c.globalAlpha = 1;
  if (j.teks && e > .55){ c.globalAlpha = Math.min(1, (e - .55)/.35); const sz = H*(j.ukuran || .07); c.fillStyle = j.warnaTeks || '#ffffff'; c.font = '700 ' + sz + 'px Fredoka, Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const L = String(j.teks).split('\n'); L.forEach((q, i) => c.fillText(q, W/2, H/2 + (i - (L.length - 1)/2)*sz*1.25)); c.globalAlpha = 1; }
}
function gambarTransisi(c, W, H, t){
  for (const h of daftarTransisi()){ const {k, sebelum} = tutupanTransisi(h, t); if (!(k > 0)) continue; const kk = Math.min(1, k), e = (EASE_KAM[h.j.ease] || EASE_KAM.mulus)(kk);
    c.save(); bentukTransisi(c, W, H, h.j, e, sebelum, t); c.restore(); }
}

function gambarLensa(c, W, H, t){
  const s = lensaPada(t); if (s.vinyet > .01){ const g = c.createRadialGradient(W/2, H/2, Math.min(W, H)*.25, W/2, H/2, Math.hypot(W, H)*.52); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + Math.min(.92, s.vinyet*.85) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (s.grain > .01){ const n = Math.floor(W*H/900*s.grain), u = H/720; let sd = Math.floor(t*24)*9973 + 1; for (let i = 0; i < n; i++){ sd = (sd*1664525 + 1013904223) >>> 0; const x = (sd & 0xffff)/65535*W; sd = (sd*1664525 + 1013904223) >>> 0; const y = (sd & 0xffff)/65535*H, l = (sd >>> 16) & 1; c.fillStyle = l ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.2)'; c.fillRect(x, y, 1.6*u, 1.6*u); } }
  if (s.bar > .004){ const h = Math.min(.3, s.bar)*H; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }
}
// ---------- gambar satu frame + putar ----------
let _rekam = null, _cssLensa = 'none';
function gambar(){
  const t = ED.t, tt = Math.max(0, t); terapkanGerakPemutar();
  if (!ED.play && ED.bebas) controls.update();
  filmFrame(tt, {tanpaKamera:ED.bebas && !ED.play, sebelum:perbaruiGizmo});
  { const css = lensaCss(lensaPada(tt)); if (css !== _cssLensa){ _cssLensa = css; renderer.domElement.style.filter = css; } }
  if (ED.tangkap) ED.tangkap(renderer.domElement);
  if (_rekam && _rekam.c2){ _rekam.n = (_rekam.n || 0) + 1; const c = _rekam.c2; c.fillStyle = '#000'; c.fillRect(0, 0, _rekam.W, _rekam.H); if (t >= 0){ c.filter = _cssLensa; c.drawImage(renderer.domElement, 0, 0, _rekam.W, _rekam.H); c.filter = 'none'; } gambarOverlay(_rekam.o, _rekam.W, _rekam.H, t, {subs:ED.subs && _rekam.E.subs, wm:ED.wm && _rekam.E.wm, rekam:true}); c.drawImage(_rekam.o.canvas, 0, 0); }
  else { if (t < 0) { VP.ctx.setTransform(1, 0, 0, 1, 0, 0); } gambarOverlay(VP.ctx, VP.ov.width, VP.ov.height, t, {subs:ED.subs, wm:ED.wm}); }
  if (PLUG.hand.bingkai.length) plugKirim('bingkai', t);
  perbaruiWaktu();
}
function tick(){
  requestAnimationFrame(tick);
  if (ED.play){ ED.t = ED.tp0 + (jam() - ED.j0)*(_rekam ? 1 : (ED.laju || 1)); ED.kotor = true; ED.bebas = false; if (_rekam && !_rekam.foto && ED.t >= _rekam.akhir + .3 || ED.t >= P.TOTAL + .3){ ED.t = _rekam ? _rekam.akhir : P.TOTAL; if (_rekam) selesaiRekam(); jeda(); } else { gerakTick(); pratinjauTick(); } }
  if (ED.kotor && pvBolehGambar()){ ED.kotor = false; try { gambar(); } catch (e){ console.error(e); } }
}
async function putar(){
  if (ED.play) return; ac(); try { await AC.resume(); } catch (e){}
  if (ED.t >= P.TOTAL - .05) ED.t = -P.kredit.dur; ED.bebas = false; mulaiAudio(ED.t); if ((ED.laju || 1) !== 1) hentikanAudio(); ED.play = true; ED.kotor = true; $('#bPutar').textContent = '⏸ Jeda'; }
function jeda(){ if (!ED.play) return; ED.play = false; hentikanAudio(); $('#bPutar').textContent = '▶ Putar'; ED.kotor = true; }
function lompat(t, opsi){ const was = ED.play; if (was){ ED.play = false; hentikanAudio(); } ED.t = Math.max(-P.kredit.dur, Math.min(P.TOTAL, t)); if (!(opsi && opsi.pertahankanKamera)) ED.bebas = false; ED.kotor = true; if (was) putar(); }
function perbaruiWaktu(){ $('#wkt').textContent = fmt(ED.t) + ' / ' + fmt(P.TOTAL); const s = $('#seek'); if (document.activeElement !== s){ s.min = -P.kredit.dur; s.max = P.TOTAL; s.value = ED.t; } perbaruiPH(); }

// ---------- rekam video lewat MediaRecorder, waktu nyata (format, ukuran, kualitas bisa diatur) ----------
const EKSPOR_DEF = {tinggi:720, rasio:'16:9', fps:30, mbps:6, kodek:'auto', format:'webm', audio:true, abps:128, subs:true, wm:true, kredit:true, dari:0, sampai:null};
const RASIO = {'16:9':16/9, '9:16':9/16, '1:1':1, '4:3':4/3, '21:9':21/9};
function ek(){ return {...EKSPOR_DEF, ...(P.EKSPOR || {})}; }
function ukuranEkspor(E){ const H = Math.max(2, Math.round(E.tinggi/2)*2); return {W:Math.max(2, Math.round(H*RASIO[E.rasio]/2)*2), H}; }
function pilihMime(E){
  const w = {vp9:'video/webm;codecs=vp9,opus', vp8:'video/webm;codecs=vp8,opus', h264:'video/webm;codecs=h264,opus', mp4:'video/mp4;codecs=avc1.42E01E,mp4a.40.2'};
  const daftar = E.format === 'mp4' ? [w.mp4, 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4'] : (E.kodek !== 'auto' && w[E.kodek] ? [w[E.kodek]] : []).concat([w.vp9, w.vp8, 'video/webm']);
  const m = daftar.find(x => MediaRecorder.isTypeSupported(x)); return m ? {mime:m, ext:m.startsWith('video/mp4') ? 'mp4' : 'webm', persis:daftar[0] === m} : null;
}
function pilihMimeAudio(){ const c = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'], m = c.find(x => MediaRecorder.isTypeSupported(x)); return m ? {mime:m, ext:m.startsWith('audio/mp4') ? 'm4a' : m.startsWith('audio/ogg') ? 'ogg' : 'webm', persis:true} : null; }
function tampilHasilAudio(blob, R){ const d = $('#dlg'), url = URL.createObjectURL(blob); d.replaceChildren(el('h2', {}, 'Suara selesai direkam'), el('audio', {src:url, controls:true, style:'width:100%'}), el('p', {class:'note'}, 'Ukuran ' + (blob.size/1048576).toFixed(1) + ' MB, format ' + R.M.ext.toUpperCase() + '. Impor ke aplikasi editor video sebagai trek audio.'),
  el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => simpanBerkas('absen-suara.' + R.M.ext, blob)}, 'Simpan suara'), el('button', {class:'btn', onclick:() => d.close()}, 'Tutup'))); d.showModal(); }
function siapRender(W, H){ _rekamAsal = {pr:renderer.getPixelRatio()}; renderer.setPixelRatio(1); renderer.setSize(W, H, false); camera.aspect = W/H; camera.updateProjectionMatrix();
  SEK.api.sun.shadow.mapSize.set(2048, 2048); if (SEK.api.sun.shadow.map){ SEK.api.sun.shadow.map.dispose(); SEK.api.sun.shadow.map = null; } }
function pulihRender(){ renderer.setPixelRatio(_rekamAsal?.pr || 1); SEK.api.sun.shadow.mapSize.set(1024, 1024); if (SEK.api.sun.shadow.map){ SEK.api.sun.shadow.map.dispose(); SEK.api.sun.shadow.map = null; } resize(); pvKualitas(true); ED.kotor = true; }
async function rekam(opsi){
  if (ED.rec || _mulus) return;
  if (!(opsi && (opsi.audioSaja || opsi.uji)) && ek().cara !== 'waktunyata' && mulusDidukung()){ if (await rekamMulus({...ek(), ...(opsi || {})}) !== false) return; }
  if (ED.rec) return; if (typeof MediaRecorder === 'undefined'){ toast('Browser ini tidak mendukung perekaman video. Coba Chrome atau Edge di laptop, atau kirim proyek ke Claude untuk dirender.', 6000); return; }
  const E = {...ek(), ...(opsi || {})}, {W, H} = ukuranEkspor(E), M = (opsi && opsi.audioSaja) ? pilihMimeAudio() : pilihMime(E); if (opsi && opsi.uji) ED.laju = 1; if (!M){ toast('Format video ini tidak didukung browser. Pilih WebM di pengaturan ekspor.', 5000); return; }
  if (E.format === 'mp4' && !M.persis && M.ext !== 'mp4'){ toast('Browser ini tidak bisa merekam MP4, jadi disimpan sebagai WebM.', 5000); }
  const AS = !!(opsi && opsi.audioSaja); jeda(); ED.rec = true; window.__edLock = true; if (!AS) siapRender(W, H); layarNyala(true);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const o = oc.getContext('2d'); o.canvas = oc;
  ac(); try { await AC.resume(); } catch (e){}
  const vs = AS ? new MediaStream() : cv.captureStream(E.fps); if (E.audio || AS) MIX.dest.stream.getAudioTracks().forEach(t => vs.addTrack(t));
  const opsiMr = {mimeType:M.mime}; if (!AS) opsiMr.videoBitsPerSecond = Math.round(E.mbps*1e6); if (E.audio || AS) opsiMr.audioBitsPerSecond = (E.abps || 128)*1000;
  const mr = new MediaRecorder(vs, opsiMr), potongan = []; mr.ondataavailable = e => { if (e.data.size) potongan.push(e.data); };
  const dari = Math.max(0, Math.min(P.TOTAL - .5, E.dari || 0)), akhir = E.sampai ? Math.min(P.TOTAL, Math.max(dari + .5, E.sampai)) : P.TOTAL;
  _rekam = {c2:AS ? null : cv.getContext('2d'), audioSaja:AS, o, W, H, mr, potongan, E, M, akhir, dari, uji:!!(opsi && opsi.uji), mulaiJam:performance.now(), n:0, mulai:(E.kredit && dari <= 0) ? -P.kredit.dur : dari}; $('#bRekam').textContent = '■ Berhenti rekam'; $('#bRekam').classList.remove('pr'); $('#bRekam').classList.add('on');
  ED.t = _rekam.mulai; mulaiAudio(ED.t); ED.play = true; $('#bPutar').textContent = '⏸ Jeda'; mr.start(500); toast('Merekam waktu nyata (' + W + '×' + H + ', ' + E.fps + ' fps). Jangan pindah tab sampai selesai.', 4000);
}
let _rekamAsal = null;
function selesaiRekam(){
  const R = _rekam; if (!R) return; _rekam = null; ED.rec = false; R.mr.onstop = () => { const blob = new Blob(R.potongan, {type:R.M.mime.split(';')[0]}); if (R.audioSaja) tampilHasilAudio(blob, R); else if (R.uji) ujiRekamSelesai(blob, R); else tampilHasilVideo(blob, R); };
  try { R.mr.stop(); } catch (e){} window.__edLock = false; layarNyala(false); if (!R.audioSaja) pulihRender();
  $('#bRekam').textContent = 'Rekam video'; $('#bRekam').classList.add('pr'); $('#bRekam').classList.remove('on'); }
async function fotoFrame(){
  if (ED.rec || ED.play){ toast('Jeda dulu, lalu ambil gambar.'); return; }
  const E = ek(), {W, H} = ukuranEkspor(E); siapRender(W, H);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const o = oc.getContext('2d'); o.canvas = oc;
  _rekam = {c2:cv.getContext('2d'), o, W, H, E, foto:true}; try { gambar(); } catch (e){ console.error(e); } _rekam = null;
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); pulihRender(); if (blob) simpanBerkas('absen-frame-' + fmt(Math.max(0, ED.t)).replace(/[:.]/g, '-') + '.png', blob);
}
function tampilHasilVideo(blob, R){ const ext = R?.M?.ext || 'webm', E = R?.E || ek();
  const d = $('#dlg'); const url = URL.createObjectURL(blob); d.replaceChildren(el('h2', {}, 'Video selesai direkam'), el('video', {src:url, controls:true, style:'width:100%;border-radius:8px;background:#000'}),
    el('p', {class:'note'}, 'Ukuran ' + (blob.size/1048576).toFixed(1) + ' MB, format ' + ext.toUpperCase() + ' ' + (R ? R.W + '×' + R.H + ', ' + E.fps + ' fps' : '') + '. Untuk kualitas HD yang mulus, kirim proyek ke Claude untuk dirender frame demi frame.'),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => simpanBerkas('absen-video.' + ext, blob)}, 'Simpan video'), el('button', {class:'btn', onclick:() => d.close()}, 'Tutup'))); d.showModal(); }
async function simpanBerkas(nama, data){
  let dl = null; try { dl = await window.claude?.use?.('downloads'); } catch (e){}
  if (dl){ try { await dl.save({filename:nama, data}); toast('Tersimpan: ' + nama); return true; } catch (e){ if (e?.code === 'declined') return false; toast('Tidak bisa menyimpan (' + (e?.code || 'error') + '). ' + (e?.message || '')); return false; } }
  try { const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); const a = el('a', {href:url, download:nama}); document.body.append(a); a.click(); a.remove(); toast('Mengunduh ' + nama); return true; } catch (e){ toast('Penyimpanan tidak tersedia di tampilan ini.'); return false; }
}


// ---------- kartu teks & judul adegan ----------
const GAYA_TEKS = {
  judul:{x:.5, y:.5, ukuran:96, ukuran2:40, warna:'#ffffff', warna2:'#ffffff', garis:6, tebal:true, rata:'tengah', latar:null},
  bawah:{x:.5, y:.5, ukuran:28, ukuran2:40, warna:'#dddddd', warna2:'#ffffff', garis:0, tebal:true, rata:'tengah', latar:'#000000', latarOp:.62},
  sepertiga:{x:.07, y:.8, ukuran:38, ukuran2:22, warna:'#ffffff', warna2:'#ffe37f', garis:0, tebal:true, rata:'kiri', latar:'#000000', latarOp:.55, bar:'#e8431e'},
  bebas:{x:.5, y:.2, ukuran:48, ukuran2:30, warna:'#ffffff', warna2:'#ffffff', garis:4, tebal:true, rata:'tengah', latar:null}
};
const HURUF = {inter:'"Inter",system-ui,sans-serif', serif:'Georgia,"Times New Roman",serif', mono:'"Courier New",monospace', komik:'"Comic Sans MS","Chalkboard SE",cursive', tebal:'Impact,"Arial Black",sans-serif'};
function semuaKartu(){
  const r = P.CARDS.slice();
  P.adegan.forEach(a => { const j = a.judul; if (j && j.teks) r.push({...j, t0:a.t0 + (j.tunda ?? .3), t1:a.t0 + (j.tunda ?? .3) + (j.dur || 3), teks:j.teks + (j.sub ? '\\N' + j.sub : ''), gaya:j.gaya || 'judul'}); });
  return r;
}
function gambarKartu(c, W, H, t, u, cd, FONT){
  if (t < cd.t0 || t > cd.t1) return;
  const G = {...(GAYA_TEKS[cd.gaya] || GAYA_TEKS.judul)}; for (const k in cd) if (cd[k] !== undefined && cd[k] !== null && cd[k] !== '' && !['t0', 't1', 'teks', 'gaya'].includes(k)) G[k] = cd[k];
  const d = Math.min(.5, (cd.t1 - cd.t0)/2.2), kIn = Math.min(1, (t - cd.t0)/d), kOut = Math.min(1, (cd.t1 - t)/d), an = G.anim || 'pudar', al = an === 'tanpa' ? 1 : Math.min(kIn, kOut);
  let L = String(cd.teks).split(/\\N|\n/); if (an === 'ketik'){ const tot = L.join('').length, n = Math.floor(Math.min(1, (t - cd.t0)/Math.max(.3, Math.min(2, tot*.06)))*tot); let sisa = n; L = L.map(q => { const s = q.slice(0, Math.max(0, sisa)); sisa -= q.length; return s; }); }
  const f = HURUF[G.huruf] || FONT, sz = i => (i === 0 ? G.ukuran : G.ukuran2)*u, lh = i => sz(i)*1.22;
  const sk = an === 'zoom' ? .8 + .2*Math.min(1, kIn)*Math.min(1, kOut + .0) : 1, naik = an === 'naik' ? (1 - Math.min(1, kIn))*40*u - (1 - Math.min(1, kOut))*0 : 0;
  c.save(); c.globalAlpha = 1; let tot = 0; L.forEach((q, i) => tot += lh(i));
  let lebar = 0; L.forEach((q, i) => { c.font = (G.tebal ? '800 ' : '500 ') + (i ? sz(i)*.9 : sz(i)) + 'px ' + f; lebar = Math.max(lebar, c.measureText(q).width); });
  const cx = G.x*W, cy = G.y*H + naik; c.translate(cx, cy); c.scale(sk, sk); c.rotate((G.putar || 0)*Math.PI/180);
  const pad = 22*u, kiri = G.rata === 'kiri', kanan = G.rata === 'kanan', x0 = kiri ? 0 : kanan ? 0 : 0, bx = kiri ? -pad : kanan ? -lebar - pad : -lebar/2 - pad;
  if (G.latar){ c.globalAlpha = al*(G.latarOp ?? .6); c.fillStyle = G.latar; c.fillRect(bx, -tot/2 - pad*.6, lebar + pad*2, tot + pad*1.2); }
  if (G.bar){ c.globalAlpha = al; c.fillStyle = G.bar; c.fillRect(bx, -tot/2 - pad*.6, 7*u, tot + pad*1.2); }
  c.textAlign = kiri ? 'left' : kanan ? 'right' : 'center'; c.textBaseline = 'middle'; let y = -tot/2;
  L.forEach((q, i) => { c.font = (G.tebal ? '800 ' : '500 ') + (i ? sz(i)*.9 : sz(i)) + 'px ' + f; y += lh(i)/2; c.globalAlpha = al; const xx = kiri ? 4*u + pad*.4 : kanan ? -pad*.4 : 0;
    if (G.garis){ c.lineWidth = G.garis*u*(i ? .7 : 1); c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineJoin = 'round'; c.strokeText(q, xx, y); } c.fillStyle = i ? G.warna2 : G.warna; c.fillText(q, xx, y); y += lh(i)/2; });
  c.restore(); c.globalAlpha = 1;
}
