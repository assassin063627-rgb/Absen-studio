// ======================= STUDIO ABSEN: panduan penggunaan =======================
// Format isi: '# judul kecil', '- butir', selain itu paragraf. Tiap topik: [id, judul, tab terkait, [baris...]]
const PANDUAN = [
['mulai', 'Mulai cepat', null, [
  'Studio Absen adalah editor film untuk episode “Absen”. Semua pengaturan tersimpan di browser dan bisa dikirim sebagai berkas proyek (.json).',
  '# Alur kerja yang disarankan',
  '- 1. Tekan Putar (atau Spasi) untuk melihat film awal. Klik penggaris timeline untuk pindah waktu.',
  '- 2. Atur kamera: klik blok biru di baris Kamera, lalu ubah jenis dan angkanya di tab Kamera.',
  '- 3. Atur dialog: klik blok merah di baris Dialog, ubah teks, ekspresi, dan suaranya di tab Dialog.',
  '- 4. Atur tokoh: pilih tokoh di tab Tokoh, lalu tambahkan aksi di posisi playhead (ekspresi, gerak, jalan, dan seterusnya).',
  '- 5. Percantik: cahaya, cuaca, efek kamera, keramaian, benda, teks, transisi, musik.',
  '- 6. Simpan proyek (tab Proyek) lalu rekam video, atau kirim berkas proyek ke Claude untuk render HD.',
  'Semua perubahan bisa diurungkan dengan Ctrl+Z dan diulangi dengan Ctrl+Y.']],
['timeline', 'Timeline dan blok', null, [
  'Timeline ada di bagian bawah. Setiap baris adalah satu jenis unsur: Adegan, Kamera, Dialog, Aksi tokoh, Kartu, Cahaya, Cuaca, Lensa, Benda, lalu trek musik dan suara.',
  '- Klik penggaris untuk pindah waktu; seret garis merah (playhead) untuk menyisir film.',
  '- Klik blok untuk memilihnya; panel kanan otomatis pindah ke tab yang sesuai.',
  '- Seret blok untuk menggeser, tarik tepi kanan untuk memanjangkan. Tahan Alt agar tidak “menempel” ke kelipatan 0,05 dtk.',
  '- Klik dua kali blok untuk melompat ke awalnya. Delete menghapus blok terpilih.',
  '- Tombol “+1 dtk” dan “−1 dtk” menyisipkan atau menghapus waktu di playhead untuk semua baris sekaligus.',
  '- Slider Zoom mengubah skala timeline. Daftar “Baris aksi” memilih tokoh yang baris aksinya ditampilkan.']],
['kamera', 'Kamera', 'kamera', [
  'Setiap blok kamera adalah satu shot. Jenis kamera menentukan cara kamera mengikuti tokoh (close-up, dekat tokoh, over-shoulder, samping, ikuti, tetap, dan lainnya).',
  '- Mulai dan Selesai menentukan lama shot. “Pecah kamera” membelah shot di playhead.',
  '- Parameter seperti Jarak, Naik, Geser, dan FOV dapat dicoba sambil melihat pratinjau.',
  '- Kamera bebas: putar tampilan 3D dengan mouse (seret = putar, klik kanan seret = geser, roda = zoom). Tombol “Pakai tampilan sekarang” menyimpan sudut itu sebagai shot; “↩ Kamera film” kembali ke kamera film.',
  'Bila di suatu waktu belum ada shot, kamera memakai shot terdekat sebelumnya.']],
['dialog', 'Dialog dan suara bibir', 'dialog', [
  'Setiap blok dialog punya pembicara, teks, ekspresi, gerakan, dan file suara.',
  '- Mulut tokoh otomatis mengikuti kerasnya suara, jadi ganti suara berarti ganti gerak bibir.',
  '- Dialog tanpa suara tetap bisa dibaca sebagai subtitle; atur durasinya sendiri.',
  '- Subtitle tampil di bawah layar. Ukuran, posisi, dan warna diatur di tab Teks.',
  '- Tombol “+ Dialog” di bilah timeline menambahkan dialog baru di playhead.',
  'Tanda kurung seperti (batuk) pada teks tidak ditampilkan di subtitle.']],
['tokoh', 'Tokoh dan aksi', 'tokoh', [
  'Pilih tokoh di tab Tokoh, geser playhead ke waktu yang diinginkan, lalu tambahkan aksi. Setiap aksi hanya mengubah hal yang kotaknya dicentang, sisanya tetap seperti aksi sebelumnya.',
  '# Yang bisa diatur',
  '- Ekspresi wajah dan gerakan (pose) bawaan.',
  '- Posisi dan arah hadap. Mode Tempatkan: klik tanah di tampilan 3D. Mode Jalur: klik titik demi titik untuk jalan; atur kecepatan dan gaya jalan.',
  '- Duduk, tas, dan menyembunyikan tokoh.',
  '- Tatapan mata, arah kepala, putar badan (dihaluskan, tidak patah).',
  '- Mulut manual (bukaan, bentuk), tangan dan kaki manual (sudut tiap sendi), jari tangan satu per satu, mata dan alis manual, serta efek wajah (keringat, pipi merah, dan lainnya).',
  '- Benda dibawa: pilih dari daftar benda film (ransel, buku, piala, dan seterusnya).',
  '# Tips',
  '- Benda di tangan perlu pose tangan dan jari yang pas agar terlihat digenggam.',
  '- Tabrakan dengan tembok atau pagar tidak dicek otomatis; lihat hasil jalur di pratinjau.']],
['suara', 'Musik dan suara', 'suara', [
  '- Unggah musik atau suara sendiri (mp3, wav, ogg) lalu taruh di timeline; atur volume, fade masuk dan keluar.',
  '- Suara bawaan: 31 suara dialog, ditambah efek dan musik buatan (langkah, bel sekolah, ketukan pintu, tepuk tangan, klakson, burung dan angin, keramaian; musik Ceria, Tenang, Tegang, Sedih, Semangat).',
  '- Bagian “Otomatis” memasang langkah kaki, suasana, dan musik latar per adegan tanpa menaruh satu per satu.',
  '- Mixer: volume dialog, musik, dan efek; “duck” menurunkan musik saat ada dialog.',
  'Berkas unggahan disimpan di browser dan ikut tersimpan ke berkas proyek bila opsi audio dicentang.']],
['cahaya', 'Cahaya dan warna', 'cahaya', [
  'Blok Cahaya mengubah suasana adegan: preset (pagi, siang, sore, malam, mendung) atau nilai manual untuk matahari, cahaya langit, warna latar, kabut, dan kecerahan.',
  'Perpindahan antar blok dihaluskan, jadi dua blok berurutan membuat cahaya berubah perlahan.']],
['cuaca', 'Cuaca dan partikel', 'cuaca', [
  'Pilih jenis: hujan, salju, daun berguguran, debu, kunang-kunang, konfeti, kabut, dan petir.',
  '- Atur kepadatan, kecepatan, ukuran, warna, dan waktu mulai serta selesai.',
  '- Efek ini ikut terlihat saat merekam, dan memengaruhi performa di perangkat lambat.']],
['lensa', 'Efek kamera (Lensa)', 'lensa', [
  'Efek sinematik di atas gambar: getar, goyang kamera genggam, miring, zoom, blur, warna (sepia, hitam putih, kontras), vinyet, grain film, dan pita sinema.',
  'Efek warna memakai filter browser: di Safari efek warna tidak ikut masuk ke rekaman, jadi pakai Chrome atau Edge untuk merekam.']],
['ramai', 'Karakter pendukung dan keramaian', 'ramai', [
  'Tambahkan banyak figuran sekaligus dengan pola: baris berbaris, berkumpul dan mengobrol, atau berjalan melintas.',
  '- Klik di tampilan 3D memakai mode “Titik ramai” untuk menentukan pusat atau ujung barisan.',
  '- Setiap figuran memakai tokoh pendukung yang tersedia di adegan itu; jumlah dibatasi oleh tokoh yang tersedia.',
  'Aksi figuran muncul di baris aksi sebagai grup dan bisa diedit seperti tokoh biasa.']],
['benda', 'Benda adegan', 'benda', [
  'Benda bebas dibentuk dari bentuk dasar (kotak, bola, silinder, kerucut) dengan preset Meja, Kotak kardus, Bola, Tiang, Tong sampah, Kerucut lalu lintas, dan Papan.',
  '- Atur warna, posisi, ketinggian, ukuran, rotasi, dan waktu muncul serta hilang.',
  '- Mode “Taruh benda”: klik tanah untuk memindahkan benda terpilih.',
  'Model rumit (misalnya mobil) belum didukung; susun dari beberapa bentuk dasar.']],
['teks', 'Teks, judul, dan subtitle', 'teks', [
  '- Kartu teks: judul, keterangan, nama/jabatan, atau teks bebas. Atur posisi, ukuran, warna, huruf, garis tepi, kotak latar, dan animasi.',
  '- Judul adegan: teks yang muncul otomatis saat adegan mulai.',
  '- Gaya subtitle dialog dan watermark diatur di tab yang sama.',
  'Baris kedua pada kartu menjadi sub-judul dengan ukuran dan warna tersendiri.']],
['proyek', 'Adegan, transisi, dan proyek', 'proyek', [
  '- Waktu mulai adegan menentukan kapan lokasi berganti; pastikan tokoh sudah di tempatnya sebelum itu.',
  '- Transisi: potong, pudar hitam atau putih, warna, sapuan, lingkaran, tirai. Bisa diatur untuk tiap pergantian adegan, awal, dan akhir film.',
  '- Judul, watermark, dan kredit awal diatur di bagian Umum.']],
['ekspor', 'Merekam video', 'proyek', [
  'Atur ukuran, rasio (termasuk vertikal 9:16), fps, kualitas, format, suara, dan rentang di tab Proyek, bagian Ekspor video. Lalu tekan “Rekam video”.',
  '- Merekam berjalan waktu nyata: biarkan tab terbuka dan jangan pindah aplikasi sampai selesai.',
  '- “Simpan frame ini (PNG)” menyimpan satu gambar diam.',
  '- Untuk hasil HD yang sangat mulus, kirim berkas proyek ke Claude untuk dirender frame demi frame.']],
['simpan', 'Menyimpan dan mengimpor', 'proyek', [
  '- Perubahan tersimpan otomatis di browser ini (bisa dimatikan). Itu bukan cadangan: membersihkan data browser menghapusnya.',
  '- “Simpan ke berkas” membuat berkas .json; centang bagian yang ingin disimpan saja.',
  '- Impor: ganti proyek, ganti bagian terpilih, atau tambahkan bagian terpilih. Berkas .json juga bisa diseret ke jendela editor.',
  '- Versi bernama menyimpan titik aman di browser sebelum mencoba perubahan besar.']],
['pintasan', 'Pintasan keyboard', null, [
  '- Spasi: putar atau jeda',
  '- Home: kembali ke awal',
  '- ← / →: geser 0,5 detik',
  '- Ctrl+Z / Ctrl+Y (atau Ctrl+Shift+Z): urungkan / ulangi',
  '- Delete atau Backspace: hapus blok terpilih',
  '- ? atau F1: buka panduan ini',
  'Pintasan tidak aktif saat mengetik di kolom isian.']],
['masalah', 'Pemecahan masalah', null, [
  '# Video tersendat saat merekam',
  'Turunkan ukuran ke 720p dan fps ke 24 atau 30, matikan cuaca padat, dan tutup tab lain.',
  '# Tidak ada suara',
  'Klik sekali di halaman agar browser mengizinkan suara. Periksa volume mixer dan centang “sertakan suara” di Ekspor video.',
  '# MP4 tidak bisa',
  'Tidak semua browser bisa merekam MP4; editor otomatis menyimpan sebagai WebM. Gunakan Chrome atau Edge terbaru.',
  '# Tokoh tidak muncul',
  'Cek apakah ada aksi “sembunyi” sebelum waktu itu, dan pastikan tokoh berada di adegan yang sedang tampil.',
  '# Perubahan hilang',
  'Jangan bergantung pada simpanan otomatis saja; simpan berkas proyek secara berkala.',
  '# Efek warna tidak masuk rekaman',
  'Filter warna lensa tidak didukung perekaman di Safari. Gunakan Chrome atau Edge.']],
['istilah', 'Istilah', null, [
  '- Playhead: garis merah penanda waktu sekarang.',
  '- Shot: satu potongan kamera.',
  '- Aksi: perubahan pada tokoh di satu waktu (ekspresi, posisi, dan seterusnya).',
  '- Blok: kotak di timeline yang mewakili satu unsur.',
  '- Pose: gerakan bawaan tokoh.',
  '- FOV: lebar sudut pandang kamera.',
  '- Figuran: tokoh pendukung di keramaian.']]
];
const PREF_KUNCI = 'studio-absen/pref';
function pref(){ try { return {hint:true, sambut:true, ...JSON.parse(localStorage.getItem(PREF_KUNCI) || '{}')}; } catch (e){ return {hint:true, sambut:true}; } }
function setPref(k, v){ const p = pref(); p[k] = v; try { localStorage.setItem(PREF_KUNCI, JSON.stringify(p)); } catch (e){} terapkanPref(); }
function terapkanPref(){ const h = $('#hint'); if (h) h.style.display = pref().hint ? '' : 'none'; }
function isiTopik(t){ const w = el('div', {class:'pd-isi'}); let ul = null;
  w.append(el('h3', {}, t[1])); t[3].forEach(b => { if (b.startsWith('# ')){ ul = null; w.append(el('h4', {}, b.slice(2))); } else if (b.startsWith('- ')){ if (!ul){ ul = el('ul', {}); w.append(ul); } ul.append(el('li', {}, b.slice(2))); } else { ul = null; w.append(el('p', {}, b)); } });
  if (t[2]) w.append(el('button', {class:'btn sm', onclick:() => { $('#dlg').close(); ED.tab = t[2]; segar(); }}, 'Buka tab ' + t[2].charAt(0).toUpperCase() + t[2].slice(1))); return w; }
function panduan(id){
  const d = $('#dlg'); d.classList.add('lebar'); d.addEventListener('close', () => d.classList.remove('lebar'), {once:true});
  let aktif = id || 'mulai', q = '';
  const kolom = el('div', {class:'pd'}), cari = el('input', {type:'search', placeholder:'Cari di panduan… (misal: suara, MP4, jalan)', oninput:e => { q = e.target.value.trim().toLowerCase(); gambarDaftar(); }});
  const daftar = el('div', {class:'pd-daftar'}), isi = el('div', {class:'pd-konten'});
  const cocok = t => !q || (t[1] + ' ' + t[3].join(' ')).toLowerCase().includes(q);
  function gambarDaftar(){ const hit = PANDUAN.filter(cocok); daftar.replaceChildren(...hit.map(t => el('button', {class:'pd-item' + (t[0] === aktif ? ' on' : ''), onclick:() => { aktif = t[0]; gambarDaftar(); }}, t[1])), ...(hit.length ? [] : [el('p', {class:'note'}, 'Tidak ada topik yang cocok.')]));
    const t = PANDUAN.find(x => x[0] === aktif && cocok(x)) || hit[0]; isi.replaceChildren(t ? isiTopik(t) : el('p', {class:'note'}, 'Coba kata kunci lain.')); if (t && t[0] !== aktif) aktif = t[0]; }
  gambarDaftar();
  const P0 = pref();
  d.replaceChildren(el('h2', {}, 'Panduan penggunaan'), cari, el('div', {class:'pd'}, daftar, isi),
    el('div', {class:'pd-pref'}, el('label', {}, cekIn(P0.hint, x => setPref('hint', x)), ' tampilkan petunjuk singkat di bawah tampilan 3D'), el('label', {}, cekIn(P0.sambut, x => setPref('sambut', x)), ' tampilkan pengingat panduan saat editor dibuka')),
    el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => d.close()}, 'Tutup'), el('button', {class:'btn', onclick:() => { const t = PANDUAN.map(t => '## ' + t[1] + '\n' + t[3].join('\n')).join('\n\n'); simpanBerkas('panduan-studio-absen.txt', new Blob([t], {type:'text/plain'})); }}, 'Simpan panduan (.txt)')));
  d.showModal(); cari.focus();
}
function bantuan(){ panduan(); }
// tombol “?” kecil di atas tiap panel
function tombolPanduanTab(tab){ const ada = PANDUAN.find(t => t[2] === tab); if (!ada) return null; return el('button', {class:'pd-q', title:'Panduan untuk tab ini', onclick:() => panduan(ada[0])}, '? Panduan tab ini'); }
function sambutan(){ if (!pref().sambut || document.getElementById('sambut')) return; const b = el('div', {id:'sambut', class:'sambut'}, el('span', {}, 'Baru di Studio Absen? '), el('button', {class:'btn sm', onclick:() => { b.remove(); panduan('mulai'); }}, 'Buka panduan'), el('button', {class:'btn sm', title:'Jangan tampilkan lagi', onclick:() => { setPref('sambut', false); b.remove(); }}, 'Jangan tampilkan lagi'), el('button', {class:'btn sm', onclick:() => b.remove()}, '✕')); (document.getElementById('ed') || document.body).append(b); setTimeout(() => b.remove(), 20000); }

// ======================= pengaturan tampilan & aksesibilitas =======================
const TAMPIL_DEF = {tema:'otomatis', skala:100, huruf:'standar', kontras:false, gerak:true, fokus:false, sentuh:false, pola:false, jarak:false, padat:'normal', lebarPanel:390, tinggiTL:270, aksen:'#e8431e', toastDtk:3};
const AKSEN = ['#e8431e', '#1f6fe5', '#1f9d6b', '#7a55e8', '#d98a00', '#c2185b'];
const HURUF_UI = {standar:'"Inter",system-ui,sans-serif', jelas:'Verdana,Tahoma,"DejaVu Sans",sans-serif', serif:'Georgia,"Times New Roman",serif', mono:'ui-monospace,Menlo,Consolas,monospace'};
function tampil(){ const o = pref().ui || {}; const kurang = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches; return {...TAMPIL_DEF, ...(o.gerak === undefined && kurang ? {gerak:false} : {}), ...o}; }
function setTampil(k, v){ const p = pref(), u = {...(p.ui || {})}; if (v === undefined) delete u[k]; else u[k] = v; setPref('ui', u); terapkanTampilan(); }
function terapkanTampilan(){
  const T = tampil(), ed = document.getElementById('ed'), r = document.documentElement; if (!ed) return;
  r.style.colorScheme = T.tema === 'terang' ? 'light' : T.tema === 'gelap' ? 'dark' : 'light dark';
  ed.style.zoom = T.skala === 100 ? '' : T.skala/100; ed.style.fontFamily = HURUF_UI[T.huruf] || HURUF_UI.standar;
  ed.style.setProperty('--ac', T.aksen); ed.style.setProperty('--tlh', T.tinggiTL + 'px'); ed.style.gridTemplateColumns = 'minmax(0,1fr) ' + T.lebarPanel + 'px';
  const kl = {hk:T.kontras, diam:!T.gerak, fokus:T.fokus, sentuh:T.sentuh, pola:T.pola, renggang:T.jarak, rapat:T.padat === 'rapat', lega:T.padat === 'lega'}; for (const k in kl) ed.classList.toggle(k, !!kl[k]);
  ED.toastDtk = T.toastDtk; ED.kotor = true; if (typeof terapkanHp === 'function') terapkanHp(); if (typeof terapkanLayout === 'function') terapkanLayout(); setTimeout(() => { try { resize(); } catch (e){} }, 50);
}
function panelTampilan(p){
  const T = tampil(), pil = (opts, v, k, num) => pilihIn(opts, v, x => { setTampil(k, num ? +x : x); segar(); }), cek = (v, k) => cekIn(v, x => { setTampil(k, x); segar(); });
  p.append(el('h3', {}, 'Tampilan'), el('p', {class:'note'}, 'Pengaturan ini hanya mengubah antarmuka editor, bukan isi film. Tersimpan di browser ini.'),
    FD('Mode antarmuka', pilihIn([['sederhana', 'Sederhana (alat utama)'], ['lengkap', 'Lengkap (semua alat)']], pref().mode || 'sederhana', x => { setPref('mode', x); ED.semuaTab = false; terapkanLayout(); segar(); })),
    FD('Ukuran pratinjau', pilihIn([['normal', 'Normal'], ['lebar', 'Lebar (panel tersembunyi)'], ['penuh', 'Penuh (hanya film)']], layPref().m, x => { setLay({m:x}); segarPanel(); })),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { setPref('lay', {}); terapkanLayout(); setTampil('lebarPanel', 390); setTampil('tinggiTL', 270); segar(); toast('Ukuran tata letak dikembalikan.'); }}, 'Reset ukuran panel dan timeline'), el('button', {class:'btn', onclick:() => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); } catch (e){ toast('Layar penuh tidak tersedia.'); } }}, 'Layar penuh perangkat')),
    FD('Tata letak', pilihIn([['otomatis', 'Otomatis (ponsel bila layar sempit)'], ['ponsel', 'Ponsel'], ['komputer', 'Komputer']], pref().tataletak || 'otomatis', x => { setPref('tataletak', x); terapkanHp(); segar(); })),
    FD('Tema', pil([['otomatis', 'Ikuti sistem'], ['terang', 'Terang'], ['gelap', 'Gelap']], T.tema, 'tema')),
    FD('Ukuran antarmuka', pil([[85, '85% (kecil)'], [100, '100% (normal)'], [115, '115%'], [130, '130% (besar)'], [150, '150% (sangat besar)']], T.skala, 'skala', true)),
    FD('Jenis huruf', pil([['standar', 'Standar'], ['jelas', 'Jelas dan lebar (Verdana)'], ['serif', 'Serif'], ['mono', 'Mesin ketik']], T.huruf, 'huruf')),
    FD('Warna aksen', el('div', {style:'display:flex;gap:6px;align-items:center;flex-wrap:wrap'}, ...AKSEN.map(w => el('button', {class:'btn sm', 'aria-label':'Aksen ' + w, title:w, style:'width:26px;height:26px;padding:0;border-radius:50%;background:' + w + ';' + (T.aksen === w ? 'outline:3px solid var(--ink);outline-offset:2px' : ''), onclick:() => { setTampil('aksen', w); segar(); }})), el('input', {type:'color', value:T.aksen, 'aria-label':'Warna aksen sendiri', style:'height:28px;width:36px;padding:1px', onchange:e => { setTampil('aksen', e.target.value); segar(); }}))),
    FD('Kepadatan', pil([['rapat', 'Rapat'], ['normal', 'Normal'], ['lega', 'Lega']], T.padat, 'padat')),
    FD('Lebar panel kanan', pil([[320, 'Sempit'], [390, 'Normal'], [480, 'Lebar'], [580, 'Sangat lebar']], T.lebarPanel, 'lebarPanel', true)),
    FD('Tinggi timeline', pil([[200, 'Pendek'], [270, 'Normal'], [340, 'Tinggi'], [430, 'Sangat tinggi']], T.tinggiTL, 'tinggiTL', true)),
    el('h3', {}, 'Aksesibilitas'),
    FD('Kontras tinggi', cek(T.kontras, 'kontras')), FD('Garis fokus tebal', cek(T.fokus, 'fokus')), FD('Tombol besar (layar sentuh)', cek(T.sentuh, 'sentuh')),
    FD('Pola pada blok timeline', cek(T.pola, 'pola')), el('p', {class:'note'}, 'Memberi corak garis berbeda pada tiap jenis blok, supaya tidak hanya dibedakan dengan warna.'),
    FD('Jarak huruf dan baris lega', cek(T.jarak, 'jarak')),
    FD('Animasi antarmuka', cek(T.gerak, 'gerak')), el('p', {class:'note'}, 'Mati = tanpa transisi dan animasi di antarmuka. Mengikuti pengaturan “kurangi gerakan” sistem bila belum kamu ubah. Gerak film di pratinjau tidak terpengaruh.'),
    FD('Lama pesan singkat', pil([[3, '3 detik'], [6, '6 detik'], [10, '10 detik']], T.toastDtk, 'toastDtk', true)),
    el('p', {class:'note'}, 'Keyboard: Tab berpindah antar tombol dan blok timeline, Enter memilih blok. Pintasan lengkap ada di Panduan.'),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { setPref('ui', {}); terapkanTampilan(); segar(); toast('Pengaturan tampilan dikembalikan.'); }}, 'Kembalikan ke bawaan'), el('button', {class:'btn', onclick:() => panduan('aksesibilitas')}, 'Panduan')));
}
PANDUAN.push(['aksesibilitas', 'Tampilan dan aksesibilitas', 'ui', [
  'Tab Tampilan mengatur antarmuka editor: tema terang atau gelap, ukuran, jenis huruf, warna aksen, kepadatan, lebar panel, dan tinggi timeline.',
  '# Bantuan aksesibilitas',
  '- Kontras tinggi, garis fokus tebal, dan tombol besar untuk layar sentuh.',
  '- Pola pada blok timeline agar jenis blok tidak hanya dibedakan lewat warna.',
  '- Animasi antarmuka bisa dimatikan; huruf dan jarak baris bisa dilonggarkan.',
  '- Keyboard: Tab berpindah antar tombol dan blok timeline, Enter memilih blok, Delete menghapus blok terpilih.',
  '- Pesan singkat memakai area pembaca layar (aria-live) dan bisa diatur lamanya.',
  'Pengaturan ini tidak memengaruhi video hasil rekaman.']]);
