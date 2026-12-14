// ======================= STUDIO ABSEN: jadikan aplikasi sendiri =======================
const APP = {pesan:'', sibuk:false, pasang:null};
const adaDiApp = () => { try { return location.protocol === 'file:' || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || !!window.__absenApp; } catch (e){ return false; } };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.pasang = e; if (ED.tab === 'aplikasi') segarPanel(); });
const _crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = _crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function buatZip(files){ // tanpa kompresi (store)
  const enc = new TextEncoder(), bag = [], pus = []; let ofs = 0; const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  for (const f of files){ const nama = enc.encode(f.nama), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nama.length, true); h.setUint16(28, 0, true);
    bag.push(new Uint8Array(h.buffer), nama, f.data); const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nama.length, true); c.setUint32(42, ofs, true); pus.push(new Uint8Array(c.buffer), nama); ofs += 30 + nama.length + f.data.length; }
  const mulaiPusat = ofs, ukPusat = pus.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, ukPusat, true); e.setUint32(16, mulaiPusat, true);
  return new Blob([...bag, ...pus, new Uint8Array(e.buffer)], {type:'application/zip'}); }
async function ambilBerkas(p){ const r = await fetch(p); if (!r.ok) throw new Error(p + ' tidak ditemukan (' + r.status + ')'); return new Uint8Array(await r.arrayBuffer()); }
async function unduhOffline(){ if (APP.sibuk) return; APP.sibuk = true; APP.pesan = 'Menyiapkan berkas…'; segarPanel(); try { const u = await ambilBerkas('app/offline.html'); await simpanBerkas('studio-absen-offline.html', new Blob([u], {type:'text/html'})); APP.pesan = ''; } catch (e){ APP.pesan = 'Gagal: ' + e.message; } APP.sibuk = false; segarPanel(); }
async function unduhPaket(){ if (APP.sibuk) return; APP.sibuk = true; APP.pesan = 'Mengumpulkan berkas…'; segarPanel();
  try { const dasar = [['app/index.html', 'index.html'], ['app/sw.js', 'sw.js'], ['app/manifest.json', 'manifest.webmanifest'], ['app/icon-192.png', 'icon-192.png'], ['app/icon-512.png', 'icon-512.png'], ['app/baca.txt', 'BACA-SAYA.txt']], files = [];
    for (const [a, b] of dasar) files.push({nama:b, data:await ambilBerkas(a)});
    let n = 0; for (const s of BAWAAN){ try { files.push({nama:'suara/' + s + '.mp3', data:await ambilBerkas('suara/' + s + '.mp3')}); } catch (e){} n++; if (n % 8 === 0){ APP.pesan = 'Mengumpulkan suara… ' + n + '/' + BAWAAN.length; segarPanel(); } }
    await simpanBerkas('studio-absen-app.zip', buatZip(files)); APP.pesan = ''; } catch (e){ APP.pesan = 'Gagal: ' + e.message; } APP.sibuk = false; segarPanel(); }
function panelAplikasi(p){
  const app = adaDiApp();
  p.append(el('h3', {}, 'Jadikan aplikasi sendiri'));
  if (app){ p.append(el('p', {class:'note'}, 'Kamu sudah memakai versi aplikasi. Proyek tersimpan di aplikasi ini; simpan berkas proyek (.json) secara berkala sebagai cadangan.'),
    APP.pasang ? el('button', {class:'btn pr', onclick:async () => { try { APP.pasang.prompt(); await APP.pasang.userChoice; } catch (e){} APP.pasang = null; segarPanel(); }}, 'Instal di perangkat ini') : '',
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => ($('#fBuka').click())}, 'Buka proyek'), el('button', {class:'btn', onclick:() => simpanProyek(false)}, 'Simpan proyek'))); return; }
  p.append(el('p', {class:'note'}, 'Ada beberapa cara membuat Studio Absen menjadi aplikasi milikmu sendiri. Semuanya memakai editor yang sama dan bekerja tanpa internet setelah terpasang.'),
    el('h3', {}, 'A. Satu berkas offline'), el('p', {class:'note'}, 'Satu berkas .html berisi editor, mesin 3D, dan semua suara dialog (± 5 MB). Simpan di perangkat dan buka kapan saja tanpa internet. Cocok untuk laptop atau untuk dibagikan ke teman.'),
    el('button', {class:'btn pr', disabled:APP.sibuk, onclick:() => unduhOffline()}, 'Unduh versi offline (.html)'),
    el('h3', {}, 'B. Aplikasi terpasang di HP atau komputer (PWA)'), el('p', {class:'note'}, 'Paket .zip berisi aplikasi yang bisa dipasang di layar utama dengan ikon sendiri, layar penuh, dan tetap jalan tanpa internet. Langkah: (1) unduh paket, (2) unggah isinya ke hosting statis HTTPS gratis (misalnya Netlify Drop: seret folder hasil ekstrak; atau GitHub Pages), (3) buka alamatnya di HP lalu pilih “Instal aplikasi” atau “Tambahkan ke layar utama”.'),
    el('button', {class:'btn pr', disabled:APP.sibuk, onclick:() => unduhPaket()}, 'Unduh paket aplikasi (.zip)'),
    el('h3', {}, 'C. Berkas APK Android'), el('p', {class:'note'}, 'Setelah paket B di-hosting, buka pwabuilder.com, tempel alamatnya, pilih Android, dan unduh paketnya (APK atau AAB). Perlu akun pengembang bila ingin masuk Play Store.'),
    el('h3', {}, 'D. Aplikasi desktop dari Claude'), el('p', {class:'note'}, 'Di aplikasi desktop Claude, halaman ini bisa dipasang sebagai aplikasi Mac, Windows, atau Linux dengan jendela dan ikon sendiri.'),
    APP.desk === 'available' ? el('button', {class:'btn', onclick:async () => { try { await APP.deskApi.install.request(); } catch (e){ toast('Tidak jadi dipasang.'); } APP.desk = undefined; segarPanel(); }}, 'Instal sebagai aplikasi desktop') : APP.desk === 'installed' ? el('p', {class:'note'}, 'Sudah terpasang sebagai aplikasi desktop.') : el('p', {class:'note'}, 'Tombol instal muncul di sini bila kamu membuka halaman ini lewat aplikasi desktop Claude.'));
  if (APP.desk === undefined && typeof claude !== 'undefined' && claude.use){ APP.desk = null; claude.use('desktop').then(async d => { APP.deskApi = d; APP.desk = d && d.install ? await d.install.state() : null; segarPanel(); }).catch(() => {}); }
  if (APP.pesan) p.append(el('p', {class:'note', style:'font-weight:600'}, APP.pesan));
  p.append(el('p', {class:'note'}, 'Catatan: fitur kolaborasi online hanya ada di versi artefak. Proyek di aplikasi tersimpan di perangkat itu saja, jadi simpan berkas proyek (.json) untuk memindahkannya.'), el('button', {class:'btn', onclick:() => panduan('aplikasi')}, 'Panduan'));
}
PANDUAN.push(['aplikasi', 'Jadikan aplikasi sendiri', 'aplikasi', [
  'Studio Absen bisa dipakai sebagai aplikasi sendiri di HP dan komputer, tanpa internet.',
  '# Pilihan',
  '- Satu berkas offline (.html): buka langsung dari penyimpanan. Paling mudah, cocok untuk laptop.',
  '- Paket aplikasi (PWA, .zip): unggah ke hosting statis HTTPS (Netlify Drop, GitHub Pages), lalu “Instal aplikasi” atau “Tambahkan ke layar utama” dari browser HP. Jalan layar penuh dengan ikon sendiri.',
  '- APK Android: buat dari alamat hosting di pwabuilder.com.',
  '- Aplikasi desktop: instal artefak dari aplikasi desktop Claude.',
  '# Perlu diingat',
  '- Data proyek tersimpan di perangkat atau aplikasi masing-masing. Simpan berkas proyek untuk cadangan atau pindah perangkat.',
  '- Kolaborasi online dan kirim ke Claude hanya tersedia di versi artefak.',
  '- Font internet tidak dimuat di versi offline; editor memakai huruf bawaan perangkat.']]);
