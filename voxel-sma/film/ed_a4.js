// ======================= STUDIO ABSEN: kolaborasi & berbagi =======================
// Semua fitur online (room, db, user) baru tersambung setelah tombol “Aktifkan kolaborasi” ditekan.
const KOL = {aktif:false, memuat:false, db:null, room:null, user:null, meId:null, bisaClaude:false, peers:[], versi:[], catatan:[], nama:{}, pesan:'', _p:''};
document.addEventListener('focusout', () => setTimeout(() => { if (KOL.tunda) kolSegar(); }, 60));
const KOL_BATAS = 700*1024;
function kolSegar(){ if (ED.tab !== 'kolab') return; const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('#panel').contains(a)){ KOL.tunda = true; return; } KOL.tunda = false; segarPanel(); }
async function kolNama(ids){ if (!KOL.user || !KOL.user.profiles) return; const baru = ids.filter(i => i && !(i in KOL.nama)); if (!baru.length) return; try { const ps = await KOL.user.profiles(baru); baru.forEach(i => { KOL.nama[i] = (ps && ps[i] && ps[i].name) || ''; }); kolSegar(); } catch (e){} }
const kolWho = id => id === KOL.meId ? 'Kamu' : (KOL.nama[id] || 'Rekan');
async function aktifkanKolab(){
  if (KOL.aktif || KOL.memuat) return; KOL.memuat = true; KOL.pesan = 'Menyambung…'; kolSegar();
  const pakai = async n => { try { return await Promise.race([claude.use(n), new Promise(r => setTimeout(() => r(null), 10000))]); } catch (e){ return null; } };
  if (typeof claude === 'undefined' || !claude.use){ KOL.memuat = false; KOL.pesan = 'Kolaborasi online tidak tersedia di tampilan ini. Buka lewat tautan artefak di claude.ai.'; kolSegar(); return; }
  [KOL.user, KOL.room, KOL.db] = await Promise.all([pakai('user'), pakai('room'), pakai('db')]);
  try { KOL.meId = KOL.user && KOL.user.id ? await KOL.user.id() : null; } catch (e){}
  if (KOL.db){
    const sub = (nama, fn) => { try { KOL.db.collection(nama).onSnapshot(s => { fn(s.docs.map(d => ({id:d.id, ...d.data()}))); }, () => { KOL.pesan = 'Tidak bisa membaca data bersama (mungkin perlu masuk akun).'; kolSegar(); }); } catch (e){} };
    sub('versi', l => { KOL.versi = l.sort((a, b) => (b.waktu || 0) - (a.waktu || 0)); kolNama(KOL.versi.map(v => v.oleh)); kolSegar(); });
    sub('catatan', l => { KOL.catatan = l.sort((a, b) => (a.t || 0) - (b.t || 0)); kolNama(KOL.catatan.map(v => v.oleh)); segarTL(); kolSegar(); });
  }
  if (KOL.room){
    try { KOL.room.onPeers(arr => { const a = Array.isArray(arr) ? arr : Object.values(arr || {}); KOL.peers = a.map(p => { const s = (p && (p.state || p.data)) || p || {}; return {id:s.id, t:s.t, tab:s.tab, nama:s.nama, aku:!!(p && (p.self || p.you || p.isSelf)) || (s.id && s.id === KOL.meId)}; }); kolNama(KOL.peers.map(p => p.id)); kolSegar(); }); } catch (e){}
    try { KOL.bisaClaude = (await KOL.room.canSendToClaudeSession?.()) === 'available'; } catch (e){}
    kolPresensi();
  }
  KOL.aktif = !!(KOL.db || KOL.room); KOL.memuat = false;
  KOL.pesan = KOL.aktif ? '' : 'Kolaborasi online tidak tersedia di tampilan ini (belum masuk akun, atau artefak belum dibagikan).'; kolSegar();
}
function kolPresensi(){ if (!KOL.room) return; const s = JSON.stringify([Math.round(ED.t*2), ED.tab, KOL.meId]); if (s === KOL._p) return; KOL._p = s; try { KOL.room.presence({id:KOL.meId, t:Math.round(ED.t*10)/10, tab:ED.tab}); } catch (e){} }
setInterval(() => { if (KOL.aktif) kolPresensi(); }, 1000);
async function kolKirimVersi(nama, catatan, bagian){
  if (!KOL.db) return toast('Ruang bersama belum aktif.'); const o = await kemasProyek(bagian ? OPSI_SIMPAN.bagian : null, false), json = JSON.stringify(o);
  if (json.length > KOL_BATAS) return toast('Proyek terlalu besar untuk dibagikan lewat ruang bersama (' + Math.round(json.length/1024) + ' KB). Pakai “Simpan ke berkas”.', 6000);
  try { await KOL.db.doc('versi/v' + Date.now().toString(36)).set({oleh:KOL.meId, waktu:Date.now(), nama:nama || 'Versi tanpa nama', catatan:catatan || '', ukuran:json.length, sebagian:!!o.bagian, json}); toast('Versi dibagikan ke ruang bersama.'); }
  catch (e){ toast('Gagal membagikan: ' + (e && e.code === 'permission-denied' ? 'perananmu belum boleh menulis (perlu Kontributor ke atas).' : (e && e.message) || 'error'), 6000); }
}
async function kolAmbil(v, mode){ try { await terapkanProyek(JSON.parse(v.json), mode); toast('Versi “' + v.nama + '” dipakai. Bisa diurungkan dengan Ctrl+Z.'); } catch (e){ toast(e && e.message === 'kosong' ? 'Tidak ada bagian terpilih yang cocok.' : 'Versi itu tidak bisa dibuka.'); } }
async function kolHapus(path){ try { await KOL.db.doc(path).delete(); } catch (e){ toast('Tidak bisa menghapus (hanya penulisnya atau Editor).'); } }
async function kolCatat(t, teks){ if (!teks.trim()) return; try { await KOL.db.doc('catatan/c' + Date.now().toString(36)).set({oleh:KOL.meId, waktu:Date.now(), t:Math.round(t*10)/10, teks:teks.trim().slice(0, 500), selesai:false}); } catch (e){ toast('Gagal menyimpan catatan: ' + (e && e.message || 'error')); } setTimeout(() => { KOL.tunda = false; if (ED.tab === 'kolab') segarPanel(); }, 80); }
function kolRingkasan(){ const n = a => (a || []).length; return ['Proyek: ' + (P.judul || 'Absen') + ' (Studio Absen)', 'Durasi: ' + fmt(P.TOTAL), 'Adegan: ' + n(P.adegan) + ' · Kamera: ' + n(P.SHOTS) + ' · Dialog: ' + n(P.LINES) + ' · Aksi tokoh: ' + n(P.EV) + ' · Kartu: ' + n(P.CARDS),
  'Cahaya: ' + n(P.LOOK) + ' · Cuaca: ' + n(P.CUACA) + ' · Efek kamera: ' + n(P.LENSA) + ' · Benda: ' + n(P.BENDA) + ' · Musik/efek: ' + n(P.TRACKS), 'Ekspor: ' + (() => { const E = ek(), s = ukuranEkspor(E); return s.W + '×' + s.H + ' ' + E.fps + ' fps'; })()].join('\n'); }
function kunciProyek(x){ ED.kunci = !!x; document.getElementById('ed').classList.toggle('kunci', ED.kunci); try { localStorage.setItem('studio-absen/kunci', x ? '1' : '0'); } catch (e){} segar(); }
function panelKolab(p){
  const L = (t, ...k) => FD(t, ...k), fT = t => fmt(Math.max(0, t || 0)), tgl = s => s ? new Date(s).toLocaleString('id-ID', {dateStyle:'short', timeStyle:'short'}) : '';
  p.append(el('h3', {}, 'Berbagi dan kolaborasi'), el('p', {class:'note'}, 'Siapa yang boleh membuka atau mengedit artefak ini diatur lewat tombol Bagikan di claude.ai (peran Pelihat tidak bisa menulis, Kontributor ke atas bisa membagikan versi dan catatan). Di sini kamu mengatur apa yang dibagikan.'));
  p.append(el('h3', {}, 'Berbagi tanpa akun'), el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => simpanProyek(false)}, 'Unduh paket proyek'), el('button', {class:'btn', onclick:() => { navigator.clipboard?.writeText(kolRingkasan()).then(() => toast('Ringkasan disalin.'), () => toast('Gagal menyalin.')); }}, 'Salin ringkasan')),
    el('p', {class:'note'}, 'Paket proyek (.json) bisa dikirim lewat pesan atau surel; penerima memakai “Impor” di tab Proyek (atau menyeret berkas ke jendela editor).'),
    L('Mode baca (kunci)', cekIn(!!ED.kunci, x => kunciProyek(x))), el('p', {class:'note'}, 'Menonaktifkan semua perubahan agar proyek aman saat ditinjau atau dipresentasikan. Putar, lompat waktu, dan rekam tetap bisa.'));
  p.append(el('h3', {}, 'Kolaborasi online'));
  if (!KOL.aktif){ p.append(el('p', {class:'note'}, KOL.pesan || 'Aktifkan untuk melihat siapa yang sedang membuka editor, membagikan versi proyek ke rekan, dan menulis catatan pada waktu tertentu. Tombol ini meminta izin akses data bersama.'),
      el('button', {class:'btn pr', disabled:KOL.memuat, onclick:() => aktifkanKolab()}, KOL.memuat ? 'Menyambung…' : 'Aktifkan kolaborasi')); return; }
  if (KOL.room){ const lain = KOL.peers; p.append(el('h3', {}, 'Sedang membuka (' + (lain.length || 1) + ')'), ...(lain.length ? lain : [{id:KOL.meId, aku:true, t:ED.t, tab:ED.tab}]).map(q => el('div', {class:'f', style:'grid-template-columns:1fr auto;gap:6px'}, el('span', {}, (q.aku ? 'Kamu' : kolWho(q.id)) + (q.t != null ? ' · di ' + fT(q.t) : '') + (q.tab ? ' · tab ' + q.tab : '')), q.aku || q.t == null ? el('span') : el('button', {class:'btn sm', onclick:() => lompat(q.t)}, 'Ke sana')))); }
  if (KOL.db){
    const nama = el('input', {placeholder:'nama versi (misal: kamera adegan 2 selesai)'}), cat = el('input', {placeholder:'catatan untuk rekan (opsional)'}), sebagian = el('select', {}, el('option', {value:'0'}, 'Seluruh proyek'), el('option', {value:'1'}, 'Hanya bagian terpilih (centang di tab Proyek)'));
    p.append(el('h3', {}, 'Versi bersama'), L('Nama', nama), L('Catatan', cat), L('Isi', sebagian), el('button', {class:'btn pr', onclick:async () => { await kolKirimVersi(nama.value.trim(), cat.value.trim(), sebagian.value === '1'); nama.value = ''; cat.value = ''; }}, 'Bagikan versi ini'),
      el('p', {class:'note'}, 'Audio unggahan tidak ikut (terlalu besar); bagikan berkasnya terpisah. Versi lama tidak tertimpa: tiap bagikan membuat versi baru.'),
      ...(KOL.versi.length ? KOL.versi.map(v => el('div', {class:'kv'}, el('div', {style:'font-weight:600'}, v.nama + (v.sebagian ? ' (sebagian)' : '')), el('div', {class:'note', style:'margin:0'}, kolWho(v.oleh) + ' · ' + tgl(v.waktu) + ' · ' + Math.round((v.ukuran || 0)/1024) + ' KB' + (v.catatan ? ' · ' + v.catatan : '')),
        el('div', {style:'display:flex;gap:4px;flex-wrap:wrap;margin-top:4px'}, el('button', {class:'btn sm', onclick:() => { if (confirm('Ganti proyek sekarang dengan versi ini? (bisa diurungkan)')) kolAmbil(v, 'ganti'); }}, 'Pakai'), el('button', {class:'btn sm', onclick:() => kolAmbil(v, 'bagian')}, 'Ganti bagian terpilih'), el('button', {class:'btn sm', onclick:() => kolAmbil(v, 'tambah')}, 'Tambahkan'),
          el('button', {class:'btn sm', onclick:() => simpanBerkas('versi-' + v.id + '.json', new Blob([v.json], {type:'application/json'}))}, 'Unduh'), el('button', {class:'btn sm', onclick:() => { if (confirm('Hapus versi ini dari ruang bersama?')) kolHapus('versi/' + v.id); }}, '🗑')))) : [el('p', {class:'note'}, 'Belum ada versi yang dibagikan.')]));
    const teks = el('input', {placeholder:'catatan pada ' + fT(ED.t) + '…', onkeydown:e => { if (e.key === 'Enter'){ kolCatat(ED.t, teks.value); teks.value = ''; } }});
    p.append(el('h3', {}, 'Catatan di timeline'), L('Di playhead', el('div', {class:'row2'}, teks, el('button', {class:'btn', onclick:() => { kolCatat(ED.t, teks.value); teks.value = ''; }}, 'Tambah'))),
      ...(KOL.catatan.length ? KOL.catatan.map(c => el('div', {class:'kv' + (c.selesai ? ' ok' : '')}, el('div', {}, el('b', {}, fT(c.t) + ' '), c.teks), el('div', {class:'note', style:'margin:0'}, kolWho(c.oleh) + ' · ' + tgl(c.waktu)),
        el('div', {style:'display:flex;gap:4px;margin-top:3px'}, el('button', {class:'btn sm', onclick:() => lompat(c.t)}, 'Ke sana'), el('button', {class:'btn sm', onclick:async () => { try { await KOL.db.doc('catatan/' + c.id).update({selesai:!c.selesai}); } catch (e){ toast('Tidak bisa mengubah catatan.'); } }}, c.selesai ? 'Buka lagi' : 'Selesai'), el('button', {class:'btn sm', onclick:() => kolHapus('catatan/' + c.id)}, '🗑')))) : [el('p', {class:'note'}, 'Belum ada catatan.')]),
      KOL.catatan.length ? el('button', {class:'btn', onclick:() => simpanBerkas('catatan-absen.txt', new Blob([KOL.catatan.map(c => fT(c.t) + '  ' + (c.selesai ? '[selesai] ' : '') + c.teks + ' (' + kolWho(c.oleh) + ')').join('\n')], {type:'text/plain'}))}, 'Unduh catatan (.txt)') : '');
  }
  if (KOL.room){ p.append(el('h3', {}, 'Kirim ke Claude'), el('p', {class:'note'}, 'Menyiapkan proyek ini di percakapan Claude-mu supaya bisa dirender HD atau diperiksa.'),
    KOL.bisaClaude ? el('button', {class:'btn', onclick:() => { try { KOL.room.sendToClaudeSession({jenis:'proyek-studio-absen', permintaan:'Render HD proyek ini dan periksa kesalahannya.', ringkasan:kolRingkasan(), proyek:JSON.stringify(P)}); toast('Proyek disiapkan untuk Claude.'); } catch (e){ toast('Tidak bisa mengirim ke Claude.'); } }}, 'Kirim proyek ke Claude') : el('p', {class:'note'}, 'Belum tersedia di sesi ini.')); }
}
PANDUAN.push(['kolab', 'Berbagi dan kolaborasi', 'kolab', [
  'Tab Kolaborasi punya dua bagian: berbagi tanpa akun dan kolaborasi online.',
  '# Berbagi tanpa akun',
  '- Unduh paket proyek (.json) dan kirim ke rekan; mereka mengimpornya di tab Proyek.',
  '- Salin ringkasan untuk dikirim lewat pesan.',
  '- Mode baca mengunci semua perubahan saat proyek ditinjau.',
  '# Kolaborasi online (perlu tautan artefak dan akun)',
  '- Tekan “Aktifkan kolaborasi”. Kamu akan melihat siapa yang sedang membuka editor dan di waktu berapa mereka berada.',
  '- “Bagikan versi ini” menyimpan salinan proyek di ruang bersama. Rekan memakai “Pakai”, “Ganti bagian terpilih”, atau “Tambahkan”. Tidak ada penggabungan otomatis: kamu yang memilih versi mana dipakai.',
  '- Catatan di timeline menandai waktu tertentu (baris Catatan di timeline) dan bisa ditandai selesai.',
  '- Siapa yang boleh menulis bergantung pada peran di tombol Bagikan claude.ai: Pelihat hanya melihat.',
  'Karena tidak ada penggabungan otomatis, sepakati siapa yang mengedit bagian mana, dan bagikan versi secara berkala.']]);
