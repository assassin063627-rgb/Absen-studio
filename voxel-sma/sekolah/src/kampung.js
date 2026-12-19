// =====================================================================
//  KAMPUNG: rumah Arief (Eps 4) + rumah warga + gang + vegetasi padat
//  Disisipkan ke main.js (penanda KAMPUNG) sebelum gabungkan(); memakai helper sekolah.
//  Asal kampung (KX, KZ) dalam meter dunia sekolah; rumah Arief menghadap +z (ke gang).
// =====================================================================
let KAMPUNG = null;
{
const KX = 30, KZ = 150;                  // asal lokal kampung (meter, sebelum skala S)
let ks = 4242; const kr = () => (ks = (ks*16807) % 2147483647)/2147483647;
const kp = (a, b) => a + (b - a)*kr();
const MALAM = {emis:[], lampu:[], tampak:[], sembunyi:[]};

// ---------------------------------------------------------------- tekstur rumah (canvas)
// gores halus kuas/roller
function rol(g, w, h, n, c, a){ for (let i = 0; i < n; i++){ g.globalAlpha = a*(.4 + kr()*.6); g.fillStyle = c; const x = kr()*w, y = kr()*h; g.fillRect(x, y, 20 + kr()*90, 1 + kr()*2); } g.globalAlpha = 1; }
function catTex(base, gelap, terang, kotor){
  return tx(1024, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) noda(g, kr()*w, kr()*h, 60 + kr()*160, i % 2 ? gelap : terang, .18);
    bintik(g, w, h, 40000, [gelap, terang, base], .12, .35, 1, 3);
    rol(g, w, h, 900, gelap, .06); rol(g, w, h, 600, terang, .08);
    if (kotor){
      // noda rembesan hujan dari atas & cipratan tanah di kaki dinding
      for (let i = 0; i < 26; i++){ const x = kr()*w, L = 120 + kr()*380, gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, 'rgba(80,70,55,.16)'); gr.addColorStop(1, 'rgba(80,70,55,0)'); g.fillStyle = gr; g.fillRect(x, 0, 2 + kr()*7, L); }
      const gr = g.createLinearGradient(0, h, 0, h*.8); gr.addColorStop(0, 'rgba(92,70,45,.42)'); gr.addColorStop(1, 'rgba(92,70,45,0)'); g.fillStyle = gr; g.fillRect(0, h*.8, w, h*.2);
      for (let i = 0; i < 160; i++){ g.globalAlpha = .25 + kr()*.3; g.fillStyle = '#5d4630'; g.fillRect(kr()*w, h - kr()*kr()*130, 2 + kr()*4, 2 + kr()*4); }
      g.globalAlpha = 1;
      for (let i = 0; i < 7; i++) retak(g, kr()*w, kr()*h, 6 + kr()*12, 'rgba(70,60,45,.35)', 1);
      for (let i = 0; i < 12; i++) noda(g, kr()*w, h*(.85 + kr()*.15), 30 + kr()*60, '#4b5a2e', .22);   // lumut
    }
  });
}
function catDalamTex(base, gelap){
  return tx(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) noda(g, kr()*w, kr()*h, 80 + kr()*120, gelap, .015);
    bintik(g, w, h, 9000, [gelap, '#ffffff'], .05, .14, 1, 2); rol(g, w, h, 260, gelap, .04); });
}
const TXK = {
  catArief: catTex('#f3e3b6', '#d9c690', '#fff4d2', true),
  catPink: catTex('#f2c4c0', '#d9a29e', '#fbdcd8', true),
  catMint: catTex('#c9e6d2', '#a3c9b0', '#e2f4e8', true),
  catKuning: catTex('#f6d67a', '#d9b55a', '#fde79c', true),
  catBiru: catTex('#bcd3ea', '#93b1d2', '#d8e6f4', true),
  catPutih: catTex('#eeebe2', '#cfcabb', '#faf8f2', true),
  dalamKamar: catDalamTex('#cfe2ee', '#a9c3d6'),
  dalamKrem: catDalamTex('#f6ecd6', '#dccca8'),
  dalamHijau: catDalamTex('#dcebd4', '#b8d0ad'),
  dalamPutih: catDalamTex('#f4f2ec', '#d6d2c6'),
  keramikKrem: tx(1024, 1024, (g, w, h) => { const n = 4, s = w/n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const v = Math.floor(kr()*10); g.fillStyle = `rgb(${236 + v},${226 + v},${206 + v})`; g.fillRect(i*s, j*s, s, s);
      for (let k = 0; k < 7; k++){ g.globalAlpha = .07 + kr()*.08; g.strokeStyle = ['#b6a684', '#c9b998', '#9e8f70'][k % 3]; g.lineWidth = .8 + kr()*2.2; g.beginPath(); const x = i*s + kr()*s, y = j*s;
        g.moveTo(x, y); g.bezierCurveTo(x + (kr() - .5)*s, y + s*.3, x + (kr() - .5)*s, y + s*.7, x + (kr() - .5)*s*.6, y + s); g.stroke(); }
      g.globalAlpha = .1; g.fillStyle = '#fff'; g.fillRect(i*s + 10, j*s + 10, s*.4, 6); g.globalAlpha = 1; }
    bintik(g, w, h, 6000, ['#a89878', '#ffffff'], .05, .12, 1, 2);
    g.fillStyle = '#cbc2ae'; for (let i = 0; i <= n; i++){ g.fillRect(i*s - 3, 0, 6, h); g.fillRect(0, i*s - 3, w, 6); } }),
  tegel: tx(1024, 1024, (g, w, h) => { const n = 4, s = w/n;          // tegel kunci motif lama untuk teras
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const x = i*s, y = j*s, c = s/2; g.fillStyle = '#b9553a'; g.fillRect(x, y, s, s);
      g.fillStyle = '#e9dcc0'; g.beginPath(); g.arc(x + c, y + c, s*.36, 0, 7); g.fill();
      g.fillStyle = '#2f5a4a'; for (let k = 0; k < 4; k++){ g.save(); g.translate(x + c, y + c); g.rotate(k*Math.PI/2); g.beginPath(); g.ellipse(0, -s*.2, s*.08, s*.15, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#d9a640'; g.beginPath(); g.arc(x + c, y + c, s*.07, 0, 7); g.fill();
      g.fillStyle = '#2f5a4a'; [[0, 0], [s, 0], [0, s], [s, s]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a, y + b, s*.14, 0, 7); g.fill(); }); }
    bintik(g, w, h, 14000, ['#000', '#fff', '#7a3a24'], .05, .14, 1, 3); for (let i = 0; i < 40; i++) noda(g, kr()*w, kr()*h, 30 + kr()*60, '#5a4030', .1);
    g.fillStyle = '#8c8170'; for (let i = 0; i <= n; i++){ g.fillRect(i*s - 3, 0, 6, h); g.fillRect(0, i*s - 3, w, 6); } }),
  cor: tx(1024, 1024, (g, w, h) => { g.fillStyle = '#a4a197'; g.fillRect(0, 0, w, h);    // jalan cor gang
    for (let i = 0; i < 60; i++) noda(g, kr()*w, kr()*h, 50 + kr()*120, ['#8f8b80', '#b6b3a9', '#7d7a70'][i % 3], .3);
    bintik(g, w, h, 50000, ['#6f6c64', '#c9c6bd', '#57544e'], .15, .45, 1, 3);
    for (let i = 0; i < 18; i++) retak(g, kr()*w, kr()*h, 8 + kr()*18, 'rgba(50,48,44,.55)', 1 + kr()*1.5);
    g.fillStyle = 'rgba(40,38,35,.6)'; g.fillRect(0, h/2 - 3, w, 6); g.fillRect(0, 0, w, 3);   // nat sambungan
    for (let i = 0; i < 25; i++) noda(g, kr() < .5 ? kr()*80 : w - kr()*80, kr()*h, 30 + kr()*60, '#56643a', .3);   // lumut di tepi
    g.globalAlpha = .12; g.fillStyle = '#3a3833'; g.fillRect(w*.3, 0, 70, h); g.fillRect(w*.62, 0, 70, h); g.globalAlpha = 1; }),
  batako: tx(512, 512, (g, w, h) => { bataPola(g, 0, 0, w, h, 6, 2, ['#9a9a94', '#8e8d86', '#a7a69f', '#85847d'], '#6f6d66'); bintik(g, w, h, 16000, ['#5e5d58', '#c2c1ba'], .2, .5, 1, 3); }),
  sengKarat: tx(512, 512, (g, w, h) => { for (let x = 0; x < w; x++){ const v = 140 + 50*Math.sin(x/w*Math.PI*2*10); g.fillStyle = `rgb(${v*.95 | 0},${v*.92 | 0},${v*.9 | 0})`; g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 45; i++) noda(g, kr()*w, kr()*h, 20 + kr()*70, ['#8a4a22', '#a2562a', '#6a3a1e'][i % 3], .55); bintik(g, w, h, 5000, ['#5a2a12', '#c27a3a'], .2, .5, 1, 3); }),
  kayuJati: tx(512, 512, (g, w, h) => { g.fillStyle = '#7a4a28'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 90; k++){ g.strokeStyle = `rgba(${40 + kr()*30},${20 + kr()*15},8,${.12 + kr()*.2})`; g.lineWidth = 1 + kr()*3; const x = kr()*w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (kr() - .5)*40, h*.3, x + (kr() - .5)*40, h*.7, x + (kr() - .5)*30, h); g.stroke(); }
    for (let k = 0; k < 6; k++){ g.strokeStyle = 'rgba(35,18,6,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(kr()*w, kr()*h, 6 + kr()*10, 20 + kr()*30, 0, 0, 7); g.stroke(); } }),
  pintuDepan: tx(512, 1024, (g, w, h) => { g.fillStyle = '#6e3f20'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 140; k++){ g.strokeStyle = `rgba(30,14,4,${.1 + kr()*.2})`; g.lineWidth = 1 + kr()*2; const x = kr()*w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (kr() - .5)*30, h*.3, x + (kr() - .5)*30, h*.7, x, h); g.stroke(); }
    const pan = (x, y, pw, ph) => { g.fillStyle = 'rgba(25,10,2,.55)'; g.fillRect(x, y, pw, ph); g.fillStyle = '#7d4826'; g.fillRect(x + 10, y + 10, pw - 20, ph - 20);
      g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(x, y, pw, 6); g.fillRect(x, y, 6, ph); g.strokeStyle = 'rgba(20,8,2,.5)'; g.lineWidth = 3; g.strokeRect(x + 22, y + 22, pw - 44, ph - 44); };
    pan(50, 60, 180, 380); pan(282, 60, 180, 380); pan(50, 520, 180, 420); pan(282, 520, 180, 420);
    g.fillStyle = '#d9b24a'; g.fillRect(440, 470, 30, 80); g.fillStyle = '#5a4012'; g.beginPath(); g.arc(455, 535, 6, 0, 7); g.fill(); }),
  gordenBiru: tx(256, 512, (g, w, h) => { g.fillStyle = '#7fa8cf'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32){ g.fillStyle = '#5f8ab5'; g.fillRect(x, 0, 10, h); g.fillStyle = '#a9c7e3'; g.fillRect(x + 16, 0, 4, h); }
    for (let x = 0; x < w; x += 16){ const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,.15)'); gr.addColorStop(.5, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } }),
  gordenMerah: tx(256, 512, (g, w, h) => { g.fillStyle = '#8a2a2e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++){ const x = kr()*w, y = kr()*h; g.fillStyle = '#d9a640'; for (let k = 0; k < 5; k++){ g.beginPath(); g.ellipse(x + Math.cos(k*1.26)*7, y + Math.sin(k*1.26)*7, 5, 3, k*1.26, 0, 7); g.fill(); } g.fillStyle = '#f2e3b0'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    for (let x = 0; x < w; x += 20){ const gr = g.createLinearGradient(x, 0, x + 20, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.5, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(x, 0, 20, h); } }),
  gordenKrem: tx(256, 512, (g, w, h) => { g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 18){ const gr = g.createLinearGradient(x, 0, x + 18, 0); gr.addColorStop(0, 'rgba(120,90,40,.18)'); gr.addColorStop(.5, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(120,90,40,.18)'); g.fillStyle = gr; g.fillRect(x, 0, 18, h); } }),
  posterBasket: tx(512, 720, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a55'); gr.addColorStop(1, '#e2672a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f08a2a'; g.beginPath(); g.arc(w/2, h*.45, 150, 0, 7); g.fill(); g.strokeStyle = '#3a1a08'; g.lineWidth = 8; g.beginPath(); g.arc(w/2, h*.45, 150, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(w/2 - 150, h*.45); g.lineTo(w/2 + 150, h*.45); g.moveTo(w/2, h*.45 - 150); g.lineTo(w/2, h*.45 + 150); g.stroke();
    g.beginPath(); g.arc(w/2 - 210, h*.45, 150, -.75, .75); g.stroke(); g.beginPath(); g.arc(w/2 + 210, h*.45, 150, Math.PI - .75, Math.PI + .75); g.stroke();
    g.fillStyle = '#fff'; g.font = '900 72px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('NEVER', w/2, 110); g.fillText('GIVE UP', w/2, h - 70);
    g.font = '800 30px Nunito, sans-serif'; g.fillText('#10', w/2, h - 140); }),
  jadwal: tx(512, 400, (g, w, h) => { g.fillStyle = '#fffdf3'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6f4f'; g.fillRect(0, 0, w, 60); g.fillStyle = '#fff'; g.font = '800 34px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('JADWAL PELAJARAN', w/2, 42);
    g.strokeStyle = '#7a8a9a'; g.lineWidth = 2; for (let i = 0; i <= 6; i++){ g.beginPath(); g.moveTo(10 + i*82, 70); g.lineTo(10 + i*82, h - 10); g.stroke(); } for (let j = 0; j <= 6; j++){ g.beginPath(); g.moveTo(10, 70 + j*53); g.lineTo(w - 10, 70 + j*53); g.stroke(); }
    g.fillStyle = '#3a4a6a'; for (let i = 0; i < 6; i++) for (let j = 1; j < 6; j++){ g.fillRect(20 + i*82, 85 + j*53, 30 + kr()*30, 6); g.fillRect(20 + i*82, 97 + j*53, 20 + kr()*30, 6); } }),
  fotoKeluarga: tx(640, 480, (g, w, h) => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e6c8'; g.fillRect(24, 24, w - 48, h - 48);
    const gr = g.createLinearGradient(0, 40, 0, h - 40); gr.addColorStop(0, '#9cc6e4'); gr.addColorStop(1, '#5f8ab5'); g.fillStyle = gr; g.fillRect(44, 44, w - 88, h - 88);
    const org = (x, s, kulit, baju, rambut) => { g.fillStyle = baju; g.fillRect(x - 34*s, h - 44 - 150*s, 68*s, 150*s); g.fillStyle = kulit; g.fillRect(x - 26*s, h - 44 - 210*s, 52*s, 56*s); g.fillStyle = rambut; g.fillRect(x - 28*s, h - 44 - 218*s, 56*s, 20*s); };
    org(140, 1.05, '#d9a074', '#6a6a6a', '#e8e8e8'); org(230, 1.1, '#c98d62', '#2f5a8a', '#1a1a1a'); org(320, .85, '#d9a074', '#f2f2f2', '#1a1a1a'); org(410, 1.05, '#d9a074', '#9a3a5a', '#2a1a10'); org(500, 1.0, '#c98d62', '#7a6a4a', '#dcdcdc'); }),
  kaligrafi: tx(640, 300, (g, w, h) => { g.fillStyle = '#1d3a2c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b24a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#e8c76a'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 9; i++){ g.beginPath(); const x = 90 + i*55; g.moveTo(x, 210); g.bezierCurveTo(x + 10, 120 - kr()*60, x + 30, 90, x + 40, 200 - kr()*40); g.stroke(); }
    g.beginPath(); g.moveTo(70, 225); g.bezierCurveTo(250, 250, 420, 200, 570, 230); g.stroke(); }),
  bulan: tx(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2); gr.addColorStop(0, '#fffdf0'); gr.addColorStop(.9, '#f4ecc8'); gr.addColorStop(1, '#e6dcae'); g.fillStyle = gr; g.beginPath(); g.arc(w/2, h/2, w/2 - 2, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(w/2, h/2, w/2 - 2, 0, 7); g.clip(); for (let i = 0; i < 26; i++) noda(g, kr()*w, kr()*h, 20 + kr()*70, '#b8b090', .35); for (let i = 0; i < 18; i++){ g.strokeStyle = 'rgba(150,140,110,.4)'; g.lineWidth = 3; g.beginPath(); g.arc(kr()*w, kr()*h, 6 + kr()*18, 0, 7); g.stroke(); } g.restore(); }),
  cahaya: tx(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })
};
const gentengTex = pal => tx(512, 512, (g, w, h) => { g.fillStyle = pal[3]; g.fillRect(0, 0, w, h);
  const rows = 6, per = 7, rh = h/rows, bw = w/per;
  for (let r = 0; r < rows; r++) for (let k = -1; k <= per; k++){ const x = k*bw + (r % 2 ? bw/2 : 0), y = r*rh, gr = g.createLinearGradient(0, y, 0, y + rh), base = pal[Math.floor(kr()*3)];
    gr.addColorStop(0, pal[4]); gr.addColorStop(.18, base); gr.addColorStop(.85, base); gr.addColorStop(1, pal[3]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x + 3, y); g.lineTo(x + bw - 3, y); g.lineTo(x + bw - 3, y + rh - 6); g.quadraticCurveTo(x + bw/2, y + rh + 4, x + 3, y + rh - 6); g.closePath(); g.fill(); }
  for (let i = 0; i < 30; i++) noda(g, kr()*w, kr()*h, 20 + kr()*50, ['#2a3a1a', '#000000'][i % 2], .12);
  bintik(g, w, h, 5000, ['#000', '#fff'], .05, .12, 1, 3); });
TXK.gentengBiru = gentengTex(['#3f6a9a', '#46739f', '#365f8c', '#1f3550', '#7aa2c8']);
TXK.gentengHijau = gentengTex(['#3e7a54', '#447f5a', '#356c4a', '#1f3f2c', '#78b08a']);
TXK.gentengCoklat = gentengTex(['#6a4a36', '#73513b', '#5e402e', '#2c1c12', '#9a7660']);

const MK = {
  luarArief: mat('#ffffff', {map:TXK.catArief, ts:3.4}), luarPink: mat('#ffffff', {map:TXK.catPink, ts:3.4}), luarMint: mat('#ffffff', {map:TXK.catMint, ts:3.4}),
  luarKuning: mat('#ffffff', {map:TXK.catKuning, ts:3.4}), luarBiru: mat('#ffffff', {map:TXK.catBiru, ts:3.4}), luarPutih: mat('#ffffff', {map:TXK.catPutih, ts:3.4}),
  kamar: mat('#ffffff', {map:TXK.dalamKamar, ts:2.2}), krem: mat('#ffffff', {map:TXK.dalamKrem, ts:2.2}), hijau: mat('#ffffff', {map:TXK.dalamHijau, ts:2.2}), putih: mat('#ffffff', {map:TXK.dalamPutih, ts:2.2}),
  keramik: mat('#ffffff', {map:TXK.keramikKrem, ts:1.6, r:.32}), tegel: mat('#ffffff', {map:TXK.tegel, ts:1.2, r:.55}),
  cor: mat('#ffffff', {map:TXK.cor, ts:4, r:.92}), batako: mat('#ffffff', {map:TXK.batako, ts:.8, r:.95}), sengKarat: mat('#ffffff', {map:TXK.sengKarat, ts:1.4, r:.6, m:.25}),
  jati: mat('#ffffff', {map:TXK.kayuJati, ts:1, r:.55}), kusenJati: mat('#8a5a34', {map:TXK.kayuJati, ts:1, r:.5}),
  pintuDepan: new THREE.MeshStandardMaterial({map:TXK.pintuDepan, roughness:.55}),
  genteng: M.genteng, gentengBiru: mat('#ffffff', {map:TXK.gentengBiru, ts:2, r:.5}), gentengHijau: mat('#ffffff', {map:TXK.gentengHijau, ts:2, r:.5}), gentengCoklat: mat('#ffffff', {map:TXK.gentengCoklat, ts:2, r:.7}),
  plint: mat('#5a6a5a', {map:TX.batuAlam, ts:1.2}), list: mat('#ffffff', {r:.5}), listCoklat: mat('#5a3a22', {r:.5}),
  besiHijau: mat('#2f5a46', {r:.4, m:.5}), besiHitam: M.besiHitam, air: mat('#2b3a2a', {tr:true, op:.85, r:.1}), tanah: M.tanah, rumputGelap: mat('#4f7a3a', {r:1}),
  plafon: mat('#f6f4ee', {map:TX.plester, ts:1.2, r:.9}), kabel: mat('#1d1f22', {r:.6}), tiang: mat('#8f8c84', {map:TX.beton, ts:2}),
  kacaGelap: mat('#5d7486', {tr:true, op:.55, r:.05})
};
// tirai bercahaya di jendela rumah tetangga (menyala malam)
function matTirai(tex){ const m = new THREE.MeshStandardMaterial({map:tex, roughness:.9, emissive:new THREE.Color('#000000'), emissiveMap:tex}); MALAM.emis.push({m, c:'#ffcf8a', i:.85}); return m; }
const tirai = {krem:matTirai(TXK.gordenKrem), merah:matTirai(TXK.gordenMerah), biru:matTirai(TXK.gordenBiru)};

// ---------------------------------------------------------------- helper
// dinding dua kulit: sisi -z memakai pitaA, sisi +z memakai pitaB
function dinding2(x0, x1, zc, lub, pitaA, pitaB, t){ t = t || TW; dinding(x0, x1, zc - t/4, t/2, pitaA, lub); dinding(x0, x1, zc + t/4, t/2, pitaB, lub); }
function dinding2Z(z0, z1, xc, lub, pitaA, pitaB, t){ frame(xc, 0, -Math.PI/2, () => dinding2(z0, z1, 0, lub, pitaA, pitaB, t)); }   // sisi A = -x lokal? (lihat catatan: dalam frame -PI/2, +z lokal = -x dunia)
const pita1 = (m, top, plint) => plint ? [[FL, FL + .1, plint], [FL + .1, top, m]] : [[FL, top, m]];
const pitaLuar = (m, top, alas) => [[0, FL + .55, alas || MK.plint], [FL + .55, top, m]];
// jendela kayu (kusen jati, kaca bening, lubang angin)
function jendelaKayu(a0, a1, zc, o){ o = o || {}; const h = {a0, a1, y0:FL + (o.y0 ?? .9), y1:FL + (o.y1 ?? 2.25), roster:o.roster ?? .3, k:'j'};
  jendela(h, zc, o.t || TW, {kusen:o.kusen || MK.kusenJati, teralis:o.teralis, kaca:o.kaca}); return h; }
// tirai (lipatan bergelombang) di belakang jendela; sisi = -1 / +1 menentukan arah depan tirai
function gorden(x0, x1, y0, y1, zc, m, buka){ const w = x1 - x0, seg = 24;
  const daun = (xa, xb) => { const g = new THREE.PlaneGeometry(xb - xa, y1 - y0, seg, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i)/(xb - xa)*seg*.5*Math.PI)*.035); g.computeVertexNormals();
    const mm = new THREE.Mesh(g, m); mm.material.side = THREE.DoubleSide; mm.applyMatrix4(FR.clone().multiply(M4((xa + xb)/2, (y0 + y1)/2, zc, 0, 0, 0))); mm.castShadow = false; mm.receiveShadow = true; lapis(LAP).add(mm); };
  if (buka == null || buka <= 0) daun(x0, x1); else { const s = w*(1 - buka)/2; daun(x0, x0 + Math.max(.15, s)); daun(x1 - Math.max(.15, s), x1); }
  cy(M.besiAbu, .012, .012, w + .2, (x0 + x1)/2, y1 + .04, zc, 6, 0, Math.PI/2); }
function plane(tex, w, h, x, y, z, ry, o){ o = o || {}; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.mat || new THREE.MeshStandardMaterial({map:tex, roughness:o.r ?? .7, transparent:!!o.tr, side:o.ds ? THREE.DoubleSide : THREE.FrontSide}));
  m.applyMatrix4(FR.clone().multiply(M4(x, y, z, o.rx || 0, ry || 0, 0))); m.receiveShadow = true; lapis(o.lapis || LAP).add(m); return m; }
function bingkai(tex, w, h, x, y, z, ry, warna){ frame(x, z, ry, () => { bx(mat(warna || '#3a2414', {r:.5}), -w/2 - .04, w/2 + .04, y - h/2 - .04, y + h/2 + .04, -.02, .02); plane(tex, w, h, 0, y, .022, 0); }); }
// lampu malam: titik cahaya + bohlam bercahaya
function lampuMalam(x, y, z, warna, kuat, jarak, o){ o = o || {};
  const p = new V3(x, y, z).applyMatrix4(FR);
  let L = null; if (!o.tanpaCahaya){ L = new THREE.PointLight(warna, 0, jarak*S, 2); L.position.copy(p); L.visible = false; lapis('lampuMalam').add(L); MALAM.lampu.push({L, kuat, id:o.id}); }
  if (!o.tanpaBohlam){ const bm = new THREE.MeshStandardMaterial({color:'#fff6dc', emissive:new THREE.Color('#000'), roughness:.3}); MALAM.emis.push({m:bm, c:warna, i:1.6, id:o.id});
    const b = new THREE.Mesh(new THREE.SphereGeometry(o.r || .07, 12, 8), bm); b.position.copy(p); b.raycast = () => {}; lapis('lampuMalam').add(b); }
  if (o.pendar){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:TXK.cahaya, color:warna, transparent:true, opacity:.55, depthWrite:false, blending:THREE.AdditiveBlending, fog:false})); sp.raycast = () => {}; sp.position.copy(p); sp.scale.setScalar(o.pendar); sp.visible = false; lapis('lampuMalam').add(sp); MALAM.tampak.push(sp); }
  return L; }
const TT = (nama, s) => T(nama);   // perabot rumah dari katalog
const potT = (ci) => tpl('kp.pot' + ci, g => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.17, .12, .28, 12), POHON.toon(['#b8643c', '#e8e2d4', '#2f5a8a', '#9a3a2a'][ci % 4])); t.position.y = .14; t.castShadow = true; g.add(t);
  const o = new THREE.Mesh(t.geometry, POHON.outl('#b8643c')); o.position.y = .14; o.scale.setScalar(1.06); g.add(o);
  if (ci % 3 === 0){ for (let i = 0; i < 9; i++){ const d = new THREE.Mesh(KER, toonM(i % 2 ? '#2f7f45' : '#4fa457')); d.scale.set(.05, .55 + (i % 3)*.12, .02); d.position.set(Math.cos(i*.7)*.06, .52, Math.sin(i*.7)*.06); d.rotation.set(Math.sin(i)*.4, i*.7, Math.cos(i)*.4); g.add(d); } }   // lidah mertua
  else if (ci % 3 === 1){ for (let i = 0; i < 5; i++) gumpal(g, ICO1, HIJAU[i % 4], Math.cos(i*1.3)*.1, .42 + (i % 2)*.08, Math.sin(i*1.3)*.1, .15, .12, .15, true); for (let i = 0; i < 8; i++) gumpal(g, ICO0, WBUNGA[(ci + i) % 7], Math.cos(i*.8)*.18, .5 + (i % 3)*.04, Math.sin(i*.8)*.18, .035); }
  else { for (let i = 0; i < 7; i++){ const d = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), toonM(i % 2 ? '#3f8f4f' : '#2f7f45')); d.scale.set(.2, .03, .09); d.position.set(Math.cos(i*.9)*.16, .38 + (i % 3)*.07, Math.sin(i*.9)*.16); d.rotation.y = -i*.9; d.rotation.z = .5; g.add(d); } } });

// ---------------------------------------------------------------- tanaman khas kampung
const daunDS = c => POHON.toon(c, {side:THREE.DoubleSide});
const DM = {};
const daunM = c => DM[c] || (DM[c] = redup(daunDS(c)));
function daunPanjang(L, W, tekuk){ // helai daun pisang: bidang memanjang, melengkung ke bawah, tepi sedikit sobek
  const g = new THREE.PlaneGeometry(L, W, 10, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++){ const x = p.getX(i) + L/2, u = x/L, y = p.getY(i); p.setX(i, x); p.setZ(i, -tekuk*u*u*L + Math.abs(y)*.25); p.setY(i, y*(1 - u*u*.55)*(Math.sin(u*31 + y*9) > .85 ? .75 : 1)); }
  g.rotateX(-Math.PI/2); g.computeVertexNormals(); return g; }
const DAUN_PISANG = [daunPanjang(2.2, .7, .32), daunPanjang(1.9, .62, .45), daunPanjang(2.4, .72, .25)];
function pisang(v){ return g => { let s = 31 + v*17; const r = () => (s = (s*16807) % 2147483647)/2147483647;
  const n = 2 + v % 2;
  for (let k = 0; k < n; k++){ const ox = k ? (r() - .5)*1.2 : 0, oz = k ? (r() - .5)*1.2 : 0, H = k ? 1.6 + r()*1.2 : 2.8 + r()*.6;
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(.11, .17, H, 9), toonM(k % 2 ? '#7a8a4a' : '#6f7f42')); bt.position.set(ox, H/2, oz); bt.castShadow = true; g.add(bt);
    const o = new THREE.Mesh(bt.geometry, outM('#6f7f42')); o.position.copy(bt.position); o.scale.set(1.08, 1, 1.08); g.add(o);
    const nd = 5 + Math.floor(r()*3);
    for (let i = 0; i < nd; i++){ const a = i/nd*6.283 + r(), d = new THREE.Mesh(DAUN_PISANG[i % 3], daunM(['#4f9a3f', '#5aa646', '#448c38', '#7a8f3a'][i % 4])); d.position.set(ox, H - .05, oz); d.rotation.set(0, a, 0); d.rotateZ(.35 + r()*.5); d.castShadow = true; g.add(d);
      const tulang = new THREE.Mesh(new THREE.BoxGeometry(1.6, .03, .03), toonM('#8aa848')); tulang.position.set(.8, 0, 0); d.add(tulang); }
    if (i3(r)) { const tandan = new THREE.Group(); tandan.position.set(ox + .2, H - .5, oz); g.add(tandan); for (let i = 0; i < 14; i++){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .025, .2, 6), toonM('#7aa03a')); b.position.set(Math.cos(i*1.1)*.13, -i*.035, Math.sin(i*1.1)*.13); b.rotation.z = .6; tandan.add(b); }
      const jt = new THREE.Mesh(new THREE.ConeGeometry(.08, .3, 6), toonM('#7a2a3a')); jt.position.set(0, -.62, 0); jt.rotation.x = Math.PI; tandan.add(jt); }
  } }; }
const i3 = r => r() < .4;
function bambu(v){ return g => { let s = 71 + v*13; const r = () => (s = (s*16807) % 2147483647)/2147483647;
  const n = 14 + v*3;
  for (let i = 0; i < n; i++){ const a = r()*6.283, d = r()*.5, H = 6 + r()*4, cond = .18 + r()*.2, x0 = Math.cos(a)*d, z0 = Math.sin(a)*d;
    const c = new THREE.Group(); c.position.set(x0, 0, z0); c.rotation.set(Math.sin(a)*cond, 0, -Math.cos(a)*cond); g.add(c);
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(.045, .065, H, 6), toonM(i % 3 ? '#6f9a3a' : '#8aa84a')); bt.position.y = H/2; bt.castShadow = true; c.add(bt);
    for (let k = 1; k < H/.55; k++){ const ru = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .04, 6), toonM('#4f6f2a')); ru.position.y = k*.55; c.add(ru); }
    for (let k = 0; k < 4; k++) gumpal(c, ICO1, ['#4f8f3a', '#5f9f45', '#3f7f35'][k % 3], (r() - .5)*.8, H*(.55 + k*.13), (r() - .5)*.8, .45 + r()*.3, .25, .45 + r()*.3, false); } }; }
function pepaya(g){ const H = 3.4, bt = new THREE.Mesh(new THREE.CylinderGeometry(.08, .13, H, 8), toonM('#9a9a7a')); bt.position.y = H/2; bt.castShadow = true; g.add(bt);
  for (let i = 0; i < 9; i++){ const f = new THREE.Group(); f.position.y = H; f.rotation.y = i/9*6.283; g.add(f); const tk = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .9, 5), toonM('#a9b86a')); tk.rotation.z = -1.0; tk.position.set(.38, .2, 0); f.add(tk);
    const d = new THREE.Mesh(new THREE.CircleGeometry(.42, 7), daunM(i % 2 ? '#3f8f3f' : '#4f9a45')); d.rotation.set(-Math.PI/2 + .3, 0, 0); d.position.set(.8, .45, 0); d.castShadow = true; f.add(d); }
  for (let i = 0; i < 6; i++) gumpal(g, ICO1, i % 3 ? '#7a9a2a' : '#e8a030', Math.cos(i*1.05)*.15, H - .3 - (i % 2)*.15, Math.sin(i*1.05)*.15, .1, .16, .1); }
function ilalang(g){ for (let i = 0; i < 16; i++){ const o = new THREE.Mesh(KER, toonM(['#7f9a3a', '#9aae4a', '#6f8a35'][i % 3])); o.scale.set(.03, .6 + (i % 4)*.18, .03); const a = i*2.4, d = (i % 5)*.07; o.position.set(Math.cos(a)*d, .3 + (i % 4)*.09, Math.sin(a)*d); o.rotation.set(Math.sin(a)*.3, 0, Math.cos(a)*.3); g.add(o); } }
function semakRimbun(ci){ return g => { for (let i = 0; i < 6; i++){ const a = i*1.1, d = i ? .35 : 0; gumpal(g, ICO1, HIJAU[(i + ci) % 4], Math.cos(a)*d, .45 + (i ? 0 : .15), Math.sin(a)*d, .5, .42, .5, true); }
  if (ci % 2) for (let i = 0; i < 14; i++) gumpal(g, ICO0, ['#e8455a', '#f2803a', '#f08ac0'][ci % 3], Math.cos(i*.9)*.6, .5 + (i % 3)*.15, Math.sin(i*.9)*.6, .06); }; }
function puring(g){ for (let i = 0; i < 18; i++){ const d = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 4), toonM(['#c8452a', '#e8a030', '#4f7a2a', '#8a2a3a'][i % 4])); d.scale.set(.18, .025, .06); const a = i*2.3; d.position.set(Math.cos(a)*.18, .25 + (i % 6)*.12, Math.sin(a)*.18); d.rotation.set(0, -a, .7); g.add(d); }
  const bt = new THREE.Mesh(new THREE.CylinderGeometry(.02, .03, .9, 5), toonM('#6a4a2a')); bt.position.y = .45; g.add(bt); }
const VEG = {pisang:[0, 1, 2].map(v => () => tpl('kp.pisang' + v, pisang(v))), bambu:[0, 1].map(v => () => tpl('kp.bambu' + v, bambu(v))), pepaya:() => tpl('kp.pepaya', pepaya),
  ilalang:() => tpl('kp.ilalang', ilalang), semak:[0, 1, 2, 3].map(v => () => tpl('kp.semak' + v, semakRimbun(v))), puring:() => tpl('kp.puring', puring)};
const tanamKp = (t, x, z, s, ry) => tanamT(t, x, z, ry ?? kr()*6.3, 0, s || 1);
function rimbunkan(x0, x1, z0, z1, rapat, o){ o = o || {}; const n = Math.round((x1 - x0)*(z1 - z0)*rapat);
  for (let i = 0; i < n; i++){ const x = kp(x0, x1), z = kp(z0, z1), q = kr();
    if (q < .22) tanamKp(VEG.pisang[i % 3](), x, z, .8 + kr()*.4);
    else if (q < .3 && !o.tanpaBambu) tanamKp(VEG.bambu[i % 2](), x, z, .9 + kr()*.3);
    else if (q < .36) tanamKp(VEG.pepaya(), x, z, .85 + kr()*.3);
    else if (q < .7) tanamKp(VEG.semak[i % 4](), x, z, .9 + kr()*.8);
    else tanamKp(VEG.ilalang(), x, z, .8 + kr()*.8); }
  const np = Math.round((x1 - x0)*(z1 - z0)*rapat*.06);
  for (let i = 0; i < np; i++) pohon(['rimbun', 'apel', 'akasia', 'juntai', 'kelapa', 'rimbun'][i % 6], kp(x0, x1), kp(z0, z1), .55 + kr()*.25); }

// ---------------------------------------------------------------- pintu dalam (daun membuka ke arah 'ke' = +1/-1 z, berengsel di a1)
function pintuDalam(a0, a1, zc, buka, ke, m, kiri){ const w = a1 - a0, H = 2.2;
  kusen(a0, a1, FL, FL + H, zc, TW, MK.kusenJati, false);
  if (kiri) frame(a0, zc + ke*(TW/2 + .02), -ke*buka, () => { bx(m || MK.list, .01, w - .02, FL + .012, FL + H - .02, -.02, .02);
    bx(MK.listCoklat, .1, w - .12, FL + H*.55, FL + H*.6, -.026, .026); cy(M.emas, .02, .02, .1, w - .1, FL + 1.0, 0, 8, Math.PI/2); });
  else frame(a1, zc + ke*(TW/2 + .02), ke*buka, () => { bx(m || MK.list, -w + .02, -.01, FL + .012, FL + H - .02, -.02, .02);
    bx(MK.listCoklat, -w + .12, -.1, FL + H*.55, FL + H*.6, -.026, .026); cy(M.emas, .02, .02, .1, -w + .1, FL + 1.0, 0, 8, Math.PI/2); }); }

// ---------------------------------------------------------------- motor bebek/matic sederhana
function motor(warna){ return g => { const b = (w, h, d, x, y, z, c, r) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonM(c)); o.position.set(x, y, z); if (r) o.rotation.x = r; o.castShadow = true; g.add(o); return o; };
  const roda = z => { const o = new THREE.Mesh(new THREE.TorusGeometry(.2, .07, 8, 16), toonM('#1d1f22')); o.position.set(0, .27, z); o.rotation.y = Math.PI/2; g.add(o); const v = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .1, 12), toonM('#9aa3ab')); v.rotation.z = Math.PI/2; v.position.set(0, .27, z); g.add(v); };
  roda(-.62); roda(.62); b(.3, .3, .9, 0, .5, -.2, warna); b(.32, .14, .6, 0, .75, -.25, '#2b2b2b'); b(.24, .5, .22, 0, .72, .5, warna, -.35); b(.12, .45, .08, 0, .45, .62, '#3a3a3a', .3);
  b(.7, .05, .05, 0, 1.05, .52, '#2b2b2b'); b(.22, .12, .14, 0, .98, .62, '#e8e8e8'); b(.26, .08, .3, 0, .55, .2, '#3a3a3a'); b(.06, .06, .5, .14, .35, -.55, '#9aa3ab'); }; }

// ================================================================ RUMAH ARIEF
// lokal rumah: x 0..12, z -12.6..0 (depan); teras z 0..2.4; ruang: tamu (x0-6.4,z-4.6..0), kamar Arief (x6.4-12,z-4.6..0),
// keluarga/makan (z -9..-4.6), belakang: dapur, kamar mandi, kamar kakek-nenek, kamar ayah-ibu.
const HX = 0, HZ = 0, HW = 12, HD = 12.6, HT = FL + 3.1;
const TITIK = {};
function rumahArief(){
  const prev = LAP; LAP = 'dasar';
  // pondasi & lantai
  bx(MK.plint, -.12, HW + .12, 0, FL - .02, -HD - .12, .12);
  bx(MK.keramik, 0, HW, FL - .02, FL, -HD, 0);
  bx(MK.plint, -.12, HW + .12, 0, FL - .02, 0, 2.5); bx(MK.tegel, -.1, HW + .1, FL - .02, FL, 0, 2.4);
  for (let i = 0; i < 2; i++) bx(MK.plint, 2.0, 4.0, 0, FL - .02 - (i + 1)*.1, 2.5 + i*.28, 2.78 + i*.28);    // anak tangga teras
  const DL = pitaLuar(MK.luarArief, HT);
  // ---- dinding luar
  const jDepanTamu = [{a0:.6, a1:1.9}, {a0:3.9, a1:5.9}], pDepan = {a0:2.4, a1:3.4}, jKamarDepan = {a0:7.6, a1:10.6};
  const lubDepan = [...jDepanTamu, jKamarDepan].map(h => ({...h, y0:FL + .9, y1:FL + 2.25 + .3})).concat([{...pDepan, y0:FL, y1:FL + 2.3 + .3}]);
  dinding2(0, HW, 0, lubDepan, [[FL, HT, MK.krem]], DL);
  // dinding depan sisi kamar Arief: cat kamar di dalam
  dinding(6.4 + TW/4, HW - TW/2, -TW/2 - .003, .006, [[FL, HT, MK.kamar]], [{...jKamarDepan, y0:FL + .9, y1:FL + 2.55}]);
  jDepanTamu.forEach(h => jendelaKayu(h.a0, h.a1, 0, {roster:.3})); jendelaKayu(jKamarDepan.a0, jKamarDepan.a1, 0, {roster:.3});
  // pintu depan (tertutup, panel jati) + kusen + lubang angin
  kusen(pDepan.a0, pDepan.a1, FL, FL + 2.3, 0, TW, MK.kusenJati, false);
  bx(MK.pintuDepan, pDepan.a0 + .02, pDepan.a1 - .02, FL + .012, FL + 2.28, -.025, .025);
  bx(M.roster, pDepan.a0 + .004, pDepan.a1 - .004, FL + 2.3 + .055, FL + 2.6 - .004, -TW/2 + .012, TW/2 - .012);
  cy(M.emas, .025, .025, .14, pDepan.a1 - .12, FL + 1.05, .05, 8, Math.PI/2);
  // belakang z=-HD
  const lubBlk = [{a0:1.2, a1:2.1, y0:FL, y1:FL + 2.2}, {a0:4.2, a1:4.9, y0:FL + 1.6, y1:FL + 2.2}, {a0:6.4, a1:7.6, y0:FL + .9, y1:FL + 2.2}, {a0:9.6, a1:10.8, y0:FL + .9, y1:FL + 2.2}];
  dinding2(0, HW, -HD, lubBlk, DL, [[FL, HT, MK.putih]]);
  pintuDalam(1.2, 2.1, -HD, 0, 1, MK.jati);
  [lubBlk[1], lubBlk[2], lubBlk[3]].forEach(h => jendela({...h, roster:0}, -HD, TW, {kusen:MK.kusenJati, kaca:h === lubBlk[1] ? M.kacaKotor : M.kaca}));
  // samping kiri x=0 (ruang tamu, ruang keluarga, dapur)
  const lubKiri = [{a0:-3.4, a1:-1.6, y0:FL + .9, y1:FL + 2.25}, {a0:-7.6, a1:-5.8, y0:FL + .9, y1:FL + 2.25}, {a0:-11.4, a1:-10.4, y0:FL + 1.3, y1:FL + 2.25}];
  frame(0, 0, -Math.PI/2, () => { dinding2(-HD, 0, 0, lubKiri, [[FL, HT, MK.krem]], DL); lubKiri.forEach(h => jendela({...h, roster:0}, 0, TW, {kusen:MK.kusenJati})); });
  // samping kanan x=HW (kamar Arief, ruang keluarga, kamar ortu)
  const lubKanan = [{a0:-3.6, a1:-1.4, y0:FL + .9, y1:FL + 2.25}, {a0:-7.4, a1:-5.6, y0:FL + .9, y1:FL + 2.25}, {a0:-11.6, a1:-9.9, y0:FL + .9, y1:FL + 2.25}];
  frame(HW, 0, -Math.PI/2, () => { dinding2(-HD, 0, 0, lubKanan, DL, [[FL, HT, MK.hijau]]); lubKanan.forEach(h => jendela({...h, roster:0}, 0, TW, {kusen:MK.kusenJati})); });
  // cat dalam per ruang di dinding samping (lapisan tipis menimpa)
  frame(HW, 0, -Math.PI/2, () => { dinding(-4.6, -.08, TW/2 + .004, .006, [[FL, HT, MK.kamar]], [lubKanan[0]]); dinding(-HD + .08, -9.0, TW/2 + .004, .006, [[FL, HT, MK.krem]], [lubKanan[2]]); });
  frame(0, 0, -Math.PI/2, () => { dinding(-9.0, -4.6, -TW/2 - .004, .006, [[FL, HT, MK.hijau]], [lubKiri[1]]); dinding(-HD + .08, -9.0, -TW/2 - .004, .006, [[FL, HT, MK.putih]], [lubKiri[2]]); });
  // ---- dinding dalam
  // z=-4.6: tamu|keluarga (bukaan lengkung x1.8..3.6), kamar Arief|keluarga (pintu x6.9..7.8)
  const pKamar = {a0:6.9, a1:7.8};
  dinding2(0, 6.4, -4.6, [{a0:1.8, a1:3.6, y0:FL, y1:FL + 2.4}], [[FL, HT, MK.hijau]], [[FL, HT, MK.krem]]);
  dinding2(6.4, HW, -4.6, [{...pKamar, y0:FL, y1:FL + 2.2}], [[FL, HT, MK.hijau]], [[FL, HT, MK.kamar]]);
  kusen(1.8, 3.6, FL, FL + 2.4, -4.6, TW, MK.kusenJati, false);
  pintuDalam(pKamar.a0, pKamar.a1, -4.6, 1.45, 1, MK.list, true);      // terbuka ke dalam kamar
  // x=6.4: tamu|kamar Arief
  frame(6.4, 0, -Math.PI/2, () => dinding2(-4.6, 0, 0, [], [[FL, HT, MK.kamar]], [[FL, HT, MK.krem]]));
  // z=-9: keluarga | belakang (dapur bukaan, kamar mandi, kamar kakek, kamar ortu)
  const pBlk = [{a0:.8, a1:2.2, y0:FL, y1:FL + 2.3}, {a0:3.9, a1:4.6, y0:FL, y1:FL + 2.1}, {a0:6.0, a1:6.9, y0:FL, y1:FL + 2.2}, {a0:9.2, a1:10.1, y0:FL, y1:FL + 2.2}];
  dinding2(0, HW, -9.0, pBlk, [[FL, HT, MK.putih]], [[FL, HT, MK.hijau]]);
  kusen(.8, 2.2, FL, FL + 2.3, -9.0, TW, MK.kusenJati, false);
  pintuDalam(3.9, 4.6, -9.0, 0, -1, mat('#3f7fa8', {r:.5})); pintuDalam(6.0, 6.9, -9.0, .25, -1, MK.list); pintuDalam(9.2, 10.1, -9.0, 0, -1, MK.list);
  [3.6, 5.4, 8.6].forEach(x => frame(x, 0, -Math.PI/2, () => dinding2(-HD, -9.0, 0, [], [[FL, HT, MK.putih]], [[FL, HT, MK.putih]])));
  // kamar mandi: keramik dinding & bak
  bx(M.keramikDinding, 3.6 + TW/2, 5.4 - TW/2, FL, FL + 1.5, -HD + TW/2, -HD + TW/2 + .01); bx(M.keramikBiru, 4.6, 5.4 - TW/2, FL, FL + .8, -HD + TW/2, -HD + 1.0);
  // plint (list kayu) di kaki dinding ruang utama
  const plintH = (x0, x1, z) => bx(MK.listCoklat, x0, x1, FL, FL + .09, z - .012, z + .012);
  plintH(TW/2, 1.8, -4.6 + TW/2 + .012); plintH(3.6, 6.4 - TW/2, -4.6 + TW/2 + .012); plintH(6.4 + TW/2, 6.9, -4.6 + TW/2 + .012); plintH(7.8, HW - TW/2, -4.6 + TW/2 + .012);
  plintH(TW/2, 1.8, -4.6 - TW/2 - .012); plintH(3.6, 6.9, -4.6 - TW/2 - .012); plintH(7.8, HW - TW/2, -4.6 - TW/2 - .012);
  // ---- atap
  atapPelana('rumahArief', 0, HW, -HD - TW/2, TW/2, HT, {pitch:.5, ov:.6, dinding:MK.luarArief, m:MK.genteng});
  LAP = 'atap:rumahArief';
  bx(MK.plafon, TW/2, HW - TW/2, HT - .06, HT - .03, -HD + TW/2, -TW/2);      // plafon gipsum dalam
  for (let x = 1.2; x < HW; x += 1.2) bx(MK.list, x - .01, x + .01, HT - .065, HT - .06, -HD + TW/2, -TW/2);
  LAP = 'dasar';
  // atap teras (miring, genteng) + 2 tiang kayu + talang
  atapMiring('rumahArief', -.2, HW + .2, .45, 2.9, FL + 2.42, FL + 2.66, MK.genteng, 1);
  [.3, 5.6, HW - .3].forEach(x => { bx(MK.kusenJati, x - .09, x + .09, FL, FL + 2.42, 2.15, 2.33); bx(MK.plint, x - .14, x + .14, FL, FL + .4, 2.1, 2.38); });
  LAP = 'atap:rumahArief'; bx(MK.plafon, -.2, HW + .2, FL + 2.37, FL + 2.4, .45, 2.9); LAP = 'dasar';
  cy(M.besiAbu, .05, .05, HW + .4, HW/2, FL + 2.36, 2.95, 8, 0, Math.PI/2);
  // ---- isi: TERAS
  put(TT('setkayu'), 8.6, 1.15, Math.PI, FL, .5); put(TT('sepatu'), 1.0, .45, 0, FL, .6);
  bx(mat('#7a5a3a', {r:1}), 2.45, 3.35, FL, FL + .012, .1, .6);            // keset
  [[.5, 2.0, 0], [11.4, 2.0, 1], [4.2, 2.0, 2]].forEach(([x, z, c]) => put(potT(c), x, z, kr()*6, FL, 1.2));
  papanNama('No. 12', .36, .16, 1.6, FL + 2.2, .1, 0, '#2f5a46', '#f2e3a6', .02);
  lampuMalam(3.0, FL + 2.3, 1.3, '#ffd08a', 2.2, 8, {pendar:1.2, r:.06});
  // ---- RUANG TAMU (x0-6.4, z-4.6..0)
  put(TT('setkayu'), 3.0, -2.5, 0, FL, .62);
  put(TT('bufet'), 5.9, -2.3, -Math.PI/2, FL, .62);
  tempel(TT('jam'), 3.2, -.1 - TW/2, Math.PI, 2.55, .22);
  bingkai(TXK.kaligrafi, 1.5, .7, 3.0, FL + 1.85, -4.6 + TW/2 + .03, 0);
  bingkai(TXK.fotoKeluarga, .8, .6, 6.4 - TW/2 - .03, FL + 1.75, -2.3, -Math.PI/2, '#5a3a22');
  put(TT('vas'), .45, -4.2, 0, FL, .5);
  gorden(.6, 1.9, FL + .9, FL + 2.3, -TW/2 - .06, new THREE.MeshStandardMaterial({map:TXK.gordenMerah, roughness:.9}), .5);
  gorden(3.9, 5.9, FL + .9, FL + 2.3, -TW/2 - .06, new THREE.MeshStandardMaterial({map:TXK.gordenMerah, roughness:.9}), .5);
  lampuMalam(3.2, HT - .35, -2.3, '#ffe2b0', 2.6, 8);
  // ---- KAMAR ARIEF (x6.4-12, z-4.6..0)
  put(TT('kasur'), HW - TW/2 - .9, -3.5, 0, FL, .95);                      // kasur di dinding kanan, kepala ke belakang
  put(TT('belajar'), 9.1, -.75, Math.PI, FL, .8);                            // meja belajar di bawah jendela depan
  put(TT('lemari'), 6.4 + TW/2 + .33, -1.35, Math.PI/2, FL, .85);           // lemari baju di dinding kiri (x=6.4)
  put(TT('rakbuku'), 9.0, -4.6 + TW/2 + .15, 0, FL, .6);
  put(TT('kbaju'), 10.6, -.55, 0, FL, .45); put(TT('kipasberdiri'), 7.0, -3.0, 1.2, FL, .55);
  bingkai(TXK.posterBasket, .55, .78, HW - TW/2 - .03, FL + 1.75, -.72, -Math.PI/2, '#202020');      // di antara gorden jendela samping (z s.d. -1.3) dan dinding depan
  bingkai(TXK.jadwal, .6, .46, 8.2, FL + 1.75, -4.6 + TW/2 + .03, 0, '#e8e2d4');
  tempel(TT('jam'), 7.2, -4.6 + TW/2 + .02, 0, 2.55, .2);
  gorden(7.6, 10.6, FL + .9, FL + 2.3, -TW/2 - .06, new THREE.MeshStandardMaterial({map:TXK.gordenBiru, roughness:.9}), .55);
  frame(HW, 0, -Math.PI/2, () => gorden(-3.6, -1.4, FL + .9, FL + 2.3, TW/2 + .06, new THREE.MeshStandardMaterial({map:TXK.gordenBiru, roughness:.9}), .55));
  bx(mat('#3f6f8a', {r:1}), 8.2, 10.6, FL, FL + .012, -3.6, -1.9);           // karpet kecil
  lampuMalam(9.2, HT - .35, -2.3, '#ffe9c4', 2.6, 7.5, {id:'kamar'});
  TITIK.kamarPintu = [pKamar.a0 + .45, -4.6]; TITIK.kamarTengah = [9.2, -2.3]; TITIK.kasur = [HW - TW/2 - .9, -3.5]; TITIK.meja = [9.1, -.75];
  // ---- RUANG KELUARGA / MAKAN (z -9..-4.6)
  put(TT('makan'), 3.4, -6.8, Math.PI/2, FL, .9);
  put(TT('rakpiring'), .45, -6.8, Math.PI/2, FL, .62); put(TT('kulkas'), .5, -8.45, Math.PI/2, FL, .74);
  put(TT('tv'), HW - .3, -6.9, -Math.PI/2, FL, .55); put(TT('lemariplastik'), 8.2, -8.65, 0, FL, .6);
  bx(mat('#8a3a3a', {map:M.karpet.map, ts:1.4, r:1}), 7.4, 10.4, FL, FL + .012, -8.2, -5.6);
  tempel(TT('kalender'), .1 + TW/2, -5.4, Math.PI/2, 1.6, .38); tempel(TT('jam'), 5.0, -9.0 + TW/2 + .02, 0, 2.5, .22);
  bingkai(TXK.fotoKeluarga, 1.0, .75, 10.2, FL + 1.75, -4.6 - TW/2 - .03, Math.PI, '#5a3a22');
  put(TT('galon'), 2.6, -8.65, 0, FL, .5);
  lampuMalam(3.4, HT - .55, -6.8, '#ffe2b0', 1.35, 8);   // diredam: dekat kepala, membuat wajah/rambut putih pucat lampuMalam(9.4, HT - .35, -6.9, '#ffe9c4', 1.6, 7, {tanpaBohlam:true}); 
  // lampu gantung di atas meja makan
  cy(MK.kabel, .006, .006, .5, 3.4, HT - .3, -6.8, 4); gm(new THREE.ConeGeometry(.22, .18, 16, 1, true), mat('#d9b24a', {r:.4, m:.4, ds:true}), 3.4, HT - .6, -6.8);
  TITIK.meja_makan = [3.4, -6.8]; TITIK.kursiMakan = [[3.4 - .75, -6.8], [3.4 + .75, -6.8], [3.4, -7.6], [3.4, -6.0]];
  // ---- DAPUR, KAMAR MANDI, KAMAR (belakang)
  put(TT('kompor'), 1.6, -HD + .5, 0, FL, .55); put(TT('emberkecil'), 4.9, -HD + 1.4, 0, FL, .4); put(TT('rakdinding'), 2.6, -HD + .2, 0, FL, .45);
  put(TT('kasur'), 7.0, -11.2, 0, FL, .7); put(TT('lemari'), 8.2, -9.5, Math.PI, FL, .7);
  put(TT('kasur'), 10.5, -11.2, 0, FL, .75); put(TT('lemari'), 11.6, -10.0, -Math.PI/2, FL, .7);
  lampuMalam(1.8, HT - .35, -10.8, '#f4f6ff', .5, 4.5, {tanpaCahaya:true});
  daftar('rumahArief', 'Rumah Arief', HW/2, -HD/2, HW, HD, 'rumahArief');
  daftar('kamarArief', 'Kamar Arief', 9.2, -2.3, 5.6, 4.6, 'rumahArief');
  daftar('ruangMakan', 'Ruang makan Arief', 6, -6.8, 12, 4.4, 'rumahArief');
  LAP = prev;
}

// ================================================================ rumah warga (kulit luar, jendela bertirai)
function rumahWarga(o){
  const W = o.w, D = o.d, H = FL + (o.h || 2.9), cat = o.cat, prev = LAP; LAP = 'dasar';
  bx(MK.plint, -.12, W + .12, 0, FL - .02, -D - .12, .12); bx(M.keramik, 0, W, FL - .02, FL, -D, 0);
  const tr = o.teras ?? 2.0; if (tr){ bx(MK.plint, -.12, W + .12, 0, FL - .02, 0, tr + .1); bx(o.lantaiTeras || M.keramikAbu, -.1, W + .1, FL - .02, FL, 0, tr); }
  const pa = o.pintu ?? 1.2, jd = o.jendela || [[pa + 1.4, pa + 3.0]];
  const lub = jd.map(([a0, a1]) => ({a0, a1, y0:FL + .9, y1:FL + 2.25 + .3})).concat([{a0:pa, a1:pa + .9, y0:FL, y1:FL + 2.2}]);
  const DL = pitaLuar(cat, H, o.alas);
  dinding(0, W, 0, TW, DL, lub);
  jd.forEach(([a0, a1]) => { jendela({a0, a1, y0:FL + .9, y1:FL + 2.25, roster:.3}, 0, TW, {kusen:o.kusen || MK.kusenJati}); plane(null, a1 - a0 - .04, 1.33, (a0 + a1)/2, FL + 1.575, -TW/2 - .03, 0, {mat:o.tirai || tirai.krem}); });
  kusen(pa, pa + .9, FL, FL + 2.2, 0, TW, o.kusen || MK.kusenJati, false); bx(o.daun || MK.jati, pa + .02, pa + .88, FL + .012, FL + 2.18, -.025, .025); cy(M.besiAbu, .02, .02, .1, pa + .78, FL + 1.0, .04, 8, Math.PI/2);
  dinding(0, W, -D, TW, DL, [{a0:W*.3, a1:W*.3 + 1.2, y0:FL + 1.0, y1:FL + 2.2}]); jendela({a0:W*.3, a1:W*.3 + 1.2, y0:FL + 1.0, y1:FL + 2.2}, -D, TW, {kusen:o.kusen || MK.kusenJati});
  plane(null, 1.16, 1.16, W*.3 + .6, FL + 1.6, -D + TW/2 + .03, Math.PI, {mat:tirai.krem});
  dindingZ(-D - TW/2, TW/2, 0, TW, DL, [{a0:-D*.5, a1:-D*.5 + 1.4, y0:FL + .9, y1:FL + 2.2}]); frame(0, 0, -Math.PI/2, () => { jendela({a0:-D*.5, a1:-D*.5 + 1.4, y0:FL + .9, y1:FL + 2.2}, 0, TW, {kusen:o.kusen || MK.kusenJati}); plane(null, 1.36, 1.26, -D*.5 + .7, FL + 1.55, -TW/2 - .03, 0, {mat:o.tirai || tirai.krem}); });
  dindingZ(-D - TW/2, TW/2, W, TW, DL, []);
  if (o.atap === 'seng') atapMiring(o.id, -.5, W + .5, -D - .6, tr + .3, FL + 2.85, H + 1.0, MK.sengKarat, 1);
  else { atapPelana(o.id, 0, W, -D - TW/2, TW/2, H, {pitch:o.pitch || .48, ov:.5, dinding:cat, m:o.genteng || MK.genteng});
    if (tr) atapMiring(o.id, -.2, W + .2, .35, tr + .4, FL + 2.3, FL + 2.55, o.genteng || MK.genteng, 1); }
  if (tr) [.3, W - .3].forEach(x => { bx(o.tiang || MK.luarPutih, x - .1, x + .1, FL, FL + 2.3, tr - .25, tr - .05); });
  if (o.lampu) lampuMalam(pa + .45, FL + 2.2, .6, '#ffd9a0', .7, 5, {pendar:1, r:.05, tanpaCahaya:true});
  LAP = prev;
}
// rumah setengah jadi: batako, tanpa atap, perancah bambu, tumpukan pasir
function rumahBatako(W, D){
  bx(MK.plint, -.1, W + .1, 0, .25, -D - .1, .1);
  const pb = [[.25, 2.6, MK.batako]];
  dinding(0, W, 0, .14, pb, [{a0:1.0, a1:1.9, y0:.25, y1:2.25}, {a0:3.0, a1:4.4, y0:1.1, y1:2.2}]); dinding(0, W, -D, .14, [[.25, 2.2, MK.batako]], []);
  dindingZ(-D, 0, 0, .14, [[.25, 2.6, MK.batako]], []); dindingZ(-D, 0, W, .14, [[.25, 1.6, MK.batako]], []);
  for (let x = 0; x <= W; x += W/2) bx(M.beton, x - .1, x + .1, .25, 2.75, -.1, .1);
  bx(M.beton, -.1, W + .1, 2.6, 2.78, -.1, .1);
  for (let i = 0; i < 4; i++){ const x = .5 + i*1.5; cy(mat('#c9b27a', {r:.9}), .04, .04, 3.4, x, 1.7, .8, 6); }
  for (let y = 1.0; y < 3.2; y += 1.1) cy(mat('#c9b27a', {r:.9}), .035, .035, 5, 2.75, y, .8, 6, 0, Math.PI/2);
  gm(new THREE.ConeGeometry(.9, .7, 10), mat('#c8b07a', {map:TX.tanah, ts:1}), W - 1.0, .35, 1.6);
  for (let i = 0; i < 12; i++) bx(MK.batako, .5 + (i % 4)*.42, .9 + (i % 4)*.42, Math.floor(i/4)*.2, Math.floor(i/4)*.2 + .19, 1.4, 1.6);
}
// warung kecil di depan rumah
function warung(x, z, ry){ frame(x, z, ry, () => {
  bx(MK.jati, -1.4, 1.4, 0, .95, -.35, .35); bx(MK.list, -1.42, 1.42, .95, 1.0, -.4, .4);
  for (let i = 0; i < 3; i++) bx(mat('#d8d4c8', {r:.4}), -1.3, 1.3, 1.25 + i*.42, 1.28 + i*.42, -.9, -.6);
  const warna = ['#d8443a', '#f2c230', '#3a7fd0', '#2f9a5a', '#e8e8e8', '#f2803a'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) bx(mat(warna[(i + r*2) % 6], {r:.5}), -1.25 + i*.21, -1.25 + i*.21 + .15, 1.28 + r*.42, 1.28 + r*.42 + .18 + (i % 3)*.05, -.85, -.68);
  for (let i = 0; i < 10; i++) bx(mat(warna[i % 6], {r:.5}), -1.2 + i*.26, -1.2 + i*.26 + .14, 1.9, 2.25, -.32, -.3);
  bx(mat('#2b2b2b', {r:.5}), -1.5, 1.5, 2.3, 2.34, -.4, .2);
  papanNama('WARUNG MAKMUR', 2.2, .4, 0, 2.6, .12, 0, '#c8323c', '#fff8dc');
  bx(MK.jati, -1.2, 1.2, .42, .47, .7, 1.1); bx(MK.jati, -1.1, -1.0, 0, .42, .75, 1.05); bx(MK.jati, 1.0, 1.1, 0, .42, .75, 1.05);
  put(TT('galon'), 1.7, -.2, 0, 0, .5); put(TT('kardus'), -1.8, -.1, .3, 0, .4);
}); }
// jemuran
function jemuran(x, z, ry){ frame(x, z, ry, () => { [-1.2, 1.2].forEach(a => cy(MK.besiHitam, .025, .025, 1.8, a, .9, 0, 6)); cy(MK.kabel, .006, .006, 2.4, 0, 1.75, 0, 4, 0, Math.PI/2);
  const w = ['#e8455a', '#3a7fd0', '#f2f2f2', '#f2c230', '#2f9a5a']; for (let i = 0; i < 5; i++) bc(mat(w[i], {r:.9, ds:true}), .36, .5 + (i % 2)*.15, .02, -.9 + i*.45, 1.75 - .28 - (i % 2)*.07, 0, 0); }); }
// toren air di atas rangka besi
function toren(x, z){ frame(x, z, 0, () => { for (const a of [-.5, .5]) for (const b of [-.5, .5]) cy(MK.besiHitam, .04, .04, 3.2, a, 1.6, b, 6); bx(MK.besiHitam, -.6, .6, 3.15, 3.25, -.6, .6);
  cy(mat('#3a6fa8', {r:.4}), .55, .55, 1.2, 0, 3.85, 0, 18); cy(mat('#3a6fa8', {r:.4}), .25, .25, .12, 0, 4.5, 0, 14); }); }
function parabola(x, y, z, ry){ frame(x, z, ry, () => { cy(M.besiAbu, .03, .03, 1, 0, y + .5, 0, 6); gm(new THREE.SphereGeometry(.6, 16, 8, 0, Math.PI*2, 0, .9), mat('#c9c9c9', {r:.5, ds:true}), 0, y + 1.1, .1, -1.2, 0, 0); }); }

// ================================================================ BANGUN KAMPUNG
frame(KX, KZ, 0, () => {
  // ---- gang cor + selokan
  bx(MK.cor, -70, 60, 0, .06, 7, 11.2);
  [[6.3, 7.0], [11.2, 11.9]].forEach(([a, b]) => { bx(M.beton, -70, 60, 0, .1, a - .08, a); bx(M.beton, -70, 60, 0, .1, b, b + .08); bx(MK.air, -70, 60, 0, .02, a, b); bx(mat('#2a2a22', {r:1}), -70, 60, -.25, 0, a, b); });
  // jalan penghubung ke jalan raya (x -40..-36.5)
  bx(MK.cor, -40.5, -36.5, 0, .055, -82, 7.2);
  [-41, -36].forEach(x => bx(M.beton, x - .3, x + .3, 0, .08, -82, 6.3));
  // gapura masuk kampung
  frame(-38.5, -78, 0, () => { [-2.6, 2.6].forEach(x => { bx(M.bata, x - .35, x + .35, 0, 3.6, -.35, .35); bx(M.beton, x - .45, x + .45, 3.6, 3.8, -.45, .45); });
    bx(MK.luarPutih, -2.6, 2.6, 3.1, 3.7, -.2, .2); papanNama('SELAMAT DATANG\nRT 05 / RW 03', 3.6, .55, 0, 3.4, .22, 0, '#2f5a46', '#fff8dc'); papanNama('SELAMAT DATANG\nRT 05 / RW 03', 3.6, .55, 0, 3.4, -.22, Math.PI, '#2f5a46', '#fff8dc');
    [-2.6, 2.6].forEach(x => { bx(mat('#c8323c'), x - .36, x + .36, .4, .65, -.36, .36); bx(MK.luarPutih, x - .36, x + .36, .65, .9, -.36, .36); }); });
  // polisi tidur
  [-20, 15, 40].forEach(x => { bx(mat('#f2c230', {r:.7}), x - .15, x + .15, .06, .16, 7.1, 11.1); for (let z = 7.3; z < 11; z += .8) bx(mat('#26282c', {r:.7}), x - .152, x + .152, .06, .162, z, z + .4); });
  // ---- rumah Arief + halaman
  frame(HX, HZ, 0, rumahArief);
  // halaman Arief: pagar depan, gerbang, carport paving, taman kecil
  const pagarDepan = (x0, x1, z, cat) => { bx(cat || MK.luarArief, x0, x1, 0, .6, z - .1, z + .1); bx(M.beton, x0, x1, .6, .66, z - .12, z + .12);
    for (let x = x0 + .06; x < x1; x += .14) bx(MK.besiHijau, x - .012, x + .012, .66, 1.45, z - .012, z + .012); bx(MK.besiHijau, x0, x1, 1.4, 1.45, z - .02, z + .02); bx(MK.besiHijau, x0, x1, 1.0, 1.03, z - .02, z + .02);
    for (const x of [x0, x1]) { bx(MK.luarArief, x - .2, x + .2, 0, 1.6, z - .2, z + .2); bx(M.beton, x - .25, x + .25, 1.6, 1.7, z - .25, z + .25); } };
  pagarDepan(-1.5, 1.6, 5.9); pagarDepan(5.0, 13.5, 5.9);
  put(TT('pagar'), 3.3, 5.9, 0, 0, .86);                                    // gerbang besi
  lampuMalam(-1.5, 1.85, 5.9, '#ffd08a', .8, 5, {pendar:1, r:.08, tanpaCahaya:true}); bx(M.putih, -1.6, -1.4, 1.7, 1.8, 5.8, 6.0);
  bx(M.paving, 1.8, 4.9, 0, .045, 2.5, 6.3);                                // jalan masuk/carport
  bx(M.beton, 1.6, 5.1, 0, .1, 6.3, 7.0);                                   // tutup selokan depan gerbang
  frame(3.9, 4.1, .35, () => put(tpl('kp.motor', motor('#c8323c')), 0, 0, 0, .045));
  bedengan(-1.2, 1.4, 3.0, 5.4); bedengan(5.4, 9.0, 3.4, 5.4);
  tanamKp(VEG.puring(), 9.6, 4.5, 1.3); tanamKp(VEG.puring(), 10.2, 4.0, 1.1); tanamKp(VEG.semak[1](), 12.2, 4.6, 1.1); tanamKp(VEG.pepaya(), 12.8, 3.0, 1);
  pohon('apel', 11.6, 3.6, .38);                                            // pohon jambu di halaman
  put(TT('sampahdepan'), 13.0, 6.5, 0, 0, .4);
  // pagar samping & belakang (tembok plester berlumut)
  [-1.5, 13.5].forEach(x => frame(x, 0, -Math.PI/2, () => { bx(MK.luarPutih, -16, 5.9, 0, 1.6, -.08, .08); bx(M.beton, -16, 5.9, 1.6, 1.66, -.1, .1); }));
  jemuran(13.0, -7, Math.PI/2);
  TITIK.gerbang = [3.3, 5.9]; TITIK.teras = [3.0, 1.3];
  // ---- tetangga sisi utara (menghadap gang)
  frame(-13.0, 0, 0, () => { rumahWarga({id:'wargaA', w:9.5, d:10, cat:MK.luarPink, genteng:MK.gentengCoklat, pintu:1.0, jendela:[[2.4, 4.0], [5.5, 8.6]], tirai:tirai.merah, lampu:true}); pagarDepan(-.5, 3.2, 5.9, MK.luarPink); pagarDepan(6.4, 10, 5.9, MK.luarPink); put(TT('pagar'), 4.8, 5.9, 0, 0, .8);
    put(potT(1), 1.2, 1.6, 0, FL, 1.2); put(potT(0), 8.4, 1.6, 0, FL, 1.2); tanamKp(VEG.semak[3](), 8, 4.6, 1.2); jemuran(-.4, -6, Math.PI/2); });
  frame(16.0, 0, 0, () => { rumahWarga({id:'wargaB', w:9, d:9.5, cat:MK.luarMint, genteng:MK.gentengHijau, pintu:4.0, jendela:[[.8, 3.2], [5.6, 8.2]], tirai:tirai.biru, lampu:true}); toren(8.3, -10.5); parabola(7.4, FL + 4.2, -4, .4);
    bx(M.paving, 3.6, 5.4, 0, .045, 2.0, 6.3); pagarDepan(-.5, 3.4, 5.9, MK.luarMint); pagarDepan(6.0, 9.5, 5.9, MK.luarMint); put(TT('pagar'), 4.7, 5.9, 0, 0, .7); tanamKp(VEG.pisang[0](), 8.8, 3.8, 1); });
  frame(27.5, 0, 0, () => { rumahBatako(6.5, 8); tanamKp(VEG.ilalang(), 1.5, 4, 1.4); tanamKp(VEG.ilalang(), 4.5, 4.5, 1.6); });
  frame(-25.5, 0, 0, () => { rumahWarga({id:'wargaC', w:10, d:9, cat:MK.luarKuning, atap:'seng', pintu:6.5, jendela:[[7.8, 9.4]], teras:3.0, lantaiTeras:MK.cor, lampu:true}); warung(3.0, 3.6, 0); });
  frame(-34.5, 0, 0, () => { rumahWarga({id:'wargaD', w:7.5, d:8, cat:MK.luarPutih, genteng:MK.gentengBiru, pintu:1.0, jendela:[[2.6, 4.6]], tirai:tirai.biru}); });
  // ---- seberang gang (menghadap -z)
  const seberang = [{x:-22, o:{id:'wargaE', w:9, d:9, cat:MK.luarBiru, genteng:MK.gentengBiru, pintu:1.2, jendela:[[2.6, 4.2], [5.6, 7.8]], tirai:tirai.krem, lampu:true}},
    {x:-10, o:{id:'wargaF', w:10, d:10, cat:MK.luarPutih, genteng:MK.genteng, pintu:4.5, jendela:[[1.0, 3.4], [6.2, 8.8]], tirai:tirai.merah}},
    {x:2.5, o:{id:'wargaG', w:9.5, d:9, cat:MK.luarKuning, genteng:MK.gentengCoklat, pintu:1.0, jendela:[[2.6, 4.2], [5.6, 8.6]], tirai:tirai.krem, lampu:true}},
    {x:15, o:{id:'wargaH', w:8.5, d:9, cat:MK.luarPink, atap:'seng', pintu:3.8, jendela:[[.8, 2.8], [5.4, 7.6]], tirai:tirai.biru}},
    {x:26, o:{id:'wargaI', w:9, d:9, cat:MK.luarMint, genteng:MK.genteng, pintu:1.0, jendela:[[2.6, 4.2], [5.6, 8.0]], tirai:tirai.krem}}];
  seberang.forEach(({x, o}, i) => frame(x + o.w, 18.2, Math.PI, () => { rumahWarga(o); pagarDepan(-.4, o.w*.38, 5.7, o.cat); pagarDepan(o.w*.38 + 2.6, o.w + .4, 5.7, o.cat); put(TT('pagar'), o.w*.38 + 1.3, 5.7, 0, 0, .66);
    if (i % 2) jemuran(o.w + .6, -4, Math.PI/2); if (i === 1) toren(1.0, -10.5); if (i === 3) frame(2.4, 3.6, 1.2, () => put(tpl('kp.motor2', motor('#2a4a8a')), 0, 0, 0, 0)); }));
  // ---- tiang listrik & lampu jalan di tepi selatan gang + kabel kendur
  const tiangX = [-52, -37, -22, -7, 8, 23, 38, 53], zt = 12.2, yt = 7.6;
  tiangX.forEach((x, i) => { cy(MK.tiang, .1, .14, 8, x, 4, zt, 8); bx(MK.besiHitam, x - .8, x + .8, yt - .3, yt - .22, zt - .05, zt + .05);
    for (const a of [-.6, 0, .6]) cy(M.putih, .04, .04, .12, x + a, yt - .16, zt, 6);
    if (i % 2 === 0){ frame(x, zt, 0, () => { cy(M.besiAbu, .03, .03, 1.3, 0, 5.6, -.6, 6, Math.PI/2 - .3); bx(M.besiAbu, -.18, .18, 5.68, 5.78, -1.35, -1.1); }); lampuMalam(x, 5.62, zt - 1.22, '#ffcf80', 2.4, 14, {pendar:2.6, r:.09, tanpaCahaya:!(x === -22 || x === 8)}); } });
  for (let i = 0; i < tiangX.length - 1; i++) for (const a of [-.6, 0, .6]){ const x0 = tiangX[i] + a, x1 = tiangX[i + 1] + a, y = yt - .1;
    const c = new THREE.CatmullRomCurve3([new V3(x0, y, zt), new V3((x0 + x1)/2, y - .8, zt), new V3(x1, y, zt)]); gm(new THREE.TubeGeometry(c, 12, .018, 4, false), MK.kabel, 0, 0, 0); }
  // kabel masuk ke rumah Arief
  { const c = new THREE.CatmullRomCurve3([new V3(8, yt - .1, zt), new V3(7, yt - 1.6, 6), new V3(6.4, HT + .9, .5)]); gm(new THREE.TubeGeometry(c, 14, .015, 4, false), MK.kabel, 0, 0, 0); }
  // ---- vegetasi padat: belakang rumah, sela rumah, lahan kosong, sepanjang jalan penghubung
  rimbunkan(-38, 36, -30, -13.5, .32);
  rimbunkan(-38, 36, 28.5, 44, .3);
  rimbunkan(-2.6, -1.8, -12, 4.5, .9, {tanpaBambu:true}); rimbunkan(13.7, 15.6, -11, 4.5, .9, {tanpaBambu:true});
  rimbunkan(34.5, 46, -12, 5.5, .35); rimbunkan(-48, -41.5, -30, 5.5, .35); rimbunkan(-35.5, -27, -70, -14, .18); rimbunkan(-50, -41.6, -76, -14, .18);
  for (let i = 0; i < 8; i++) tanamKp(VEG.bambu[i % 2](), kp(-30, 30), kp(-24, -16), 1 + kr()*.3);
  [[-1.0, -14.5], [6, -16], [12, -14.8], [-8, -15.5], [20, -15]].forEach(([x, z], i) => pohon(['rimbun', 'kelapa', 'apel', 'akasia', 'kelapa'][i], x, z, .65 + (i % 2)*.1));
  for (let x = -68; x < 60; x += 1.3 + kr()*1.5) if (Math.abs(x + 38.5) > 3) { tanamKp(VEG.ilalang(), x, 12.05 + kr()*.2, .7 + kr()*.4); }
  // ---- bulan & bintang (tampak hanya malam); posisi di belakang rumah Arief dilihat dari gang
  const pusat = new V3(6, 0, -2).applyMatrix4(FR), arah = new V3(.12, .62, -1).normalize();
  const bl = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({map:TXK.bulan, fog:false, transparent:true}));
  bl.position.copy(pusat).addScaledVector(arah, 300); bl.quaternion.setFromUnitVectors(new V3(0, 0, 1), arah.clone().negate()); bl.visible = false; bl.raycast = () => {}; lapis('langitMalam').add(bl); MALAM.tampak.push(bl);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:TXK.cahaya, color:'#cfdcff', transparent:true, opacity:.5, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
  halo.raycast = () => {}; halo.position.copy(bl.position); halo.scale.setScalar(70); halo.visible = false; lapis('langitMalam').add(halo); MALAM.tampak.push(halo);
  const nb = 1400, pb = new Float32Array(nb*3); for (let i = 0; i < nb; i++){ const a = kr()*6.283, e = Math.asin(.08 + kr()*.92), r = 380; pb[i*3] = pusat.x + Math.cos(a)*Math.cos(e)*r; pb[i*3 + 1] = Math.sin(e)*r; pb[i*3 + 2] = pusat.z + Math.sin(a)*Math.cos(e)*r; }
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(pb, 3));
  const bt = new THREE.Points(gb, new THREE.PointsMaterial({color:'#ffffff', size:1.6, sizeAttenuation:false, fog:false, transparent:true, opacity:.85})); bt.visible = false; bt.raycast = () => {}; lapis('langitMalam').add(bt); MALAM.tampak.push(bt);
  KAMPUNG = {KX, KZ, bulan:bl.position.clone(), pusat};
});
const keDunia = ([x, z]) => [+(KX + HX + x).toFixed(3), +(KZ + HZ + z).toFixed(3)];
const TITIK_DUNIA = {}; for (const k in TITIK) TITIK_DUNIA[k] = Array.isArray(TITIK[k][0]) ? TITIK[k].map(keDunia) : keDunia(TITIK[k]);
let malamOn = false;
function malam(on){ malamOn = !!on;
  MALAM.lampu.forEach(({L, kuat}) => { L.visible = on; L.intensity = on ? kuat : 0; });
  MALAM.emis.forEach(({m, c, i}) => { m.emissive.set(on ? c : '#000000'); m.emissiveIntensity = on ? i : 1; m.needsUpdate = true; });
  MALAM.tampak.forEach(o => o.visible = on); }
// kedip lampu (Malik): f = 0..1 kekuatan
let kamarF = 1;
function redupLampu(f){ MALAM.lampu.forEach(({L, kuat, id}) => L.intensity = malamOn ? kuat*f*(id === 'kamar' ? kamarF : 1) : 0); }
// lampu kamar Arief saja (kedip/dimatikan): f = 0..1
function lampuKamar(f){ kamarF = f; MALAM.lampu.forEach(q => { if (q.id === 'kamar') q.L.intensity = malamOn ? q.kuat*f : 0; });
  MALAM.emis.forEach(({m, c, i, id}) => { if (id !== 'kamar') return; m.emissive.set(malamOn && f > .02 ? c : '#000000'); m.emissiveIntensity = i*Math.max(.02, f); }); }
Object.assign(KAMPUNG, {titik:TITIK_DUNIA, malam, redupLampu, lampuKamar, lampu:MALAM.lampu, rumah:{x:KX + HX, z:KZ + HZ, w:HW, d:HD}});
}
