// ======================= STUDIO ABSEN: mode ponsel & ekspor ke aplikasi =======================
const EKS_TUJUAN = [
  ['tiktok', 'TikTok / Reels / Shorts', 'Vertikal 9:16 · 720×1280 · 30 fps', {tinggi:1280, rasio:'9:16', fps:30, mbps:5}],
  ['yt', 'YouTube / TV', 'Lebar 16:9 · 720p · 30 fps', {tinggi:720, rasio:'16:9', fps:30, mbps:6}],
  ['ig', 'Instagram (kotak)', '1:1 · 720×720 · 30 fps', {tinggi:720, rasio:'1:1', fps:30, mbps:5}],
  ['wa', 'WhatsApp / ringan', '16:9 · 480p · 24 fps · file kecil', {tinggi:480, rasio:'16:9', fps:24, mbps:2}],
  ['hd', 'HD (perangkat kuat)', '16:9 · 1080p · 30 fps', {tinggi:1080, rasio:'16:9', fps:30, mbps:10}]];
function deteksiHp(){ const m = pref().tataletak || 'otomatis'; if (m === 'ponsel') return true; if (m === 'komputer') return false; const w = innerWidth, h = innerHeight; return w <= 820 || h <= 520 || (matchMedia('(pointer: coarse)').matches && Math.min(w, h) <= 600); }
function terapkanHp(){ const ed = document.getElementById('ed'); if (!ed) return; const hp = deteksiHp(), l = hp && innerWidth > innerHeight; if (hp === !!ED.hp && l === !!ED.hpl && ed.classList.contains('hp') === hp) return; ED.hp = hp; ED.hpl = l; ed.classList.toggle('hp', hp); ed.classList.toggle('hpl', l); TL.lbl = hp ? 64 : 100; ED.kotor = true; try { segar(); } catch (e){} setTimeout(() => { try { resize(); } catch (e){} }, 60); }
addEventListener('resize', () => { clearTimeout(terapkanHp._t); terapkanHp._t = setTimeout(terapkanHp, 120); });
function pasangHp(){
  const b = document.createElement('button'); b.className = 'btn'; b.id = 'bMenu'; b.textContent = '⋯'; b.setAttribute('aria-label', 'Menu'); b.onclick = menuHp; $('#bUndo').before(b);
  $('#bRekam').onclick = () => { if (ED.rec){ selesaiRekam(); jeda(); } else if (ED.hp){ ED.tab = 'ekspor'; ED.semuaTab = false; segar(); $('#panel').scrollTo(0, 0); } else rekam(); };
  terapkanHp();
}
function menuHp(){ const d = $('#dlg'), a = (l, fn) => el('button', {class:'btn', style:'width:100%;text-align:left;margin:4px 0;min-height:44px', onclick:() => { d.close(); fn(); }}, l);
  d.replaceChildren(el('h2', {}, 'Menu'), a('💾 Simpan proyek (berkas)', () => simpanProyek(false)), a('📂 Buka proyek', () => pilihBerkas('ganti')), a('＋ Proyek baru / Episode berikutnya', () => dialogBaru()), a('🎬 Buka Episode 2 bawaan', () => bukaBawaan(2)), a('🎬 Buka Episode 3 bawaan', () => bukaBawaan(3)), a('🎬 Buka Episode 4 bawaan', () => bukaBawaan(4)), a('⛶ Ukuran pratinjau (' + LAY_NAMA[layPref().m] + ')', () => ganti3Lay()), a('🎚 Mode: ' + (modeSederhana() ? 'Sederhana → Lengkap' : 'Lengkap → Sederhana'), () => gantiMode()), a('📤 Ekspor video dan bahan', () => { ED.tab = 'ekspor'; segar(); }), a('🎨 Tampilan dan tata letak', () => { ED.tab = 'ui'; ED.semuaTab = true; segar(); }), a('📲 Jadikan aplikasi', () => { ED.tab = 'aplikasi'; ED.semuaTab = true; segar(); }), a('🧪 Uji proyek', () => { ED.tab = 'uji'; ED.semuaTab = true; segar(); }), a('❓ Panduan', () => panduan()), el('button', {class:'btn', style:'margin-top:8px', onclick:() => d.close()}, 'Tutup')); d.showModal(); }
function tabsHp(tabs){ const sd = modeSederhana(); if (!ED.hp && !sd) return tabs; if (!ED.semuaTab){ const M = sd ? ['kamera', 'dialog', 'tokoh', 'gerak', 'wajah', 'suara', 'teks', 'proyek', 'ekspor'] : ['kamera', 'dialog', 'tokoh', 'teks', 'ekspor']; tabs = tabs.filter(([k]) => M.includes(k) || k === ED.tab); } return tabs.concat([['_lain', ED.semuaTab ? 'Ringkas ▴' : 'Lainnya ▾']]); }
// ---------- subtitle & naskah ----------
function srtWaktu(t, vtt){ t = Math.max(0, t); const j = Math.floor(t/3600), m = Math.floor(t%3600/60), s = Math.floor(t%60), ms = Math.round((t - Math.floor(t))*1000), p = (n, k) => String(n).padStart(k, '0'); return p(j, 2) + ':' + p(m, 2) + ':' + p(s, 2) + (vtt ? '.' : ',') + p(Math.min(999, ms), 3); }
function bangunSub(vtt){ const E = ek(), off = (E.kredit && !(E.dari > 0)) ? P.kredit.dur : -(E.dari || 0), ls = FILM.LINES.slice().sort((a, b) => a.t0 - b.t0).filter(l => l.t1 > (E.dari || 0) && (!E.sampai || l.t0 < E.sampai));
  return (vtt ? 'WEBVTT\n\n' : '') + ls.map((l, i) => (vtt ? '' : (i + 1) + '\n') + srtWaktu(l.t0 + off, vtt) + ' --> ' + srtWaktu(l.t1 + off, vtt) + '\n' + (E.namaSub === false ? '' : nm(l.id) + ': ') + bersihTeks(l.teks)).join('\n\n') + '\n'; }
function bangunNaskah(){ return (P.judul || 'Absen') + '\n\n' + P.LINES.slice().sort((a, b) => a.t0 - b.t0).map(l => '[' + fmt(l.t0) + '] ' + nm(l.id) + ': ' + bersihTeks(l.teks)).join('\n') + '\n'; }
// ---------- layar tetap menyala saat merekam ----------
let _wake = null;
async function layarNyala(on){ try { if (on){ if (navigator.wakeLock && !_wake){ _wake = await navigator.wakeLock.request('screen'); } } else if (_wake){ await _wake.release(); _wake = null; } } catch (e){ _wake = null; } }
// ---------- panel Ekspor ----------
function panelEkspor2(p){
  const E = ek(), set = (o) => ubah(() => { P.EKSPOR = {...(P.EKSPOR || {}), ...o}; }, true), {W, H} = ukuranEkspor(E), mp4 = typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/mp4');
  const dur = Math.max(1, (E.sampai ? Math.min(P.TOTAL, E.sampai) : P.TOTAL) - (E.dari || 0)) + (E.kredit && !(E.dari > 0) ? P.kredit.dur : 0), mb = (E.mbps*1e6 + (E.audio ? E.abps*1000 : 0))*dur/8/1048576;
  const cocok = t => E.tinggi === t[3].tinggi && E.rasio === t[3].rasio;
  p.append(el('h3', {}, 'Ekspor video'), el('p', {class:'note'}, 'Pilih tujuan, tekan Rekam, lalu simpan videonya dan buka di aplikasi editor video favoritmu (CapCut, InShot, dan sejenisnya).'),
    ...EKS_TUJUAN.map(t => el('button', {class:'btn', style:'width:100%;text-align:left;margin:3px 0;min-height:48px;display:block;' + (cocok(t) ? 'background:var(--ac);border-color:var(--ac);color:#fff' : ''), onclick:() => set({...t[3], format:mp4 ? 'mp4' : 'webm'})}, el('div', {style:'font-weight:700'}, t[1]), el('div', {style:'font-size:11px;opacity:.8'}, t[2]))),
    el('p', {class:'note'}, 'Hasil: ' + W + '×' + H + ' · ' + E.fps + ' fps · ≈ ' + Math.round(dur) + ' dtk · ± ' + (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' MB · ' + (E.format === 'mp4' && mp4 ? 'MP4' : 'WebM') + (!mp4 ? ' (browser ini belum bisa MP4; WebM bisa dibuka di kebanyakan aplikasi)' : '')),
    FD('Subtitle di video', cekIn(E.subs, x => set({subs:x}))), FD('Watermark', cekIn(E.wm, x => set({wm:x}))), FD('Kredit awal', cekIn(E.kredit, x => set({kredit:x}))),
    el('button', {class:'btn pr', style:'width:100%;min-height:52px;font-size:16px;margin:8px 0', onclick:() => rekam()}, ED.rec ? '■ Sedang merekam…' : '● Rekam video sekarang'),
    FD('Cara membuat video', pilihIn([['mulus', 'MP4 mulus, frame demi frame (disarankan)'], ['waktunyata', 'Rekam waktu nyata (cepat, bisa patah-patah di HP)']], mulusDidukung() ? (E.cara || 'mulus') : 'waktunyata', x => set({cara:x}))),
    el('p', {class:'note'}, (mulusDidukung() && E.cara !== 'waktunyata') ? 'MP4 mulus: tiap frame digambar satu per satu lalu disandikan H.264, jadi video hasilnya lancar diputar di galeri walau HP lambat. Prosesnya bisa lebih lama dari durasi film; biarkan layar menyala.' : 'Merekam berjalan waktu nyata (selama film). Kalau HP tidak kuat menggambar 30 fps, hasilnya patah-patah. Biarkan layar menyala dan jangan pindah aplikasi sampai selesai.'),
    el('h3', {}, 'Bahan untuk aplikasi editor video'), el('p', {class:'note'}, 'Pakai bila kamu mau menyusun ulang di aplikasi lain: subtitle terpisah, suara terpisah, atau naskah.'),
    FD('Nama tokoh di subtitle', cekIn(E.namaSub !== false, x => set({namaSub:x}))),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => simpanBerkas(namaBerkas() + '.srt', new Blob([bangunSub(false)], {type:'application/x-subrip'}))}, 'Subtitle .srt'), el('button', {class:'btn', onclick:() => simpanBerkas(namaBerkas() + '.vtt', new Blob([bangunSub(true)], {type:'text/vtt'}))}, 'Subtitle .vtt')),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => simpanBerkas(namaBerkas() + '-naskah.txt', new Blob([bangunNaskah()], {type:'text/plain'}))}, 'Naskah .txt'), el('button', {class:'btn', onclick:() => rekam({audioSaja:true})}, 'Rekam suara saja')),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => fotoFrame()}, 'Gambar diam (PNG)'), el('button', {class:'btn', onclick:() => simpanProyek(false)}, 'Paket proyek (.json)')),
    el('p', {class:'note'}, 'Subtitle diberi waktu yang sama dengan videonya (termasuk kredit awal bila dicentang). Di aplikasi editor: Proyek baru → pilih video → tambah subtitle/teks → impor .srt bila ada.'),
    el('div', {class:'row2'}, el('button', {class:'btn', onclick:() => { ED.tab = 'proyek'; ED.semuaTab = true; segar(); }}, 'Pengaturan lanjutan'), el('button', {class:'btn', onclick:() => panduan('hp')}, 'Panduan')));
}
PANDUAN.push(['hp', 'Mengedit di ponsel dan ekspor ke aplikasi', 'ekspor', [
  'Editor otomatis memakai tata letak ponsel di layar sempit atau pendek, dan berganti sendiri saat ponsel diputar. Potret (portrait): pratinjau di atas, timeline di tengah, panel di bawah. Lanskap (landscape): pratinjau dan timeline di kiri, panel di kanan, jadi pratinjau tetap besar. Atur di tab Tampilan: Otomatis, Ponsel, atau Komputer.',
  '# Tips mengedit di ponsel',
  '- Mode ringkas hanya menampilkan tab Kamera, Dialog, Tokoh, Teks, dan Ekspor; tekan “Lainnya” untuk semua tab.',
  '- Tombol ⋯ membuka menu: simpan, buka, ekspor, tampilan, uji, panduan.',
  '- Putar ponsel ke samping (landscape) bila ingin pratinjau lebih besar.',
  '- Geser timeline ke kiri dan kanan dengan satu jari; seret blok untuk memindahkan; ketuk blok untuk memilih.',
  '# Ekspor ke aplikasi lain',
  '- Tab Ekspor: pilih tujuan (TikTok/Reels, YouTube, Instagram, WhatsApp, HD), lalu “Rekam video sekarang”. Layar harus tetap menyala dan jangan pindah aplikasi.',
  '- Setelah selesai tekan “Simpan video”, lalu impor dari galeri atau File di CapCut, InShot, atau aplikasi lain.',
  '- Bahan tambahan: subtitle .srt/.vtt, naskah .txt, rekaman suara saja, gambar diam, dan paket proyek.',
  'Bila browser tidak bisa MP4, video disimpan WebM; sebagian aplikasi bisa membukanya langsung, sebagian perlu konversi.']]);
