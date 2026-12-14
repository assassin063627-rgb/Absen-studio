// ---------- lokasi sekolah: karakter ditempatkan di kompleks sekolah ----------
const SEK = {on:false, api:null, group:null};
const sekBtn = document.getElementById('sekBtn');
// tempat tiap kelompok (id lokasi kamera di kompleks sekolah)
const SEK_RUANG = new Set(['semua', 'siswa', 'npc', 'guru', 'kantin']);   // kelompok yang dilihat lewat kamera ruangan
const SEK_GRUP = {semua:'semua', siswa:'X-1', npc:'X-1', guru:'guru', satpam:'gerbang', polisi:'gerbang', kantin:'kantin', rumah:'lobi', ortumalik:'lobi', kebersihan:'taman', jadul:'toiletlama'};
// tokoh yang tidak ada di sekolah (rumah, kampus) disembunyikan selama lokasi sekolah aktif
function bangunSekolahDiSini(){
  SEK.group = new THREE.Group(); scene.add(SEK.group);
  SEK.api = bangunSekolah({renderer, group:SEK.group, camera, ctl:controls, hemi:.72, sun:.82});
  SEK.group.updateMatrixWorld(true);
  SEK.tempat = hitungTempatSekolah();
}
function hitungTempatSekolah(){
  const api = SEK.api, S = api.S, FLu = api.FL, rootMW = api.root.matrixWorld;
  const W = (mx, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(mx).applyMatrix4(rootMW);
  const arah = (mx, dx, dz) => { const d = new THREE.Vector3(dx, 0, dz).transformDirection(mx); return Math.atan2(d.x, d.z); };
  const diRuang = (mx, id) => { const r = api.RID[id], h = Math.max(r.w, r.d)/2, p = new THREE.Vector3().setFromMatrixPosition(mx); return Math.abs(p.x - r.x) < h && Math.abs(p.z - r.z) < h; };
  const titik = (x, z, y, ry, atap) => ({pos:new THREE.Vector3(x*S, y*S, z*S), ry:ry || 0, atap:atap || null});
  const T = {}, id2i = {}; CHARS.forEach((d, i) => id2i[d.id] = i);
  const taruh = (id, t) => { if (id2i[id] !== undefined) T[id2i[id]] = t; };
  // kelas X-1: siswa duduk di bangku, guru berdiri di depan papan tulis
  const papan = api.TPL.papan.list.find(m => diRuang(m, 'X-1')), pp = W(papan, 0, 0, 0);
  const kursi = [];
  api.TPL.siswa.list.filter(m => diRuang(m, 'X-1')).forEach(m => [-.36, .36].forEach(sx => kursi.push({pos:W(m, sx, 0, .70), ry:arah(m, 0, -1), atap:'X', duduk:true})));
  kursi.sort((a, b) => a.pos.distanceTo(pp) - b.pos.distanceTo(pp));
  const murid = ['arief', 'rendy', 'elsa', 'dhimas', 'umi', 'rahmat'].concat(CHARS.filter(d => d.group === 'npc').map(d => d.id));
  murid.forEach((id, k) => { if (kursi[k]) taruh(id, kursi[k]); });
  taruh('mela', {pos:W(papan, 1.05, 0, 1.15), ry:arah(papan, 0, 1), atap:'X'});
  // ruang guru: guru duduk di meja masing-masing, kepala sekolah berdiri dekat meja rapat
  const mejaGuru = api.TPL.guru.list.filter(m => diRuang(m, 'guru')).map(m => ({pos:W(m, 0, 0, -.72), ry:arah(m, 0, 1), atap:'admin', duduk:true}));
  mejaGuru.sort((a, b) => a.pos.z - b.pos.z || a.pos.x - b.pos.x);
  ['budi', 'bela', 'tono', 'melati', 'bambang'].forEach((id, k) => { const m = mejaGuru[[5, 7, 9, 1, 3][k]] || mejaGuru[k]; if (m) taruh(id, m); });
  taruh('kepsek', titik(21.0, 35.3, FLu, 0, 'admin'));
  // gerbang: satpam di dalam, polisi di trotoar depan
  taruh('bombom', titik(7.0, 56.4, 0, 0)); taruh('rama', titik(8.6, 53.7, 0, -.3));
  taruh('surya', titik(-4.7, 60.0, .12, 0)); taruh('mega', titik(-6.3, 60.0, .12, 0));
  // kantin: ibu kantin di belakang etalase
  taruh('dini', titik(28.8, -20.7, FLu, 0, 'kantin')); taruh('ijah', titik(33.2, -20.7, FLu, 0, 'kantin')); taruh('narti', titik(37.6, -20.7, FLu, 0, 'kantin'));
  // orang tua di selasar depan lobi (datang ke sekolah)
  taruh('melda', titik(-2.0, 39.3, FLu, 0)); taruh('doni', titik(-.8, 39.3, FLu, 0)); taruh('lidya', titik(.8, 39.3, FLu, 0)); taruh('herman', titik(2.0, 39.3, FLu, 0));
  // petugas kebersihan di taman
  taruh('mariyadi', titik(-30.4, .6, .05, 0)); taruh('sigit', titik(-34.3, 6.6, .065, 0));
  // versi jadul di toilet lama: Malik hantu di dalam, dua lainnya di selasar depan
  taruh('malikhantu', titik(-59.3, 25.0, FLu, Math.PI/2, 'toiletlama'));
  taruh('malik', titik(-55.0, 23.9, FLu, Math.PI/2, 'toiletlama')); taruh('bombomsma', titik(-55.0, 26.1, FLu, Math.PI/2, 'toiletlama'));
  return T;
}
function sekFocus(f){
  const api = SEK.api, narrow = innerWidth < 600;
  const anggota = typeof f === 'string' && !SEK_RUANG.has(f) ? people.map((p, i) => i).filter(i => SEK.tempat[i] && CHARS[i].group === f) : [];
  if (anggota.length){   // kelompok kecil di luar ruangan: kamera mendekat ke tengah kelompok, dari arah mereka menghadap
    const c = new THREE.Vector3(); let sx = 0, sz = 0; const atap = new Set();
    anggota.forEach(i => { const ud = people[i].userData; c.add(ud.base); sx += Math.sin(ud.baseRy); sz += Math.cos(ud.baseRy); if (ud.atapSek) atap.add(ud.atapSek); });
    c.divideScalar(anggota.length); const a = Math.atan2(sx, sz), lebar = anggota.reduce((m, i) => Math.max(m, people[i].userData.base.distanceTo(c)), 0), d = (9 + lebar*1.6)*(narrow ? 1.5 : 1);
    api.setAtap(atap.size ? [...atap] : null);
    camGoal.tgt.set(c.x, c.y + 1.6, c.z); camGoal.pos.set(c.x + Math.sin(a)*d, c.y + 1.6 + d*(atap.size ? .95 : .42), c.z + Math.cos(a)*d);
  } else if (typeof f === 'string'){
    const k = api.kameraUntuk(SEK_GRUP[f] || 'semua'); api.setAtap(k.hide);
    camGoal.tgt.copy(k.tgt); camGoal.pos.copy(k.pos);
  } else {
    const ud = people[f].userData, b = ud.base, ry = ud.baseRy, duduk = !!ud.kursiSek, d = narrow ? 8.5 : 6.5;
    api.setAtap(ud.atapSek || null);
    camGoal.tgt.set(b.x, b.y + (duduk ? 1.5 : 1.9), b.z);
    camGoal.pos.set(b.x + Math.sin(ry)*d*.8, b.y + (duduk ? 4.6 : 4.2), b.z + Math.cos(ry)*d*.8);
  }
  camGoal.t = 0;
}
function setSekolah(on){
  if (on && !SEK.api){
    sekBtn.textContent = 'Memuat sekolah…'; sekBtn.disabled = true;
    setTimeout(() => { CHARS.forEach((_, i) => build(i)); bangunSekolahDiSini(); sekBtn.disabled = false; setSekolah(true); }, 30); return;
  }
  SEK.on = on; window.__sekOn = on;
  if (on){
    if (RAMAI.on) setRamai(false);
    CHARS.forEach((_, i) => build(i));
    env.visible = false; hemi.visible = false; sun.visible = false; SEK.group.visible = true;
    const sky = new THREE.Color(0xb9def2); scene.background = sky; scene.fog = new THREE.Fog(0xcfe7f2, 420, 900);
    controls.maxDistance = 520;
    people.forEach((p, i) => {
      const ud = p.userData, t = SEK.tempat[i];
      if (!ud.asal) ud.asal = {base:ud.base.clone(), ry:ud.baseRy};
      if (t){ ud.base.copy(t.pos); ud.baseRy = t.ry; ud.sekolah = true; ud.atapSek = t.atap; if (t.duduk){ ud.pose = 'duduk'; ud.kursiSek = true; } p.visible = true; }
      else p.visible = false;
    });
    who.querySelectorAll('button').forEach(b => b.hidden = !SEK.tempat[+b.dataset.i]);
    grp.hidden = false; grp.querySelectorAll('button').forEach(b => b.hidden = !SEK_GRUP[b.dataset.g]);
  } else {
    people.forEach(p => { if (!p) return; const ud = p.userData; if (!ud.asal) return;
      ud.base.copy(ud.asal.base); ud.baseRy = ud.asal.ry; delete ud.asal; delete ud.sekolah; delete ud.atapSek;
      if (ud.kursiSek){ delete ud.kursiSek; if (ud.pose === 'duduk') delete ud.pose; } });
    env.visible = true; hemi.visible = true; sun.visible = true; SEK.group.visible = false;
    camera.near = .1; camera.far = 200; camera.updateProjectionMatrix(); controls.maxDistance = 75; theme();
    grp.querySelectorAll('button').forEach(b => b.hidden = false);
  }
  allBtn.disabled = on; ramaiBtn.disabled = on;
  if (on) lede.textContent = 'Lokasi sekolah: siswa duduk di kelas X-1, guru di ruang guru, satpam dan polisi di gerbang, ibu kantin di kantin, orang tua di depan lobi. Pilih kelompok atau nama untuk mendekat.';
  sekBtn.setAttribute('aria-pressed', on); sekBtn.textContent = on ? 'Kembali ke panggung' : 'Lokasi: sekolah';
  if (on){ focus = 'siswa'; setFocus('siswa'); } else setShowAll(true);
}
sekBtn.addEventListener('click', () => setSekolah(sekBtn.getAttribute('aria-pressed') !== 'true'));
