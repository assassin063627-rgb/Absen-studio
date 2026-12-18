// =====================================================================
//  Kompleks sekolah lengkap. Semua ukuran dalam meter, lalu root diskalakan S
//  supaya cocok dengan karakter voxel (1 m = 1.6 unit dunia).
// =====================================================================
// EMB: bila diisi {renderer, group, camera, ctl}, sekolah dibangun ke dalam halaman lain (halaman karakter).
window.bangunSekolah = function(EMB){
'use strict';
const S = 1.6, FL = 0.3, TW = 0.15;           // skala, tinggi lantai bangunan, tebal dinding
const V3 = THREE.Vector3;
const renderer = EMB ? EMB.renderer : new THREE.WebGLRenderer({antialias:true});
if (!EMB){
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('app').appendChild(renderer.domElement);
}
const scene = EMB ? EMB.group : new THREE.Scene();
if (!EMB){ scene.background = new THREE.Color('#b9def2'); scene.fog = new THREE.Fog('#cfe7f2', 420, 900); }
const camera = EMB ? EMB.camera : new THREE.PerspectiveCamera(40, innerWidth/innerHeight, 0.5, 2000);
const ctl = EMB ? EMB.ctl : new THREE.OrbitControls(camera, renderer.domElement);
if (!EMB){ ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.maxPolarAngle = 1.47; ctl.minDistance = 4; ctl.maxDistance = 520; ctl.screenSpacePanning = false; }
const hemiS = new THREE.HemisphereLight(0xe4f2ff, 0x8f9b72, EMB ? EMB.hemi ?? .7 : .78); scene.add(hemiS);
const sun = new THREE.DirectionalLight(0xfff0d6, EMB ? EMB.sun ?? .9 : 1.3);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0005; sun.shadow.normalBias = .06;
scene.add(sun); scene.add(sun.target);
const SUN_DIR = new V3(-.5, 1, .42).normalize();
let shR = -1;
function aturBayangan(){
  const t = ctl.target, d = camera.position.distanceTo(t);
  const nr = Math.min(12, Math.max(.3, d*.035)); if (Math.abs(nr - camera.near) > camera.near*.1){ camera.near = nr; camera.far = Math.max(1500, d*8); camera.updateProjectionMatrix(); }
  const R = Math.min(300, Math.max(22, d*.85));
  const sc = sun.shadow.camera;
  if (Math.abs(R - shR) > R*.08){ sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = R*4 + 160; sc.updateProjectionMatrix(); shR = R; }
  sun.position.copy(t).addScaledVector(SUN_DIR, shR*2 + 60); sun.target.position.copy(t);
}
const root = new THREE.Group(); root.scale.setScalar(S); scene.add(root);

// ---------------------------------------------------------------- tekstur
let sd = 7; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
function tx(w, h, fn){
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
function bintik(g, w, h, n, cols, a0, a1, s0, s1){
  for (let i = 0; i < n; i++){ g.globalAlpha = a0 + (a1 - a0)*rnd(); g.fillStyle = cols[i % cols.length]; const s = s0 + (s1 - s0)*rnd(); g.fillRect(rnd()*w, rnd()*h, s, s); }
  g.globalAlpha = 1;
}
function noda(g, x, y, r, col, a){ const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r*(.6 + rnd()*.6), rnd()*3, 0, 7); g.fill(); g.globalAlpha = 1; }
function retak(g, x, y, n, col, lw){ g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); let a = rnd()*6.3; for (let i = 0; i < n; i++){ a += (rnd() - .5)*1.3; x += Math.cos(a)*9; y += Math.sin(a)*9; g.lineTo(x, y); if (rnd() < .2){ g.moveTo(x, y); } } g.stroke(); }
function bataPola(g, x0, y0, w, h, rows, per, cols, mortar){
  g.fillStyle = mortar; g.fillRect(x0, y0, w, h);
  const rh = h/rows, bw = w/per;
  for (let r = 0; r < rows; r++) for (let k = -1; k < per + 1; k++){
    const x = x0 + k*bw + (r % 2 ? bw/2 : 0), y = y0 + r*rh;
    g.fillStyle = cols[Math.floor(rnd()*cols.length)];
    const xa = Math.max(x0, x + 2), xb = Math.min(x0 + w, x + bw - 2); if (xb <= xa) continue;
    g.fillRect(xa, y + 2, xb - xa, rh - 4);
    g.globalAlpha = .18; g.fillStyle = '#000'; g.fillRect(xa, y + rh - 5, xb - xa, 2); g.globalAlpha = .12; g.fillStyle = '#fff'; g.fillRect(xa, y + 2, xb - xa, 2); g.globalAlpha = 1;
  }
}
const TX = {
  plester: tx(512, 512, (g, w, h) => { g.fillStyle = '#f3f0e9'; g.fillRect(0, 0, w, h); bintik(g, w, h, 16000, ['#e3ddd0', '#fbf9f4', '#d8d1c2', '#ece6da'], .3, .7, 1, 3);
    for (let i = 0; i < 18; i++){ g.globalAlpha = .045; g.fillStyle = '#9c927e'; g.fillRect(rnd()*w, 0, 3 + rnd()*10, h); } g.globalAlpha = 1; }),
  bata: tx(512, 512, (g, w, h) => { bataPola(g, 0, 0, w, h, 16, 4, ['#b5553a', '#a94b33', '#c0623f', '#9c442f', '#b85d44', '#c96f4c'], '#cdbfa8'); bintik(g, w, h, 5000, ['#000', '#fff'], .04, .1, 1, 2); }),
  batuAlam: tx(512, 512, (g, w, h) => { g.fillStyle = '#4a443d'; g.fillRect(0, 0, w, h);
    let y = 0; while (y < h){ const rh = 34 + rnd()*40; let x = -rnd()*60; while (x < w){ const bw = 50 + rnd()*90; const c = ['#a39886', '#8d8272', '#b7ad9b', '#7e766a', '#c2b59c', '#998c78'][Math.floor(rnd()*6)];
      g.fillStyle = c; g.fillRect(x + 3, y + 3, bw - 6, rh - 6); g.globalAlpha = .2; g.fillStyle = '#000'; g.fillRect(x + 3, y + rh - 9, bw - 6, 6); g.globalAlpha = 1; x += bw; } y += rh; }
    bintik(g, w, h, 6000, ['#000', '#fff', '#6a5f50'], .05, .15, 1, 3); }),
  genteng: tx(512, 512, (g, w, h) => { g.fillStyle = '#7a2e16'; g.fillRect(0, 0, w, h);
    const rows = 6, per = 7, rh = h/rows, bw = w/per;
    for (let r = 0; r < rows; r++) for (let k = -1; k <= per; k++){
      const x = k*bw + (r % 2 ? bw/2 : 0), y = r*rh, gr = g.createLinearGradient(0, y, 0, y + rh);
      const base = ['#b9532d', '#ad4a27', '#c45c32', '#a5462a', '#bf5a36'][Math.floor(rnd()*5)];
      gr.addColorStop(0, '#d9784a'); gr.addColorStop(.18, base); gr.addColorStop(.85, base); gr.addColorStop(1, '#6e2a14');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + 3, y); g.lineTo(x + bw - 3, y); g.lineTo(x + bw - 3, y + rh - 6); g.quadraticCurveTo(x + bw/2, y + rh + 4, x + 3, y + rh - 6); g.closePath(); g.fill();
      g.globalAlpha = .25; g.fillStyle = '#fff'; g.fillRect(x + bw*.25, y + 4, bw*.12, rh*.6); g.globalAlpha = 1; }
    bintik(g, w, h, 4000, ['#000', '#3d5a2a', '#fff'], .05, .14, 1, 3); }),
  keramik: tx(512, 512, (g, w, h) => { const n = 2, s = w/n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const v = 236 + Math.floor(rnd()*12); g.fillStyle = `rgb(${v},${v - 5},${v - 14})`; g.fillRect(i*s, j*s, s, s);
      g.globalAlpha = .06; for (let k = 0; k < 8; k++){ g.strokeStyle = '#a89c86'; g.lineWidth = 1 + rnd()*2; g.beginPath(); g.moveTo(i*s + rnd()*s, j*s + rnd()*s); g.bezierCurveTo(i*s + rnd()*s, j*s + rnd()*s, i*s + rnd()*s, j*s + rnd()*s, i*s + rnd()*s, j*s + rnd()*s); g.stroke(); } g.globalAlpha = 1; }
    g.fillStyle = '#bdb4a3'; for (let i = 0; i <= n; i++){ g.fillRect(i*s - 3, 0, 6, h); g.fillRect(0, i*s - 3, w, 6); } }),
  keramikDinding: tx(512, 512, (g, w, h) => { const c = 4, r = 6, sw = w/c, sh = h/r;
    for (let i = 0; i < c; i++) for (let j = 0; j < r; j++){ const v = 240 + Math.floor(rnd()*10); g.fillStyle = `rgb(${v - 4},${v},${v + 3 > 255 ? 255 : v + 3})`; g.fillRect(i*sw, j*sh, sw, sh);
      g.globalAlpha = .15; g.fillStyle = '#fff'; g.fillRect(i*sw + 6, j*sh + 6, sw*.3, 4); g.globalAlpha = 1; }
    g.fillStyle = '#b9c2c6'; for (let i = 0; i <= c; i++) g.fillRect(i*sw - 2, 0, 4, h); for (let j = 0; j <= r; j++) g.fillRect(0, j*sh - 2, w, 4); }),
  paving: tx(512, 512, (g, w, h) => { g.fillStyle = '#6f6a62'; g.fillRect(0, 0, w, h);
    const rows = 10, per = 5, rh = h/rows, bw = w/per;
    for (let r = 0; r < rows; r++) for (let k = -1; k <= per; k++){ const x = k*bw + (r % 2 ? bw/2 : 0), y = r*rh;
      const v = 150 + Math.floor(rnd()*30), red = (r*7 + k*3) % 11 === 0;
      g.fillStyle = red ? `rgb(${v + 20},${v - 40},${v - 50})` : `rgb(${v},${v - 4},${v - 10})`;
      g.fillRect(x + 3, y + 3, bw - 6, rh - 6); g.globalAlpha = .18; g.fillStyle = '#000'; g.fillRect(x + 3, y + rh - 7, bw - 6, 4); g.globalAlpha = 1; }
    bintik(g, w, h, 9000, ['#000', '#fff', '#5a554e'], .05, .15, 1, 2); }),
  rumput: tx(512, 512, (g, w, h) => { g.fillStyle = '#7dbb55'; g.fillRect(0, 0, w, h);
    // digambar berulang di tepi (wrap) supaya ubin menyambung mulus dan tidak muncul garis kotak di kejauhan
    for (let i = 0; i < 60; i++){ const s0 = sd, x = rnd()*w, y = rnd()*h, r = 30 + rnd()*70, c = ['#8ccb5e', '#6aa846', '#94cf66', '#73b04f'][i % 4], s1 = sd;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]){ sd = s1; noda(g, x + dx, y + dy, r, c, .16); } }
    for (let i = 0; i < 9000; i++){ const x = rnd()*w, y = rnd()*h, jx = (rnd() - .5)*4, jy = 4 + rnd()*7; g.strokeStyle = ['#5f9e3e', '#9ad66a', '#6fb04a', '#b4e07e', '#4f8c34'][i % 5]; g.globalAlpha = .55; g.lineWidth = 1.2;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]){ if (x + dx < -12 || x + dx > w + 12 || y + dy < -12 || y + dy > h + 12) continue; g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + jx, y + dy - jy); g.stroke(); } }
    g.globalAlpha = 1; }),
  tanah: tx(512, 512, (g, w, h) => { g.fillStyle = '#6d4c32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) noda(g, rnd()*w, rnd()*h, 30 + rnd()*60, ['#5a3d27', '#7d5a3d'][i % 2], .4);
    bintik(g, w, h, 6000, ['#8c6a4c', '#3f2a1b', '#a58466'], .3, .8, 1, 4); }),
  beton: tx(512, 512, (g, w, h) => { g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) noda(g, rnd()*w, rnd()*h, 40 + rnd()*80, ['#a9a59c', '#c6c3bb'][i % 2], .4);
    bintik(g, w, h, 12000, ['#8f8b83', '#d6d3cc', '#7a766e'], .2, .5, 1, 2); g.fillStyle = 'rgba(80,76,70,.35)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); }),
  aspal: tx(512, 512, (g, w, h) => { g.fillStyle = '#3e4044'; g.fillRect(0, 0, w, h); bintik(g, w, h, 20000, ['#55585e', '#2c2e31', '#6b6e74'], .4, .9, 1, 3); for (let i = 0; i < 10; i++) noda(g, rnd()*w, rnd()*h, 40 + rnd()*60, '#2a2b2e', .3); }),
  kayu: tx(512, 512, (g, w, h) => { const n = 4, pw = w/n;
    for (let i = 0; i < n; i++){ const b = ['#b07a46', '#a46f3e', '#bb8550', '#9d6a3b'][i]; g.fillStyle = b; g.fillRect(i*pw, 0, pw, h);
      for (let k = 0; k < 22; k++){ g.strokeStyle = 'rgba(70,40,15,' + (.08 + rnd()*.12) + ')'; g.lineWidth = 1 + rnd()*2.5; const x = i*pw + rnd()*pw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - .5)*20, h*.3, x + (rnd() - .5)*20, h*.7, x + (rnd() - .5)*10, h); g.stroke(); }
      g.fillStyle = 'rgba(40,20,8,.45)'; g.fillRect(i*pw, 0, 3, h); } }),
  seng: tx(256, 256, (g, w, h) => { for (let x = 0; x < w; x++){ const v = 150 + 55*Math.sin(x/w*Math.PI*2*8); g.fillStyle = `rgb(${v*.8 | 0},${v*.9 | 0},${v | 0})`; g.fillRect(x, 0, 1, h); }
    bintik(g, w, h, 1500, ['#8a5a3a', '#fff'], .05, .2, 1, 3); }),
  karpet: tx(512, 512, (g, w, h) => { g.fillStyle = '#8c1d24'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++){ const x = i*w/2; g.strokeStyle = '#e2b955'; g.lineWidth = 6; g.strokeRect(x + 10, 10, w/2 - 20, h - 20);
      g.fillStyle = '#6f1219'; g.beginPath(); g.moveTo(x + 30, h - 30); g.lineTo(x + 30, 150); g.quadraticCurveTo(x + w/4, 30, x + w/2 - 30, 150); g.lineTo(x + w/2 - 30, h - 30); g.closePath(); g.fill();
      g.strokeStyle = '#e8c76a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#1f5a46'; g.beginPath(); g.arc(x + w/4, 230, 26, 0, 7); g.fill(); g.strokeStyle = '#e8c76a'; g.stroke();
      for (let k = 0; k < 5; k++){ g.fillStyle = '#e2b955'; g.fillRect(x + w/4 - 40 + k*20, 340, 8, 8); } }
    bintik(g, w, h, 6000, ['#000', '#fff'], .04, .1, 1, 2); }),
  roster: tx(256, 256, (g, w, h) => { g.fillStyle = '#e9e2d3'; g.fillRect(0, 0, w, h); const n = 4, s = w/n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const cx = i*s + s/2, cy = j*s + s/2; g.fillStyle = '#2d2a26'; g.beginPath(); g.moveTo(cx, cy - s*.36); g.lineTo(cx + s*.36, cy); g.lineTo(cx, cy + s*.36); g.lineTo(cx - s*.36, cy); g.closePath(); g.fill();
      g.fillStyle = '#c9c0ae'; g.fillRect(i*s, j*s, s, 3); g.fillRect(i*s, j*s, 3, s); } }),
  plesterKotor: tx(1024, 1024, (g, w, h) => { g.fillStyle = '#cfc3a8'; g.fillRect(0, 0, w, h); bintik(g, w, h, 30000, ['#bfb193', '#ddd2bb', '#a99a7c'], .3, .7, 1, 3);
    for (let i = 0; i < 30; i++){ const x = rnd()*w, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(90,70,40,.35)'); gr.addColorStop(1, 'rgba(90,70,40,0)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + rnd()*30, h*(.3 + rnd()*.6)); }
    for (let i = 0; i < 25; i++) noda(g, rnd()*w, h*(.7 + rnd()*.3), 40 + rnd()*90, ['#3f4a26', '#2e3320', '#5a4a2a'][i % 3], .45);
    for (let i = 0; i < 12; i++) noda(g, rnd()*w, rnd()*h, 30 + rnd()*70, '#6b5635', .35);
    for (let i = 0; i < 6; i++){ const x = rnd()*(w - 200), y = rnd()*(h - 200), bw = 90 + rnd()*120, bh = 60 + rnd()*90;
      g.save(); g.beginPath(); g.ellipse(x + bw/2, y + bh/2, bw/2, bh/2, rnd(), 0, 7); g.clip(); bataPola(g, x, y, bw, bh, 6, 3, ['#a5523a', '#93462f', '#b0603f'], '#a89a80'); g.restore();
      g.strokeStyle = 'rgba(60,45,25,.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + bw/2, y + bh/2, bw/2, bh/2, 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 14; i++) retak(g, rnd()*w, rnd()*h, 10 + rnd()*20, 'rgba(45,35,20,.7)', 1.5 + rnd()*1.5);
    g.font = 'bold 60px sans-serif'; g.fillStyle = 'rgba(40,40,60,.45)'; g.save(); g.translate(560, 420); g.rotate(-.15); g.fillText('ANGKER', 0, 0); g.restore();
    g.fillStyle = 'rgba(150,30,30,.35)'; g.font = 'bold 44px sans-serif'; g.fillText('X', 220, 640); }),
  keramikKotor: tx(1024, 1024, (g, w, h) => { const n = 4, s = w/n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const v = 175 + Math.floor(rnd()*30); g.fillStyle = `rgb(${v},${v - 8},${v - 25})`; g.fillRect(i*s, j*s, s, s); }
    for (let i = 0; i < 40; i++) noda(g, rnd()*w, rnd()*h, 30 + rnd()*80, ['#5a4a2a', '#3b3a22', '#7a6040'][i % 3], .4);
    g.fillStyle = '#4b4632'; for (let i = 0; i <= n; i++){ g.fillRect(i*s - 4, 0, 8, h); g.fillRect(0, i*s - 4, w, 8); }
    g.fillStyle = 'rgba(70,100,40,.6)'; for (let i = 0; i < 300; i++){ const k = Math.floor(rnd()*(n + 1)); if (rnd() < .5) g.fillRect(k*s - 4 + rnd()*3, rnd()*h, 6, 10); else g.fillRect(rnd()*w, k*s - 4, 10, 6); }
    for (let i = 0; i < 16; i++) retak(g, rnd()*w, rnd()*h, 12 + rnd()*14, 'rgba(30,25,15,.75)', 2);
    g.fillStyle = '#3a3528'; g.fillRect(s*2 + 4, s + 4, s - 8, s - 8); bintik(g, w, h, 8000, ['#2a2518', '#c9bfa0'], .2, .5, 1, 4); }),
  kubah: tx(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9b24a'); gr.addColorStop(.08, '#2f8f62'); gr.addColorStop(1, '#1d6a48'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++){ g.fillStyle = '#e5c25a'; g.fillRect(i*w/16 - 2, 0, 4, h); }
    for (let k = 0; k < 2; k++){ g.fillStyle = '#e5c25a'; g.fillRect(0, h*(.55 + k*.18), w, 5); }
    for (let i = 0; i < 32; i++){ g.fillStyle = '#f2e3a6'; g.beginPath(); g.arc(i*w/32 + 8, h*.64, 4, 0, 7); g.fill(); } }),
  kayuGelap: null
};
TX.kayuGelap = TX.kayu;
// lapangan: tekstur utuh (UV asli bidang)
const TXbasket = tx(1024, 560, (g, w, h) => { // 30 x 16.4 m (lapangan 28 x 15 + tepi)
  const k = w/30; g.fillStyle = '#b4513d'; g.fillRect(0, 0, w, h); bintik(g, w, h, 9000, ['#9c4433', '#c65d46'], .2, .5, 1, 3);
  const X = x => (x + 15)*k, Y = y => (y + 8.2)*k;
  g.fillStyle = '#2f6f8f'; g.fillRect(X(-14), Y(-7.5), 28*k, 15*k); bintik(g, w, h, 0, [], 0, 0, 0, 0);
  g.fillStyle = '#d8743c'; g.fillRect(X(-14), Y(-2.45), 5.8*k, 4.9*k); g.fillRect(X(8.2), Y(-2.45), 5.8*k, 4.9*k);
  g.strokeStyle = '#fff'; g.lineWidth = .08*k;
  g.strokeRect(X(-14), Y(-7.5), 28*k, 15*k); g.beginPath(); g.moveTo(X(0), Y(-7.5)); g.lineTo(X(0), Y(7.5)); g.stroke();
  g.beginPath(); g.arc(X(0), Y(0), 1.8*k, 0, 7); g.stroke();
  [-1, 1].forEach(s => { const bx = s*(14 - 1.575), th = Math.asin(6.6/6.75), ex = bx - s*Math.cos(th)*6.75;
    g.strokeRect(s < 0 ? X(-14) : X(8.2), Y(-2.45), 5.8*k, 4.9*k);
    g.beginPath(); g.arc(X(s*(14 - 5.8)), Y(0), 1.8*k, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(X(s*14), Y(-6.6)); g.lineTo(X(ex), Y(-6.6)); g.moveTo(X(s*14), Y(6.6)); g.lineTo(X(ex), Y(6.6)); g.stroke();
    g.beginPath(); if (s < 0) g.arc(X(bx), Y(0), 6.75*k, -th, th, false); else g.arc(X(bx), Y(0), 6.75*k, Math.PI - th, Math.PI + th, false); g.stroke(); });
});
const TXvoli = tx(1024, 640, (g, w, h) => { // 24 x 15 m
  const k = w/24; g.fillStyle = '#3f8a5a'; g.fillRect(0, 0, w, h); bintik(g, w, h, 8000, ['#357a4e', '#4c9866'], .2, .5, 1, 3);
  const X = x => (x + 12)*k, Y = y => (y + 7.5)*k;
  g.fillStyle = '#c4643e'; g.fillRect(X(-9), Y(-4.5), 18*k, 9*k); bintik(g, w, h, 0, [], 0, 0, 0, 0);
  g.strokeStyle = '#fff'; g.lineWidth = .08*k; g.strokeRect(X(-9), Y(-4.5), 18*k, 9*k);
  [0, -3, 3].forEach(x => { g.beginPath(); g.moveTo(X(x), Y(-4.5)); g.lineTo(X(x), Y(4.5)); g.stroke(); });
});
const TXbendera = tx(1024, 768, (g, w, h) => { // 30 x 22 m, beton dengan garis barisan
  g.fillStyle = '#c3bfb5'; g.fillRect(0, 0, w, h); bintik(g, w, h, 30000, ['#aaa59b', '#d4d0c8', '#9a958b'], .2, .5, 1, 3);
  const k = w/30; g.strokeStyle = 'rgba(80,76,70,.35)'; g.lineWidth = 2;
  for (let x = 0; x <= 30; x += 3){ g.beginPath(); g.moveTo(x*k, 0); g.lineTo(x*k, h); g.stroke(); }
  for (let y = 0; y <= 22; y += 3){ g.beginPath(); g.moveTo(0, y*k); g.lineTo(w, y*k); g.stroke(); }
  g.strokeStyle = '#f4f1e8'; g.lineWidth = .1*k; g.strokeRect(.6*k, .6*k, 28.8*k, 20.8*k);
  g.fillStyle = '#f4f1e8'; for (let c = 0; c < 9; c++) for (let r = 0; r < 4; r++) g.fillRect((3.2 + c*2.9)*k, (8.5 + r*3)*k, .5*k, .12*k);
  g.strokeStyle = '#d8323c'; g.lineWidth = .12*k; g.beginPath(); g.arc(15*k, 2.6*k, 2.2*k, 0, 7); g.stroke();
});

// ---------------------------------------------------------------- material
function mat(c, o){ o = o || {}; const m = new THREE.MeshStandardMaterial({color:c, roughness:o.r ?? .85, metalness:o.m || 0, map:o.map || null,
  transparent:!!o.tr, opacity:o.op ?? 1, side:o.ds ? THREE.DoubleSide : THREE.FrontSide, depthWrite:o.tr ? false : true});
  m.userData.ts = o.ts; return m; }
const M = {
  dinding: mat('#fbf1d9', {map:TX.plester, ts:2.4}),
  dindingPutih: mat('#ffffff', {map:TX.plester, ts:2.4}),
  dindingBiru: mat('#e3eef6', {map:TX.plester, ts:2.4}),
  dindingHijau: mat('#e6f1df', {map:TX.plester, ts:2.4}),
  dindingKotor: mat('#ffffff', {map:TX.plesterKotor, ts:3.2}),
  plint: mat('#4f7f5c', {map:TX.plester, ts:2.4}),
  plintBiru: mat('#3f6f96', {map:TX.plester, ts:2.4}),
  plintKotor: mat('#6f705a', {map:TX.plesterKotor, ts:2.2}),
  bata: mat('#ffffff', {map:TX.bata, ts:1.1}),
  batuAlam: mat('#ffffff', {map:TX.batuAlam, ts:1.4}),
  genteng: mat('#ffffff', {map:TX.genteng, ts:2.0, r:.7}),
  gentengTua: mat('#8f7d6a', {map:TX.genteng, ts:2.0, r:.9}),
  keramik: mat('#ffffff', {map:TX.keramik, ts:.8, r:.35}),
  keramikAbu: mat('#d9dde0', {map:TX.keramik, ts:.6, r:.35}),
  keramikDinding: mat('#ffffff', {map:TX.keramikDinding, ts:1.0, r:.3}),
  keramikBiru: mat('#9fd0e6', {map:TX.keramikDinding, ts:1.0, r:.3}),
  keramikKotor: mat('#ffffff', {map:TX.keramikKotor, ts:2.4, r:.7}),
  paving: mat('#ffffff', {map:TX.paving, ts:1.6}),
  rumput: mat('#ffffff', {map:TX.rumput, ts:4}),
  tanah: mat('#ffffff', {map:TX.tanah, ts:2}),
  beton: mat('#ffffff', {map:TX.beton, ts:3}),
  aspal: mat('#ffffff', {map:TX.aspal, ts:4, r:.95}),
  kayu: mat('#ffffff', {map:TX.kayu, ts:1.1, r:.6}),
  kayuTua: mat('#7a5a40', {map:TX.kayu, ts:1.1, r:.65}),
  seng: mat('#ffffff', {map:TX.seng, ts:1.2, r:.45, m:.35}),
  karpet: mat('#ffffff', {map:TX.karpet, ts:1.25, r:1}),
  roster: mat('#ffffff', {map:TX.roster, ts:.5}),
  kusen: mat('#f7f5ef', {r:.5}),
  kusenCoklat: mat('#6e4a2e', {map:TX.kayu, ts:1.2, r:.55}),
  kaca: mat('#bfe4f2', {tr:true, op:.28, r:.05}),
  kacaKotor: mat('#9ea88f', {tr:true, op:.5, r:.6}),
  besi: mat('#2f4a3c', {r:.45, m:.5}),
  besiHitam: mat('#2b2e33', {r:.45, m:.5}),
  besiAbu: mat('#9aa3ab', {r:.35, m:.7}),
  putih: mat('#f5f3ee', {r:.5}),
  lisplang: mat('#f4f1ea', {r:.6}),
  air: mat('#2f8fb5', {tr:true, op:.9, r:.08}),
  airKotor: mat('#4b5130', {tr:true, op:.75, r:.1}),
  daun: mat('#3f7f45', {r:.9}),
  bunga: [mat('#e8455a'), mat('#f2c230'), mat('#f08ac0'), mat('#ffffff'), mat('#9b6ee0'), mat('#f2803a')],
  merah: mat('#c8323c', {r:.6}), hijauTua: mat('#2f6f4f', {r:.7}), emas: mat('#d9b24a', {r:.3, m:.7}),
  plastikMerah: mat('#d8443a', {r:.4}), plastikBiru: mat('#3a7fd0', {r:.4}), hitam: mat('#26282c', {r:.5}),
  batu: mat('#8b8478', {map:TX.batuAlam, ts:1, r:.9}),
  kubah: new THREE.MeshStandardMaterial({map:TX.kubah, roughness:.35, metalness:.2}),
  basket: new THREE.MeshStandardMaterial({map:TXbasket, roughness:.75}),
  voli: new THREE.MeshStandardMaterial({map:TXvoli, roughness:.8}),
  bendera: new THREE.MeshStandardMaterial({map:TXbendera, roughness:.85})
};

// ---------------------------------------------------------------- geometri statis (digabung per material)
const ACC = new Map(), LAYER = {};
let FR = new THREE.Matrix4();
function frame(x, z, ry, fn, y){ const prev = FR; FR = prev.clone().multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y || 0, z)); try { fn(); } finally { FR = prev; } }
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _one = new V3(1, 1, 1);
function M4(x, y, z, rx, ry, rz, s){ return new THREE.Matrix4().compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)).clone(), s ? new V3(s, s, s) : _one); }
function lapis(nama){ if (!LAYER[nama]){ const g = new THREE.Group(); g.name = nama; root.add(g); LAYER[nama] = g; } return LAYER[nama]; }
let LAP = 'dasar';                  // lapisan aktif (dipakai atap per bangunan)
function add(geo, m, mx, layer){
  const L = layer || (m.transparent && LAP === 'dasar' ? 'kaca' : LAP), key = L + '|' + m.uuid;
  let a = ACC.get(key); if (!a){ a = {m, L, g:[]}; ACC.set(key, a); }
  const g = geo.index ? geo.toNonIndexed() : geo; if (g !== geo) geo.dispose();
  g.applyMatrix4(FR.clone().multiply(mx)); a.g.push(g);
}
function bx(m, x0, x1, y0, y1, z0, z1, layer){ if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4 || z1 - z0 < 1e-4) return; add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, M4((x0 + x1)/2, (y0 + y1)/2, (z0 + z1)/2), layer); }
function bc(m, w, h, d, x, y, z, ry, rx, rz, layer){ add(new THREE.BoxGeometry(w, h, d), m, M4(x, y, z, rx, ry, rz), layer); }
function cy(m, r0, r1, h, x, y, z, seg, rx, rz, layer){ add(new THREE.CylinderGeometry(r0, r1, h, seg || 14), m, M4(x, y, z, rx, 0, rz), layer); }
function gm(geo, m, x, y, z, rx, ry, rz, s, layer){ add(geo, m, M4(x, y, z, rx, ry, rz, s), layer); }
function gabungkan(){
  for (const a of ACC.values()){
    let n = 0; for (const g of a.g) n += g.attributes.position.count;
    const P = new Float32Array(n*3), N = new Float32Array(n*3), U = new Float32Array(n*2), ts = a.m.userData.ts; let o = 0;
    for (const g of a.g){
      const p = g.attributes.position.array, nn = g.attributes.normal.array, uv = g.attributes.uv && g.attributes.uv.array, c = g.attributes.position.count;
      P.set(p, o*3); N.set(nn, o*3);
      for (let i = 0; i < c; i++){
        if (ts){ const x = p[i*3], y = p[i*3 + 1], z = p[i*3 + 2], ax = Math.abs(nn[i*3]), ay = Math.abs(nn[i*3 + 1]), az = Math.abs(nn[i*3 + 2]); let u, v;
          if (ay >= ax && ay >= az){ u = x; v = z; } else if (ax >= az){ u = z*(nn[i*3] > 0 ? -1 : 1); v = y; } else { u = x*(nn[i*3 + 2] > 0 ? 1 : -1); v = y; }
          U[(o + i)*2] = u/ts; U[(o + i)*2 + 1] = v/ts; }
        else if (uv){ U[(o + i)*2] = uv[i*2]; U[(o + i)*2 + 1] = uv[i*2 + 1]; }
      }
      o += c; g.dispose();
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    bg.computeBoundingSphere();
    const mesh = new THREE.Mesh(bg, a.m); mesh.castShadow = !a.m.transparent; mesh.receiveShadow = true; lapis(a.L).add(mesh);
  }
  ACC.clear();
}

// ---------------------------------------------------------------- perabot (di-instance)
const TPL = {};
function cekBuang(o, mode){
  if (!mode) return false;
  const b = new THREE.Box3().setFromObject(o), s = b.getSize(new V3());
  const dim = [s.x, s.y, s.z].sort((a, b) => a - b);
  if (mode.indexOf('alas') >= 0 && s.y < .12 && Math.max(s.x, s.z) > .75) return true;                // piringan rumput / karpet pajangan
  if (mode.indexOf('dinding') >= 0 && dim[0] < .14 && dim[1] > 1.35 && dim[2] > 1.6) return true;  // dinding pajangan
  return false;
}
// Tinggi dudukan disesuaikan dengan kaki karakter (halaman karakter: dudukan siswa 0,34 m, dewasa 0,39 m).
// y0 = tinggi dudukan asli (lokal templat), y1 = tinggi baru; f = hanya titik di bagian kursi (meja tidak ikut turun).
const DUDUK = {
  siswa:{y0:.49, y1:.34, f:(x, y, z) => z > .45},
  mejakomputer:[{y0:.52, y1:.34, f:(x, y, z) => z > .5}, {y0:.78, y1:.72, f:(x, y, z) => z <= .5}],
  'mejakomputer:dewasa':[{y0:.52, y1:.39, f:(x, y, z) => z > .5}, {y0:.78, y1:.81, f:(x, y, z) => z <= .5}],   // meja kerja dewasa (TU, petugas perpustakaan)
  kantin:[{y0:.52, y1:.34, f:(x, y, z) => Math.abs(z) > .45}, {y0:.795, y1:.73, f:(x, y, z) => Math.abs(z) <= .45}],
  guru:{y0:.52, y1:.39, f:(x, y, z) => z < -.44 && !(y > .7 && z > -.5)},
  lobby:{y0:.52, y1:.36, f:(x, y, z) => z > 1.02 || (z < -.58 && z > -1.12 && Math.abs(x) < .32)},
  bangkukelas:{y0:.48, y1:.40}, bangkutaman:{y0:.49, y1:.36},
  'T.kursi':{y0:.70, y1:.53},
  'T.makan':[{y0:.54, y1:.433, f:(x, y, z) => Math.abs(z) > .53}, {y0:.82, y1:.92, f:(x, y, z) => Math.abs(z) <= .53}],
  'T.belajar':{y0:.82, y1:1.0},
  mejaBaca:{y0:.78, y1:.75},
  mejalab:{y0:.895, y1:.8, f:(x, y, z) => Math.abs(z) < .66}
};
// Meja ikut disesuaikan: tinggi meja = dudukan + ±0,39 m (siswa 0,73 m, dewasa ±0,83 m), seperti meja di halaman karakter.
function rendahkan(parts, d){
  for (const p of parts){
    const g = p.geo.clone(); g.applyMatrix4(p.mx); const a = g.attributes.position; let kena = false;
    for (let i = 0; i < a.count; i++){ const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (d.f && !d.f(x, y, z)) continue;
      a.setY(i, y <= d.y0 + 1e-3 ? y*d.y1/d.y0 : y - (d.y0 - d.y1)); kena = true; }
    if (kena){ g.computeBoundingSphere(); p.geo = g; p.mx = new THREE.Matrix4(); } else g.dispose();
  }
}
function tpl(nama, fn, o){
  if (TPL[nama]) return TPL[nama];
  o = o || {};
  const g = new THREE.Group(); fn(g); g.updateMatrixWorld(true);
  const parts = [];
  g.traverse(m => {
    if (!m.isMesh) return;
    if (!m.visible || cekBuang(m, o.buang)) return;
    const mt = o.warnai ? o.warnai(m.material) : m.material;
    if (m.isInstancedMesh){ const t = new THREE.Matrix4(); for (let i = 0; i < m.count; i++){ m.getMatrixAt(i, t); parts.push({geo:m.geometry, m:mt, mx:m.matrixWorld.clone().multiply(t), sh:m.castShadow, col:m.instanceColor ? new THREE.Color().fromArray(m.instanceColor.array, i*3) : null}); } }
    else parts.push({geo:m.geometry, m:mt, mx:m.matrixWorld.clone(), sh:m.castShadow !== false});
  });
  const bb = new THREE.Box3().setFromObject(g), gp = gabungBagian(parts), dk = DUDUK[nama] || DUDUK[nama.split(':')[0]];
  if (dk) [].concat(dk).forEach(d => rendahkan(gp, d));
  return (TPL[nama] = {parts:gp, list:[], bb});
}
function gabungBagian(parts){
  const out = [], grup = new Map();
  for (const p of parts){ if (p.col){ out.push(p); continue; } const k = p.m.uuid + (p.sh ? 1 : 0); if (!grup.has(k)) grup.set(k, []); grup.get(k).push(p); }
  for (const list of grup.values()){
    if (list.length === 1){ out.push(list[0]); continue; }
    let n = 0; const gs = list.map(p => { const g = (p.geo.index ? p.geo.toNonIndexed() : p.geo.clone()); g.applyMatrix4(p.mx); n += g.attributes.position.count; return g; });
    const P = new Float32Array(n*3), N = new Float32Array(n*3), U = new Float32Array(n*2); let o = 0;
    for (const g of gs){ const c = g.attributes.position.count; P.set(g.attributes.position.array, o*3); if (g.attributes.normal) N.set(g.attributes.normal.array, o*3); if (g.attributes.uv) U.set(g.attributes.uv.array, o*2); o += c; g.dispose(); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    out.push({geo:bg, m:list[0].m, mx:new THREE.Matrix4(), sh:list[0].sh});
  }
  return out;
}
const P = (nama, o) => tpl(nama, g => { PERABOT.setG(g); PERABOT.B[nama.split(':')[0]](); }, o);
const T = (nama, o) => tpl('T.' + nama, g => g.add(TAMU.buildOther(nama.split(':')[0])), o);
function put(t, x, z, ry, y, s){ t.list.push(FR.clone().multiply(M4(x, y ?? FL, z, 0, ry || 0, 0, s || 1))); }
// tempel di dinding: titik tengah benda di ketinggian yc (dari lantai FL)
function tempel(t, x, z, ry, yc, s){ s = s || 1; const cy0 = (t.bb.min.y + t.bb.max.y)/2; put(t, x, z, ry, FL + yc - cy0*s, s); }
const LUAR = /^(gerbang|gazebo|bangkutaman|lampuTaman|tiangBendera|ringBasket|netVoli|pengumuman|sepeda|rakSepeda|pohonS|semak|bunga|lavender|sampah|bangkukelas|T\.kipasberdiri|T\.pagar|kp\.)/;
function terbitkanPerabot(){
  for (const k in TPL){
    const t = TPL[k]; if (!t.list.length) continue;
    const byMat = new Map();
    for (const p of t.parts){
      const im = new THREE.InstancedMesh(p.geo, p.m, t.list.length);
      const tmp = new THREE.Matrix4();
      t.list.forEach((L, i) => { tmp.multiplyMatrices(L, p.mx); im.setMatrixAt(i, tmp); if (p.col) im.setColorAt(i, p.col); });
      im.frustumCulled = false; im.castShadow = p.sh && !p.m.transparent && LUAR.test(k); im.receiveShadow = true; lapis(t.lapis || 'perabot').add(im); (t.meshes || (t.meshes = [])).push({im, p});
    }
  }
}

// ---------------------------------------------------------------- tulisan / papan nama
const _txCache = {};
function teksTex(isi, bg, fg, w, h, font){
  const k = isi + bg + fg + w + h; if (_txCache[k]) return _txCache[k];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = isi.split('\n'); let fs = font || Math.round(h*.62/lines.length);
  g.font = '800 ' + fs + 'px Nunito, "Trebuchet MS", sans-serif';
  while (lines.some(l => g.measureText(l).width > w*.9) && fs > 8){ fs -= 2; g.font = '800 ' + fs + 'px Nunito, "Trebuchet MS", sans-serif'; }
  lines.forEach((l, i) => g.fillText(l, w/2, h/2 + (i - (lines.length - 1)/2)*fs*1.1));
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return (_txCache[k] = t);
}
function papanNama(isi, w, h, x, y, z, ry, bg, fg, tebal){
  const t = teksTex(isi, bg || '#2f4f7f', fg || '#fff', 512, Math.max(64, Math.round(512*h/w)));
  bc(M.kusen, w + .08, h + .08, tebal || .05, x - .02*Math.sin(ry || 0), y, z - .02*Math.cos(ry || 0), ry || 0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map:t, roughness:.6}));
  m.applyMatrix4(FR.clone().multiply(M4(x + Math.sin(ry || 0)*.012, y, z + Math.cos(ry || 0)*.012, 0, ry || 0, 0)));
  lapis(LAP).add(m); return m;
}
function gambarPlane(tex, w, h, x, y, z, ry){ const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map:tex, roughness:.7})); m.applyMatrix4(FR.clone().multiply(M4(x, y, z, 0, ry || 0, 0))); m.receiveShadow = true; lapis(LAP).add(m); return m; }

// ---------------------------------------------------------------- dinding, pintu, jendela
// dinding sejajar sumbu x lokal, dari x0 ke x1 di z = zc. pita: [[y0,y1,mat],..]. lubang: {a0,a1,y0,y1}
function dinding(x0, x1, zc, t, pita, lubang){
  const L = (lubang || []).filter(h => h.a1 > x0 && h.a0 < x1).sort((a, b) => a.a0 - b.a0);
  for (const [b0, b1, m] of pita){
    let cur = x0;
    for (const h of L){
      bx(m, cur, h.a0, b0, b1, zc - t/2, zc + t/2);
      bx(m, h.a0, h.a1, b0, Math.min(b1, h.y0), zc - t/2, zc + t/2);
      bx(m, h.a0, h.a1, Math.max(b0, h.y1), b1, zc - t/2, zc + t/2);
      cur = h.a1;
    }
    bx(m, cur, x1, b0, b1, zc - t/2, zc + t/2);
  }
}
const dindingZ = (z0, z1, xc, t, pita, lubang) => frame(xc, 0, -Math.PI/2, () => dinding(z0, z1, 0, t, pita, lubang));
function kusen(a0, a1, y0, y1, zc, t, m, sill){
  const k = .07, e = .025, d = t + .05; m = m || M.kusen;   // e: kusen menjorok ke dalam lubang supaya tidak sebidang dengan dinding
  const yb = y0 + (sill ? .02 : .004);
  bx(m, a0 - k + e, a0 + e, yb, y1 + k - e, zc - d/2, zc + d/2); bx(m, a1 - e, a1 + k - e, yb, y1 + k - e, zc - d/2, zc + d/2);
  bx(m, a0 - k + e, a1 + k - e, y1 - e, y1 + k - e, zc - d/2, zc + d/2);
  if (sill) bx(m, a0 - k - .04, a1 + k + .04, y0 - .05, y0 + .02, zc - d/2 - .04, zc + d/2 + .06);
}
// jendela lengkap di lubang (a0..a1, y0..y1) + roster di atasnya
function jendela(h, zc, t, o){
  o = o || {}; const m = o.kusen || M.kusen;
  kusen(h.a0, h.a1, h.y0, h.y1, zc, t, m, true);
  const n = Math.max(2, Math.round((h.a1 - h.a0)/.62)), w = (h.a1 - h.a0)/n, yt = h.y0 + (h.y1 - h.y0)*.72;
  for (let i = 1; i < n; i++) bx(m, h.a0 + i*w - .025, h.a0 + i*w + .025, h.y0, h.y1, zc - .04, zc + .04);
  bx(m, h.a0, h.a1, yt - .025, yt + .025, zc - .04, zc + .04);
  if (!o.tanpaKaca) bx(o.kaca || M.kaca, h.a0, h.a1, h.y0, h.y1, zc - .006, zc + .006);
  if (o.teralis){ for (let x = h.a0 + .12; x < h.a1 - .05; x += .14) bx(M.besiHitam, x - .008, x + .008, h.y0, h.y1, zc + t/2 + .02, zc + t/2 + .036); }
  if (h.roster) bx(M.roster, h.a0 + .004, h.a1 - .004, h.y1 + .055, h.y1 + h.roster - .004, zc - t/2 + .012, zc + t/2 - .012);
}
// pintu: daun berengsel di a0, membuka ke arah -z (ke dalam) sebesar sudut buka
function pintu(h, zc, t, o){
  o = o || {}; const w = h.a1 - h.a0, H = h.y1 - h.y0, m = o.daun || M.kayu;
  kusen(h.a0, h.a1, h.y0, h.y1, zc, t, o.kusen || M.kusenCoklat, false);
  const ganda = o.ganda, buka = o.buka ?? 1.25, lw = ganda ? w/2 : w;
  const daun = (hx, dir) => frame(hx, zc - t/2 - .02, dir*buka, () => {
    const xa = dir > 0 ? 0 : -lw, xb = dir > 0 ? lw : 0;
    bx(m, xa + .01, xb - .01, h.y0 + .012, h.y0 + H - .03, -.02, .02);
    bx(M.kusenCoklat, xa + .08, xb - .08, h.y0 + H*.55, h.y0 + H*.9, -.03, .03);
    if (!o.tanpaKaca) bx(M.kaca, xa + .14, xb - .14, h.y0 + H*.6, h.y0 + H*.86, -.035, .035);
    cy(M.besiAbu, .022, .022, .12, dir > 0 ? lw - .1 : -lw + .1, h.y0 + H*.47, 0, 8, Math.PI/2);
  });
  if (o.tutup){ bx(m, h.a0 + .02, h.a1 - .02, h.y0 + .012, h.y1 - .02, zc - .025, zc + .025); }
  else if (ganda){ daun(h.a0, 1); daun(h.a1, -1); } else daun(h.a0, 1);
  if (h.roster) bx(M.roster, h.a0 + .004, h.a1 - .004, h.y1 + .055, h.y1 + h.roster - .004, zc - t/2 + .012, zc + t/2 - .012);
}
// lubang standar
const LJ = (a0, a1, o) => Object.assign({a0, a1, y0:FL + .95, y1:FL + 2.35, roster:.42, k:'j'}, o || {});
const LP = (a0, a1, o) => Object.assign({a0, a1, y0:FL, y1:FL + 2.45, roster:.42, k:'p'}, o || {});
function pasangLubang(list, zc, t, oj, op){
  for (const h of list){ const hh = Object.assign({}, h); if (h.roster) hh.y1 = h.y1; if (h.k === 'p') pintu(hh, zc, t, Object.assign({}, op, h.op)); else if (h.k === 'j') jendela(hh, zc, t, Object.assign({}, oj, h.oj)); }
}
// lubang ditambah tinggi roster supaya dinding terbuka sampai atas roster
const potong = list => list.map(h => Object.assign({}, h, {y1:h.y1 + (h.roster || 0)}));

// ---------------------------------------------------------------- atap pelana
const ATAP = {};
function atapPelana(id, x0, x1, z0, z1, yE, o){
  o = o || {}; const prev = LAP; LAP = 'atap:' + id;
  const ov = o.ov ?? .7, half = (z1 - z0)/2 + ov, zm = (z0 + z1)/2, pitch = o.pitch ?? .5, rise = half*Math.tan(pitch), sl = half/Math.cos(pitch);
  const len = x1 - x0 + 2*ov, xm = (x0 + x1)/2, m = o.m || M.genteng;
  [-1, 1].forEach(s => {
    bc(m, len, .1, sl, xm, yE + rise/2 + .05, zm + s*half/2, 0, s*pitch);
    bc(M.lisplang, len + .04, .26, .04, xm, yE - .04, zm + s*(half + .02), 0);
    // papan les miring di ujung pelana
    [x0 - ov - .02, x1 + ov + .02].forEach(x => bc(M.lisplang, .05, .24, sl + .05, x, yE + rise/2 - .02, zm + s*half/2, 0, s*pitch));
  });
  bc(o.bubungan || M.gentengTua, len + .1, .18, .34, xm, yE + rise + .1, zm, 0);
  // segitiga pelana (dinding atas) di kedua ujung
  const tri = new THREE.Shape(); const hb = (z1 - z0)/2, he = rise*ov/half;
  tri.moveTo(-hb, 0); tri.lineTo(hb, 0); tri.lineTo(hb, he); tri.lineTo(0, rise); tri.lineTo(-hb, he); tri.closePath();
  const tg = new THREE.ExtrudeGeometry(tri, {depth:TW, bevelEnabled:false});
  [x0, x1 - TW].forEach(x => gm(tg.clone(), o.dinding || M.dinding, x, yE, zm, 0, Math.PI/2, 0));
  // plafon tipis (supaya dari bawah tak kelihatan bolong)
  bx(M.kusen, x0 - ov, x1 + ov, yE - .02, yE, z0 - ov, z1 + ov);
  LAP = prev; ATAP[id] = true;
}
function atapDatar(id, x0, x1, z0, z1, y, m){ const prev = LAP; LAP = 'atap:' + id; bx(m || M.beton, x0, x1, y, y + .25, z0, z1); bc(M.lisplang, x1 - x0 + .04, .3, .04, (x0 + x1)/2, y + .12, z1 + .02, 0); LAP = prev; }
function atapMiring(id, x0, x1, z0, z1, yLow, yHigh, m, ke){ // satu kemiringan; ke = +1 turun ke +z, -1 turun ke -z
  ke = ke || 1; const prev = LAP; LAP = 'atap:' + id; const d = z1 - z0, a = Math.atan2(yHigh - yLow, d), L = Math.hypot(d, yHigh - yLow);
  bc(m || M.seng, x1 - x0, .06, L, (x0 + x1)/2, (yLow + yHigh)/2, (z0 + z1)/2, 0, ke*a);
  bc(M.lisplang, x1 - x0 + .04, .2, .04, (x0 + x1)/2, yLow - .05, ke > 0 ? z1 + .02 : z0 - .02, 0); LAP = prev; }

// ---------------------------------------------------------------- registri ruang & lokasi (untuk tombol kamera)
const RUANG = [];
function daftar(id, label, cx, cz, w, d, atap, o){ const p = new V3(cx, 0, cz).applyMatrix4(FR); RUANG.push(Object.assign({id, label, x:p.x, z:p.z, w, d, atap}, o || {})); }

// ---------------------------------------------------------------- deret ruang (sayap kelas)
// Di frame lokal: ruang di z ∈ [-D, 0], selasar di z ∈ [0, C]. Ruang berurutan sepanjang +x.
function sayap(id, rooms, D, C, o){
  o = o || {}; const H = o.H || 3.6, top = FL + H, Lw = rooms.reduce((s, r) => s + r.L, 0);
  const pita = o.pita || [[FL, FL + 1.0, o.plint || M.plint], [FL + 1.0, top, o.dinding || M.dinding]];
  // pondasi & lantai
  bx(M.beton, -.3, Lw + .3, 0, FL - .02, -D - .3, C);
  bx(o.lantai || M.keramik, 0, Lw, FL - .02, FL, -D, 0);
  bx(o.lantaiSelasar || M.keramikAbu, -.3, Lw + .3, FL - .02, FL, 0, C);
  bx(M.beton, -.3, Lw + .3, 0, FL*.5, C, C + .35);                               // anak tangga panjang
  let x = 0;
  rooms.forEach((r, i) => {
    const hf = r.depan || [LP(x + .7, x + 1.7), LJ(x + 2.4, x + r.L*.5), LJ(x + r.L*.5 + .6, x + r.L - .6)];
    const hb = r.belakang || [LJ(x + .8, x + r.L/3 - .2), LJ(x + r.L/3 + .3, x + 2*r.L/3 - .3), LJ(x + 2*r.L/3 + .2, x + r.L - .8)];
    const pt = r.pita || pita;
    const xa = i === 0 ? x - TW/2 : x, xb = i === rooms.length - 1 ? x + r.L + TW/2 : x + r.L;
    dinding(xa, xb, 0, TW, pt, potong(hf)); pasangLubang(hf, 0, TW, r.oj || o.oj, r.op || o.op);
    dinding(xa, xb, -D, TW, pt, potong(hb)); pasangLubang(hb, -D, TW, r.oj || o.oj, r.op || o.op);
    if (r.lantai) bx(r.lantai, x + TW/2, x + r.L - TW/2, FL - .015, FL + .008, -D + TW/2, -TW/2);
    if (i === 0) dindingZ(-D + TW/2, -TW/2, x, TW, pt, r.kiri || []);
    dindingZ(-D + TW/2, -TW/2, x + r.L, TW, (rooms[i + 1] && rooms[i + 1].pita) || pt, r.kanan || []);
    // papan nama di atas pintu
    const pp = hf.find(h => h.k === 'p'); if (r.nama) papanNama(r.nama, r.lebarNama || 1.2, r.nama.indexOf('\n') >= 0 ? .5 : .34, pp ? (pp.a0 + pp.a1)/2 : x + 1.2, FL + 3.15, TW/2 + .03, 0, r.warnaNama || '#2f4f7f', '#fff');
    frame(x, 0, 0, () => { if (r.isi) r.isi(r.L, D); });
    daftar(r.id || (id + i), r.label || r.nama, x + r.L/2, -D/2, r.L, D, id, {grup:o.grup});
    x += r.L;
  });
  // balok atas & kolom selasar
  const md = o.dinding || M.dinding;
  bx(md, -TW/2, Lw + TW/2, top, top + .3, -TW/2, TW/2); bx(md, -TW/2, Lw + TW/2, top, top + .3, -D - TW/2, -D + TW/2);
  { let xx = 0; for (let i = 0; i <= rooms.length; i++){ bx(md, xx - TW/2, xx + TW/2, top, top + .3, -D, 0); if (i < rooms.length) xx += rooms[i].L; } }
  const kol = o.kolom || M.kusen;
  for (let k = 0; k <= Math.round(Lw/3.2); k++){ const cx = k*Lw/Math.round(Lw/3.2);
    bx(kol, cx - .16, cx + .16, FL, top, C - .45, C - .13); bx(o.kakiKolom || M.batuAlam, cx - .2, cx + .2, FL, FL + .6, C - .49, C - .09); }
  bx(o.dinding || M.dinding, -.3, Lw + .3, top, top + .3, C - .5, C - .08);
  if (o.atap !== false) atapPelana(id, 0, Lw, -D - TW/2, C - .08, top + .3, {dinding:o.dinding || M.dinding, pitch:o.pitch});
  return Lw;
}

// ---------------------------------------------------------------- isi ruang
function isiKelas(nama){
  return (L, D) => {
    const v0 = -D;
    // papan tulis di dinding u=0 menghadap +x
    put(P('papan'), .12, -D/2, Math.PI/2);
    tempel(T('jam'), .1, -D/2 - .1, Math.PI/2, 3.0, .3);
    put(P('guru'), 1.7, -D + 1.6, Math.PI/2);
    // 4 kolom x 4 baris meja ganda
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) put(P('siswa'), 3.05 + r*1.38, -D + 1.15 + c*1.86, Math.PI/2);
    put(P('lemari'), L - .42, -D + 1.3, -Math.PI/2, FL, .9);
    put(P('papanabsen'), L - .45, -2.6, -Math.PI/2, FL, .85);
    put(tpl('mading', mading), L - .1, -D/2 - .3, -Math.PI/2, FL + 1.0, 1);
    tempel(T('kipas'), .2, -D + .9, Math.PI/2, 2.7, .45);
    tempel(T('kalender'), L - .1, -1.0, -Math.PI/2, 1.9, .4);
    put(T('sampahrumah'), L - .5, -.45, 0, FL, .6);
    // jadwal pelajaran & foto di dinding depan
    papanNama('JADWAL\nPELAJARAN', .9, .6, .09, FL + 2.1, -1.25, Math.PI/2, '#fffaf0', '#2f4f7f');
    papanNama(nama, .9, .35, .09, FL + 3.0, -D + 1.2, Math.PI/2, '#2f6f4f', '#fff');
  };
}
function mading(g){ // papan gabus sederhana berisi kertas tempel
  const b = (w, h, d, c, x, y, z, rz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, {r:.8})); o.position.set(x, y, z); o.rotation.z = rz || 0; o.castShadow = true; g.add(o); };
  b(2.0, 1.2, .04, '#74482a', 0, .6, .02); b(1.9, 1.1, .02, '#c9955a', 0, .6, .045);
  ['#ffffff', '#ffe9a8', '#cfe6f5', '#f6c9c9', '#d6f0d0', '#ffffff', '#ffe9a8'].forEach((c, i) => b(.32 + (i % 3)*.06, .38 - (i % 2)*.08, .01, c, -.7 + i*.24, .62 + (i % 2 ? .22 : -.2), .06, (i % 3 - 1)*.06));
}
function isiLabKomputer(L, D){
  put(P('papan'), .12, -D/2, Math.PI/2);
  put(P('mejakomputer'), 1.6, -D + 1.6, -Math.PI/2);
  for (let r = 0; r < 5; r++) [-6.9, -5.2, -2.8, -1.1].forEach(z => put(P('mejakomputer'), 3.2 + r*2.2, z, Math.PI/2));
  put(P('lemari'), L - .42, -D + 1.2, -Math.PI/2, FL, .9);
  tempel(T('ac'), .15, -1.6, Math.PI/2, 3.0, .5); tempel(T('ac'), L - .15, -D/2, -Math.PI/2, 3.0, .5);
  tempel(T('jam'), .1, -D/2 - 1.9, Math.PI/2, 2.6, .28);
  papanNama('LAB KOMPUTER', 1.4, .32, L - .09, FL + 2.6, -2.4, -Math.PI/2, '#2f4f7f', '#fff');
}
function mejaLab(g){
  const top = mat('#2b2f36', {r:.35}), lem = PERABOT.kayu('#d4a56a'), keramik = mat('#ffffff', {r:.3});
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const c = (r0, r1, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 14), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  b(2.6, .84, 1.1, lem, 0, .42, 0); b(2.7, .05, 1.2, top, 0, .87, 0);
  for (let i = -1; i <= 1; i++){ b(.78, .62, .02, PERABOT.kayu('#a86f3e'), i*.86, .44, .56); }
  b(.4, .06, .3, keramik, 0, .9, 0); const kr = c(.015, .015, .38, mat('#c9ced3', {m:.8, r:.25}), 0, 1.08, -.12); const ks = c(.015, .015, .16, mat('#c9ced3', {m:.8, r:.25}), 0, 1.25, -.05); ks.rotation.x = Math.PI/2;
  // mikroskop
  [-.85, .85].forEach(x => { const hm = mat('#2c3e66', {r:.4}); b(.16, .03, .2, hm, x, .91, .1); c(.02, .02, .25, hm, x, 1.03, .04).rotation.x = -.3; c(.03, .025, .16, mat('#e8e8e8', {r:.3}), x, 1.16, .1).rotation.x = .35; b(.12, .02, .12, hm, x, .99, .12); });
  // gelas kimia & tabung reaksi
  [[-.4, .25], [.45, .3]].forEach(([x, z]) => { const gl = c(.05, .05, .12, mat('#bfe6f5', {tr:true, op:.4, r:.05}), x, .96, z); c(.046, .046, .06, mat(x < 0 ? '#58c070' : '#e05a7a', {r:.2}), x, .93, z); });
  // bangku
  [-1, 1].forEach(s => [-.85, 0, .85].forEach(x => { c(.17, .17, .05, mat('#3a7fd0', {r:.5}), x, .375, s*.85); c(.025, .025, .36, mat('#555a60', {m:.6}), x, .18, s*.85); c(.13, .16, .02, mat('#555a60', {m:.6}), x, .01, s*.85); }));
}
function rangka(g){ // model kerangka manusia sederhana
  const tl = mat('#f1ead6', {r:.5}), c = (r0, r1, h, x, y, z, rz) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 10), tl); o.position.set(x, y, z); o.rotation.z = rz || 0; o.castShadow = true; g.add(o); };
  const s = (r, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), tl); o.position.set(x, y, z); o.castShadow = true; g.add(o); };
  s(.11, 0, 1.62, 0); c(.02, .02, .6, 0, 1.2, 0); for (let i = 0; i < 5; i++){ const o = new THREE.Mesh(new THREE.TorusGeometry(.12 - i*.008, .012, 6, 18, Math.PI*1.6), tl); o.position.set(0, 1.4 - i*.06, .02); o.rotation.x = Math.PI/2; o.rotation.z = -Math.PI*.3; g.add(o); }
  c(.13, .1, .1, 0, .9, 0); [-1, 1].forEach(k => { c(.022, .02, .45, k*.08, .62, 0); c(.02, .018, .42, k*.08, .2, 0); c(.02, .018, .3, k*.18, 1.32, 0, k*.25); c(.016, .014, .27, k*.25, 1.05, 0, k*.1); });
  c(.012, .012, 1.8, -.25, .9, -.15); const b = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .04, 16), mat('#555a60', {m:.5})); b.position.set(0, .02, 0); g.add(b);
}
function akuarium(g){
  const k = new THREE.Mesh(new THREE.BoxGeometry(.8, .45, .35), mat('#bfe6f5', {tr:true, op:.3, r:.05})); k.position.y = .225; g.add(k);
  const a = new THREE.Mesh(new THREE.BoxGeometry(.78, .36, .33), mat('#3fa7c9', {tr:true, op:.45, r:.05})); a.position.y = .19; g.add(a);
  const p = new THREE.Mesh(new THREE.BoxGeometry(.78, .05, .33), mat('#d8c79a')); p.position.y = .025; g.add(p);
  for (let i = 0; i < 4; i++){ const f = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), mat(['#f2803a', '#f2c230', '#e8455a', '#ffffff'][i])); f.scale.set(1.6, 1, .6); f.position.set(-.25 + i*.16, .15 + (i % 2)*.1, -.05 + (i % 3)*.05); g.add(f); }
  for (let i = 0; i < 3; i++){ const r = new THREE.Mesh(new THREE.ConeGeometry(.03, .2, 5), mat('#3f9a55')); r.position.set(.3 - i*.08, .13, .08); g.add(r); }
}
function poster(judul, gambar){ return tx(512, 360, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6f4f'; g.fillRect(0, 0, w, 64); g.fillStyle = '#fff'; g.font = '800 34px sans-serif'; g.textAlign = 'center'; g.fillText(judul, w/2, 44); gambar(g, w, h); }); }
const POSTER = {
  sel: poster('SEL TUMBUHAN', (g, w, h) => { g.fillStyle = '#c9eab0'; g.strokeStyle = '#3f7f45'; g.lineWidth = 6; g.fillRect(120, 90, 270, 240); g.strokeRect(120, 90, 270, 240); g.fillStyle = '#7d5ab8'; g.beginPath(); g.arc(255, 205, 40, 0, 7); g.fill(); g.fillStyle = '#3f9a55'; for (let i = 0; i < 9; i++){ g.beginPath(); g.ellipse(150 + (i % 3)*90, 120 + Math.floor(i/3)*85, 18, 10, i, 0, 7); g.fill(); } }),
  jantung: poster('PEREDARAN DARAH', (g) => { g.fillStyle = '#d8323c'; g.beginPath(); g.moveTo(256, 320); g.bezierCurveTo(120, 230, 150, 110, 230, 130); g.bezierCurveTo(250, 135, 256, 150, 256, 160); g.bezierCurveTo(256, 150, 262, 135, 282, 130); g.bezierCurveTo(362, 110, 392, 230, 256, 320); g.fill(); g.strokeStyle = '#3a6fd0'; g.lineWidth = 10; g.beginPath(); g.moveTo(230, 130); g.lineTo(200, 80); g.moveTo(290, 130); g.lineTo(330, 80); g.stroke(); }),
  daun: poster('FOTOSINTESIS', (g) => { g.fillStyle = '#f2c230'; g.beginPath(); g.arc(90, 120, 36, 0, 7); g.fill(); g.fillStyle = '#3f9a55'; g.beginPath(); g.ellipse(280, 220, 140, 70, -.4, 0, 7); g.fill(); g.strokeStyle = '#2f6f3f'; g.lineWidth = 5; g.beginPath(); g.moveTo(160, 280); g.lineTo(400, 160); g.stroke(); g.fillStyle = '#2f4f7f'; g.font = '700 26px sans-serif'; g.fillText('CO₂ + H₂O → O₂', 300, 330); })
};
function isiLabBiologi(L, D){
  put(P('papan'), .12, -D/2, Math.PI/2);
  const ml = tpl('mejalab', mejaLab);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) put(ml, 3.6 + r*3.4, -D + 2.1 + c*3.8, Math.PI/2);
  put(ml, 1.5, -D/2, Math.PI/2, FL, .9);
  put(P('lemari'), L - .42, -D + 1.3, -Math.PI/2, FL, .9); put(P('lemari'), L - .42, -D + 3.3, -Math.PI/2, FL, .9);
  put(tpl('rangka', rangka), L - .8, -1.0, -Math.PI/2 - .4);
  put(tpl('akuarium', akuarium), L - .5, -D + 5.3, -Math.PI/2, FL + .8, 1);
  bx(M.kayu, L - .9, L - .1, FL, FL + .8, -D + 4.6, -D + 6.0);
  gambarPlane(POSTER.sel, 1.2, .85, L - .09, FL + 2.2, -D + 4.3, -Math.PI/2);
  gambarPlane(POSTER.jantung, 1.2, .85, .09, FL + 2.2, -1.2, Math.PI/2);
  gambarPlane(POSTER.daun, 1.2, .85, .09, FL + 2.2, -D + 1.2, Math.PI/2);
  tempel(T('ac'), L - .15, -D/2 + 1.5, -Math.PI/2, 3.0, .5);
  // pot tanaman di ambang jendela belakang
  [1.5, 3, 4.3, 6.5, 8, 9.4, 11.5, 13].forEach((u, i) => put(tpl('potKecil', potKecil), u, -D + .17, i, FL + .97, 1));
}
function potKecil(g){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .07, .14, 12), mat('#c46a3a', {r:.8})); p.position.y = .07; p.castShadow = true; g.add(p);
  for (let i = 0; i < 6; i++){ const d = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), mat(['#3f9a55', '#4fae5f', '#2f7f45'][i % 3])); d.position.set(Math.cos(i)*.05, .2 + (i % 2)*.05, Math.sin(i)*.05); d.scale.y = .8; d.castShadow = true; g.add(d); } }
function mejaBaca(g){
  const k = PERABOT.kayu('#d4a56a'), kt = PERABOT.kayu('#74482a');
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  b(2.2, .06, 1.0, k, 0, .75, 0); [-1, 1].forEach(sx => [-1, 1].forEach(sz => b(.07, .72, .07, kt, sx*1.0, .36, sz*.42))); b(.2, .3, .28, mat('#3f6fa8'), -.6, .93, .1); b(.25, .02, .32, mat('#f4f3ee'), .4, .79, -.1);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, .12, 12, 1, true), mat('#2f6f4f', {ds:true})); lamp.position.set(.8, 1.05, 0); g.add(lamp); b(.02, .28, .02, mat('#333'), .8, .9, 0);
}
function isiPerpus(L, D){
  for (let i = 0; i < 4; i++) put(P('perpus'), L*.48 + i*3.0, -D + .42, 0);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++){ put(P('perpus'), L*.52 + i*3.6, -D + 2.6 + r*2.0, 0, FL, .92); put(P('perpus'), L*.52 + i*3.6, -D + 2.6 + r*2.0 - .62, Math.PI, FL, .92); }
  const mb = tpl('mejaBaca', mejaBaca), ku = T('kursi');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++){ const x = 2.2 + i*3.0, z = -D + 2.4 + j*3.2; put(mb, x, z, 0);
    [-.6, .6].forEach(dx => { put(ku, x + dx, z - .75, 0, FL, .68); put(ku, x + dx, z + .75, Math.PI, FL, .68); }); }
  put(P('guru'), 10.8, -1.6, 0);
  put(P('mejakomputer:dewasa'), 13.0, -1.7, 0);
  put(P('pojok'), L - 2.2, -1.7, Math.PI);
  put(P('rakbuku'), .35, -D + 1.6, Math.PI/2); put(P('rakbuku'), .35, -D + 3.2, Math.PI/2);
  tempel(T('jam'), L - .1, -D/2, -Math.PI/2, 2.9, .3);
  tempel(T('ac'), .15, -D + 5.2, Math.PI/2, 3.0, .5);
  papanNama('HARAP TENANG', 1.4, .3, .09, FL + 2.7, -D + 2.4, Math.PI/2, '#74482a', '#fff');
}
function isiGuru(L, D){
  const gr = P('guru');
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) put(gr, 2.0 + i*2.4, r ? -3.6 : -6.6, 0);
  // meja rapat & sofa
  put(T('makan'), L - 3.2, -D + 2.4, 0, FL, .9); put(T('makan'), L - 5.0, -D + 2.4, 0, FL, .9);
  const s3 = tpl('sofa3', g => g.add(TAMU.build(3, '#5d7f68'))), s1 = tpl('sofa1', g => g.add(TAMU.build(1, '#5d7f68')));
  put(s3, L - 4.0, -1.0, Math.PI, FL, .72); put(s1, L - 6.3, -2.2, Math.PI/2, FL, .72);
  put(P('lemari'), L - .42, -D + 1.2, -Math.PI/2, FL, .9); put(P('lemari'), L - .42, -D + 3.2, -Math.PI/2, FL, .9);
  put(P('lemari'), .42, -D + 1.2, Math.PI/2, FL, .9);
  put(P('pengumuman'), .45, -D + 3.6, Math.PI/2, FL, .9);
  put(T('galon'), L - .5, -2.4, -Math.PI/2, FL, .55); put(T('kulkas'), L - .6, -3.3, -Math.PI/2, FL, .72);
  put(T('kipasberdiri'), 13.3, -D + .6, -.5, FL, .7);
  tempel(T('ac'), L/3, -D + .15, 0, 3.0, .5); tempel(T('ac'), 2*L/3, -D + .15, 0, 3.0, .5);
  tempel(T('jam'), L - .1, -D/2 - .3, -Math.PI/2, 2.9, .3); tempel(T('kalender'), .1, -1.6, Math.PI/2, 1.9, .4);
  papanNama('VISI: UNGGUL DALAM PRESTASI\nBERBUDI PEKERTI LUHUR', 2.2, .55, L/2, FL + 2.7, -D + .09, 0, '#fffaf0', '#2f4f7f');
}
function isiTU(L, D){
  put(P('lobby'), 16.3, -3.0, 0);
  for (let i = 0; i < 4; i++) put(P('mejakomputer:dewasa'), 9.5 + i*2.6, -D + 1.4, Math.PI);
  for (let i = 0; i < 2; i++) put(P('mejakomputer:dewasa'), 10.8 + i*2.6, -D + 4.2, Math.PI);
  for (let i = 0; i < 4; i++) put(P('lemari'), 1.5 + i*1.9, -D + .4, 0, FL, .9);
  put(P('lemari'), L - .42, -D + 2.0, -Math.PI/2, FL, .9); put(P('lemari'), L - .42, -D + 4.0, -Math.PI/2, FL, .9);
  const s3 = tpl('sofa3b', g => g.add(TAMU.build(3, '#4a6a8f'))); put(s3, 4.0, -1.0, Math.PI, FL, .72);
  put(T('galon'), L - .5, -1.2, -Math.PI/2, FL, .55);
  tempel(T('ac'), L/2, -D + .15, 0, 3.0, .5); tempel(T('jam'), .1, -D/2, Math.PI/2, 2.9, .3);
}
function isiLobby(L, D){
  [-2.4, -5.6].forEach(z => { put(P('piagam'), .5, z, Math.PI/2, FL, .95); put(P('piagam'), L - .5, z, -Math.PI/2, FL, .95); });
  put(T('vas'), 1.0, -.8, 0, FL, .6); put(T('vas'), L - 1.0, -.8, 0, FL, .6);
  put(P('keset', {buang:'x'}), L/2, -.9, 0, FL, 1);
}
function isiKantin(L, D){
  for (let i = 0; i < 5; i++) put(P('etalase'), 2.4 + i*4.4, -D + .9, 0);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) put(P('kantin'), 2.6 + i*4.4, -D + 4.6 + j*2.9, 0);
  put(P('kulkas'), L - .7, -D + .7, 0); put(T('kulkas'), L - 1.8, -D + .7, 0, FL, .7);
  put(P('wastafel'), .5, -2.0, Math.PI/2, FL, .8);
  put(P('sampah'), L - 1.6, -.6, Math.PI, FL, .7);
}

// ---------------------------------------------------------------- toilet
function bilik(n, L, D, depan, kotor){ // n bilik sepanjang dinding belakang, kedalaman bilik 1.7
  const bw = L/n, db = 1.75, sekat = kotor ? M.plintKotor : M.keramikBiru, wc = kotor ? P('wcjongkok:kotor', {buang:'dinding alas', warnai:kotorkan}) : P('wcjongkok', {buang:'dinding alas'});
  for (let i = 0; i < n; i++){
    const x0 = i*bw, cx = x0 + bw/2;
    if (i > 0) bx(sekat, x0 - .04, x0 + .04, FL, FL + 2.1, -D, -D + db);
    put(wc, cx, -D + .95, 0, FL, .8);
    // daun pintu bilik
    const rusak = kotor && i === 1;
    if (rusak) frame(cx + .3, -D + db + .35, .9, () => bx(M.kayuTua, -.35, .35, FL + .02, FL + .06, -.9, .9));                  // pintu copot tergeletak
    else if (kotor) frame(x0 + .1, -D + db, .5, () => bx(M.kayuTua, 0, bw - .2, FL + .15, FL + 1.95, -.02, .02), 0);
    else frame(x0 + .08, -D + db, .25, () => { bx(M.plintBiru, 0, bw - .16, FL + .12, FL + 2.0, -.025, .025); });
    if (!rusak) bx(sekat, x0 + .02, x0 + .08, FL, FL + 2.1, -D + db - .05, -D + db + .05);
  }
  bx(sekat, 0, L, FL + 2.05, FL + 2.12, -D + db - .03, -D + db + .03);
}
function kotorkan(m){ const n = m.clone(); n.color = m.color.clone().lerp(new THREE.Color('#7d7048'), .45); n.roughness = .9; if (n.transparent){ n.color.set('#5f6b3a'); n.opacity = .7; } return n; }
function isiToilet(jenis){
  return (L, D) => {
    bilik(3, L, D, true, false);
    if (jenis === 'pria') for (let i = 0; i < 3; i++){ frame(.12, -.9 - i*.8, Math.PI/2, () => { bc(M.putih, .4, .55, .3, 0, FL + .85, .12); bc(M.besiAbu, .04, .5, .04, 0, FL + 1.4, .04); }); }
    put(P('wastafel', {buang:'alas'}), L - .45, -1.5, -Math.PI/2, FL, .75);
    put(T('emberkecil'), .6, -D + 2.2, 0, FL, .45);
    put(T('pel'), L - .3, -D + 2.0, 0, FL, .7);
  };
}
function isiToiletLama(L, D){
  bilik(2, L, D, true, true);
  put(P('wastafel:kotor', {buang:'alas', warnai:kotorkan}), L - .45, -1.3, -Math.PI/2 + .05, FL, .75);
  // puing, genangan, lumut, sarang laba-laba
  const pu = mat('#9a8f78', {r:.95});
  for (let i = 0; i < 26; i++) bc(i % 3 ? pu : M.keramikKotor, .08 + rnd()*.18, .03 + rnd()*.05, .08 + rnd()*.18, .4 + rnd()*(L - .8), FL + .03, -.3 - rnd()*(D - 2.4), rnd()*3);
  gm(new THREE.CircleGeometry(.7, 20), M.airKotor, L*.45, FL + .012, -D + 2.4, -Math.PI/2, 0, 0, 1, 'kaca');
  gm(new THREE.CircleGeometry(.45, 18), M.airKotor, L*.7, FL + .012, -1.2, -Math.PI/2, 0, 0, 1, 'kaca');
  put(T('emberkecil:kotor', {warnai:kotorkan}), .7, -1.0, 0, FL, .45);
  frame(L*.3, -1.4, .8, () => put(T('emberbulat:kotor', {warnai:kotorkan}), 0, 0, 0, FL + .25, .4));
  const sl = mat('#f4f4f0', {tr:true, op:.35, ds:true, r:1});
  [[.2, -D + .2], [L - .2, -D + .2], [.2, -.2]].forEach(([x, z], i) => gm(new THREE.CircleGeometry(.45, 8, 0, Math.PI/2), sl, x, FL + 3.2, z, 0, i*1.6, 0, 1, 'kaca'));
  for (let i = 0; i < 9; i++) bc(M.daun, .05, .4 + rnd()*.6, .05, .1 + rnd()*.3, FL + .4, -D + .5 + rnd()*(D - 1), 0, 0, (rnd() - .5)*.6);
}

// ---------------------------------------------------------------- pohon & tanaman
const VAR = {};
function redup(m){ if (m && m.isMeshToonMaterial && !m.userData.redup){ m.color.multiplyScalar(.78); m.userData.redup = 1; } return m; }
function varian(k, f){ if (!VAR[k]){ const g = f(); if (g.userData.recolor) g.userData.recolor(); g.traverse(m => { if (m.isMesh){ redup(m.material); const tn = m.material && m.material.isMeshToonMaterial; m.castShadow = !!tn; m.receiveShadow = !!tn; } }); VAR[k] = g; } return VAR[k]; }
const TR = POHON.TREES;
const POHONV = {
  rimbun: () => varian('rimbun', () => POHON.makeTree(TR.rimbun)),
  akasia: () => varian('akasia', () => POHON.makeTree(TR.akasia)),
  ramping: () => varian('ramping', () => POHON.makeTree(TR.ramping)),
  juntai: () => varian('juntai', () => POHON.makeTree(TR.juntai)),
  apel: () => varian('apel', () => POHON.makeTree(TR.apel)),
  kelapa: () => varian('kelapa', () => POHON.makePalm('tegak')),
  palem: () => varian('palem', () => POHON.makePalm('royal'))
};
// salinan ringan: geometri, material & atribut instance dibagi pakai
// three r128: material yang dipakai bersama oleh InstancedMesh berwarna dan tak berwarna membuat render galat, jadi semua diberi warna (putih = tidak berubah)
const putihInstans = n => new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1), 3);
function salin(o){
  let n;
  if (o.isInstancedMesh){ n = new THREE.InstancedMesh(o.geometry, o.material, o.count); n.instanceMatrix.copy(o.instanceMatrix); n.instanceColor = o.instanceColor ? o.instanceColor.clone() : putihInstans(o.count); }
  else if (o.isMesh) n = new THREE.Mesh(o.geometry, o.material);
  else if (o.isPoints) n = new THREE.Points(o.geometry, o.material);
  else n = new THREE.Group();
  n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale);
  n.castShadow = o.castShadow; n.receiveShadow = o.receiveShadow; n.frustumCulled = o.frustumCulled; n.visible = o.visible; n.renderOrder = o.renderOrder;
  o.children.forEach(c => n.add(salin(c))); return n;
}
// --- tanaman ringan (di-instance) bergaya toon + garis tepi seperti koleksi pohon
const ICO1 = new THREE.IcosahedronGeometry(1, 1), ICO0 = new THREE.IcosahedronGeometry(1, 0), KER = new THREE.ConeGeometry(1, 1, 5);
const TM = {}, OM = {};
const toonM = c => TM[c] || (TM[c] = redup(POHON.toon(c))), outM = c => OM[c] || (OM[c] = POHON.outl(c));
function gumpal(g, geo, c, x, y, z, sx, sy, sz, garis){
  const o = new THREE.Mesh(geo, toonM(c)); o.position.set(x, y, z); o.scale.set(sx, sy ?? sx, sz ?? sx); o.rotation.set(x*3.1, z*2.3, y*1.7); o.castShadow = true; g.add(o);
  if (garis){ const q = new THREE.Mesh(geo, outM(c)); q.position.copy(o.position); q.rotation.copy(o.rotation); q.scale.copy(o.scale).multiplyScalar(1.06); q.castShadow = false; g.add(q); }
  return o;
}
const HIJAU = ['#3f8f4f', '#2f7f45', '#4fa457', '#5aae5a'], WBUNGA = ['#e8455a', '#f2c230', '#f08ac0', '#ffffff', '#9b6ee0', '#f2803a', '#d6203a'];
function semakBunga(ci){ return g => { let s = 11 + ci*7; const r = () => (s = (s*16807) % 2147483647)/2147483647;
  for (let i = 0; i < 4; i++){ const a = i*1.7, d = i ? .16 : 0; gumpal(g, ICO1, HIJAU[i % 4], Math.cos(a)*d, .2 + (i ? 0 : .06), Math.sin(a)*d, .24 + r()*.06, .2, .24, true); }
  if (ci >= 0) for (let i = 0; i < 12; i++){ const a = r()*6.3, d = r()*.28, y = .24 + (.3 - d)*.5; gumpal(g, ICO0, WBUNGA[ci % WBUNGA.length], Math.cos(a)*d, y + .06, Math.sin(a)*d, .045); }
}; }
function semakRapi(g){ for (let i = 0; i < 3; i++) gumpal(g, ICO1, HIJAU[i % 2], (i - 1)*.42, .42, 0, .5, .44, .46, true); }
function bungaPetak(ci){ return g => { for (let i = 0; i < 7; i++){ const a = i*.9, d = .08 + (i % 3)*.07, x = Math.cos(a)*d, z = Math.sin(a)*d, h = .22 + (i % 3)*.06;
  const st = new THREE.Mesh(KER, toonM('#3f8f4f')); st.scale.set(.012, h, .012); st.position.set(x, h/2, z); g.add(st);
  gumpal(g, ICO0, WBUNGA[(ci + i) % WBUNGA.length], x, h + .02, z, .05); gumpal(g, KER, '#4fa457', x*.6, .06, z*.6, .06, .14, .06); } }; }
function lavender(g){ gumpal(g, ICO1, '#4f8f4f', 0, .1, 0, .2, .1, .2, true); for (let i = 0; i < 9; i++){ const a = i*.7, d = .06 + (i % 3)*.05; const o = new THREE.Mesh(KER, toonM('#8b6ed8')); o.scale.set(.03, .22, .03); o.position.set(Math.cos(a)*d, .32 + (i % 2)*.05, Math.sin(a)*d); o.castShadow = true; g.add(o); } }
function rumputLiar(g){ for (let i = 0; i < 9; i++){ const o = new THREE.Mesh(KER, toonM(i % 2 ? '#6f9a3a' : '#8aa848')); o.scale.set(.025, .3 + (i % 3)*.12, .025); o.position.set(Math.cos(i*2.1)*.12, .17, Math.sin(i*2.1)*.12); o.rotation.z = (i % 3 - 1)*.3; g.add(o); } }
// pohon sederhana (dari jauh), ukurannya menyamai pohon detail
const BENTUK = {
  rimbun:{h:9.1, w:5.0, c:['#196a4c', '#298654', '#349055']}, akasia:{h:8.6, w:6.6, c:['#288553', '#308d55', '#4aa156'], pipih:1},
  ramping:{h:10.6, w:4.0, c:['#1a6c4d', '#2a8854', '#379255']}, juntai:{h:8.7, w:5.6, c:['#3a9555', '#409955', '#2a8854'], juntai:1},
  apel:{h:7.2, w:4.8, c:['#2e8c55', '#389455', '#469d56'], buah:1}
};
function pohonSederhana(k){ return g => {
  if (k === 'kelapa' || k === 'palem'){
    const H = k === 'palem' ? 11.2 : 8.4; let x = 0;
    for (let i = 0; i < 6; i++){ const o = new THREE.Mesh(new THREE.CylinderGeometry(.2 - i*.012, .24 - i*.012, H/6 + .05, 7), toonM(k === 'palem' ? '#b7aa95' : '#8d6e52')); o.position.set(x, H/12 + i*H/6, 0); o.castShadow = true; g.add(o); x += k === 'palem' ? 0 : .06; }
    for (let i = 0; i < 9; i++){ const a = i/9*6.283, f = new THREE.Group(); f.position.set(x, H, 0); f.rotation.y = a; g.add(f);
      const d = new THREE.Mesh(new THREE.ConeGeometry(.45, 3.2, 4), toonM(i % 2 ? '#3f9a4f' : '#2f8545')); d.scale.z = .18; d.rotation.z = -Math.PI/2 - .35; d.position.set(1.5, -.35, 0); d.castShadow = true; f.add(d); }
    if (k === 'kelapa') for (let i = 0; i < 4; i++) gumpal(g, ICO1, '#7a8a2a', x + Math.cos(i*1.6)*.25, H - .35, Math.sin(i*1.6)*.25, .18);
    return; }
  const B = BENTUK[k], H = B.h, W = B.w;
  const b = (r0, r1, h, x, y, z, rx, rz) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 8), toonM('#7a5236')); o.position.set(x, y, z); o.rotation.set(rx || 0, 0, rz || 0); o.castShadow = true; g.add(o); };
  b(.32, .5, H*.45, 0, H*.22, 0); b(.14, .22, H*.3, W*.18, H*.5, 0, 0, -.6); b(.14, .22, H*.3, -W*.16, H*.52, .1, .2, .6);
  const cy = H*(B.juntai ? .66 : .7), ry = B.pipih ? .32 : .42;
  const pos = [[0, H*.78, 0, .95], [W*.55, cy, 0, .75], [-W*.55, cy, .2, .78], [0, cy - .2, W*.5, .72], [.2, cy, -W*.5, .74], [W*.35, H*.86, W*.3, .6], [-W*.3, H*.84, -W*.3, .62]];
  pos.forEach(([x, y, z, f], i) => gumpal(g, ICO1, B.c[i % 3], x, y, z, W*.5*f, H*ry*f*(B.pipih ? .7 : 1), W*.5*f, true));
  if (B.juntai) for (let i = 0; i < 10; i++){ const a = i/10*6.283; gumpal(g, KER, B.c[i % 3], Math.cos(a)*W*.85, cy - 1.6, Math.sin(a)*W*.85, .55, -2.2, .55); }
  if (B.buah) for (let i = 0; i < 12; i++){ const a = i*2.4; gumpal(g, ICO0, '#d8323c', Math.cos(a)*W*.8, cy + (i % 3 - 1)*.8, Math.sin(a)*W*.8, .2); }
}; }
const POHONLIST = [];
function pohon(k, x, z, s, y){
  s = s ?? (.55 + rnd()*.2); const ry = rnd()*6.3, t = tpl('pohonS:' + k, pohonSederhana(k)); t.lapis = 'tanaman';
  put(t, x, z, ry, y || 0, s);
  const p = new V3(x, y || 0, z).applyMatrix4(FR); POHONLIST.push({k, t, i:t.list.length - 1, x:p.x, y:p.y, z:p.z, s, ry, det:null, dekat:false});
}
const tanamT = (t, x, z, ry, y, s) => { t.lapis = 'tanaman'; put(t, x, z, ry ?? rnd()*6.3, y || 0, s || 1); };
const SB = i => tpl('semakBunga' + i, semakBunga(i)), BP = i => tpl('bungaPetak' + i, bungaPetak(i));
function bedengan(x0, x1, z0, z1, isi, tepi){ // petak bunga dengan pinggiran bata
  bx(M.tanah, x0, x1, 0, .16, z0, z1);
  const t = .12, h = .24, m = tepi || M.bata;
  bx(m, x0 - t, x1 + t, 0, h, z0 - t, z0); bx(m, x0 - t, x1 + t, 0, h, z1, z1 + t); bx(m, x0 - t, x0, 0, h, z0, z1); bx(m, x1, x1 + t, 0, h, z0, z1);
  const n = Math.max(2, Math.round((x1 - x0)*(z1 - z0)*1.3));
  for (let i = 0; i < n; i++){ const x = x0 + .3 + rnd()*(x1 - x0 - .6), z = z0 + .3 + rnd()*(z1 - z0 - .6); const k = isi === undefined ? Math.floor(rnd()*5) : isi;
    if (k <= 1) tanamT(BP(Math.floor(rnd()*7)), x, z, undefined, .16, 1.1 + rnd()*.5);
    else if (k === 2) tanamT(lavT(), x, z, undefined, .16, 1.2);
    else tanamT(SB(Math.floor(rnd()*7)), x, z, undefined, .16, 1 + rnd()*.5); }
}
const lavT = () => tpl('lavender', lavender), rapiT = () => tpl('semakRapi', semakRapi);
// pohon detail muncul bila kamera dekat
let _hitung = 0;
function perbaruiPohon(paksa){
  if (!paksa && (_hitung++ % 10)) return;
  const c = camera.position, R2 = (78)**2, near = [];
  for (const p of POHONLIST){ const dx = p.x*S - c.x, dy = p.y*S + 6 - c.y, dz = p.z*S - c.z; p.d = dx*dx + dy*dy + dz*dz; if (p.d < R2) near.push(p); }
  near.sort((a, b) => a.d - b.d); const mau = new Set(near.slice(0, 16));
  const nol = new THREE.Matrix4().makeScale(0, 0, 0), tmp = new THREE.Matrix4(), ubah = new Set();
  for (const p of POHONLIST){
    const w = mau.has(p); if (w === p.dekat) continue; p.dekat = w;
    if (w && !p.det){ const d = salin(POHONV[p.k]()); d.position.set(p.x, p.y, p.z); d.scale.setScalar(p.s); d.rotation.y = p.ry; lapis('tanaman').add(d); p.det = d; }
    if (p.det) p.det.visible = w;
    for (const {im, p:pt} of (p.t.meshes || [])){ if (w) im.setMatrixAt(p.i, nol); else { tmp.multiplyMatrices(p.t.list[p.i], pt.mx); im.setMatrixAt(p.i, tmp); } ubah.add(im); }
  }
  ubah.forEach(im => im.instanceMatrix.needsUpdate = true);
}

// ---------------------------------------------------------------- benda luar kecil
function sepeda(warna){ return g => {
  const fm = mat(warna, {r:.4, m:.3}), hb = mat('#26282c', {r:.6}), cr = mat('#c9ced3', {r:.25, m:.8});
  const add = (geo, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; g.add(o); return o; };
  [-.52, .52].forEach(x => { add(new THREE.TorusGeometry(.33, .028, 8, 28), hb, x, .35, 0); add(new THREE.TorusGeometry(.3, .006, 4, 20), cr, x, .35, 0); add(new THREE.CylinderGeometry(.04, .04, .06, 10), cr, x, .35, 0, Math.PI/2); });
  const rod = (a, b, r, m) => { const v = new V3().subVectors(b, a), o = add(new THREE.CylinderGeometry(r, r, v.length(), 8), m, (a.x + b.x)/2, (a.y + b.y)/2, (a.z + b.z)/2); o.quaternion.setFromUnitVectors(new V3(0, 1, 0), v.normalize()); };
  const A = new V3(-.52, .35, 0), B = new V3(.52, .35, 0), C = new V3(-.08, .35, 0), D = new V3(-.18, .82, 0), E = new V3(.38, .82, 0);
  rod(A, C, .018, fm); rod(A, D, .018, fm); rod(C, D, .022, fm); rod(C, E, .022, fm); rod(D, E, .02, fm); rod(E, B, .02, fm); rod(E, new V3(.36, 1.0, 0), .018, cr);
  rod(new V3(.36, 1.0, -.25), new V3(.36, 1.0, .25), .016, hb); rod(D, new V3(-.2, .95, 0), .016, cr); add(new THREE.BoxGeometry(.24, .05, .11), hb, -.21, .98, 0);
  add(new THREE.CylinderGeometry(.09, .09, .02, 14), cr, -.08, .35, .04, Math.PI/2);
  add(new THREE.BoxGeometry(.3, .02, .16), cr, -.5, .72, 0);
}; }
function rakSepeda(g){ const m = mat('#8a949c', {r:.35, m:.7});
  const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 3.2), m); b.position.set(0, .05, 0); g.add(b);
  for (let i = 0; i < 6; i++){ const t = new THREE.Mesh(new THREE.TorusGeometry(.22, .02, 6, 16, Math.PI), m); t.position.set(0, .05, -1.35 + i*.54); t.rotation.y = Math.PI/2; t.castShadow = true; g.add(t); } }
function ringBasket(g){
  const m = mat('#2f4a8f', {r:.45, m:.4}), w = mat('#f5f3ee', {r:.4}), o = mat('#e0602a', {r:.4, m:.3});
  const add = (geo, mt, x, y, z, rx) => { const q = new THREE.Mesh(geo, mt); q.position.set(x, y, z); q.rotation.x = rx || 0; q.castShadow = true; g.add(q); return q; };
  add(new THREE.BoxGeometry(.9, .6, .9), mat('#6b6f74', {r:.7}), 0, .3, -1.6);
  add(new THREE.CylinderGeometry(.09, .11, 3.3, 12), m, 0, 2.2, -1.6); add(new THREE.BoxGeometry(.12, .12, 1.4), m, 0, 3.6, -.95);
  add(new THREE.BoxGeometry(1.8, 1.05, .05), w, 0, 3.45, -.25); add(new THREE.BoxGeometry(.59, .45, .06), mat('#e0602a'), 0, 3.3, -.24);
  add(new THREE.BoxGeometry(.5, .37, .065), w, 0, 3.3, -.24);
  add(new THREE.TorusGeometry(.23, .015, 6, 24), o, 0, 3.05, .03, Math.PI/2);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(.23, .15, .4, 12, 1, true), mat('#ffffff', {tr:true, op:.6, ds:true})); net.position.set(0, 2.85, .03); g.add(net);
}
function netVoli(g){
  const m = mat('#d8dde2', {r:.3, m:.7});
  [-5, 5].forEach(z => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.6, 10), m); p.position.set(0, 1.3, z); p.castShadow = true; g.add(p); });
  const n = new THREE.Mesh(new THREE.PlaneGeometry(10, .9, 1, 1), new THREE.MeshStandardMaterial({map:tx(256, 32, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = '#222'; q.lineWidth = 1.5; for (let x = 0; x < w; x += 6){ q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); } for (let y = 0; y < h; y += 6){ q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } q.fillStyle = '#fff'; q.fillRect(0, 0, w, 5); }), transparent:true, alphaTest:.3, side:THREE.DoubleSide}));
  n.material.map.repeat.set(1, 1); n.rotation.y = Math.PI/2; n.position.set(0, 2.0, 0); g.add(n);
}
function lampuTaman(g){ const t = new THREE.Group(); PERABOT.setG(t); PERABOT.B.lampu(); t.traverse(m => { if (m.isMesh && cekBuang(m, 'alas')) m.visible = false; }); g.add(t); }
function tiangBendera(g){ const t = new THREE.Group(); PERABOT.setG(t); PERABOT.B.tiang(); t.updateMatrixWorld(true); t.traverse(m => { if (!m.isMesh) return; const s = new THREE.Box3().setFromObject(m).getSize(new V3()); if (s.y < .2 && Math.max(s.x, s.z) > .9) m.visible = false; }); t.scale.setScalar(2.7); g.add(t); }

// =====================================================================
//                              DENAH
// =====================================================================
const D8 = 8, C25 = 2.5, LK = 9.5;
// ---------- tanah, jalan, pagar
{
  // tanah luar & dalam (rumput)
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), M.rumput.clone()); gr.material.map = TX.rumput.clone(); gr.material.map.needsUpdate = true; gr.material.map.repeat.set(700/7, 700/7);
  gr.rotation.x = -Math.PI/2; gr.receiveShadow = true; root.add(gr);
  // jalan raya di depan
  bx(M.aspal, -200, 200, 0, .03, 61.5, 70);
  for (let x = -198; x < 200; x += 6) bx(M.putih, x, x + 3, .03, .035, 65.6, 65.85);
  bx(M.paving, -200, 200, 0, .12, 58.6, 61.5); bx(M.beton, -200, 200, 0, .14, 61.35, 61.55);
  // pagar keliling: tiang bata, tembok rendah, jeruji besi
  const X0 = -70, X1 = 70, Z0 = -63, Z1 = 58;
  const segmen = (a0, a1, c, ax) => { // ax 'x' -> sepanjang x di z=c
    const L = a1 - a0, n = Math.max(1, Math.round(L/3.2)), st = L/n;
    const f = (fn) => ax === 'x' ? fn() : frame(c, 0, -Math.PI/2, fn);
    f(() => { const zc = ax === 'x' ? c : 0;
      for (let i = 0; i <= n; i++){ const x = a0 + i*st; bx(M.bata, x - .22, x + .22, 0, 2.25, zc - .22, zc + .22); bx(M.beton, x - .27, x + .27, 2.25, 2.37, zc - .27, zc + .27); }
      bx(M.dinding, a0, a1, 0, .8, zc - .1, zc + .1); bx(M.lisplang, a0, a1, .8, .86, zc - .13, zc + .13);
      bx(M.besi, a0, a1, 1.0, 1.05, zc - .02, zc + .02); bx(M.besi, a0, a1, 2.0, 2.05, zc - .02, zc + .02);
      for (let x = a0 + .1; x < a1; x += .16) bx(M.besi, x - .012, x + .012, .86, 2.15, zc - .012, zc + .012);
    });
  };
  segmen(X0, -5.2, Z1, 'x'); segmen(5.2, X1, Z1, 'x'); segmen(X0, X1, Z0, 'x'); segmen(Z0, Z1, X0, 'z'); segmen(Z0, Z1, X1, 'z');
  // gerbang utama
  put(P('gerbang'), 0, Z1, 0, 0, 1.75);
  frame(0, 0, 0, () => daftar('gerbang', 'Gerbang utama', 0, 54, 14, 12, null));
  // jalan masuk & jalur paving
  const jalur = (x0, x1, z0, z1, i) => bx(M.paving, x0, x1, 0, .04 + (i || 0)*.012, z0, z1);
  jalur(-3.2, 3.2, 40.5, 61.5, 0);
  jalur(-56, 53.5, 26.6, 29.6, 1);           // jalan selatan (depan lapangan)
  jalur(-53.5, 53.5, -47.5, -45, 2);         // jalan utara (depan kelas XII)
  jalur(-1.5, 1.5, -45, 4, 3);               // poros tengah
  jalur(-53.5, -15, -1, 1, 4); jalur(15, 53.5, -1, 1, 5);
  jalur(1.5, 22, -15, -13, 6);               // ke kantin
  jalur(-12, -3.2, 46.5, 49, 7);             // ke parkir sepeda
  jalur(3.2, 9, 49, 51, 8);                  // ke pos satpam
  jalur(-3.2, 3.2, 29.6, 30, 9);
}
// ---------- pos satpam
LAP = 'dasar';
frame(9, 51.5, 0, () => {
  const L = 3.6, D = 3.0, top = FL + 2.9;
  bx(M.beton, -.2, L + .2, 0, FL - .02, -D - .2, 1.2); bx(M.keramik, 0, L, FL - .02, FL, -D, 1.2);
  const pita = [[FL, FL + .9, M.batuAlam], [FL + .9, top, M.dindingPutih]];
  const hf = [LP(.3, 1.2, {roster:0, y1:FL + 2.2}), LJ(1.6, 3.3, {y0:FL + .9, y1:FL + 2.1, roster:0})];
  dinding(0, L, 0, TW, pita, potong(hf)); pasangLubang(hf, 0, TW);
  const hb = [LJ(.6, 3.0, {y0:FL + .9, y1:FL + 2.1, roster:0})]; dinding(0, L, -D, TW, pita, potong(hb)); pasangLubang(hb, -D, TW);
  const hs = [{a0:-D + .5, a1:-.5, y0:FL + .9, y1:FL + 2.1, k:'j'}];
  dindingZ(-D - TW/2, TW/2, 0, TW, pita, potong(hs)); frame(0, 0, -Math.PI/2, () => pasangLubang(hs, 0, TW));
  dindingZ(-D - TW/2, TW/2, L, TW, pita, []);
  atapPelana('satpam', 0, L, -D - TW/2, 1.2, top, {dinding:M.dindingPutih, pitch:.45, ov:.5});
  papanNama('POS SATPAM', 1.4, .3, L/2, top - .25, TW/2 + .03, 0, '#2f4f7f', '#fff');
  put(T('belajar'), 2.4, -D + .7, 0, FL, .8); put(T('kursi'), 1.0, -1.2, .5, FL, .68); put(T('kipasberdiri'), 3.1, -.6, -.6, FL, .6);
  put(P('bangkukelas'), 2.2, .75, Math.PI, FL, .9);
  daftar('satpam', 'Pos satpam', L/2, -D/2, L, D, 'satpam');
});
// palang pintu (portal)
frame(6.2, 57.2, 0, () => { bx(M.batuAlam, -.3, .3, 0, 1.0, -.3, .3); bc(M.merah, 6.5, .1, .1, -3.2, 1.0, 0, 0); for (let i = 0; i < 6; i++) bc(M.putih, .5, .105, .105, -1 - i*1.0, 1.0, 0); });

// ---------- parkir sepeda
frame(-26, 49.5, 0, () => {
  const L = 28, D = 7;
  bx(M.paving, -L/2, L/2, 0, .06, -D/2, D/2);
  for (let x = -L/2; x <= L/2 + .01; x += 4){ cy(M.besiAbu, .06, .06, 2.6, x, 1.3, -D/2 + .3, 10); cy(M.besiAbu, .06, .06, 2.2, x, 1.1, D/2 - .3, 10); }
  atapMiring('parkir', -L/2 - .3, L/2 + .3, -D/2, D/2, 2.25, 2.75, M.seng);
  papanNama('PARKIR SEPEDA', 2.4, .4, 0, 2.15, D/2 - .2, 0, '#2f6f4f', '#fff');
  const rak = tpl('rakSepeda', rakSepeda), sp = ['#d8443a', '#3a7fd0', '#2f6f4f', '#f2c230', '#26282c', '#e8e8e8'].map((c, i) => tpl('sepeda' + i, sepeda(c)));
  for (let r = 0; r < 2; r++){ const z = r ? 1.6 : -1.6;
    for (let k = 0; k < 7; k++){ const x = -L/2 + 2 + k*4; frame(x, z, Math.PI/2, () => put(rak, 0, 0, 0, 0));
      for (let i = 0; i < 6; i++) if ((i + k + r) % 4 !== 3) frame(x - 1.35 + i*.54, z + (r ? .5 : -.5), r ? Math.PI/2 : -Math.PI/2, () => put(sp[(i*3 + k + r) % 6], 0, 0, 0, 0)); }
  }
  daftar('parkir', 'Parkir sepeda', 0, 0, L, D, 'parkir');
});

// ---------- gedung depan: TU, lobi, ruang guru
frame(-26, 38, 0, () => {
  const rooms = [
    {L:22, nama:'RUANG TATA USAHA', lebarNama:2.4, id:'tu', label:'Ruang TU', isi:isiTU,
      depan:[LJ(1.5, 6), LP(18.6, 20.2, {op:{ganda:true}}), LJ(8, 12.5), LJ(13.5, 17.6)]},
    {L:8, nama:'LOBI', id:'lobi', label:'Lobi sekolah', isi:isiLobby, pita:[[FL, FL + 1.0, M.batuAlam], [FL + 1.0, FL + 3.6, M.dindingPutih]],
      depan:[LP(22 + 2.6, 22 + 5.4, {op:{ganda:true, buka:1.0}})], belakang:[LP(22 + 2.6, 22 + 5.4, {op:{ganda:true, buka:1.0}})]},
    {L:22, nama:'RUANG GURU', lebarNama:2.0, id:'guru', label:'Ruang guru', isi:isiGuru,
      depan:[LP(31.8, 33.4, {op:{ganda:true}}), LJ(34.4, 39), LJ(40, 45), LJ(46, 51)]}
  ];
  rooms[2].belakang = [LJ(31, 36), LJ(37, 42), LJ(43, 48), LJ(49, 51.4)];
  rooms[0].belakang = [LJ(.6, 5), LJ(6, 11), LJ(12, 17), LJ(18, 21.4)];
  sayap('admin', rooms, D8, C25, {grup:'Gedung depan', kolom:M.dindingPutih, kakiKolom:M.batuAlam});
  papanNama(window.NAMA_SEKOLAH || 'SEKOLAH MENENGAH ATAS', 6, .7, 26, FL + 4.6, C25 - .05, 0, '#2f4f7f', '#fff');
  // pot bunga di selasar depan
  for (let i = 0; i < 6; i++) put(tpl('potKecil', potKecil), 1 + i*10, C25 - .7, i, FL, 2.4);
  put(P('pengumuman'), 31.2, C25 + 1.6, 0, 0, 1);
});
// ---------- lapangan bendera & tiang
{
  bx(M.beton, -15.5, 15.5, 0, .05, 3.5, 26.5);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), M.bendera); lb.rotation.x = -Math.PI/2; lb.position.set(0, .065, 15); lb.receiveShadow = true; root.add(lb);
  frame(0, 4.6, 0, () => {
    bx(M.batuAlam, -2.5, 2.5, 0, .45, -1.6, 1.6); bx(M.keramik, -2.4, 2.4, .45, .5, -1.5, 1.5);
    for (let i = 0; i < 3; i++) bx(M.keramikAbu, -1, 1, 0, .15*(i + 1), 1.6 + (2 - i)*.3, 1.9 + (2 - i)*.3);
    put(tpl('tiangBendera', tiangBendera), 0, -.4, 0, .5);
  });
  // mimbar upacara di sisi barat lapangan
  frame(-13.2, 12, Math.PI/2, () => { bx(M.batuAlam, -3, 3, 0, .7, -1.5, 1.5); bx(M.keramik, -2.9, 2.9, .7, .74, -1.4, 1.4);
    for (let i = 0; i < 4; i++) bx(M.keramikAbu, -1, 1, 0, .175*(i + 1), 1.5 + (3 - i)*.3, 1.8 + (3 - i)*.3);
    bx(M.kayu, -.5, .5, .74, 1.85, -.4, .2); papanNama('MIMBAR UPACARA', 1.0, .22, 0, 1.6, .22, 0, '#2f4f7f', '#fff'); });
  frame(0, 0, 0, () => daftar('bendera', 'Lapangan upacara', 0, 15, 30, 22, null));
}
// ---------- sayap kelas X (barat), XI (timur), XII (utara)
const kelas = tingkat => Array.from({length:7}, (_, i) => ({L:LK, nama:tingkat + '-' + (i + 1), id:tingkat + '-' + (i + 1), label:'Kelas ' + tingkat + '-' + (i + 1), isi:isiKelas(tingkat + '-' + (i + 1))}));
frame(-56, 21.5, Math.PI/2, () => sayap('X', kelas('X'), D8, C25, {grup:'Kelas X', plint:M.plint}));
frame(56, -45, -Math.PI/2, () => sayap('XI', kelas('XI').reverse(), D8, C25, {grup:'Kelas XI', plint:M.plintBiru}));
frame(-33.25, -50, 0, () => sayap('XII', kelas('XII'), D8, C25, {grup:'Kelas XII', plint:mat('#9a5a3a', {map:TX.plester, ts:2.4})}));
// ---------- lab (barat laut)
frame(-65, -50, 0, () => sayap('lab', [
  {L:15, nama:'LAB KOMPUTER', lebarNama:1.8, id:'labkom', label:'Lab komputer', isi:isiLabKomputer, lantai:M.keramikAbu,
    depan:[LP(.7, 2.3, {op:{ganda:true}}), LJ(3.2, 8.6), LJ(9.6, 14.3)], belakang:[LJ(.8, 5), LJ(5.8, 10), LJ(10.8, 14.2)]},
  {L:15, nama:'LAB BIOLOGI', lebarNama:1.8, id:'labbio', label:'Lab biologi', isi:isiLabBiologi,
    depan:[LP(15.7, 17.3, {op:{ganda:true}}), LJ(18.2, 23.6), LJ(24.6, 29.3)], belakang:[LJ(15.8, 20), LJ(20.8, 25), LJ(25.8, 29.2)]}
], D8, C25, {grup:'Laboratorium', dinding:M.dindingBiru, plint:M.plintBiru}));
// ---------- perpustakaan (timur laut)
frame(35, -50, 0, () => sayap('perpus', [
  {L:26, nama:'PERPUSTAKAAN', lebarNama:2.2, id:'perpus', label:'Perpustakaan', isi:isiPerpus,
    depan:[LJ(.8, 5), LP(6, 8.6, {op:{ganda:true}}), LJ(9.6, 14.5), LJ(15.5, 20.5), LJ(21.5, 25.2)], belakang:[LJ(.8, 6), LJ(7, 12.5), LJ(13.5, 19), LJ(20, 25.2)],
    pita:[[FL, FL + 1.0, M.bata], [FL + 1.0, FL + 3.6, M.dinding]]}
], D8, C25, {grup:'Perpustakaan', kolom:M.bata, kakiKolom:M.batuAlam}));
// ---------- toilet (barat daya, di bawah sayap X)
frame(-56, 37.6, Math.PI/2, () => {
  sayap('toilet', [
    {L:5.2, nama:'TOILET\nWANITA', lebarNama:1.0, warnaNama:'#c2457a', id:'toiletw', label:'Toilet wanita', isi:isiToilet('wanita'), lantai:M.keramikAbu,
      depan:[LP(3.4, 4.4, {roster:.3})], belakang:[LJ(.6, 1.6, {y0:FL + 2.0, y1:FL + 2.6, roster:0}), LJ(2.2, 3.1, {y0:FL + 2.0, y1:FL + 2.6, roster:0}), LJ(3.8, 4.7, {y0:FL + 2.0, y1:FL + 2.6, roster:0})],
      pita:[[FL, FL + 1.4, M.keramikDinding], [FL + 1.4, FL + 3.3, M.dinding]]},
    {L:5.2, nama:'TOILET\nPRIA', lebarNama:1.0, warnaNama:'#2f6fae', id:'toiletp', label:'Toilet pria', isi:isiToilet('pria'), lantai:M.keramikAbu,
      depan:[LP(5.2 + 3.4, 5.2 + 4.4, {roster:.3})], belakang:[LJ(5.8, 6.8, {y0:FL + 2.0, y1:FL + 2.6, roster:0}), LJ(7.4, 8.3, {y0:FL + 2.0, y1:FL + 2.6, roster:0}), LJ(9.0, 9.9, {y0:FL + 2.0, y1:FL + 2.6, roster:0})],
      pita:[[FL, FL + 1.4, M.keramikDinding], [FL + 1.4, FL + 3.3, M.dinding]]},
    {L:4.4, nama:'TOILET LAMA\nRUSAK', lebarNama:1.1, warnaNama:'#6b5a3a', id:'toiletlama', label:'Toilet lama (rusak)', isi:isiToiletLama, lantai:M.keramikKotor,
      depan:[LP(10.4 + 2.8, 10.4 + 3.8, {roster:.3, op:{daun:M.kayuTua, buka:.35}})], belakang:[LJ(11.2, 12.4, {y0:FL + 2.0, y1:FL + 2.6, roster:0, oj:{kaca:M.kacaKotor, kusen:M.kayuTua}}), LJ(13, 14.2, {y0:FL + 2.0, y1:FL + 2.6, roster:0, oj:{tanpaKaca:true, kusen:M.kayuTua}})],
      pita:[[FL, FL + 1.4, M.plintKotor], [FL + 1.4, FL + 3.3, M.dindingKotor]]}
  ], 6, 1.8, {grup:'Toilet', H:3.3, atap:false, kolom:M.dinding});
  // atap toilet baru (genteng) dan toilet lama (genteng kusam, berlubang)
  atapPelana('toilet', 0, 10.4, -6 - TW/2, 1.72, FL + 3.6, {pitch:.42, ov:.5});
  const prev = LAP; LAP = 'atap:toiletlama';
  const yE = FL + 3.6, half = (7.8 + 1)/2, zm = (-6 - TW/2 + 1.72)/2, rise = half*Math.tan(.42), sl = half/Math.cos(.42);
  bc(M.gentengTua, 4.4, .1, sl, 10.4 + 2.2, yE + rise/2 + .05, zm + half/2, 0, .42);
  bc(M.gentengTua, 2.2, .1, sl, 10.4 + 1.1, yE + rise/2 + .05, zm - half/2, 0, -.42);         // separuh atap bolong
  bc(M.gentengTua, 1.0, .1, sl*.45, 10.4 + 3.9, yE + rise*.75 + .05, zm - half*.75, 0, -.42);
  for (let i = 0; i < 6; i++) bc(M.kayuTua, .07, .07, sl, 10.4 + 2.4 + i*.36, yE + rise/2 + .1, zm - half/2, 0, -.42); // usuk kelihatan
  bc(M.gentengTua, 4.5, .18, .34, 10.4 + 2.2, yE + rise + .1, zm, 0);
  const tri = new THREE.Shape(); const hb = 7.795/2, he = rise*.5/half; tri.moveTo(-hb, 0); tri.lineTo(hb, 0); tri.lineTo(hb, he); tri.lineTo(0, rise); tri.lineTo(-hb, he); tri.closePath();
  gm(new THREE.ExtrudeGeometry(tri, {depth:TW, bevelEnabled:false}), M.dindingKotor, 14.8 - TW, yE, zm, 0, Math.PI/2, 0);
  LAP = prev;
  // tanaman liar & garis polisi di depan toilet lama
  for (let i = 0; i < 14; i++) tanamT(tpl('rumputLiar', rumputLiar), 10.6 + rnd()*4, 2.3 + rnd()*.8, undefined, 0, .8 + rnd()*.8);
  frame(10.4 + 3.3, 1.85, 0, () => { bc(mat('#f2c230'), 1.3, .08, .01, 0, FL + 1.3, 0, 0, 0, .5); bc(mat('#f2c230'), 1.3, .08, .01, 0, FL + 1.3, .005, 0, 0, -.5); });
});
// ---------- masjid (tenggara)
frame(52, 38.5, 0, () => {
  const L = 12, D = 12, H = 4.4, top = FL + H;
  // teras utara (depan) & lantai
  bx(M.beton, -.3, L + .3, 0, FL - .02, -D - .3, 3.6); bx(M.keramik, -.3, L + .3, FL - .02, FL, -D, .3); bx(M.karpet, TW/2, L - TW/2, FL, FL + .012, -D + TW/2, -TW/2);
  bx(M.keramik, -.3, L + .3, FL - .02, FL, -D - 3.6, -D);
  const pita = [[FL, FL + 1.1, M.keramikDinding], [FL + 1.1, top, M.dindingPutih]];
  const lengkung = (a0, a1) => ({a0, a1, y0:FL + .9, y1:FL + 2.8, roster:0, k:'j'});
  // dinding: depan (z=-D, menghadap teras utara) dengan 3 pintu, belakang (z=0) jendela, barat ada mihrab
  const hf = [LP(1.4, 3.0, {y1:FL + 2.8, roster:0, op:{ganda:true}}), LP(5.0, 7.0, {y1:FL + 2.8, roster:0, op:{ganda:true}}), LP(9.0, 10.6, {y1:FL + 2.8, roster:0, op:{ganda:true}})];
  dinding(0, L, -D, TW, pita, potong(hf)); frame(L, -D, Math.PI, () => pasangLubang(hf.map(h => Object.assign({}, h, {a0:L - h.a1, a1:L - h.a0})), 0, TW));
  const hb = [lengkung(1.2, 3.4), lengkung(4.9, 7.1), lengkung(8.6, 10.8)];
  dinding(0, L, 0, TW, pita, potong(hb)); pasangLubang(hb, 0, TW, {teralis:false});
  const hs = [lengkung(-D + 1.2, -D + 3.4), lengkung(-D + 8.6, -D + 10.8)];
  dindingZ(-D - TW/2, TW/2, L, TW, pita, potong(hs)); frame(L, 0, -Math.PI/2, () => pasangLubang(hs, 0, TW));
  // dinding barat + ceruk mihrab
  const mh = [{a0:-D/2 - 1.0, a1:-D/2 + 1.0, y0:FL, y1:FL + 3.0}];
  dindingZ(-D - TW/2, TW/2, 0, TW, pita, mh);
  bx(M.keramikBiru, -1.4, -TW/2, FL, FL + 3.0, -D/2 - 1.2, -D/2 - 1.0); bx(M.keramikBiru, -1.4, -TW/2, FL, FL + 3.0, -D/2 + 1.0, -D/2 + 1.2);
  bx(M.keramikBiru, -1.6, -1.4, FL, FL + 3.0, -D/2 - 1.2, -D/2 + 1.2); bx(M.dindingPutih, -1.6, -TW/2, FL + 3.0, top, -D/2 - 1.2, -D/2 + 1.2);
  bx(M.karpet, -1.4, -TW/2, FL - .02, FL + .012, -D/2 - 1.0, -D/2 + 1.0);
  cy(M.emas, .06, .06, .02, -1.38, FL + 2.0, -D/2, 20, 0, Math.PI/2);
  // mimbar kayu
  frame(.9, -D/2 + 2.1, 0, () => { bx(M.kayuTua, -.45, .45, FL, FL + .9, -.45, .45); for (let i = 0; i < 3; i++) bx(M.kayuTua, .45 + i*.3, .75 + i*.3, FL, FL + .9 - .3*(i + 1), -.4, .4);
    bx(M.kayuTua, -.5, -.38, FL, FL + 2.1, -.5, .5); bc(M.emas, .14, .1, 1.04, -.44, FL + 2.15, 0, 0); bx(M.kayuTua, -.45, .45, FL + .9, FL + 1.25, .4, .45); bx(M.kayuTua, -.45, .45, FL + .9, FL + 1.25, -.45, -.4); });
  // atap datar + kubah + menara
  const prev = LAP; LAP = 'atap:masjid';
  bx(M.dindingPutih, -TW/2, L + TW/2, top, top + .4, -D - TW/2, TW/2); bx(M.lisplang, -.5, L + .5, top + .4, top + .55, -D - .5, .5);
  bx(M.beton, -.45, L + .45, top + .25, top + .4, -D - .45, .45);
  cy(M.dindingPutih, 3.9, 3.9, 1.4, L/2, top + 1.1, -D/2, 16);
  for (let i = 0; i < 16; i++){ const a = i/16*Math.PI*2; bc(M.kaca, .5, .7, .05, L/2 + Math.sin(a)*3.92, top + 1.1, -D/2 + Math.cos(a)*3.92, a); }
  gm(new THREE.SphereGeometry(4.0, 32, 16, 0, Math.PI*2, 0, Math.PI/2), M.kubah, L/2, top + 1.8, -D/2, 0, 0, 0, 1);
  cy(M.emas, .08, .12, 1.2, L/2, top + 6.3, -D/2, 10); gm(new THREE.SphereGeometry(.22, 14, 10), M.emas, L/2, top + 7.0, -D/2);
  gm(new THREE.TorusGeometry(.4, .07, 8, 20, Math.PI*1.35), M.emas, L/2, top + 7.6, -D/2, 0, 0, -Math.PI*.18);
  LAP = prev;
  // atap teras (miring) & tiang
  for (let x = .3; x <= L - .2; x += (L - .6)/4){ bx(M.dindingPutih, x - .15, x + .15, FL, FL + 3.1, -D - 3.35, -D - 3.05); }
  atapMiring('masjid', -.5, L + .5, -D - 3.8, -D, FL + 3.2, FL + 3.9, M.genteng, -1);
  // menara
  frame(L + 1.5, -D - 2.0, 0, () => { cy(M.dindingPutih, .9, 1.0, 14, 0, 7, 0, 12); cy(M.plint, 1.25, 1.25, .25, 0, 9.5, 0, 12); for (let i = 0; i < 12; i++){ const a = i/12*6.283; bc(M.lisplang, .06, .8, .06, Math.sin(a)*1.2, 10.0, Math.cos(a)*1.2, 0); }
    cy(M.dindingPutih, .7, .7, 2.2, 0, 11.6, 0, 12); gm(new THREE.SphereGeometry(.85, 18, 10, 0, 6.3, 0, Math.PI/2), M.kubah, 0, 12.7, 0); cy(M.emas, .05, .05, .9, 0, 13.9, 0, 8);
    gm(new THREE.TorusGeometry(.22, .04, 6, 16, Math.PI*1.35), M.emas, 0, 14.5, 0, 0, 0, -Math.PI*.18); });
  // tempat wudhu (sisi timur teras)
  frame(L + .3, -D - 3.2, 0, () => { bx(M.keramikBiru, 0, .4, 0, 1.3, 0, 3.0); bx(M.keramik, .4, 1.6, 0, .12, 0, 3.0); bx(M.keramikAbu, .45, .75, .12, .5, .1, 2.9);
    for (let i = 0; i < 6; i++){ cy(M.besiAbu, .02, .02, .25, .5, 1.0, .3 + i*.48, 8, 0, Math.PI/2); cy(M.besiAbu, .025, .025, .1, .62, .93, .3 + i*.48, 8); }
    papanNama('TEMPAT WUDHU', 1.2, .25, .21, 1.6, 1.5, Math.PI/2, '#2f6f4f', '#fff'); });
  put(P('sepatu'), 4, -D - .45, 0, FL, .9); put(P('sepatu'), 8, -D - .45, 0, FL, .9);
  put(T('rakbuku'), L - .4, -D/2, -Math.PI/2, FL, .75);
  tempel(T('jam'), .1, -D/2 - 2.4, Math.PI/2, 3.0, .3); tempel(T('kipas'), L - .2, -3, -Math.PI/2, 3.0, .5); tempel(T('kipas'), L - .2, -D + 3, -Math.PI/2, 3.0, .5);
  papanNama('MASJID AL-ILMI', 2.4, .45, L/2, FL + 3.5, -D - 3.42, Math.PI, '#2f6f4f', '#f2e3a6');
  daftar('masjid', 'Masjid', L/2, -D/2, L, D, 'masjid');
  // pohon kurma/palem di sekitar
  pohon('palem', -2.5, -D - 3, .7, 0); pohon('palem', -2.5, 2.2, .7, 0);
});
// ---------- kantin (tengah timur)
frame(22, -9, 0, () => {
  const L = 24, D = 12, H = 3.4, top = FL + H;
  bx(M.beton, -.3, L + .3, 0, FL - .02, -D - .3, .3); bx(M.keramik, 0, L, FL - .02, FL, -D, 0);
  dinding(0, L, -D, TW, [[FL, FL + 1.3, M.keramikDinding], [FL + 1.3, top, M.dinding]], []);
  dindingZ(-D - TW/2, -D + 3, 0, TW, [[FL, top, M.dinding]], []); dindingZ(-D - TW/2, -D + 3, L, TW, [[FL, top, M.dinding]], []);
  for (let x = 0; x <= L + .01; x += 4) bx(M.kayuTua, x - .13, x + .13, FL, top, -.26, 0);
  bx(M.kayuTua, -.1, L + .1, top - .2, top, -.26, 0);
  atapPelana('kantin', 0, L, -D - TW/2, 0, top, {pitch:.45, ov:.8});
  papanNama('KANTIN SEHAT', 2.6, .5, L/2, top - .45, .05, 0, '#b8433a', '#fff');
  frame(0, 0, 0, isiKantin.bind(null, L, D));
  daftar('kantin', 'Kantin', L/2, -D/2, L, D, 'kantin');
});
// ---------- lapangan basket
frame(-35, -32.5, 0, () => {
  bx(M.beton, -16, 16, 0, .06, -9.2, 9.2);
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(30, 16.4), M.basket); lp.rotation.x = -Math.PI/2; lp.position.y = .075; lp.receiveShadow = true; lp.applyMatrix4(FR); root.add(lp);
  const rb = tpl('ringBasket', ringBasket);
  frame(-12.55, 0, Math.PI/2, () => put(rb, 0, 0, 0, .06)); frame(12.55, 0, -Math.PI/2, () => put(rb, 0, 0, 0, .06));
  for (let i = 0; i < 4; i++) put(P('bangkutaman', {buang:'alas'}), -9 + i*6, 10.2, Math.PI, 0, 1);
  daftar('basket', 'Lapangan basket', 0, 0, 30, 17, null);
});
// ---------- lapangan voli
frame(36, -31, 0, () => {
  bx(M.beton, -12.6, 12.6, 0, .06, -8, 8);
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(24, 15), M.voli); lp.rotation.x = -Math.PI/2; lp.position.y = .075; lp.receiveShadow = true; lp.applyMatrix4(FR); root.add(lp);
  put(tpl('netVoli', netVoli), 0, 0, 0, .06);
  daftar('voli', 'Lapangan voli', 0, 0, 24, 15, null);
});
// ---------- taman sekolah (barat): gazebo, kolam, bunga
frame(-34, 1, 0, () => {
  const cincin = (r0, r1, h, seg) => { const sh = new THREE.Shape(); sh.absarc(0, 0, r1, 0, Math.PI*2, false); const ho = new THREE.Path(); ho.absarc(0, 0, r0, 0, Math.PI*2, true); sh.holes.push(ho);
    const g = new THREE.ExtrudeGeometry(sh, {depth:h, bevelEnabled:false, curveSegments:seg || 48}); g.rotateX(-Math.PI/2); return g; };
  bx(M.paving, -14.5, -1, 0, .05, -1, 1); bx(M.paving, 1, 14.5, 0, .05, -1, 1);
  bx(M.paving, -1, 1, 0, .065, -18, 18);
  // jalan setapak melingkar (batu koral), satu cincin utuh
  gm(cincin(8.45, 9.55, .08, 64), M.batu, 0, 0, 0);
  // kolam ikan: dasar, air di bawah bibir kolam, bibir batu berbentuk cincin
  frame(-9.6, -10.4, 0, () => { cy(M.batuAlam, 3.5, 3.5, .2, 0, .1, 0, 32); cy(M.air, 3.06, 3.06, .04, 0, .33, 0, 32);
    gm(cincin(3.05, 3.5, .45, 40), M.batuAlam, 0, 0, 0);
    gm(cincin(.42, .58, .6, 20), M.batuAlam, 0, 0, 0); cy(M.batuAlam, .45, .45, .4, 0, .2, 0, 16); cy(M.air, .43, .43, .03, 0, .52, 0, 16);
    for (let i = 0; i < 8; i++){ const a = i*.8; gm(new THREE.CylinderGeometry(.32, .32, .02, 12), M.daun, Math.cos(a)*2.0, .37, Math.sin(a)*1.8); }
    for (let i = 0; i < 5; i++) gm(new THREE.SphereGeometry(.08, 8, 6), M.bunga[i % 6], Math.cos(i*1.6)*2.0, .41, Math.sin(i*1.6)*1.8, 0, 0, 0, 1.4); });
  // gazebo
  put(P('gazebo', {buang:'alas'}), 7, -9, .3, 0, 1.25); put(P('gazebo'), -6, 10, -.5, 0, 1.25);
  // bangku & lampu taman
  const bt = P('bangkutaman', {buang:'alas'}), lt = tpl('lampuTaman', lampuTaman);
  [[-3, 3.5, 0], [3, 3.5, 0], [-3, -3.5, Math.PI], [3, -3.5, Math.PI], [11, 3, 0], [-11, -3, Math.PI]].forEach(([x, z, r]) => put(bt, x, z, r, 0, 1));
  [[-2, 2], [2, -2], [-12, 2], [12, -2], [2, 14], [-2, -14], [2, -16], [-2, 16]].forEach(([x, z]) => put(lt, x, z, 0, 0, 1));
  // petak bunga
  [[-13, -9, 3.2, 6], [-13, -9, -6, -3.2], [9, 13, 3.2, 6], [9, 13, -6, -3.2], [-6, -2.5, 3, 6], [2.5, 6, -6, -3], [2.5, 6, 12, 16], [-13, -9, 12, 16], [9, 13, -16, -12], [-6, -2.5, -16, -12.5]].forEach(b => bedengan(b[0], b[1], b[2], b[3]));
  // pagar tanaman (bonsai/semak rapi) di tepi
  for (let i = 0; i < 24; i++){ tanamT(rapiT(), -14.2, -17.2 + i*1.5, Math.PI/2, 0, 1); tanamT(rapiT(), 14.2, -17.2 + i*1.5, Math.PI/2, 0, 1); }
  // pohon peneduh
  [[-12, -16.4], [11, -9.5], [-11, 9], [10, 13], [5, 16.5], [-5, -16], [12, 7], [-12.5, -1.5]].forEach(([x, z], i) => pohon(['rimbun', 'akasia', 'juntai', 'apel'][i % 4], x, z, .6 + (i % 3)*.06));
  papanNama('TAMAN SEKOLAH', 2.2, .45, 0, 1.4, 1.2, 0, '#2f6f4f', '#fff'); bx(M.kayuTua, -.06, .06, 0, 1.2, 1.12, 1.18);
  daftar('taman', 'Taman sekolah', 0, 0, 29, 36, null);
});
// ---------- taman bunga timur & halaman utara (peneduh)
frame(36, 10, 0, () => {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) bedengan(-13 + c*7, -8.5 + c*7, -7 + r*5, -4.5 + r*5);
  [[-14, 8.5], [14, 8.5], [-2, 8.5], [7, -9.5]].forEach(([x, z], i) => pohon(i % 2 ? 'akasia' : 'rimbun', x, z, .55));
  put(P('bangkutaman', {buang:'alas'}), 0, -9.2, 0, 0, 1); put(P('bangkutaman', {buang:'alas'}), -10, 8.4, Math.PI, 0, 1);
});
{
  [[-10, -38], [12, -38], [-10, -22], [10, -22], [-10, -8], [10, -8], [6, -30], [-6, -30]].forEach(([x, z], i) => { pohon(i % 3 ? 'rimbun' : 'akasia', x, z, .75); });
  [[-10, -35.5], [12, -35.5], [-10, -19.5], [10, -19.5]].forEach(([x, z]) => put(P('bangkutaman', {buang:'alas'}), x, z, Math.PI, 0, 1));
  // taman depan (antara gerbang & gedung depan)
  frame(30, 49, 0, () => { bx(M.paving, -18, 18, 0, .045, -1, 1);
    [[-17, -10, -6, -2], [-6, 2, -6, -2], [6, 14, -6, -2], [-17, -10, 2, 6], [-6, 2, 2, 6], [6, 14, 2, 6]].forEach(b => bedengan(b[0], b[1], b[2], b[3]));
    [[-14, 0], [0, 0], [16, 4], [17, -5]].forEach(([x, z], i) => pohon(i % 2 ? 'ramping' : 'kelapa', x, z, .6));
    put(P('bangkutaman', {buang:'alas'}), -8, 0, 0, 0, 1); put(P('bangkutaman', {buang:'alas'}), 4, 0, Math.PI, 0, 1);
    daftar('tamandepan', 'Taman depan', 0, 0, 36, 14, null); });
  // pohon di sepanjang pagar & jalan
  for (let x = -66; x <= 66; x += 11) if (Math.abs(x) > 8) pohon(x % 2 ? 'rimbun' : 'akasia', x, -60.5, .6);
  for (let z = -52; z <= 50; z += 12){ pohon('ramping', -67.5, z, .55); pohon('ramping', 67.5, z, .55); }
  for (let x = -60; x <= 60; x += 15) if (Math.abs(x) > 10) pohon('rimbun', x, 73, .7);
  [[-48, 40], [-60, 42], [-46, 30], [44, 43], [56, 46], [-34, 34], [36, 31]].forEach(([x, z]) => pohon('juntai', x, z, .5));
  for (let i = 0; i < 10; i++){ tanamT(SB(i % 7), -14 + i*3, 33.5 + (i % 2)*.4, undefined, 0, 1.6); }
  // tempat sampah & lampu di jalur
  const lt = tpl('lampuTaman', lampuTaman); [-40, -20, 20, 40].forEach(x => put(lt, x, 26.1, 0, 0, 1)); [-30, -10, 10, 30].forEach(x => put(lt, x, -44.4, 0, 0, 1));
  [-30, 30].forEach(x => put(P('sampah'), x, 25.8, Math.PI, 0, .75));
  // bangku depan kelas
  const bk = P('bangkukelas');
  for (let i = 0; i < 7; i++){ frame(-56, 21.5, Math.PI/2, () => put(bk, LK*i + 6.5, 1.15, Math.PI, FL, .9)); frame(56, -45, -Math.PI/2, () => put(bk, LK*i + 6.5, 1.15, Math.PI, FL, .9)); frame(-33.25, -50, 0, () => put(bk, LK*i + 6.5, 1.15, Math.PI, FL, .9)); }
}

/*@@KAMPUNG@@*/
gabungkan(); terbitkanPerabot();
scene.traverse(o => { if (o.isInstancedMesh && !o.instanceColor) o.instanceColor = putihInstans(o.count); });

// ---------------------------------------------------------------- label nama bangunan
const LABEL = new THREE.Group(); scene.add(LABEL);
function label(teks, x, z, y){
  const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '800 44px Nunito, "Trebuchet MS", sans-serif'; const w = Math.ceil(g.measureText(teks).width) + 44;
  c.width = w; c.height = 72; g.font = '800 44px Nunito, "Trebuchet MS", sans-serif'; g.fillStyle = 'rgba(26,42,58,.82)';
  const r = 30; g.beginPath(); g.moveTo(r, 4); g.arcTo(w - 4, 4, w - 4, 68, r); g.arcTo(w - 4, 68, 4, 68, r); g.arcTo(4, 68, 4, 4, r); g.arcTo(4, 4, w - 4, 4, r); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, w/2, 38);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:t, depthTest:false, transparent:true})); sp.renderOrder = 10;
  sp.position.set(x*S, (y || 9)*S, z*S); sp.userData.k = w/72; sp.scale.set(w/72*5, 5, 1); LABEL.add(sp);
}
const GRUPLABEL = [['Kelas X', -60, -12], ['Kelas XI', 60, -12], ['Kelas XII', 0, -54], ['Ruang TU', -15, 34], ['Ruang guru', 15, 34], ['Lab komputer', -61, -54], ['Lab biologi', -39, -54],
  ['Perpustakaan', 48, -54], ['Toilet', -59, 32.4], ['Toilet lama', -59, 25], ['Masjid', 58, 32.5], ['Kantin', 34, -15], ['Lapangan upacara', 0, 15, 3],
  ['Lapangan basket', -35, -32.5, 3], ['Lapangan voli', 36, -31, 3], ['Taman sekolah', -34, 1, 4], ['Parkir sepeda', -26, 49.5, 4], ['Pos satpam', 10.8, 50, 5.5], ['Gerbang', 0, 61, 5.5], ['Taman bunga', 36, 10, 3]];
GRUPLABEL.forEach(l => label(l[0], l[1], l[2], l[3]));
function skalaLabel(){ const d = camera.position.distanceTo(ctl.target); LABEL.children.forEach(s => { const h = Math.max(2.2, Math.min(9, d*.028)); s.scale.set(s.userData.k*h, h, 1); }); }

// ---------------------------------------------------------------- kamera & tombol
const TEMPAT = [
  {id:'semua', label:'Semua', t:[0, 0, -2], d:205, el:.92, az:0},
  {id:'gerbang', label:'Gerbang & satpam', t:[3, 1, 54], d:46, el:.38, az:.35},
  {id:'parkir', label:'Parkir sepeda', t:[-26, 0, 49.5], d:30, el:.32, az:-.35},
  {id:'bendera', label:'Lapangan upacara', t:[0, 0, 14], d:62, el:.55, az:.0},
  {id:'tu', label:'Ruang TU', ruang:'tu', atap:'admin'},
  {id:'guru', label:'Ruang guru', ruang:'guru', atap:'admin'},
  {id:'X', label:'Kelas X', t:[-60, 0, -12], d:95, el:.95, az:-1.0, atap:'X'},
  {id:'XI', label:'Kelas XI', t:[60, 0, -12], d:95, el:.95, az:1.0, atap:'XI'},
  {id:'XII', label:'Kelas XII', t:[0, 0, -54], d:95, el:.95, az:0, atap:'XII'},
  {id:'labkom', label:'Lab komputer', ruang:'labkom', atap:'lab'},
  {id:'labbio', label:'Lab biologi', ruang:'labbio', atap:'lab'},
  {id:'perpus', label:'Perpustakaan', ruang:'perpus', atap:'perpus'},
  {id:'toilet', label:'Toilet', t:[-59, 0, 32.4], d:20, el:1.05, az:-1.2, atap:'toilet'},
  {id:'toiletlama', label:'Toilet lama', t:[-59, 0, 25], d:14, el:.85, az:-1.35, atap:'toiletlama'},
  {id:'kantin', label:'Kantin', ruang:'kantin', atap:'kantin'},
  {id:'masjid', label:'Masjid', t:[57, 0, 27], d:44, el:.42, az:2.55},
  {id:'masjiddalam', label:'Dalam masjid', ruang:'masjid', atap:'masjid', az:.6},
  {id:'taman', label:'Taman sekolah', t:[-34, 0, 1], d:52, el:.62, az:-.6},
  {id:'basket', label:'Lapangan basket', t:[-35, 0, -32.5], d:48, el:.55, az:.2},
  {id:'voli', label:'Lapangan voli', t:[36, 0, -31], d:42, el:.8, az:2.3},
  {id:'kampung', label:'Kampung Arief', t:[36, 0, 152], d:60, el:.5, az:.25},
  {id:'rumahArief', label:'Rumah Arief', t:[36, 1, 148], d:24, el:.32, az:.35},
  {id:'kamarArief', label:'Kamar Arief', ruang:'kamarArief', atap:'rumahArief'},
  {id:'ruangMakan', label:'Ruang makan', ruang:'ruangMakan', atap:'rumahArief'}
];
const RID = {}; RUANG.forEach(r => RID[r.id] = r);
function arahLuar(r){ // dari tengah ruang ke arah selasar/luar
  const map = {X:[1, 0], XI:[-1, 0], XII:[0, 1], lab:[0, 1], perpus:[0, 1], admin:[0, 1], toilet:[1, 0], kantin:[0, 1], masjid:[0, 1], satpam:[0, 1]};
  return map[r.atap] || [0, 1];
}
let anim = null;
function terbang(tgt, pos){ anim = {t0:performance.now(), a:ctl.target.clone(), b:tgt, pa:camera.position.clone(), pb:pos}; }
function setAtap(sembunyi){ for (const k in LAYER){ if (k.indexOf('atap:') === 0) LAYER[k].visible = !(sembunyi === '*' || (Array.isArray(sembunyi) ? sembunyi.indexOf(k.slice(5)) >= 0 : k.slice(5) === sembunyi)); } }
let atapMati = false;
function kameraUntuk(id){
  const t = TEMPAT.find(x => x.id === id), r = (t && t.ruang && RID[t.ruang]) || (!t && RID[id]);
  let tgt, pos, hide = t && t.atap;
  if (r){
    const [ox, oz] = arahLuar(r), dd = Math.max(r.w, r.d)*1.15 + 6, az = (t && t.az) || .35;
    const dx = ox*Math.cos(az) - oz*Math.sin(az), dz = oz*Math.cos(az) + ox*Math.sin(az);
    tgt = new V3(r.x*S, 1.2*S, r.z*S); pos = new V3((r.x + dx*dd*.55)*S, dd*.95*S, (r.z + dz*dd*.55)*S);
    hide = r.atap === 'toilet' && r.id === 'toiletlama' ? 'toiletlama' : (hide || r.atap);
  } else {
    tgt = new V3(t.t[0]*S, t.t[1]*S, t.t[2]*S); const d = t.d*S;
    pos = new V3(tgt.x + Math.sin(t.az)*Math.cos(t.el)*d, tgt.y + Math.sin(t.el)*d, tgt.z + Math.cos(t.az)*Math.cos(t.el)*d);
  }
  const f = Math.min(2.2, Math.max(1, 1.3/camera.aspect)); pos.sub(tgt).multiplyScalar(f).add(tgt);
  return {tgt, pos, hide:hide === 'toilet' ? ['toilet', 'toiletlama'] : hide};
}
function fokus(id){
  const {tgt, pos, hide} = kameraUntuk(id);
  setAtap(atapMati ? '*' : hide);
  LABEL.visible = labelOn && id === 'semua';
  terbang(tgt, pos);
  document.querySelectorAll('#tempat button').forEach(b => b.classList.toggle('on', b.dataset.id === id));
  pilihKelas.value = RID[id] && /^X/.test(id) ? id : '';
  cur = id;
}
let cur = 'semua', labelOn = true;
if (EMB){
  // warna: halaman karakter tidak memakai koreksi gamma, jadi tekstur dibiarkan apa adanya dan warna material dicerahkan seperlunya
  const sudah = new Set();
  const ubahWarna = () => scene.traverse(o => { if (!o.material) return; [].concat(o.material).forEach(m => { if (sudah.has(m)) return; sudah.add(m);
    ['map', 'emissiveMap'].forEach(k => { if (m[k] && m[k].encoding === THREE.sRGBEncoding){ m[k].encoding = THREE.LinearEncoding; m[k].needsUpdate = true; } });
    if (m.color && !m.isSpriteMaterial) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB(); m.needsUpdate = true; }); });
  ubahWarna(); LABEL.visible = false; setAtap(null);
  let nObj = 0;
  return {S, FL, RUANG, RID, TPL, LAYER, TEMPAT, LABEL, root, setAtap, kameraUntuk, hemi:hemiS, sun, kampung:KAMPUNG,
    update(force){ aturBayangan(); perbaruiPohon(force); skalaLabel(); let n = 0; scene.traverse(() => n++); if (n !== nObj){ nObj = n; ubahWarna(); } }};
}
const bar = document.getElementById('tempat');
TEMPAT.forEach(t => { const b = document.createElement('button'); b.textContent = t.label; b.dataset.id = t.id; b.onclick = () => fokus(t.id); bar.appendChild(b); });
const pilihKelas = document.getElementById('kelas');
['X', 'XI', 'XII'].forEach(k => { const og = document.createElement('optgroup'); og.label = 'Kelas ' + k; for (let i = 1; i <= 7; i++){ const o = document.createElement('option'); o.value = k + '-' + i; o.textContent = k + '-' + i; og.appendChild(o); } pilihKelas.appendChild(og); });
pilihKelas.onchange = () => { if (pilihKelas.value) fokus(pilihKelas.value); };
const bAtap = document.getElementById('atap'); bAtap.onclick = () => { atapMati = !atapMati; bAtap.setAttribute('aria-pressed', atapMati); bAtap.classList.toggle('on', atapMati); fokus(cur); };
const bLabel = document.getElementById('label'); bLabel.onclick = () => { labelOn = !labelOn; bLabel.setAttribute('aria-pressed', labelOn); bLabel.classList.toggle('on', labelOn); fokus(cur); };
// posisi awal
fokus('semua'); camera.position.copy(anim.pb); ctl.target.copy(anim.b); anim = null;

addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); });
const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3)/2;
function loop(){
  if (anim){ const k = Math.min(1, (performance.now() - anim.t0)/1100), e = ease(k); ctl.target.lerpVectors(anim.a, anim.b, e); camera.position.lerpVectors(anim.pa, anim.pb, e); if (k >= 1) anim = null; }
  ctl.update(); aturBayangan(); skalaLabel(); perbaruiPohon(); renderer.render(scene, camera); requestAnimationFrame(loop);
}
loop();
document.getElementById('muat').remove();
// tombol siang/malam (kampung)
{ const bm = document.createElement('button'); bm.textContent = 'Malam'; bm.setAttribute('aria-pressed', 'false'); bAtap.parentNode.insertBefore(bm, bAtap);
  let mlm = false; bm.onclick = () => { mlm = !mlm; bm.setAttribute('aria-pressed', mlm); bm.classList.toggle('on', mlm); aturMalam(mlm); }; }
function aturMalam(on){ KAMPUNG.malam(on); scene.background.set(on ? '#0c1630' : '#b9def2'); scene.fog.color.set(on ? '#0c1630' : '#cfe7f2');
  hemiS.intensity = on ? .2 : .78; hemiS.color.set(on ? '#8aa0d8' : '#e4f2ff'); hemiS.groundColor.set(on ? '#20263a' : '#8f9b72');
  sun.intensity = on ? .28 : 1.3; sun.color.set(on ? '#a9bcff' : '#fff0d6'); renderer.toneMappingExposure = on ? 1.1 : .9; }
window.__sek = {fokus, RUANG, TPL, LAYER, LABEL, camera, ctl, setAtap, renderer, scene, S, kampung:KAMPUNG, aturMalam,
  lompat(id){ fokus(id); if (anim){ camera.position.copy(anim.pb); ctl.target.copy(anim.b); anim = null; } ctl.update(); aturBayangan(); perbaruiPohon(true); skalaLabel(); renderer.render(scene, camera); },
  render(){ ctl.update(); aturBayangan(); perbaruiPohon(true); skalaLabel(); renderer.render(scene, camera); }};
};
