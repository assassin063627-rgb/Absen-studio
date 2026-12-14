// ===================== SUTRADARA: Eps 1 "Hari Pertama" =====================
// Timeline adegan (detik), posisi dalam meter di kompleks sekolah (dikali S = 1,6 jadi unit dunia).
// Waktu dialog masih perkiraan; nanti disesuaikan dengan rekaman suara.
const PROYEK0 = (() => {
  const S = 1.6, FLm = 0.3, idx = {}; CHARS.forEach((d, i) => idx[d.id] = i);
  const EV = [], LINES = [], SHOTS = [], CARDS = [], EXTRA = [];
  let T = 0, ADEGAN = '';
  let NN = 0;
  const at = (t, id, o) => EV.push({t, id, o, sc:ADEGAN, n:++NN});
  const jalan = (id, t0, v, pts, ryAkhir, gaya) => { // berjalan menyusuri titik-titik [x,z,y]
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]);
    const t1 = t0 + L/v; EV.push({t:t0, id, o:{jalanSpec:{pts, v, ryAkhir, gaya:gaya || 'jalanransel'}}, sc:ADEGAN, n:++NN}); return t1; };
  const durasi = teks => Math.max(1.3, teks.split(/\s+/).length/2.5 + .55);
  // suara: file ke-n tiap tokoh (urut dari dialog pertama). Durasi dialog = durasi rekaman.
  const FILE = {arief:'Arief_', rama:'Pak_rama_', bombom:'Pak_bombom_', budi:'Pak_budi_', rendy:'Rendy_', dhimas:'Dhimas_', rahmat:'Rahmat_', elsa:'Elsa_', umi:'Umi_', dini:'Bu_dini_', sigit:'Pak_sigit_', mariyadi:'Pak_mariyadi'};
  const nSuara = {};
  const say = (id, teks, ex, o) => { o = o || {};
    let su = o.suara; if (su === undefined){ nSuara[id] = (nSuara[id] || 0) + 1; su = FILE[id] + (id === 'mariyadi' ? '' : nSuara[id]); }
    const sa = su && SUARA[su], off = o.off || 0;
    const d = sa ? (o.durS ?? sa.dur - off) : (o.dur || durasi(teks)), t0 = o.t ?? T;
    LINES.push({n:++NN, id, teks, t0, dur:+d.toFixed(3), nama:o.nama, suara:sa ? su : null, off, durS:o.durS, lanjut:!!o.lanjut, ex, pose:o.pose});
    if (o.jeda === undefined) o.jeda = sa ? .2 : .35;
    T = t0 + d + (o.jeda ?? .35); return t0; };
  const cam = (t0, t1, f) => SHOTS.push({t0, t1, f, sc:ADEGAN});
  const kartu = (t0, t1, teks, gaya) => CARDS.push({t0, t1, teks, gaya:gaya || 'judul'});
  const adegan = id => { ADEGAN = id; };
  // ---------- bantuan kamera (meter) ----------
  const mk = (k, a) => { const f = KAM[k](...a); f.spec = {k, a}; return f; };
  const depan = (...a) => mk('depan', a), ots = (...a) => mk('ots', a), samping = (...a) => mk('samping', a), duaDepan = (...a) => mk('duaDepan', a),
    tetap = (...a) => mk('tetap', a), ikuti = (...a) => mk('ikuti', a), rel = (...a) => mk('rel', a), kr = (...a) => mk('kr', a);
  // =============== HOOK ===============
  adegan('gerbang');
  const SAT = {rama:[10.1, 53.5], bombom:[11.25, 53.3], ariefStop:[8.75, 53.55]};
  at(0, 'rama', {pos:SAT.rama, ry:-Math.PI/2, pose:'menulis', expr:'datar'});
  at(0, 'bombom', {pos:SAT.bombom, ry:-Math.PI/2 - .55, pose:'makanbubur', expr:'datar'});
  at(0, 'arief', {sembunyi:true});
  T = .4; say('bombom', 'Dan jangan dekat toilet lama.', 'curiga', {suara:'Pak_bombom_1', jeda:.4});
  cam(0, 3.4, depan('bombom', 1.2, .2, -.25, 30));
  // =============== ADEGAN 1: GERBANG ===============
  // angkot datang dari kiri, berhenti, Arief turun
  EXTRA.push({jenis:'angkot', t0:3.4, berhenti:[8.6, 11.4], x0:-42, xs:-3.6, x1:46, z:63.3});
  kartu(3.6, 8.0, 'ABSEN\\NEps 1 · Hari Pertama', 'judul');
  cam(3.4, 9.6, tetap([7.5, .9, 74], [-1, 3.2, 54], 46, [6.5, 1.0, 73], [-1.5, 3.0, 54]));
  at(3.4, 'arief', {sembunyi:true});
  at(9.0, 'arief', {pos:[-3.0, 62.3], ry:-2.6, expr:'cemas', pose:null, sembunyi:false, tas:true});
  // murid lain ikut masuk lewat gerbang (lewat sisi kiri, sisi kanan tertutup palang portal)
  const npcG = CHARS.filter(d => d.group === 'npc').map(d => d.id).slice(0, 6);
  [[0.0, -1], [1.2, 1], [10.0, -1], [12.5, 1], [17.0, -1], [21.0, 1]].forEach(([t0, sisi], n) => {
    const id = npcG[n], y0 = sisi < 0 ? 60.0 : 60.3, x0 = sisi*14;
    const pts = sisi < 0 ? [[x0, y0], [-2.3, 59.9], [-1.9, 57.6], [-1.4, 50.0], [-1.0, 40.5]] : [[x0, y0], [0.4, 59.9], [-1.0, 57.6], [-0.4, 50.0], [0.3, 40.5]];
    at(0, id, {sembunyi:true}); at(t0, id, {sembunyi:false, pos:pts[0], tas:true, expr:['ceria', 'santai', 'senang', 'tenang'][n % 4]});
    const t1 = jalan(id, t0 + .01, 1.25 + (n % 3)*.08, pts, Math.PI); at(t1, id, {sembunyi:true}); });
  T = 10.0; say('arief', '(pelan) Bismillah. Hari pertama SMA.', 'cemas');
  cam(9.6, 14.0, rel('arief', -.4, 1.55, -2.6, 1.5, 36));
  const tMasuk = jalan('arief', 13.8, 1.45, [[-3.0, 62.3], [-2.0, 60.4], [-1.6, 58.0], [-0.6, 55.6], [3.2, 54.2], SAT.ariefStop], Math.PI/2);
  at(13.9, 'arief', {expr:'cemas'});
  cam(14.0, 18.0, tetap([7.8, 2.1, 49.2], [1.0, 1.1, 56.8], 40, [7.4, 2.0, 49.6], [2.6, 1.1, 55.2]));
  cam(18.0, tMasuk + .2, ikuti('arief', 1.4, 2.1, -3.8, 1.55, 40));
  T = tMasuk + .4;
  at(T - .2, 'rama', {expr:'datar'});
  say('rama', 'Murid baru? Nama?', 'datar', {pose:'menulis'});
  cam(tMasuk + .2, T, ots('arief', 'rama', 30, 1.6));
  let t0 = T; say('arief', 'Arief, Pak. Kelas X-2.', 'sopan'); cam(t0, T, ots('rama', 'arief', 30, 1.8));
  t0 = T; say('rama', '(mencentang daftar) Kelas X-2, lantai dua, belok kiri. Jangan lewat koridor belakang.', 'tegas', {dur:4.6}); cam(t0, T, ots('arief', 'rama', 30, 1.6));
  t0 = T; say('arief', 'Kenapa, Pak?', 'penasaran'); cam(t0, T, ots('rama', 'arief', 30, 1.8));
  t0 = T; say('rama', '(cepat) Lantai licin. Baru dipel.', 'mengelak', {dur:2.0}); cam(t0, T, samping('rama', -1.6, 2.8, 30));
  t0 = T; say('bombom', '(tanpa menoleh, suara serak) Dan jangan dekat toilet lama.', 'curiga', {suara:'Pak_bombom_1', jeda:.1}); cam(t0, T, depan('bombom', 1.2, .2, -.25, 30));
  // sendok berhenti di depan mulut
  t0 = T; T += 2.0; at(t0, 'arief', {expr:'kaget'}); cam(t0, T, depan('bombom', .8, .05, -.3, 26, -.08));
  // hening, Pak Rama menyikut Pak Bombom
  t0 = T; at(t0, 'rama', {pos:[10.55, 53.45], ry:Math.PI/2 + 1.2, pose:'menyikut', expr:'kesal'}); T += 1.8;
  cam(t0, T, tetap([9.8, 1.6, 56.4], [10.8, 1.2, 53.4], 38));
  t0 = T; say('rama', 'Bombom! Anak baru jangan ditakut-takutin.', 'menegur', {pose:null, dur:2.6}); cam(t0, T, tetap([9.8, 1.6, 56.4], [10.8, 1.25, 53.4], 36));
  t0 = T; say('bombom', '(menggumam) Saya cuma bilang...', 'gugup', {suara:'Pak_bombom_2', durS:2.45, jeda:0}); say('bombom', '(menunduk ke buburnya) ...toilet lama itu rusak.', 'mengelak', {suara:'Pak_bombom_2', off:2.45, lanjut:true, pose:'berhentimengunyah'});
  cam(t0, T, depan('bombom', 1.3, .2, -.25, 32));
  // Arief mengangguk canggung lalu masuk
  t0 = T; at(t0, 'arief', {pose:'angguk', expr:'canggung'}); T += 1.6; cam(t0, T, ots('rama', 'arief', 30, 1.8));
  t0 = T; const tPergi = jalan('arief', t0, 1.3, [SAT.ariefStop, [7.0, 51.8], [3.0, 47.0], [2.2, 42.5]], Math.PI);
  // kamera mengikuti Arief masuk, lalu mendongak ke langit (transisi ke lapangan)
  at(t0, 'bombom', {pose:'makanbubur', expr:'curiga'}); at(t0, 'rama', {pos:SAT.rama, ry:-Math.PI/2 + .6, pose:'menulis', expr:'datar'}); T = t0 + 2.6; cam(t0, T, depan('bombom', 1.2, .2, -.25, 30));
  t0 = T; T = t0 + 5.4;
  cam(t0, T, tetap([8.8, 1.8, 55.4], [5.2, 1.3, 49.6], 40, [8.2, 2.1, 54.8], [3.8, 18, 40], .4));
  const akhir1 = T;

  // =============== ADEGAN 2: LAPANGAN (MPLS) ===============
  adegan('lapangan');
  const mulai2 = T + .0;
  const baris = [], kol = 7;
  // barisan menghadap utara (ke tiang bendera), 4 baris x 7
  for (let r = 0; r < 4; r++) for (let c = 0; c < kol; c++) baris.push([(c - 3)*1.15, 12.6 + r*1.35]);
  const npc = CHARS.filter(d => d.group === 'npc').map(d => d.id);
  const tempatkan = {arief:[0, 12.6], rendy:[1.15, 12.6], dhimas:[-1.15, 12.6], rahmat:[-2.3, 12.6], umi:[-1.15, 13.95], elsa:[1.15, 13.95]};
  const terpakai = new Set(Object.values(tempatkan).map(p => p.join()));
  let ni = 0; baris.forEach(p => { if (terpakai.has(p.join()) || ni >= npc.length) return; at(mulai2, npc[ni++], {pos:p, ry:Math.PI, expr:'netral', tas:true}); });
  Object.entries(tempatkan).forEach(([id, p]) => at(mulai2, id, {pos:p, ry:Math.PI, pose:null, expr:'netral', tas:true}));
  at(mulai2, 'budi', {pos:[0, 9.4], ry:0, pose:'toa', expr:'semangat'});
  at(mulai2, 'mela', {pos:[-6.5, 9.8], ry:.5, expr:'tersenyum'}); at(mulai2, 'tono', {pos:[-7.6, 10.3], ry:.5, expr:'tenang'});
  T = mulai2 + 5.5;
  cam(mulai2, T, tetap([0, 46, 21], [0, 0, 12.5], 46, [1.6, 3.6, 21.5], [0, 1.7, 10.5]));
  t0 = T; say('budi', 'Anak-anakku sekalian! Disiplin adalah kunci! Tata tertib pasal satu: dilarang terlambat. Pasal dua: dilarang membawa makhluk halus ke dalam sekolah!', 'lantang', {dur:7.4});
  cam(t0, T, rel('budi', 1.0, 1.3, 2.6, 2.15, 40));
  t0 = T; npc.forEach(id => at(t0, id, {expr:'tertawa'})); ['dhimas', 'rendy'].forEach(id => at(t0, id, {expr:'tertawa'})); at(t0, 'arief', {expr:'senyumkecil'}); at(t0, 'elsa', {expr:'malas'}); at(t0, 'umi', {expr:'tawakecil'}); at(t0, 'rahmat', {expr:'takut'});
  T += 2.0; cam(t0, T, tetap([-2.5, 2.6, 8.2], [0, 1.4, 14.5], 44));
  t0 = T; npc.forEach(id => at(t0, id, {expr:'netral'})); ['dhimas', 'rendy', 'umi', 'elsa', 'arief', 'rahmat'].forEach(id => at(t0, id, {expr:'netral'}));
  say('budi', '(serius) Saya bercanda. Pasal dua: dilarang membawa HP saat upacara.', 'serius', {dur:3.6});
  cam(t0, T, rel('budi', -.8, 1.4, 2.5, 2.2, 38));
  // Rendy menyikut Arief
  t0 = T; at(t0, 'rendy', {pose:'menyikut', expr:'ramah'}); at(t0, 'arief', {expr:'kaget'}); T += 1.5;
  const duaShot = duaDepan('arief', 'rendy', 3.0, 34, .35);
  cam(t0, T, duaShot);
  t0 = T; at(t0, 'rendy', {pose:null, ry:Math.PI - 1.0}); at(t0, 'arief', {ry:Math.PI + .7});
  say('rendy', 'Bro, baru ya? Gue Rendy.', 'ramah'); cam(t0, T, duaShot);
  t0 = T; say('arief', 'Arief.', 'canggung', {dur:1.3}); cam(t0, T, duaShot);
  t0 = T; at(t0, 'dhimas', {ry:Math.PI - .8}); at(t0, 'rahmat', {ry:Math.PI - .9});
  say('rendy', 'Santai aja. Kenalin juga, ini Dhimas, yang tukang bikin onar. Ini Rahmat, yang gampang kaget.', 'bercanda', {dur:5.0, pose:'tunjuk'});
  cam(t0, T, duaDepan('dhimas', 'rendy', 2.5, 38, .35));
  at(T, 'rendy', {pose:null});
  t0 = T; say('dhimas', '(nyengir) Fitnah itu.', 'jahil', {dur:1.6}); cam(t0, T, depan('dhimas', 1.4, .05, -.2, 30));
  t0 = T; at(t0, 'rahmat', {pose:'berbisik', ry:Math.PI - .9});
  say('rahmat', '(berbisik) Eh, kalian tahu nggak, katanya sekolah ini angker.', 'takut', {dur:3.2}); cam(t0, T, depan('rahmat', 1.5, 1.0, .2, 26));
  t0 = T; at(t0, 'rahmat', {pose:null, ry:Math.PI - .9}); say('dhimas', 'Mulai deh.', 'malas', {dur:1.4}); cam(t0, T, depan('dhimas', 1.4, .05, -.2, 30));
  t0 = T; say('rahmat', 'Beneran! Kata kakak kelasku ada anak yang dulu meninggal di sini!', 'ngotot', {dur:3.6}); cam(t0, T, depan('rahmat', 1.3, .05, .15, 30));
  t0 = T; at(t0, 'elsa', {ry:Math.PI + .6, pose:'lipattangan'});
  say('elsa', '(dari barisan belakang, malas) Itu cuma cerita buat nakut-nakutin anak baru, Mat.', 'sinis', {dur:3.8}); cam(t0, T, depan('elsa', 1.6, 1.1, -.15, 26));
  t0 = T; at(t0, 'umi', {ry:Math.PI - .5});
  say('umi', '(pelan, tersenyum) Tapi kadang cerita itu ada asalnya, Sa.', 'tenang', {dur:3.2}); cam(t0, T, depan('umi', 1.6, 1.1, .15, 26));
  // Elsa memutar mata
  t0 = T; at(t0, 'elsa', {expr:'malas'}); T += 1.4; cam(t0, T, depan('elsa', 1.2, .9, 0, 24));
  t0 = T; at(t0, 'umi', {ry:Math.PI + 2.6, expr:'ramah'}); at(t0, 'arief', {ry:Math.PI - 2.2});
  say('umi', 'Aku Umi. Itu Elsa. Kita sekelas, kayaknya.', 'hangat', {dur:3.0});
  cam(t0, T, ots('arief', 'umi', 30, 1.2));
  t0 = T; say('arief', 'Oh. Salam kenal.', 'canggung', {dur:1.8}); cam(t0, T, depan('arief', 1.3, .7, 0, 28));
  const akhir2 = T;

  // =============== ADEGAN 3: KANTIN ===============
  adegan('kantin');
  const mulai3 = T;
  const DINI = [41.15, -20.75], MEJA = [42.2, -16.4];
  at(mulai3, 'dini', {pos:DINI, ry:0, pose:'menggoreng', expr:'ramah'});
  at(mulai3, 'ijah', {pos:[33.2, -20.75], ry:0, pose:'menggoreng', expr:'tenang'}); at(mulai3, 'narti', {pos:[28.8, -20.75], ry:0, expr:'ramah'});
  at(mulai3, 'arief', {pos:[41.15, -18.9], ry:Math.PI, pose:null, expr:'netral'});
  const kursiK = (mx, mz, i) => [mx + (i % 2 ? .45 : -.45), mz + (i < 2 ? .74 : -.74), i < 2 ? Math.PI : 0];
  const k = (id, mx, mz, i, ex) => { const c = kursiK(mx, mz, i); at(mulai3, id, {pos:c.slice(0, 2), ry:c[2], duduk:true, expr:ex || 'santai'}); };
  k('rendy', MEJA[0], MEJA[1], 0); k('rahmat', MEJA[0], MEJA[1], 2); k('dhimas', MEJA[0], MEJA[1], 3, 'jahil');
  // murid lain makan di meja lain
  const mejaLain = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if (!(i === 4 && j === 0)) mejaLain.push([24.6 + i*4.4, -16.4 + j*2.9]);
  npc.forEach((id, n) => { const m = mejaLain[n % mejaLain.length]; k(id, m[0], m[1], (n/mejaLain.length | 0) % 4, ['santai', 'senang', 'ceria', 'tertawa'][n % 4]); });
  at(mulai3, 'mariyadi', {sembunyi:true}); at(mulai3, 'sigit', {sembunyi:true});
  T = mulai3 + 3.0;
  cam(mulai3, T, tetap([47.5, 3.0, -9.0], [33, 1.0, -17], 44, [46.5, 2.8, -9.8], [33, 1.0, -17]));
  t0 = T; say('dini', 'Anak baru, mau apa? Nasi uduk, gorengan, es teh?', 'ramah', {dur:3.0}); cam(t0, T, ots('arief', 'dini', 30, -1.3));
  t0 = T; say('arief', 'Gorengan dua, Bu. Bakwan.', 'sopan', {dur:2.0}); cam(t0, T, samping('arief', 1.7, -.95));
  t0 = T; at(t0, 'dini', {pose:null}); say('dini', '(berhenti sejenak, mata melembut) Bakwan, ya. Dulu ada anak yang suka banget bakwan Ibu...', 'haru', {dur:4.6});
  cam(t0, T, kr('dini', -1.5, -.12, 1.9, -.02, 30));
  t0 = T; say('arief', 'Siapa, Bu?', 'penasaran', {dur:1.4}); cam(t0, T, samping('arief', 1.7, -.95));
  t0 = T; say('dini', '(cepat menggeleng, tersenyum dipaksakan) Ah, anak lama. Sudah nggak ada. Ini, tambah satu, gratis.', 'mengelak', {dur:4.6, pose:'memberi'});
  cam(t0, T, ots('arief', 'dini', 30, -1.3));
  // Arief bergabung ke meja teman
  t0 = T; at(t0, 'dini', {pose:'menggoreng', expr:'sedih'});
  const kA = kursiK(MEJA[0], MEJA[1], 1);
  const tDuduk = jalan('arief', t0, 1.3, [[41.15, -18.9], [43.4, -17.6], [kA[0] + .2, kA[1] + .55]], kA[2]);
  at(tDuduk, 'arief', {pos:kA.slice(0, 2), ry:kA[2], duduk:true, expr:'santai'});
  at(t0, 'dhimas', {pose:'comotbakwan', expr:'jahil'});
  T = t0 + 3.2; cam(t0, T, tetap([MEJA[0] - 3.2, 1.8, MEJA[1] - .6], [MEJA[0], .95, MEJA[1] - .4], 36));
  t0 = T; say('rahmat', 'Heh! Itu punyaku!', 'protes', {dur:1.8}); cam(t0, T, samping('rahmat', -1.8, 1.1));
  t0 = T; at(t0, 'dhimas', {pose:'makan'}); say('dhimas', 'Ikhlas itu pahala, Mat.', 'sokbijak', {dur:2.0}); cam(t0, T, samping('dhimas', 1.8, 1.1));
  at(T, 'dhimas', {pose:null}); at(T, 'rahmat', {expr:'kesal'});
  // Pak Mariyadi & Pak Sigit lewat di belakang kantin
  t0 = T; at(t0, 'mariyadi', {sembunyi:false}); at(t0, 'sigit', {sembunyi:false});
  jalan('mariyadi', t0, 1.15, [[51.5, -15.6], [47.0, -16.2], [45.6, -18.0], [45.0, -19.9]], -Math.PI/2, 'bawaember'); at(t0 + .01, 'mariyadi', {expr:'datar'});
  const tSigit = jalan('sigit', t0, 1.15, [[52.8, -15.0], [47.2, -15.6], [44.6, -17.8], [43.6, -19.4]], -Math.PI/2 - .6, 'jalan'); at(t0 + .01, 'sigit', {expr:'datar'});
  T = t0 + 4.2; cam(t0, T, tetap([30, 2.2, -12.5], [47, 1.2, -19.5], 34));
  cam(T, tSigit, tetap([44.0, 2.2, -15.4], [48.5, 1.6, -19.6], 36, [43.8, 2.1, -15.6], [44.0, 1.6, -19.6]));
  T = tSigit;
  t0 = T; at(t0, 'sigit', {pose:'ambilbarang', expr:'sungkan'}); say('sigit', 'Bu, saya ambil satu buat bangku itu.', 'sungkan', {dur:2.6});
  cam(t0, T, duaDepan('dini', 'sigit', 3.4, 34, .3));
  t0 = T; at(t0, 'sigit', {pose:null}); at(t0, 'dini', {pose:null, ry:.7}); say('dini', '(pelan) Ambil aja, Git.', 'sedih', {dur:1.8}); cam(t0, T, kr('dini', .7, .35, 1.9, -.1, 30));
  t0 = T; at(t0, 'mariyadi', {pose:null, pos:[44.6, -19.9], ry:-1.0}); at(t0, 'sigit', {ry:1.4});
  say('mariyadi', '(berbisik ke Pak Sigit) Sudah tiap pagi, ya.', 'sedih', {dur:2.2, pose:'berbisik'});
  const duaPetugas = duaDepan('mariyadi', 'sigit', 3.6, 32, .2);
  cam(t0, T, duaPetugas);
  t0 = T; at(t0, 'mariyadi', {pose:null}); say('sigit', '(lebih pelan) Nggak enak kalau nggak ada.', 'menyesal', {dur:2.2}); cam(t0, T, duaPetugas);
  // Arief menangkap obrolan, bingung
  t0 = T; at(t0, 'arief', {expr:'bingung', ry:2.55}); T += 3.0; cam(t0, T, depan('arief', 1.1, .15, .35, 28));
  const akhir3 = T;
  kartu(T, T + 4.5, 'BERSAMBUNG KE EPS 2\\N"Gorengan itu... buat bangku siapa?"', 'bersambung');
  cam(T, T + 4.5, tetap([46.5, 2.8, -9.8], [33, 1.0, -17], 44, [46.2, 3.0, -10.3], [33, 1.0, -17]));
  const TOTAL = T + 4.5;
  const ADEGAN_WAKTU = [['gerbang', 0, akhir1], ['lapangan', akhir1, akhir2], ['kantin', akhir2, TOTAL]];
  EV.sort((a, b) => a.t - b.t || a.n - b.n);
  const spec = SHOTS.map(x => ({t0:+x.t0.toFixed(3), t1:+x.t1.toFixed(3), sc:x.sc, cam:x.f.spec}));
  return {v:1, judul:'Absen Eps 1: Hari Pertama', fps:24, adegan:ADEGAN_WAKTU.map(a => ({id:a[0], nama:{gerbang:'Gerbang', lapangan:'Lapangan MPLS', kantin:'Kantin'}[a[0]], t0:+a[1].toFixed(3), t1:+a[2].toFixed(3)})),
    EV:EV.map(e => ({...e, t:+e.t.toFixed(3)})), LINES, SHOTS:spec, CARDS, EXTRA, TRACKS:[], watermark:'ckr.gondang', kredit:{teks:'ckr.gondang', dur:3}, TOTAL:+TOTAL.toFixed(3)};
})();


window.__proyek0 = PROYEK0;
