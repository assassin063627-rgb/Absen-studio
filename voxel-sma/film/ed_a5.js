// ======================= STUDIO ABSEN: plugin & ekstensi =======================
// Plugin = potongan JavaScript yang dipasang manual. Tersimpan di browser (bukan di berkas proyek), jadi proyek orang lain tidak bisa memasang kode.
const PLUG = {tabs:[], overlay:[], hand:{proyek:[], bingkai:[]}, bersih:{}, daftar:[], galat:{}, termuat:new Set(), _t:null};
const PLUG_KUNCI = 'studio-absen/plugin', PLUG_MUAT = 'studio-absen/plugin-muat';
const srcFn = f => f.toString().replace(/^[^{]*\{/, '').replace(/\}\s*$/, '').replace(/^\n/, '').replace(/^ {4}/gm, '');
const PLUG_BAWAAN = [
 {id:'pemeriksa', nama:'Pemeriksa proyek', versi:'1.0', deskripsi:'Mencari masalah: dialog tanpa suara, celah atau tumpang tindih kamera, unsur di luar durasi film.', kode:srcFn(function(studio){
    studio.panel({judul:'Periksa', render(box){
      const P = studio.proyek(), T = P.TOTAL, ada = [], tambah = (t, tx) => ada.push({t, tx}), n = studio.nama;
      P.LINES.forEach(l => { if (!l.suara) tambah(l.t0, 'Dialog tanpa suara: ' + n(l.id) + ' “' + String(l.teks).slice(0, 28) + '”'); if (l.t0 > T) tambah(T, 'Dialog di luar durasi film'); });
      const sh = P.SHOTS.slice().sort((a, b) => a.t0 - b.t0); if (!sh.length) tambah(0, 'Belum ada kamera'); else if (sh[0].t0 > .05) tambah(0, 'Belum ada kamera di awal film');
      for (let i = 1; i < sh.length; i++){ const d = sh[i].t0 - sh[i - 1].t1; if (d > .05) tambah(sh[i - 1].t1, 'Celah kamera ' + d.toFixed(1) + ' dtk (memakai kamera sebelumnya)'); else if (d < -.05) tambah(sh[i].t0, 'Dua kamera tumpang tindih ' + (-d).toFixed(1) + ' dtk'); }
      if (sh.length && sh[sh.length - 1].t1 < T - .05) tambah(sh[sh.length - 1].t1, 'Kamera berakhir sebelum film selesai');
      P.EV.forEach(e => { if (e.t > T) tambah(e.t, 'Aksi ' + n(e.id) + ' di luar durasi film'); });
      P.CARDS.forEach(c => { if (c.t1 > T + .05) tambah(c.t0, 'Kartu teks melewati akhir film'); });
      (P.BENDA || []).forEach(b => { if (b.t0 > T) tambah(b.t0, 'Benda muncul setelah film selesai'); });
      ada.sort((a, b) => a.t - b.t);
      box.append(studio.el('p', {class:'note'}, ada.length ? ada.length + ' hal perlu dicek:' : 'Tidak ada masalah yang ditemukan.'));
      ada.forEach(a => box.append(studio.el('div', {class:'kv'}, studio.el('b', {}, studio.fmt(a.t) + ' '), a.tx, studio.el('div', {style:'margin-top:3px'}, studio.el('button', {class:'btn sm', onclick:() => studio.lompat(a.t)}, 'Ke sana')))));
      box.append(studio.el('button', {class:'btn', onclick:() => studio.segarPanel()}, 'Periksa ulang'));
    }});
 })},
 {id:'statistik', nama:'Statistik dialog', versi:'1.0', deskripsi:'Menghitung jumlah dialog, kata, dan detik bicara tiap tokoh.', kode:srcFn(function(studio){
    studio.panel({judul:'Statistik', render(box){
      const P = studio.proyek(), s = {}; studio.dialog().forEach(l => { const q = s[l.id] = s[l.id] || {d:0, k:0, dt:0}; q.d++; q.k += String(l.teks).trim().split(/\s+/).filter(Boolean).length; q.dt += Math.max(0, l.t1 - l.t0); });
      const arr = Object.entries(s).sort((a, b) => b[1].dt - a[1].dt), mx = Math.max(1, ...arr.map(a => a[1].dt)), tot = arr.reduce((x, a) => x + a[1].dt, 0);
      box.append(studio.el('p', {class:'note'}, studio.dialog().length + ' dialog · ' + Math.round(tot) + ' dtk bicara dari ' + Math.round(P.TOTAL) + ' dtk film'));
      arr.forEach(([id, q]) => box.append(studio.el('div', {style:'margin:6px 0'}, studio.el('div', {}, studio.el('b', {}, studio.nama(id)), ' · ' + q.d + ' dialog · ' + q.k + ' kata · ' + q.dt.toFixed(1) + ' dtk'), studio.el('div', {style:'height:8px;border-radius:4px;background:var(--ac);width:' + Math.max(2, q.dt/mx*100) + '%'}))));
      box.append(studio.el('button', {class:'btn', onclick:() => studio.segarPanel()}, 'Hitung ulang'));
    }});
 })},
 {id:'garisbantu', nama:'Garis bantu komposisi', versi:'1.0', deskripsi:'Garis sepertiga, tengah, dan batas aman di pratinjau. Tidak ikut masuk rekaman.', kode:srcFn(function(studio){
    let aktif = studio.ambil('aktif', true), batas = studio.ambil('batas', true);
    studio.overlay((c, W, H) => { if (!aktif && !batas) return; c.save(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.shadowColor = '#000'; c.shadowBlur = 2;
      if (aktif){ c.beginPath(); [1, 2].forEach(i => { c.moveTo(W*i/3, 0); c.lineTo(W*i/3, H); c.moveTo(0, H*i/3); c.lineTo(W, H*i/3); }); c.stroke(); c.beginPath(); c.moveTo(W/2 - 10, H/2); c.lineTo(W/2 + 10, H/2); c.moveTo(W/2, H/2 - 10); c.lineTo(W/2, H/2 + 10); c.stroke(); }
      if (batas){ c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,220,80,.7)'; c.strokeRect(W*.05, H*.05, W*.9, H*.9); } c.restore(); }, {pratinjau:true});
    studio.panel({judul:'Garis bantu', render(box){ box.append(studio.baris('Sepertiga', studio.el('input', {type:'checkbox', checked:aktif, onchange:e => { aktif = e.target.checked; studio.simpan('aktif', aktif); studio.gambarUlang(); }})), studio.baris('Batas aman', studio.el('input', {type:'checkbox', checked:batas, onchange:e => { batas = e.target.checked; studio.simpan('batas', batas); studio.gambarUlang(); }}))); }});
 })},
 {id:'cariganti', nama:'Cari dan ganti teks', versi:'1.0', deskripsi:'Mengganti kata di seluruh dialog dan kartu teks sekaligus (misal mengubah ejaan nama).', kode:srcFn(function(studio){
    studio.panel({judul:'Cari & ganti', render(box){
      const a = studio.el('input', {placeholder:'cari…'}), b = studio.el('input', {placeholder:'ganti dengan…'}), kb = studio.el('input', {type:'checkbox'}), info = studio.el('p', {class:'note'}, '');
      const re = () => new RegExp(a.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), kb.checked ? 'g' : 'gi');
      const hitung = () => { if (!a.value){ info.textContent = ''; return; } const r = re(), P = studio.proyek(); let n = 0; P.LINES.forEach(l => { n += (String(l.teks).match(r) || []).length; }); P.CARDS.forEach(c => { n += (String(c.teks).match(r) || []).length; }); info.textContent = n + ' kecocokan.'; };
      a.oninput = hitung; kb.onchange = hitung;
      box.append(studio.baris('Cari', a), studio.baris('Ganti', b), studio.baris('Huruf besar/kecil sama', kb), info, studio.el('button', {class:'btn pr', onclick:() => { if (!a.value) return; const r = re(); let n = 0; studio.ubah(P => { P.LINES.forEach(l => { l.teks = String(l.teks).replace(r, () => { n++; return b.value; }); }); P.CARDS.forEach(c => { c.teks = String(c.teks).replace(r, () => { n++; return b.value; }); }); }); studio.toast(n + ' penggantian dilakukan. Ctrl+Z untuk membatalkan.'); hitung(); }}, 'Ganti semua'));
    }});
 })}
];
function plugSimpanDaftar(){ try { localStorage.setItem(PLUG_KUNCI, JSON.stringify(PLUG.daftar)); } catch (e){} }
function plugMuatDaftar(){ try { PLUG.daftar = JSON.parse(localStorage.getItem(PLUG_KUNCI) || '[]'); } catch (e){ PLUG.daftar = []; } }
const plugAktifUmum = () => !!pref().plugin;
function plugBangunApi(rec){
  const kunci = k => 'studio-absen/plugin/' + rec.id + '/' + k, nilai = {};
  return Object.freeze({versi:1, el, fmt, toast, lompat:t => lompat(t), putar:() => putar(), jeda:() => jeda(), waktu:() => ED.t, total:() => P.TOTAL, nama:id => nm(id), tokoh:() => Object.keys(IDX),
    proyek:() => JSON.parse(JSON.stringify(P)), dialog:() => JSON.parse(JSON.stringify(FILM.LINES)), baris:(l, ...k) => FD(l, ...k), segarPanel:() => segarPanel(), gambarUlang:() => { ED.kotor = true; },
    ubah:fn => { if (ED.kunci){ toast('Proyek sedang dikunci (mode baca).'); return; } ubah(() => fn(P), true); },
    simpan:(k, v) => { try { localStorage.setItem(kunci(k), JSON.stringify(v)); } catch (e){} }, ambil:(k, awal) => { try { const s = localStorage.getItem(kunci(k)); return s == null ? awal : JSON.parse(s); } catch (e){ return awal; } },
    panel:d => { PLUG.tabs.push({pid:rec.id, id:rec.id + '-' + PLUG.tabs.filter(t => t.pid === rec.id).length, judul:String(d.judul || rec.nama).slice(0, 18), render:d.render}); },
    overlay:(fn, o) => { PLUG.overlay.push({pid:rec.id, fn, pratinjau:!!(o && o.pratinjau)}); },
    pada:(ev, fn) => { if (PLUG.hand[ev]) PLUG.hand[ev].push({pid:rec.id, fn}); }, bersihkan:fn => { (PLUG.bersih[rec.id] = PLUG.bersih[rec.id] || []).push(fn); }});
}
function plugLepas(id){ (PLUG.bersih[id] || []).forEach(f => { try { f(); } catch (e){} }); delete PLUG.bersih[id]; PLUG.tabs = PLUG.tabs.filter(t => t.pid !== id); PLUG.overlay = PLUG.overlay.filter(o => o.pid !== id); for (const k in PLUG.hand) PLUG.hand[k] = PLUG.hand[k].filter(h => h.pid !== id); PLUG.termuat.delete(id); if (ED.tab.startsWith('p:' + id)) ED.tab = 'plugin'; }
function plugMuat(rec){
  if (PLUG.termuat.has(rec.id)) return true; delete PLUG.galat[rec.id];
  window.__plug = window.__plug || {}; window.__plug[rec.id] = plugBangunApi(rec); let sintaks = null; const tangkap = ev => { sintaks = ev.message || 'galat sintaks'; };
  try { localStorage.setItem(PLUG_MUAT, rec.id); } catch (e){}
  window.addEventListener('error', tangkap); const s = document.createElement('script');
  s.textContent = '(function(){ try { (function(studio){\n' + rec.kode + '\n})(window.__plug[' + JSON.stringify(rec.id) + ']); window.__plug[' + JSON.stringify(rec.id) + '+"_ok"] = true; } catch (e){ window.__plug[' + JSON.stringify(rec.id) + '+"_err"] = String(e && e.message || e); } })();';
  document.head.append(s); s.remove(); window.removeEventListener('error', tangkap);
  try { localStorage.removeItem(PLUG_MUAT); } catch (e){}
  const err = window.__plug[rec.id + '_err'] || sintaks, ok = window.__plug[rec.id + '_ok']; delete window.__plug[rec.id + '_err']; delete window.__plug[rec.id + '_ok'];
  if (err || !ok){ PLUG.galat[rec.id] = err || 'Kode tidak bisa dijalankan (mungkin diblokir kebijakan keamanan halaman).'; plugLepas(rec.id); return false; }
  PLUG.termuat.add(rec.id); return true;
}
function plugMuatSemua(){ if (!plugAktifUmum()) return; PLUG.daftar.filter(r => r.aktif).forEach(r => plugMuat(r)); segarPanel(); }
function plugAwal(){
  plugMuatDaftar(); let macet = null; try { macet = localStorage.getItem(PLUG_MUAT); localStorage.removeItem(PLUG_MUAT); } catch (e){}
  if (macet){ const r = PLUG.daftar.find(x => x.id === macet); if (r){ r.aktif = false; PLUG.galat[r.id] = 'Dimatikan otomatis: plugin ini membuat editor macet saat dimuat.'; plugSimpanDaftar(); } }
  plugMuatSemua();
}
function plugKirim(ev, ...a){ (PLUG.hand[ev] || []).forEach(h => { try { h.fn(...a); } catch (e){ PLUG.galat[h.pid] = String(e && e.message || e); } }); }
function plugOverlay(c, W, H, t, u, o){ PLUG.overlay.forEach(q => { if (q.pratinjau && o && o.rekam) return; c.save(); try { q.fn(c, W, H, t, u); } catch (e){ PLUG.galat[q.pid] = String(e && e.message || e); } c.restore(); }); }
function plugTandaiProyek(){ clearTimeout(PLUG._t); if (PLUG.hand.proyek.length) PLUG._t = setTimeout(() => plugKirim('proyek'), 250); }
function panelPluginTab(p){ const t = PLUG.tabs.find(q => 'p:' + q.id === ED.tab); if (!t){ ED.tab = 'plugin'; return panelPlugin(p); } p.append(el('h3', {}, t.judul)); try { t.render(p); } catch (e){ p.append(el('p', {class:'note'}, 'Plugin galat: ' + (e && e.message))); } }
function plugPasang(rec){ const ada = PLUG.daftar.findIndex(r => r.id === rec.id); if (ada >= 0) PLUG.daftar[ada] = {...PLUG.daftar[ada], ...rec}; else PLUG.daftar.push(rec); plugSimpanDaftar(); }
function panelPlugin(p){
  const umum = plugAktifUmum();
  p.append(el('h3', {}, 'Plugin dan ekstensi'), el('p', {class:'note'}, 'Plugin menambah panel, pemeriksaan, atau gambar bantu di editor. Plugin adalah kode yang berjalan dengan akses penuh ke proyek dan data editor ini: pasang hanya kode yang kamu tulis atau percaya. Plugin tersimpan di browser ini saja; berkas proyek dan impor dari orang lain tidak pernah memasang plugin.'),
    FD('Izinkan plugin', cekIn(umum, x => { setPref('plugin', x); if (x) plugMuatSemua(); else { [...PLUG.termuat].forEach(plugLepas); } segar(); })));
  if (!umum){ p.append(el('p', {class:'note'}, 'Plugin dimatikan. Nyalakan saklar di atas untuk memasang atau memakai plugin.')); return; }
  p.append(el('h3', {}, 'Ekstensi bawaan'), ...PLUG_BAWAAN.map(b => { const r = PLUG.daftar.find(x => x.id === b.id); return el('div', {class:'kv'}, el('div', {style:'font-weight:600'}, b.nama + ' · v' + b.versi), el('div', {class:'note', style:'margin:0'}, b.deskripsi),
    el('div', {style:'margin-top:4px;display:flex;gap:4px'}, r ? el('span', {class:'note', style:'margin:0'}, 'Terpasang') : el('button', {class:'btn sm', onclick:() => { plugPasang({id:b.id, nama:b.nama, versi:b.versi, kode:b.kode, aktif:true, bawaan:true}); plugMuat(PLUG.daftar.find(x => x.id === b.id)); segar(); }}, 'Pasang'))); }));
  p.append(el('h3', {}, 'Plugin saya (' + PLUG.daftar.length + ')'), ...(PLUG.daftar.length ? PLUG.daftar.map(r => el('div', {class:'kv'}, el('div', {style:'display:flex;gap:8px;align-items:center'}, cekIn(!!r.aktif, x => { r.aktif = x; plugSimpanDaftar(); if (x) plugMuat(r); else plugLepas(r.id); segar(); }), el('b', {}, r.nama), el('span', {class:'note', style:'margin:0'}, (r.bawaan ? 'bawaan' : 'kustom') + (r.versi ? ' · v' + r.versi : ''))),
      PLUG.galat[r.id] ? el('div', {style:'color:#c0392b;font-size:12px;margin-top:3px'}, 'Galat: ' + PLUG.galat[r.id]) : '',
      el('div', {style:'display:flex;gap:4px;flex-wrap:wrap;margin-top:4px'}, el('button', {class:'btn sm', onclick:() => plugKode(r)}, 'Lihat/ubah kode'), el('button', {class:'btn sm', onclick:() => simpanBerkas('plugin-' + r.id + '.js', new Blob([r.kode], {type:'text/javascript'}))}, 'Unduh'), el('button', {class:'btn sm', onclick:() => { if (confirm('Hapus plugin “' + r.nama + '”?')){ plugLepas(r.id); PLUG.daftar = PLUG.daftar.filter(x => x !== r); plugSimpanDaftar(); segar(); } }}, '🗑')))) : [el('p', {class:'note'}, 'Belum ada plugin terpasang.')]));
  const nama = el('input', {placeholder:'nama plugin'}), kode = el('textarea', {rows:7, style:'font-family:ui-monospace,Menlo,monospace;font-size:11px', placeholder:'// kode plugin: gunakan objek “studio”\nstudio.panel({judul:\'Halo\', render(box){ box.append(studio.el(\'p\', {}, \'Halo dari plugin\')); }});'});
  p.append(el('h3', {}, 'Tambah plugin sendiri'), FD('Nama', nama), kode, el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => { const k = kode.value.trim(); if (!k) return toast('Kode masih kosong.'); const id = 'k' + Date.now().toString(36); plugPasang({id, nama:nama.value.trim() || 'Plugin tanpa nama', versi:'', kode:k, aktif:true}); plugMuat(PLUG.daftar.find(x => x.id === id)); segar(); }}, 'Pasang dan jalankan'),
      el('button', {class:'btn', onclick:() => $('#fPlug').click()}, 'Ambil dari berkas .js')), el('input', {type:'file', id:'fPlug', accept:'.js,text/javascript', hidden:true, onchange:async e => { const f = e.target.files[0]; e.target.value = ''; if (f){ kode.value = await f.text(); if (!nama.value) nama.value = f.name.replace(/\.js$/, ''); } }}),
    el('p', {class:'note'}, 'Objek studio: panel({judul, render(kotak)}), overlay(fn(c, W, H, t), {pratinjau}), pada(\'proyek\'|\'bingkai\', fn), proyek() (salinan), ubah(fn(P)), lompat(t), putar(), jeda(), waktu(), total(), toast(), simpan/ambil(kunci), el(), baris(label, …), nama(id), tokoh(), bersihkan(fn).'),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { [...PLUG.termuat].forEach(plugLepas); PLUG.daftar.forEach(r => r.aktif = false); plugSimpanDaftar(); segar(); toast('Semua plugin dimatikan.'); }}, 'Matikan semua plugin')));
}
function plugKode(r){ const d = $('#dlg'), ta = el('textarea', {rows:16, style:'width:100%;font-family:ui-monospace,Menlo,monospace;font-size:11px'}, r.kode);
  d.replaceChildren(el('h2', {}, r.nama), el('p', {class:'note'}, 'Perubahan berlaku setelah plugin dimatikan lalu dinyalakan lagi (atau halaman dimuat ulang).'), ta, el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => { r.kode = ta.value; r.bawaan = false; plugSimpanDaftar(); if (PLUG.termuat.has(r.id)){ plugLepas(r.id); plugMuat(r); } d.close(); segar(); }}, 'Simpan'), el('button', {class:'btn', onclick:() => d.close()}, 'Tutup'))); d.showModal(); }
PANDUAN.push(['plugin', 'Plugin dan ekstensi', 'plugin', [
  'Plugin menambah kemampuan editor: panel baru, pemeriksaan proyek, gambar bantu di pratinjau, atau aksi massal.',
  '# Keamanan',
  '- Plugin adalah kode yang berjalan dengan akses penuh ke proyek. Pasang hanya kode yang kamu tulis atau percaya.',
  '- Plugin tersimpan di browser ini, bukan di berkas proyek. Mengimpor proyek orang lain tidak memasang plugin apa pun.',
  '- Saklar “Izinkan plugin” bawaannya mati. Bila plugin membuat editor macet saat dimuat, plugin itu otomatis dimatikan pada pembukaan berikutnya.',
  '# Ekstensi bawaan',
  '- Pemeriksa proyek, Statistik dialog, Garis bantu komposisi, Cari dan ganti teks. Lihat kodenya lewat “Lihat/ubah kode” sebagai contoh.',
  '# Menulis plugin',
  '- Tulis kode di kotak “Tambah plugin sendiri” memakai objek studio (daftar fungsi tampil di bawah kotak itu), atau ambil dari berkas .js.',
  '- Mematikan plugin membuang panel dan gambar bantunya; efek yang dibuat di luar API (misal timer sendiri) bisa baru hilang setelah halaman dimuat ulang. Gunakan studio.bersihkan untuk membereskannya.']]);
