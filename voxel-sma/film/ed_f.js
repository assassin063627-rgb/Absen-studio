// ---------- ekspor & impor lanjutan (manual) ----------
const PL = {fmt:'json-rapi', dari:'', sampai:'', imp:null, mode:'ganti', geser:0, tanpaAudio:false, naskah:''};
const PL_FORMAT = [['json-rapi', 'Proyek JSON (rapi, mudah dibaca)', '.json'], ['json-padat', 'Proyek JSON (padat, file kecil)', '.json'], ['gz', 'Proyek JSON terkompres (.json.gz)', '.json.gz'], ['zip', 'Paket ZIP (proyek + audio terpisah + naskah)', '.zip'],
  ['txt', 'Naskah dialog (teks)', '.txt'], ['srt', 'Subtitle SRT', '.srt'], ['vtt', 'Subtitle WebVTT', '.vtt'], ['csv', 'Daftar dialog & kamera (CSV)', '.csv'], ['cadangan', 'Cadangan semua versi di browser', '.json']];
const plNum = (s, d) => { const x = parseFloat(String(s).replace(',', '.')); return isFinite(x) ? x : d; };
const plJam = (t, koma) => { t = Math.max(0, t); const h = Math.floor(t/3600), m = Math.floor(t/60) % 60, s = Math.floor(t) % 60, ms = Math.round((t - Math.floor(t))*1000), p = (n, w) => String(n).padStart(w || 2, '0'); return p(h) + ':' + p(m) + ':' + p(s) + (koma ? ',' : '.') + p(ms === 1000 ? 999 : ms, 3); };
function plRentang(){ const a = Math.max(0, plNum(PL.dari, 0)), b = PL.sampai === '' ? P.TOTAL : plNum(PL.sampai, P.TOTAL); return [a, Math.max(a + .1, b)]; }
function plDialog(){ const r = plRentang(); return P.LINES.map(l => { const F = FILM.LINES.find(x => x.n === l.n && x.id === l.id && x.t0 === l.t0) || {t1:l.t0 + (l.dur || 1.5)}; return {id:l.id, nama:nm(l.id), teks:bersihTeks(l.teks), t0:l.t0, t1:Math.max(l.t0 + .3, F.t1)}; })
  .filter(d => d.t1 > r[0] && d.t0 < r[1]).sort((a, b) => a.t0 - b.t0); }
const plCsv = v => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function plTeks(f){ const D = plDialog(), r = plRentang(), g = f === 'srt' || f === 'vtt' ? r[0] : 0;
  if (f === 'txt') return (P.judul ? P.judul + '\n\n' : '') + D.map(d => d.nama + ': ' + d.teks).join('\n') + '\n';
  if (f === 'srt') return D.map((d, i) => (i + 1) + '\n' + plJam(d.t0 - g, true) + ' --> ' + plJam(d.t1 - g, true) + '\n' + d.nama + ': ' + d.teks + '\n').join('\n');
  if (f === 'vtt') return 'WEBVTT\n\n' + D.map(d => plJam(d.t0 - g) + ' --> ' + plJam(d.t1 - g) + '\n' + d.nama + ': ' + d.teks + '\n').join('\n');
  const baris = [];
  P.adegan.forEach(a => baris.push(['adegan', a.t0, a.t1, '', a.nama || a.id])); P.SHOTS.forEach(s => baris.push(['kamera', s.t0, s.t1, s.cam && typeof s.cam.a[0] === 'string' ? nm(s.cam.a[0]) : '', kamLabel(s)]));
  D.forEach(d => baris.push(['dialog', +d.t0.toFixed(2), +d.t1.toFixed(2), d.nama, d.teks])); P.CARDS.forEach(c => baris.push(['kartu', c.t0, c.t1, '', c.teks]));
  P.TRACKS.forEach(T => baris.push([T.jenis === 'sfx' ? 'efek' : 'musik', T.t, T.t + panjangTrek(T), '', T.nama || T.berkas])); (P.KURVA || []).forEach(K => baris.push(['kurva', K.keys[0].t, K.keys[K.keys.length - 1].t, kurvaTargetNama(K.target), kurvaPropInfo(K)[1]]));
  baris.sort((a, b) => a[1] - b[1]);
  return '﻿' + [['jenis', 'mulai', 'selesai', 'tokoh', 'isi'], ...baris].map(b => b.map(plCsv).join(',')).join('\n') + '\n'; }
async function plGzip(data, arah){ const cs = new (arah === 'ke' ? CompressionStream : DecompressionStream)('gzip'), w = cs.writable.getWriter(); w.write(data); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
async function plEkspor(){ const f = PL.fmt, ext = PL_FORMAT.find(x => x[0] === f)[2], dasar = namaBerkas(); let blob, nama = dasar + ext;
  try {
    if (f.startsWith('json') || f === 'gz'){ if (!OPSI_SIMPAN.bagian.size) return toast('Centang minimal satu bagian di atas.'); const o = await kemasProyek(OPSI_SIMPAN.bagian.size === BAGIAN.length ? null : OPSI_SIMPAN.bagian, OPSI_SIMPAN.audio), t = f === 'json-rapi' ? JSON.stringify(o, null, 1) : JSON.stringify(o);
      blob = f === 'gz' ? new Blob([await plGzip(new TextEncoder().encode(t), 'ke')], {type:'application/gzip'}) : new Blob([t], {type:'application/json'}); if (o.bagian) nama = dasar + '-sebagian' + ext; }
    else if (f === 'zip'){ if (!OPSI_SIMPAN.bagian.size) return toast('Centang minimal satu bagian di atas.'); const o = await kemasProyek(OPSI_SIMPAN.bagian.size === BAGIAN.length ? null : OPSI_SIMPAN.bagian, false), enc = new TextEncoder(), berkas = [{nama:'proyek.json', data:enc.encode(JSON.stringify(o, null, 1))}, {nama:'naskah.txt', data:enc.encode(plTeks('txt'))}, {nama:'subtitle.srt', data:enc.encode(plTeks('srt'))}];
      if (OPSI_SIMPAN.audio){ const pakai = new Set([...(o.P.TRACKS || []).map(t => t.berkas), ...(o.P.LINES || []).map(l => l.suara).filter(Boolean)]); for (const k of pakai){ const B = PUSTAKA[k]; if (B && !B.bawaan && B.blob) berkas.push({nama:'audio/' + k.replace(/[\\/:]/g, '_'), data:new Uint8Array(await B.blob.arrayBuffer())}); } }
      blob = buatZip(berkas); }
    else if (f === 'cadangan'){ const v = daftarVersi(); if (!v.length) return toast('Belum ada versi tersimpan di browser ini.'); blob = new Blob([JSON.stringify({studio:'absen-cadangan', v:1, versi:v, waktu:new Date().toISOString()})], {type:'application/json'}); nama = dasar + '-cadangan-versi.json'; }
    else { if (f !== 'csv' && !plDialog().length) return toast('Tidak ada dialog di rentang waktu itu.'); blob = new Blob([plTeks(f)], {type:'text/plain;charset=utf-8'}); }
  } catch (e){ return toast('Ekspor gagal: ' + (e.message || e)); }
  await simpanBerkas(nama, blob); }
async function plBukaZip(u){ const dv = new DataView(u.buffer, u.byteOffset, u.byteLength); let e = u.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('ZIP rusak'); const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const dec = new TextDecoder(), isi = {};
  for (let i = 0; i < n; i++){ if (dv.getUint32(p, true) !== 0x02014b50) break; const met = dv.getUint16(p + 10, true), uk = dv.getUint32(p + 20, true), pn = dv.getUint16(p + 28, true), pe = dv.getUint16(p + 30, true), pk = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true), nama = dec.decode(u.subarray(p + 46, p + 46 + pn));
    const ln = dv.getUint16(lo + 26, true), le = dv.getUint16(lo + 28, true), mulai = lo + 30 + ln + le, mentah = u.subarray(mulai, mulai + uk); let data = mentah;
    if (met === 8){ const cs = new DecompressionStream('deflate-raw'), w = cs.writable.getWriter(); w.write(mentah); w.close(); data = new Uint8Array(await new Response(cs.readable).arrayBuffer()); } else if (met !== 0) throw new Error('ZIP memakai kompresi yang tidak didukung');
    if (nama && !nama.endsWith('/')) isi[nama] = data; p += 46 + pn + pe + pk; } return isi; }
async function plBaca(file){ const u = new Uint8Array(await file.arrayBuffer()), dec = new TextDecoder(), r = {nama:file.name, ukuran:file.size, jenis:'', o:null, cadangan:null, naskah:null, peringatan:[]};
  if (u[0] === 0x1f && u[1] === 0x8b){ r.o = JSON.parse(dec.decode(await plGzip(u, 'dari'))); r.jenis = 'JSON terkompres'; }
  else if (u[0] === 0x50 && u[1] === 0x4b){ const z = await plBukaZip(u), kp = Object.keys(z).find(k => /(^|\/)proyek\.json$/.test(k)); if (!kp) throw new Error('ZIP tidak berisi proyek.json'); r.o = JSON.parse(dec.decode(z[kp])); r.jenis = 'Paket ZIP'; r.o.audio = r.o.audio || {};
    for (const k of Object.keys(z)){ if (!/(^|\/)audio\//.test(k)) continue; const id = k.replace(/^.*?audio\//, ''); let bin = ''; for (let i = 0; i < z[k].length; i += 0x8000) bin += String.fromCharCode.apply(null, z[k].subarray(i, i + 0x8000)); r.o.audio[id] = {tipe:/\.wav$/i.test(id) ? 'audio/wav' : /\.ogg$/i.test(id) ? 'audio/ogg' : 'audio/mpeg', b64:btoa(bin)}; } }
  else { const t = dec.decode(u).replace(/^﻿/, ''); if (/^\s*[\[{]/.test(t)){ r.o = JSON.parse(t); r.jenis = 'JSON'; } else { r.naskah = t; r.jenis = /\.(srt|vtt)$/i.test(file.name) ? 'Subtitle' : 'Naskah teks'; } }
  if (r.o && r.o.studio === 'absen-cadangan'){ r.cadangan = r.o.versi || []; r.jenis = 'Cadangan versi'; r.o = null; }
  if (r.o){ const Q = r.o.P || r.o; if (!r.o.bagian && !(Q.EV && Q.SHOTS && Q.LINES)) throw new Error('bukan proyek'); r.Q = Q; plPeriksa(r); }
  return r; }
function plPeriksa(r){ const Q = r.Q, w = r.peringatan, tot = Q.TOTAL || P.TOTAL; if (!r.o.v) w.push('Berkas tidak mencantumkan versi format.'); else if (r.o.v > 1) w.push('Format versi ' + r.o.v + ' lebih baru dari editor ini; sebagian data mungkin diabaikan.');
  (Q.SHOTS || []).forEach((s, i) => { if (s.t1 > tot + .5) w.push('Kamera ' + (i + 1) + ' melewati durasi total.'); if (s.t1 <= s.t0) w.push('Kamera ' + (i + 1) + ' berdurasi nol.'); });
  const ada = new Set([...Object.keys(PUSTAKA), ...Object.keys(r.o.audio || {})]); const hilang = [...new Set([...(Q.TRACKS || []).map(t => t.berkas), ...(Q.LINES || []).map(l => l.suara).filter(Boolean)])].filter(k => !ada.has(k)); if (hilang.length) w.push(hilang.length + ' berkas audio dirujuk tetapi tidak ada: ' + hilang.slice(0, 4).join(', ') + (hilang.length > 4 ? '…' : '') + '.');
  const asing = [...new Set([...(Q.LINES || []).map(l => l.id), ...(Q.EV || []).map(e => e.id)])].filter(id => id && IDX[id] === undefined); if (asing.length) w.push('Tokoh tidak dikenal: ' + asing.slice(0, 5).join(', ') + '.'); }
function plRingkas(r){ const Q = r.Q, n = k => (Q[k] || []).length, a = Object.keys(r.o.audio || {}), uk = a.reduce((s, k) => s + (r.o.audio[k].b64 || '').length*.75, 0);
  return [['Jenis', r.jenis + ' · ' + Math.round(r.ukuran/1024) + ' KB'], ['Disimpan', r.o.waktu ? new Date(r.o.waktu).toLocaleString('id-ID') : '—'], ['Cakupan', r.o.bagian ? 'Sebagian: ' + r.o.bagian.join(', ') : 'Seluruh proyek'],
    ['Isi', ['adegan ' + n('adegan'), 'kamera ' + n('SHOTS'), 'dialog ' + n('LINES'), 'aksi ' + n('EV'), 'kartu ' + n('CARDS'), 'musik/efek ' + n('TRACKS'), 'kurva ' + n('KURVA'), 'pose ' + n('POSE')].join(' · ')], ['Durasi', Q.TOTAL ? fmt(Q.TOTAL) : '—'], ['Audio terbawa', a.length ? a.length + ' berkas · ' + Math.round(uk/1024) + ' KB' : 'tidak ada']]; }
const PL_UJUNG = {SHOTS:['t0', 't1'], LINES:['t0'], EV:['t'], CARDS:['t0', 't1'], LOOK:['t'], CUACA:['t'], LENSA:['t'], BENDA:['t0', 't1'], TRACKS:['t']};
function plGeser(Q, d){ if (!d) return; Object.keys(PL_UJUNG).forEach(k => (Q[k] || []).forEach(x => PL_UJUNG[k].forEach(f => { if (typeof x[f] === 'number') x[f] = r3(x[f] + d); }))); (Q.KURVA || []).forEach(K => (K.keys || []).forEach(q => { q.t = r3(q.t + d); })); }
async function plTerapkan(){ const r = PL.imp; if (!r || !r.o) return; const o = JSON.parse(JSON.stringify(r.o)); if (PL.tanpaAudio) o.audio = {}; try {
    if (PL.mode === 'tambah') plGeser(o.P || o, PL.geser); await terapkanProyek(o, PL.mode); if (PL.mode === 'ganti' && !o.bagian) lengkapiProyek(); PL.imp = null; segar(); toast('Impor selesai (' + ({ganti:'proyek diganti', bagian:'bagian diganti', tambah:'bagian ditambahkan'})[PL.mode] + '). Ctrl+Z untuk mengurungkan.'); }
  catch (e){ toast(e.message === 'kosong' ? 'Tidak ada bagian terpilih yang cocok di berkas itu.' : 'Impor gagal: ' + (e.message || e)); } }
function plUraiNaskah(t){ const nama = new Map(CHARS.map(c => [String(c.name || c.id).toLowerCase(), c.id])), hasil = [], tj = s => { const m = s.trim().match(/^(?:(\d+):)?(\d+):(\d+)[.,](\d+)$/); return m ? (+m[1] || 0)*3600 + +m[2]*60 + +m[3] + +('0.' + m[4]) : null; };
  const pakaiId = s => { const m = s.match(/^([^:]{1,24}):\s*(.+)$/); if (m){ const k = m[1].trim(), id = nama.get(k.toLowerCase()) || (IDX[k] !== undefined ? k : null); if (id) return [id, m[2].trim()]; } return [null, s.trim()]; };
  t = t.replace(/\r/g, '').replace(/^WEBVTT[^\n]*\n/, '');
  if (/-->/.test(t)){ t.split(/\n{2,}/).forEach(b => { const b2 = b.split('\n').filter(Boolean), i = b2.findIndex(x => /-->/.test(x)); if (i < 0) return; const [a, c] = b2[i].split('-->').map(x => tj(x.trim().split(/\s/)[0])); if (a == null || c == null) return; const [id, teks] = pakaiId(b2.slice(i + 1).join(' ')); if (teks) hasil.push({id, teks, t0:a, dur:Math.max(.5, c - a)}); }); }
  else t.split('\n').map(s => s.trim()).filter(Boolean).forEach(s => { const [id, teks] = pakaiId(s); if (teks) hasil.push({id, teks, t0:null, dur:Math.max(1.2, Math.min(8, teks.length/14))}); });
  return hasil; }
function plTambahNaskah(t, dasarT){ const H = plUraiNaskah(t); if (!H.length) return toast('Tidak ada baris dialog yang terbaca. Format: “Nama: kalimat” per baris, atau SRT/VTT.');
  ubah(() => { let cur = dasarT; H.forEach(h => { const t0 = h.t0 != null ? r3(dasarT + h.t0) : r3(cur); P.LINES.push({n:nomorBaru(), id:h.id || ED.tokoh, teks:h.teks, t0, dur:r3(h.dur), suara:null, off:0, lanjut:false, ex:'tenang'}); cur = t0 + h.dur + .3; }); P.TOTAL = Math.max(P.TOTAL || 0, r3(cur)); ED.tab = 'dialog'; }, true);
  toast(H.length + ' dialog ditambahkan mulai ' + fmt(dasarT) + '.'); }
async function plPilihBerkas(f){ try { const r = await plBaca(f);
    if (r.cadangan){ const d = daftarVersi(), ada = new Set(d.map(v => v.waktu)); const baru = r.cadangan.filter(v => v && v.data && !ada.has(v.waktu)); tulisVersi([...d, ...baru].sort((a, b) => b.waktu - a.waktu).slice(0, 12)); segar(); return toast(baru.length + ' versi dari cadangan ditambahkan.'); }
    if (r.naskah != null){ PL.naskah = r.naskah; PL.imp = null; segar(); return toast('Berkas terbaca. Periksa isinya di kotak naskah lalu tekan Tambahkan.'); }
    PL.imp = r; PL.mode = r.o.bagian ? 'bagian' : 'ganti'; segar(); } catch (e){ toast(e.message === 'bukan proyek' ? 'Berkas itu bukan proyek Studio Absen.' : 'Berkas tidak bisa dibaca: ' + (e.message || e)); } }
function panelPortLanjut(p){ const r = PL.imp, W = plRentang(), srtvtt = ['srt', 'vtt'].includes(PL.fmt), rentang = ['txt', 'srt', 'vtt'].includes(PL.fmt), jsonLike = ['json-rapi', 'json-padat', 'gz', 'zip'].includes(PL.fmt);
  p.append(el('h3', {}, 'Ekspor lanjutan'), el('p', {class:'note'}, 'Pilih format. Untuk format proyek, bagian dan opsi audio di atas ikut berlaku. Untuk teks dan subtitle, atur rentang waktunya.'),
    FD('Format', pilihIn(PL_FORMAT.map(x => [x[0], x[1]]), PL.fmt, x => { PL.fmt = x; segarPanel(); })),
    rentang ? FD('Dari (dtk)', numIn(PL.dari === '' ? null : plNum(PL.dari, 0), x => { PL.dari = x == null ? '' : String(x); }, {step:1, min:0})) : null,
    rentang ? FD('Sampai (dtk)', numIn(PL.sampai === '' ? null : plNum(PL.sampai, 0), x => { PL.sampai = x == null ? '' : String(x); }, {step:1, min:0})) : null,
    srtvtt ? el('p', {class:'note'}, 'Waktu subtitle dihitung dari titik “Dari”, jadi cocok untuk potongan video yang dimulai di sana. Rentang sekarang: ' + fmt(W[0]) + ' sampai ' + fmt(W[1]) + '.') : null,
    jsonLike ? el('p', {class:'note'}, PL.fmt === 'zip' ? 'ZIP berisi proyek.json, naskah.txt, subtitle.srt, dan audio unggahan sebagai berkas terpisah (bila “sertakan audio” dicentang).' : PL.fmt === 'gz' ? 'Kompresi gzip biasanya sangat mengecilkan berkas proyek berisi audio.' : 'JSON rapi mudah dibandingkan dan diedit di editor teks; JSON padat lebih kecil.') : null,
    PL.fmt === 'cadangan' ? el('p', {class:'note'}, 'Mengekspor semua versi yang disimpan di browser ini (' + daftarVersi().length + ' versi).') : null,
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:plEkspor}, 'Ekspor sekarang')),
    el('h3', {}, 'Impor lanjutan (dengan pratinjau)'), el('p', {class:'note'}, 'Menerima .json, .json.gz, .zip, cadangan versi, .txt, .srt, dan .vtt. Proyek diperiksa dulu sebelum diterapkan.'),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => $('#fPL').click()}, 'Pilih berkas untuk diperiksa…'), el('input', {type:'file', id:'fPL', hidden:true, accept:'.json,.gz,.zip,.txt,.srt,.vtt', onchange:e => { if (e.target.files[0]) plPilihBerkas(e.target.files[0]); e.target.value = ''; }})));
  if (r && r.o){
    p.append(el('div', {class:'lst', style:'display:block;padding:6px 8px'}, el('b', {style:'font-size:12px'}, r.nama), ...plRingkas(r).map(([a, b]) => el('div', {style:'font-size:12px;display:grid;grid-template-columns:92px 1fr;gap:6px;padding:1px 0'}, el('span', {style:'opacity:.65'}, a), el('span', {}, b)))),
      r.peringatan.length ? el('div', {class:'note', style:'color:#b45309'}, ...r.peringatan.map(x => el('div', {}, '⚠ ' + x))) : el('div', {class:'note'}, '✓ Tidak ada masalah terdeteksi.'),
      FD('Cara impor', pilihIn([['ganti', 'Ganti seluruh proyek'], ['bagian', 'Ganti bagian yang dicentang'], ['tambah', 'Tambahkan bagian yang dicentang']], PL.mode, x => { PL.mode = x; segarPanel(); })),
      PL.mode !== 'ganti' || r.o.bagian ? el('div', {style:'display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;margin-bottom:6px'}, ...BAGIAN.filter(b => !r.o.bagian || r.o.bagian.includes(b[0])).map(([k, l]) => el('label', {style:'font-size:12px'}, cekIn(OPSI_SIMPAN.bagian.has(k), x => { x ? OPSI_SIMPAN.bagian.add(k) : OPSI_SIMPAN.bagian.delete(k); }), ' ' + l))) : null,
      PL.mode === 'tambah' ? FD('Geser waktu (dtk)', numIn(PL.geser, x => { PL.geser = x ?? 0; }, {step:1})) : null,
      PL.mode === 'tambah' ? el('p', {class:'note'}, 'Isi berkas digeser sebanyak ini sebelum ditambahkan, misalnya ' + r3(P.TOTAL) + ' agar menyambung di akhir film ini.') : null,
      FD('Lewati audio', cekIn(PL.tanpaAudio, x => { PL.tanpaAudio = x; })),
      el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:plTerapkan}, 'Terapkan impor'), el('button', {class:'btn', onclick:() => { PL.imp = null; segarPanel(); }}, 'Batal')));
  }
  p.append(el('h3', {}, 'Naskah → dialog'), el('p', {class:'note'}, 'Satu baris per dialog, format “Nama: kalimat”. Subtitle SRT/VTT juga bisa ditempel; waktunya dipakai apa adanya. Baris tanpa nama memakai tokoh yang sedang dipilih (' + nm(ED.tokoh) + ').'),
    el('textarea', {id:'tmpNaskah', rows:4, placeholder:'Arief: Assalamualaikum, Pak.\nPak Bombom: Waalaikumsalam.', style:'width:100%', oninput:e => { PL.naskah = e.target.value; }}, PL.naskah),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { if (PL.naskah.trim()) plTambahNaskah(PL.naskah, Math.max(0, r3(ED.t))); }}, 'Tambahkan di playhead'), el('button', {class:'btn', onclick:() => { if (PL.naskah.trim()) plTambahNaskah(PL.naskah, r3(Math.max(0, ...FILM.LINES.map(l => l.t1 || 0)))); }}, 'Tambahkan di akhir dialog')));
}
PANDUAN.push(['porting', 'Ekspor dan impor proyek manual', 'proyek', [
  'Bagian “Ekspor lanjutan” di tab Proyek: pilih format, atur rentang, lalu Ekspor sekarang. Format: JSON rapi atau padat, JSON terkompres, paket ZIP, naskah teks, subtitle SRT dan WebVTT, daftar CSV, dan cadangan semua versi.',
  'Bagian yang dikirim tetap diatur oleh kotak centang di atasnya. Audio unggahan ikut atau tidak sesuai opsi “sertakan audio”.',
  'Impor lanjutan menampilkan pratinjau dulu: jenis berkas, tanggal, isi, dan peringatan (audio hilang, kamera melewati durasi, tokoh tidak dikenal). Baru setelah itu Terapkan impor.',
  'Saat menambahkan bagian dari proyek lain, isi “Geser waktu” agar unsur baru jatuh setelah film sekarang. Semua impor bisa diurungkan dengan Ctrl+Z.',
  'Naskah → dialog membuat baris dialog dari teks “Nama: kalimat” atau dari subtitle SRT/VTT, mulai di playhead atau di akhir dialog.']]);
