// ---------- kamera & sudut pandang manual (lanjutan tab Kamera) ----------
const FOV_IDX = {depan:4, ots:2, duaDepan:3, samping:3, tetap:2, ikuti:5, rel:5, kr:5};
const LENSA_MM = [['Ultra lebar 14 mm', 81], ['Lebar 24 mm', 53], ['Normal 35 mm', 38], ['Potret 50 mm', 27], ['Tele 85 mm', 16]];
const EASE_NAMA = [['mulus', 'Mulus (pelan di awal dan akhir)'], ['linear', 'Lurus (kecepatan tetap)'], ['masuk', 'Mulai pelan, makin cepat'], ['keluar', 'Mulai cepat, melambat'], ['halus', 'Sangat halus'], ['tahan', 'Diam dulu, baru bergerak']];
// sudut cepat: [nama, jarak depan wajah, tinggi kamera, tinggi titik lihat, fov, roll, geser samping]
const SUDUT_CEPAT = [['Close-up wajah', 1.15, 1.62, 1.58, 30, 0, 0], ['Medium', 2.7, 1.5, 1.3, 36, 0, 0], ['Seluruh badan', 5.5, 1.4, .95, 38, 0, 0], ['Sudut rendah', 2.6, .3, 1.7, 38, 0, 0], ['Sudut tinggi', 2.4, 3.4, .9, 38, 0, 0],
  ['Dari atas', .05, 8, .6, 34, 0, 0], ['Dari belakang', -2.4, 1.7, 1.4, 36, 0, 0], ['Samping kanan', 0, 1.5, 1.3, 34, 0, 3], ['Samping kiri', 0, 1.5, 1.3, 34, 0, -3], ['Miring dramatis', 2.7, 1.5, 1.3, 36, 12, 0]];
function arahTokoh(id){ // posisi kepala (m) dan arah hadap (vektor XZ) dari wajah yang sedang tampil
  const pr = people[IDX[id]]; if (!pr || !pr.visible) return null; pr.updateMatrixWorld(true); const fm = pr.userData.J.face.mesh, S = SK;
  const h = fm.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).transformDirection(fm.matrixWorld); n.y = 0; if (n.length() < 1e-4) n.set(0, 0, 1); n.normalize();
  return {x:h.x/S, z:h.z/S, fx:n.x, fz:n.z, gy:pr.position.y/S};
}
function terapkanSudut(s, id, [nama, j, ky, ly, fov, roll, sm]){
  const a = arahTokoh(id); if (!a) return toast('Tokoh ' + id + ' belum tampil di waktu ini. Geser playhead ke saat tokoh muncul.');
  const rx = a.fz, rz = -a.fx; // kanan tokoh (dari pandangan penonton di depannya)
  const pos = [r2(a.x + a.fx*j + rx*sm), r2(a.gy + ky), r2(a.z + a.fz*j + rz*sm)];
  const look = [r2(a.x + (j < 0 ? a.fx*2 : 0)), r2(a.gy + ly), r2(a.z + (j < 0 ? a.fz*2 : 0))];
  ubah(() => { s.cam = {k:'tetap', a:[pos, look, fov, null, null, null]}; if (roll) s.roll = roll; else delete s.roll; delete s.roll2; delete s.orbit; delete s.fov2; ED.bebas = false; }, true);
  toast(nama + ': kamera dipasang. Atur lagi lewat pengaturan Tetap di atas.');
}
function tampilanEditor(arah){
  const S = SK, tg = controls.target.clone(), d = Math.max(4*S, camera.position.distanceTo(tg)), v = new THREE.Vector3();
  if (arah === 'atas') v.set(0, 1, .001); else if (arah === 'depan') v.set(0, .15, 1); else if (arah === 'samping') v.set(1, .15, 0); else if (arah === 'iso') v.set(1, .9, 1); else if (arah === 'belakang') v.set(0, .15, -1);
  v.normalize(); camera.position.copy(tg).addScaledVector(v, d); camera.fov = arah === 'iso' ? 30 : Math.max(30, camera.fov); camera.updateProjectionMatrix(); controls.update(); ED.bebas = true; ED.kotor = true; segarToolbar();
}
function fokusTokoh(id){ const a = arahTokoh(id); if (!a) return toast('Tokoh belum tampil di waktu ini.'); controls.target.set(a.x*SK, (a.gy + 1.1)*SK, a.z*SK); const d = 6*SK, dir = camera.position.clone().sub(controls.target).setY(0).normalize(); if (dir.length() < .1) dir.set(0, 0, 1); camera.position.copy(controls.target).addScaledVector(dir, d).setY((a.gy + 2)*SK); controls.update(); ED.bebas = true; ED.kotor = true; segarToolbar(); }
function panelKameraLanjut(p, s){
  const i = P.SHOTS.indexOf(s), cam = s.cam, fi = FOV_IDX[cam.k], fovNow = () => cam.a[fi] || 36;
  const sl = (l, k, mn, mx, st, awal, unit) => { const v = s[k]; p.append(el('div', {class:'f', style:'grid-template-columns:24px 1fr 1.4fr'}, cekIn(v != null, on => ubah(() => { if (on) s[k] = awal; else delete s[k]; }, true)), el('label', {}, l), v != null ? el('div', {}, el('input', {type:'range', min:mn, max:mx, step:st, value:v, onchange:e => ubah(() => { s[k] = +e.target.value; }, true)}), el('span', {class:'note', style:'margin-left:8px'}, v + (unit || ''))) : el('span', {class:'note', style:'margin:0'}, 'tidak dipakai'))); };
  p.append(el('h3', {}, 'Sudut cepat'), FD('Tokoh', pilihIn(optTokoh(), ED.tokoh, x => { ED.tokoh = x; segarPanel(); })),
    el('div', {class:'row2'}, SUDUT_CEPAT.map(q => el('button', {class:'btn sm', onclick:() => terapkanSudut(s, ED.tokoh, q)}, q[0]))),
    el('p', {class:'note'}, 'Menaruh kamera tetap di depan tokoh berdasarkan posisi dan arah hadapnya di playhead. Hasilnya bisa dipoles lewat angka di atas atau “Pakai tampilan sekarang”.'));
  p.append(el('h3', {}, 'Gerak kamera'), FD('Jenis gerak', pilihIn(EASE_NAMA, s.ease || 'mulus', x => ubah(() => { if (x === 'mulus') delete s.ease; else s.ease = x; }, false))));
  sl('Putar mengelilingi titik lihat', 'orbit', -360, 360, 5, 90, '°');
  sl('Miring awal (roll)', 'roll', -45, 45, 1, 10, '°'); if (s.roll != null) sl('Miring akhir', 'roll2', -45, 45, 1, s.roll, '°');
  sl('FOV akhir (zoom bergerak)', 'fov2', 12, 100, 1, Math.max(12, fovNow() - 10), '°');
  if (s.fov2 != null) p.append(FD('Dolly zoom', el('label', {}, cekIn(s.vertigo, x => ubah(() => { if (x) s.vertigo = true; else delete s.vertigo; }, true)), ' kamera maju/mundur supaya subjek tetap sebesar itu (efek “vertigo”)')));
  p.append(el('p', {class:'note'}, 'Putaran dan zoom berjalan dari awal sampai akhir kamera ini, mengikuti jenis gerak di atas. Untuk kamera Tetap, gerak posisi akhir juga ikut jenis gerak ini.'));
  p.append(el('h3', {}, 'Lensa (sudut pandang)'), FD('FOV sekarang', numIn(fovNow(), x => ubah(() => { cam.a[fi] = x ?? null; }), {step:1, ph:'otomatis'})),
    el('div', {class:'row2'}, LENSA_MM.map(([l, f]) => el('button', {class:'btn sm', onclick:() => ubah(() => { cam.a[fi] = f; }, true)}, l + ' · ' + f + '°'))));
  p.append(el('h3', {}, 'Sudut pandang editor (tidak mengubah film)'), el('div', {class:'row2'}, [['atas', 'Atas'], ['depan', 'Depan'], ['belakang', 'Belakang'], ['samping', 'Samping'], ['iso', 'Isometrik']].map(([k, l]) => el('button', {class:'btn sm', onclick:() => tampilanEditor(k)}, l)),
    el('button', {class:'btn sm', onclick:() => fokusTokoh(ED.tokoh)}, '🎯 Fokus tokoh'), el('button', {class:'btn sm', onclick:() => { ED.bebas = false; ED.kotor = true; segar(); }}, '↩ Kamera film')));
  p.append(el('div', {class:'row2'}, el('button', {class:'btn', disabled:i < 1, onclick:() => ubah(() => { const o = [...P.SHOTS].sort((a, b) => a.t0 - b.t0), k = o.indexOf(s), pr = o[k - 1]; if (!pr) return; const keep = {t0:s.t0, t1:s.t1, sc:s.sc}; for (const q of Object.keys(s)) delete s[q]; Object.assign(s, JSON.parse(JSON.stringify(pr)), keep); }, true)}, 'Salin dari kamera sebelumnya'),
    el('button', {class:'btn', onclick:() => ubah(() => { const c = JSON.parse(JSON.stringify(s)), d = r3(s.t1 - s.t0); c.t0 = s.t1; c.t1 = r3(s.t1 + d); P.SHOTS.push(c); ED.sel = {k:'shot', i:P.SHOTS.length - 1}; P.TOTAL = Math.max(P.TOTAL, c.t1); }, true)}, 'Gandakan setelah ini')));
  p.append(el('button', {class:'btn', onclick:() => panduan('kamera2')}, 'Panduan'));
}
PANDUAN.push(['kamera2', 'Kamera dan sudut pandang manual', 'kamera', [
  '# Sudut cepat', 'Sepuluh posisi siap pakai di sekitar satu tokoh: close-up, medium, seluruh badan, rendah, tinggi, atas, belakang, samping, dan miring.',
  '# Gerak', '- Jenis gerak mengatur pola kecepatan kamera.', '- Putar mengelilingi titik lihat membuat kamera berputar dari awal sampai akhir.', '- Miring (roll) dan FOV akhir; dolly zoom menjaga ukuran subjek.',
  '# Lensa', 'Pilih FOV bebas atau setara lensa 14 sampai 85 mm.', '# Sudut pandang editor', 'Tombol Atas, Depan, Belakang, Samping, Isometrik, dan Fokus tokoh hanya mengubah tampilan kerja, bukan film.']]);
