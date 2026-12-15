// ======================= STUDIO ABSEN: penyambung, pintasan, simpan/buka, mulai =======================
const HINT = {orbit:'Seret = putar tampilan · klik kanan seret = geser · roda = zoom · klik tokoh = pilih tokoh', tempat:'Mode Tempatkan: klik tanah/lantai untuk memindahkan tokoh terpilih ke titik itu (pada waktu playhead).', benda:'Mode Taruh benda: klik tanah untuk memindahkan benda terpilih (tab Benda).', ramai:'Mode Titik ramai: klik tanah untuk memilih posisi keramaian (tab Ramai).', jalur:'Mode Jalur: klik tanah/lantai untuk menambah titik jalan. Jalur pertama dibuat dari posisi tokoh sekarang.'};
function segarToolbar(){
  const t = $('#vpt'); t.replaceChildren(...[['orbit', 'Lihat'], ['tempat', 'Tempatkan'], ['jalur', 'Jalur'], ['ramai', 'Titik ramai'], ['benda', 'Taruh benda']].map(([k, l]) => el('button', {class:'btn sm' + (ED.mode === k ? ' on' : ''), onclick:() => { ED.mode = k; segar(); }}, l)),
    el('button', {class:'btn sm', title:'Kembali mengikuti kamera film', style:ED.bebas ? '' : 'display:none', onclick:() => { ED.bebas = false; ED.kotor = true; segar(); }}, '↩ Kamera film'));
  $('#hint').textContent = HINT[ED.mode] + (ED.bebas ? ' · (kamera bebas, tidak mengikuti film)' : ''); }
function segar(){ if (!P) return; segarToolbar(); barTL(); segarPanel(); segarTL(); $('#bUndo').disabled = !ED.undo.length; $('#bRedo').disabled = !ED.redo.length; ED.kotor = true; }

// ---------- simpan & impor proyek ----------
const BAGIAN = [['adegan', 'Adegan & lokasi', ['adegan', 'TOTAL']], ['kamera', 'Kamera', ['SHOTS']], ['dialog', 'Dialog', ['LINES']], ['tokoh', 'Aksi tokoh & keramaian', ['EV', 'RAMAI']], ['kartu', 'Kartu teks', ['CARDS']],
  ['cahaya', 'Cahaya & warna', ['LOOK']], ['cuaca', 'Cuaca', ['CUACA']], ['lensa', 'Efek kamera', ['LENSA']], ['benda', 'Benda adegan', ['BENDA']], ['gerak', 'Pengaturan gerak & pose', ['ANIM', 'POSE']], ['bibir', 'Sinkron bibir bawaan', ['BIBIR']], ['wajah', 'Pengaturan wajah & kedipan', ['WAJAH', 'WAJAHSIMPAN']], ['kurva', 'Kurva animasi', ['KURVA']], ['hd', 'Pengaturan render HD', ['HD']], ['suara', 'Musik & suara', ['TRACKS', 'otomatis', 'MIKS']],
  ['tampilan', 'Teks, watermark, transisi, ekspor', ['SUB', 'WM', 'EKSPOR', 'watermark', 'kredit', 'transAwal', 'transAkhir', 'judul']]];
const OPSI_SIMPAN = {bagian:new Set(BAGIAN.map(b => b[0])), audio:true, tambah:false, nama:''};
const KUNCI_VERSI = 'studio-absen/versi', KUNCI_OTO = 'studio-absen/oto';
function namaBerkas(){ return ((OPSI_SIMPAN.nama || P.judul || 'proyek-absen').replace(/[^\w\-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'proyek-absen'); }
async function kemasProyek(bagian, denganAudio){
  const penuh = !bagian || bagian.size === BAGIAN.length; let Q = P;
  if (!penuh){ Q = {}; BAGIAN.forEach(([k,, ks]) => { if (bagian.has(k)) ks.forEach(f => { if (P[f] !== undefined) Q[f] = P[f]; }); }); }
  const pakai = new Set([...(Q.TRACKS || []).map(t => t.berkas), ...(Q.LINES || []).map(l => l.suara).filter(Boolean)]), audio = {};
  if (denganAudio) for (const k of pakai){ const B = PUSTAKA[k]; if (B && !B.bawaan && B.blob){ const ab = new Uint8Array(await B.blob.arrayBuffer()); let s = ''; for (let i = 0; i < ab.length; i += 0x8000) s += String.fromCharCode.apply(null, ab.subarray(i, i + 0x8000)); audio[k] = {tipe:B.blob.type, b64:btoa(s)}; } }
  return {studio:'absen', v:1, ...(penuh ? {} : {bagian:[...bagian]}), P:Q, audio, waktu:new Date().toISOString()};
}
async function simpanProyek(sebagian){
  const o = await kemasProyek(sebagian ? OPSI_SIMPAN.bagian : null, sebagian ? OPSI_SIMPAN.audio : true), teks = JSON.stringify(o);
  return simpanBerkas(namaBerkas() + (o.bagian ? '-sebagian' : '') + '.json', new Blob([teks], {type:'application/json'})); }
async function muatAudioDari(o){ for (const k in (o.audio || {})){ if (PUSTAKA[k]) continue; const bin = atob(o.audio[k].b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const blob = new Blob([u], {type:o.audio[k].tipe || 'audio/mpeg'}); await daftarkan(k, await blob.arrayBuffer(), {bawaan:false, blob}); IDB.put(k, blob); } }
// mode: 'ganti' (seluruh proyek), 'bagian' (ganti bagian terpilih), 'tambah' (tambahkan bagian terpilih di atas yang sudah ada)
async function terapkanProyek(o, mode){
  const Q = o.P || o; if (!Q || typeof Q !== 'object' || (!o.bagian && !(Q.EV && Q.SHOTS && Q.LINES))) throw new Error('bukan proyek');
  await muatAudioDari(o); dorong();
  if (mode === 'ganti' && !o.bagian){ P = Q; }
  else { const pilih = new Set(o.bagian ? o.bagian.filter(k => OPSI_SIMPAN.bagian.has(k) || mode === 'ganti') : OPSI_SIMPAN.bagian);
    if (mode === 'tambah') pilih.delete('adegan'); let n = 0;
    BAGIAN.forEach(([k,, ks]) => { if (!pilih.has(k)) return; ks.forEach(f => { if (Q[f] === undefined) return; const salin = JSON.parse(JSON.stringify(Q[f]));
      if (mode === 'tambah' && Array.isArray(salin) && Array.isArray(P[f])){ const dasar = nomorBaru(); salin.forEach((q, i) => { if (q && q.n != null) q.n = dasar + i; }); P[f] = P[f].concat(salin); }
      else if (mode === 'tambah' && f === 'otomatis') {} else P[f] = salin; n++; });
      if (mode === 'tambah' && k === 'tokoh'){ P.EV.sort((a, b) => a.t - b.t); } }); if (!n) throw new Error('kosong'); }
  P.TRACKS = P.TRACKS || []; P.kredit = P.kredit || {teks:'ckr.gondang', dur:3}; ED.sel = null; ED.pilihEv = null; ED.t = 0; sinkron(); segar(); }
async function bukaProyek(file, mode){
  try { const o = JSON.parse(await file.text()); await terapkanProyek(o, mode || 'ganti'); toast(o.bagian ? 'Bagian proyek diimpor: ' + o.bagian.length + ' kelompok.' : 'Proyek dibuka.'); }
  catch (e){ toast(e.message === 'kosong' ? 'Tidak ada bagian terpilih yang cocok di file itu.' : 'File itu bukan proyek Studio Absen yang valid.'); } }
function pilihBerkas(mode){ ED.modeImpor = mode; $('#fBuka').click(); }
function daftarVersi(){ try { return JSON.parse(localStorage.getItem(KUNCI_VERSI) || '[]'); } catch (e){ return []; } }
function simpanVersi(nama){ const d = daftarVersi(); d.unshift({nama:nama || 'Versi ' + new Date().toLocaleString('id-ID'), waktu:Date.now(), data:JSON.stringify(P)}); try { localStorage.setItem(KUNCI_VERSI, JSON.stringify(d.slice(0, 12))); toast('Versi tersimpan di browser ini.'); } catch (e){ try { localStorage.setItem(KUNCI_VERSI, JSON.stringify(d.slice(0, 3))); toast('Penyimpanan browser hampir penuh; hanya 3 versi terbaru disimpan. Simpan juga ke berkas.', 5000); } catch (e2){ toast('Penyimpanan browser penuh. Simpan ke berkas saja.', 5000); } } }
function tulisVersi(d){ try { localStorage.setItem(KUNCI_VERSI, JSON.stringify(d)); } catch (e){} }
function otoAktif(){ try { return localStorage.getItem(KUNCI_OTO) !== '0'; } catch (e){ return true; } }
function panelSimpan(p){
  const ukr = Math.round(JSON.stringify(P).length/1024), vs = daftarVersi();
  p.append(el('h3', {}, 'Simpan & impor proyek'), FD('Nama berkas', el('input', {value:OPSI_SIMPAN.nama, placeholder:namaBerkas(), onchange:e => { OPSI_SIMPAN.nama = e.target.value; }})),
    el('p', {class:'note'}, 'Pilih bagian yang ikut disimpan atau diimpor (semua dicentang = seluruh proyek).'),
    el('div', {style:'display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;margin-bottom:6px'}, ...BAGIAN.map(([k, l]) => el('label', {style:'font-size:12px'}, cekIn(OPSI_SIMPAN.bagian.has(k), x => { x ? OPSI_SIMPAN.bagian.add(k) : OPSI_SIMPAN.bagian.delete(k); }), ' ' + l))),
    el('label', {style:'display:block;margin-bottom:6px;font-size:12px'}, cekIn(OPSI_SIMPAN.audio, x => { OPSI_SIMPAN.audio = x; }), ' sertakan audio unggahan (file jadi lebih besar)'),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => { if (!OPSI_SIMPAN.bagian.size) return toast('Centang minimal satu bagian.'); simpanProyek(true); }}, 'Simpan ke berkas'), el('button', {class:'btn', onclick:() => simpanProyek(false)}, 'Simpan semuanya')),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => pilihBerkas('ganti')}, 'Impor: ganti proyek'), el('button', {class:'btn', onclick:() => pilihBerkas('bagian')}, 'Impor: ganti bagian terpilih')),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => pilihBerkas('tambah')}, 'Impor: tambahkan bagian terpilih')),
    el('p', {class:'note'}, '“Ganti bagian” menimpa kelompok yang dicentang dengan isi berkas. “Tambahkan” menambah isi berkas di atas yang sudah ada (cocok untuk menggabungkan adegan dari proyek lain). Semua impor bisa diurungkan dengan Ctrl+Z.'),
    FD('Tempel data', el('textarea', {id:'tmpData', placeholder:'tempel data proyek (JSON) di sini', rows:3})),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:async () => { const t = $('#tmpData').value.trim(); if (!t) return; try { await terapkanProyek(JSON.parse(t), 'ganti'); toast('Data proyek dipakai.'); } catch (e){ toast('Data itu bukan proyek yang valid.'); } }}, 'Pakai data tempelan'), el('button', {class:'btn', onclick:() => { navigator.clipboard?.writeText(JSON.stringify(P)).then(() => toast('Data proyek disalin.'), () => toast('Gagal menyalin. Pakai Simpan ke berkas.')); }}, 'Salin data proyek')),
    el('h3', {}, 'Simpanan di browser'), el('p', {class:'note'}, 'Ukuran proyek ' + ukr + ' KB. ' + (otoAktif() ? 'Perubahan tersimpan otomatis di browser ini' + (ED.simpanAt ? ' (terakhir ' + new Date(ED.simpanAt).toLocaleTimeString('id-ID') + ')' : '') + '.' : 'Simpan otomatis dimatikan.')),
    FD('Simpan otomatis', cekIn(otoAktif(), x => { try { localStorage.setItem(KUNCI_OTO, x ? '1' : '0'); if (x) simpanOtomatis(); } catch (e){} segar(); })),
    FD('Simpan versi', el('div', {class:'row2'}, el('input', {id:'namaVersi', placeholder:'nama versi (opsional)'}), el('button', {class:'btn', onclick:() => { simpanVersi($('#namaVersi').value.trim()); segar(); }}, 'Simpan versi'))),
    ...vs.map((v, i) => el('div', {class:'f', style:'grid-template-columns:1fr auto auto auto;gap:4px'}, el('span', {style:'font-size:12px'}, v.nama + ' · ' + new Date(v.waktu).toLocaleString('id-ID') + ' · ' + Math.round(v.data.length/1024) + ' KB'),
      el('button', {class:'btn sm', onclick:() => { if (confirm('Pulihkan versi “' + v.nama + '”? Proyek sekarang diganti (bisa diurungkan).')) ubah(() => { P = JSON.parse(v.data); P.TRACKS = P.TRACKS || []; ED.sel = null; ED.pilihEv = null; }, true); }}, 'Pulihkan'),
      el('button', {class:'btn sm', onclick:() => { const n = prompt('Nama versi', v.nama); if (n){ vs[i].nama = n; tulisVersi(vs); segar(); } }}, 'Nama'),
      el('button', {class:'btn sm', onclick:() => { vs.splice(i, 1); tulisVersi(vs); segar(); }}, '🗑'))),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { if (confirm('Hapus simpanan otomatis dan semua versi di browser ini? Proyek yang sedang dibuka tidak berubah.')){ try { localStorage.removeItem(KUNCI); localStorage.removeItem(KUNCI_VERSI); } catch (e){} toast('Simpanan browser dihapus.'); segar(); } }}, 'Hapus simpanan browser'))); panelPortLanjut(p);
}

function pasangBar(){
  $('#bAwal').onclick = () => lompat(0); $('#bPutar').onclick = () => ED.play ? jeda() : putar();
  const s = $('#seek'); s.oninput = () => lompat(+s.value); s.onchange = () => s.blur();
  $('#bUndo').onclick = urungkan; $('#bRedo').onclick = ulangi; $('#bSimpan').onclick = () => simpanProyek(false); $('#bBuka').onclick = () => pilihBerkas('ganti');
  $('#fBuka').onchange = e => { if (e.target.files[0]) bukaProyek(e.target.files[0], ED.modeImpor || 'ganti'); ED.modeImpor = 'ganti'; e.target.value = ''; };
  addEventListener('dragover', ev => { if ([...(ev.dataTransfer?.types || [])].includes('Files')) ev.preventDefault(); }); addEventListener('drop', ev => { const f = ev.dataTransfer?.files?.[0]; if (f && /\.json$/i.test(f.name)){ ev.preventDefault(); bukaProyek(f, 'ganti'); } });
  $('#bRekam').onclick = () => { if (ED.rec){ selesaiRekam(); jeda(); } else rekam(); }; $('#bBantu').onclick = bantuan;
  addEventListener('keydown', e => { const tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) && !(tg.type === 'range' && e.key !== ' ')) { if (!(e.ctrlKey || e.metaKey)) return; }
    if (pvKunci(e)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){ e.preventDefault(); e.shiftKey ? ulangi() : urungkan(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y'){ e.preventDefault(); ulangi(); }
    else if (e.key === ' '){ e.preventDefault(); ED.play ? jeda() : putar(); }
    else if (e.key === 'Home'){ lompat(0); }
    else if (e.key === 'ArrowLeft'){ lompat(ED.t - .5); } else if (e.key === 'ArrowRight'){ lompat(ED.t + .5); }
    else if (e.key === ',' && !e.ctrlKey && !e.metaKey){ ujiLangkah(-1/30); } else if (e.key === '.' && !e.ctrlKey && !e.metaKey){ ujiLangkah(1/30); }
    else if (e.key === '?' || e.key === 'F1'){ e.preventDefault(); panduan(); }
    else if (e.key === 'Delete' || e.key === 'Backspace'){ if (ED.sel){ e.preventDefault(); hapusTerpilih(); } } });
}

(async () => {
  try {
    muatAwal(); sinkron(); pasangBar(); pasangHp(); pasangLayout(); siapkanViewport(); pasangSeekTL(); segar(); tick(); terapkanPref(); terapkanTampilan(); plugAwal(); sambutan(); try { if (localStorage.getItem('studio-absen/kunci') === '1') kunciProyek(true); } catch (x){}
    await muatUnggahan(); await muatBawaan();
    window.__studio = {get SEK(){ return SEK; }, ED, people, IDX, PUSTAKA, get FILM(){ return FILM; }, ac, tambahSuara, camera, get P(){ return P; }, setProyek, infoHD, bingkaiHD, audioHD, hdSelesai,  lompat, putar, jeda, segar, pilih, ubah, sinkron, setTampil, toast};
    window.__studioSiap = true;
  } catch (e){ console.error(e); document.body.append(el('pre', {style:'position:fixed;z-index:999;top:0;left:0;background:#fff;color:#c00;padding:10px'}, String(e && e.stack || e))); }
})();
