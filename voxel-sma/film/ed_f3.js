// ---------- tata letak pratinjau, mode sederhana, panel ringkas, proyek baru / episode berikutnya ----------
function layPref(){ return {m:'normal', ...(pref().lay || {})}; }
function modeSederhana(){ return (pref().mode || 'sederhana') === 'sederhana'; }
function setLay(o){ setPref('lay', {...layPref(), ...o}); terapkanLayout(); }
function terapkanLayout(){
  const ed = document.getElementById('ed'); if (!ed) return; const L = layPref(), hp = !!ED.hp, potret = hp && !ED.hpl, T = tampil(), W = innerWidth, H = innerHeight;
  ed.classList.toggle('sd', modeSederhana()); for (const m in LAY_NAMA) ed.classList.toggle('lay-' + m, L.m === m);
  const b = document.getElementById('bLay'); if (b){ b.textContent = L.m === 'normal' ? '⛶' : '⛶ ' + LAY_NAMA[L.m]; b.classList.toggle('on', L.m !== 'normal'); b.title = 'Ukuran pratinjau: ' + LAY_NAMA[L.m] + ' (ketuk untuk ganti; tombol F)'; }
  const bm = document.getElementById('bMode'); if (bm) bm.textContent = 'Mode: ' + (modeSederhana() ? 'Sederhana' : 'Lengkap');
  if (potret){ ed.style.gridTemplateColumns = ''; ed.style.gridTemplateRows = ''; }
  else { let pw = hp ? (L.hpw ?? Math.round(Math.max(250, Math.min(W*.33, 400)))) : T.lebarPanel, th = hp ? (L.hth ?? Math.round(Math.max(100, Math.min(H*.3, 150)))) : T.tinggiTL;
    if (L.m === 'lebar'){ pw = 0; th = L.lth ?? (hp ? 96 : Math.min(th, 150)); } else if (L.m === 'penuh'){ pw = 0; th = 0; }
    ed.style.gridTemplateColumns = pw ? 'minmax(0,1fr) ' + pw + 'px' : 'minmax(0,1fr)'; ed.style.gridTemplateRows = th ? 'auto minmax(0,1fr) ' + th + 'px' : 'auto minmax(0,1fr)'; }
  ED.kotor = true; requestAnimationFrame(() => { posisiSplit(); try { resize(); } catch (e){} }); }
function ganti3Lay(){ const urut = ['normal', 'lebar', 'penuh'], L = layPref(), n = urut[(urut.indexOf(L.m) + 1) % 3]; setLay({m:n});
  toast(n === 'normal' ? 'Tampilan normal.' : n === 'lebar' ? 'Pratinjau lebar: panel disembunyikan, timeline diperkecil. Ketuk ⛶ lagi untuk layar penuh.' : 'Pratinjau penuh: hanya layar film. Ketuk ⛶ lagi untuk kembali.', 3500); if (ED.hp && !ED.hpl && n !== 'normal') toast('Putar HP ke samping supaya layar film lebih besar.', 4000); }
function posisiSplit(){ const ed = document.getElementById('ed'); if (!ed) return; let v = document.getElementById('spV'), h = document.getElementById('spH');
  if (!v){ v = el('div', {id:'spV', class:'spl v', title:'Seret untuk mengubah lebar panel', role:'separator'}); h = el('div', {id:'spH', class:'spl h', title:'Seret untuk mengubah tinggi timeline', role:'separator'}); ed.append(v, h); pasangSplit(v, 'v'); pasangSplit(h, 'h'); }
  const L = layPref(), potret = ED.hp && !ED.hpl, zoom = (tampil().skala || 100) !== 100, insp = ed.querySelector('.insp'), tl = ed.querySelector('.tl'), r = ed.getBoundingClientRect();
  const lihatV = !potret && !zoom && L.m === 'normal', lihatH = !potret && !zoom && L.m !== 'penuh';
  v.style.display = lihatV ? 'block' : 'none'; h.style.display = lihatH ? 'block' : 'none';
  if (lihatV){ const q = insp.getBoundingClientRect(); v.style.left = (q.left - r.left - 8) + 'px'; v.style.top = (q.top - r.top) + 'px'; v.style.height = q.height + 'px'; }
  if (lihatH){ const q = tl.getBoundingClientRect(); h.style.top = (q.top - r.top - 8) + 'px'; h.style.left = (q.left - r.left) + 'px'; h.style.width = q.width + 'px'; } }
function pasangSplit(n, arah){ n.style.touchAction = 'none';
  n.addEventListener('pointerdown', e => { e.preventDefault(); n.setPointerCapture(e.pointerId); n.classList.add('on'); const ed = document.getElementById('ed'), r = ed.getBoundingClientRect(), hp = !!ED.hp, L0 = layPref(); let nilai = null;
    const mv = q => { if (arah === 'v'){ nilai = Math.round(Math.max(220, Math.min(innerWidth*.7, r.right - q.clientX))); ed.style.gridTemplateColumns = 'minmax(0,1fr) ' + nilai + 'px'; }
      else { nilai = Math.round(Math.max(56, Math.min(innerHeight - 170, r.bottom - q.clientY))); ed.style.gridTemplateRows = 'auto minmax(0,1fr) ' + nilai + 'px'; } posisiSplit(); ED.kotor = true; };
    const up = () => { n.classList.remove('on'); n.removeEventListener('pointermove', mv); n.removeEventListener('pointerup', up); n.removeEventListener('pointercancel', up); if (nilai == null) return;
      if (arah === 'v'){ if (hp) setLay({hpw:nilai}); else setTampil('lebarPanel', nilai); } else { if (L0.m === 'lebar') setLay({lth:nilai}); else if (hp) setLay({hth:nilai}); else setTampil('tinggiTL', nilai); } terapkanLayout(); };
    n.addEventListener('pointermove', mv); n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up); }); }
function gantiMode(){ setPref('mode', modeSederhana() ? 'lengkap' : 'sederhana'); ED.semuaTab = false; terapkanLayout(); segar(); toast(modeSederhana() ? 'Mode Sederhana: hanya alat utama yang tampil. Semua alat lain ada di “Lainnya”.' : 'Mode Lengkap: semua tab dan bagian terbuka.', 3500); }
function pasangLayout(){ const bar = $('#bPutar').parentElement; if (!$('#bLay')){ const b = el('button', {class:'btn', id:'bLay', onclick:ganti3Lay}, '⛶'); const bm = el('button', {class:'btn', id:'bMode', title:'Ganti antara Sederhana dan Lengkap', onclick:gantiMode}, 'Mode: Sederhana'); const bb = el('button', {class:'btn', id:'bBaru', title:'Proyek baru atau episode berikutnya', onclick:() => dialogBaru()}, '＋ Baru');
    $('#bUndo').before(b); $('#bSimpan').before(bb, bm); }
  addEventListener('resize', () => { clearTimeout(terapkanLayout._t); terapkanLayout._t = setTimeout(terapkanLayout, 160); }); if (window.ResizeObserver) new ResizeObserver(() => posisiSplit()).observe(document.getElementById('ed'));
  terapkanLayout(); }
// ---- panel ringkas: tiap bagian bisa dilipat ----
function rapikanPanel(p){ const kids = [...p.children], idx = kids.map((k, i) => k.tagName === 'H3' ? i : -1).filter(i => i >= 0); if (idx.length < 2) return; const sd = modeSederhana(); ED.buka = ED.buka || pref().buka || {};
  const frag = document.createDocumentFragment(); kids.slice(0, idx[0]).forEach(n => frag.append(n)); const daftar = [];
  if (idx.length >= 3) frag.append(el('div', {class:'sekbtn'}, el('button', {class:'btn sm', onclick:() => sekSemua(true)}, 'Buka semua'), el('button', {class:'btn sm', onclick:() => sekSemua(false)}, 'Tutup semua')));
  idx.forEach((s, j) => { const h = kids[s], akhir = j + 1 < idx.length ? idx[j + 1] : kids.length, key = ED.tab + '|' + h.textContent, d = document.createElement('details'), sm = document.createElement('summary');
    d.className = 'sek'; d.open = key in ED.buka ? !!ED.buka[key] : (!sd || j === 0); sm.append(h); d.append(sm); for (let i = s + 1; i < akhir; i++) d.append(kids[i]);
    sm.addEventListener('click', () => setTimeout(() => { ED.buka[key] = d.open; try { setPref('buka', ED.buka); } catch (e){} }, 0)); d._k = key; daftar.push(d); frag.append(d); }); p.append(frag); }
function sekSemua(buka){ document.querySelectorAll('#panel details.sek').forEach(d => { d.open = buka; ED.buka[d._k] = buka; }); try { setPref('buka', ED.buka); } catch (e){} }
// ---- proyek baru / episode berikutnya ----
function nomorEpisode(){ const m = String(P.judul || '').match(/Eps\s*(\d+)/i); return m ? +m[1] : 1; }
function rakitProyekBaru(S, ep){ const a0 = P.adegan.find(a => a.id === S.lokasi) || P.adegan[0], q = JSON.parse(JSON.stringify(P)), dur = Math.max(5, +S.dur || 30);
  const judulKartu = ep ? 'Eps ' + S.no + (S.judul ? ' · ' + S.judul : '') : (S.judul || 'Proyek baru');
  q.judul = ep ? 'Absen Eps ' + S.no + (S.judul ? ': ' + S.judul : '') : (S.judul || 'Proyek baru'); q.adegan = [{id:a0.id, nama:a0.nama, t0:0, t1:dur}]; q.TOTAL = dur;
  const tpl = P.SHOTS.find(s => s.sc === a0.id) || P.SHOTS[0]; q.SHOTS = [{...JSON.parse(JSON.stringify(tpl)), t0:0, t1:dur, sc:a0.id}];
  const st = {}; P.EV.slice().sort((x, y) => x.t - y.t).forEach(e => { if (e.t > a0.t0 + .5) return; const o = {...e.o}; const pts = o.jalanSpec && o.jalanSpec.pts; if (pts && pts.length) o.pos = [...pts[pts.length - 1]]; delete o.jalanSpec; st[e.id] = {...(st[e.id] || {}), ...o}; });
  q.EV = Object.keys(st).map((id, i) => ({t:0, id, o:st[id], sc:a0.id, n:i + 1}));
  q.LINES = []; q.TRACKS = []; q.EXTRA = []; q.LOOK = []; q.CUACA = []; q.LENSA = []; q.RAMAI = []; q.BENDA = []; q.KURVA = [];
  q.CARDS = S.kartu ? [{t0:.3, t1:Math.min(4, dur - .2), teks:'ABSEN\\N' + judulKartu, gaya:'judul'}] : []; return q; }
async function buatProyekBaru(S, ep){ if (ED.kunci) return toast('Proyek sedang dikunci (mode baca).'); try { if (S.unduh) await simpanProyek(false); } catch (e){}
  simpanVersi('Sebelum ' + (ep ? 'episode ' + S.no : 'proyek baru')); const q = rakitProyekBaru(S, ep); dorong(); P = q; P.TRACKS = P.TRACKS || []; ED.sel = null; ED.pilihEv = null; ED.t = 0; ED.bebas = false; ED.tab = 'dialog'; sinkron(); segar();
  toast((ep ? 'Episode ' + S.no : 'Proyek baru') + ' siap. Proyek sebelumnya tersimpan sebagai versi dan bisa diurungkan (Ctrl+Z).', 5000); }
function dialogBaru(mode){ const d = $('#dlg'); if (!d) return; let ep = mode === 'episode'; const lok = P.adegan.map(a => [a.id, a.nama || a.id]), bers = [...P.CARDS].reverse().find(c => c.gaya === 'bersambung');
  const S = {no:nomorEpisode() + 1, judul:'', lokasi:(ep ? P.adegan[P.adegan.length - 1] : P.adegan[0]).id, dur:ep ? 60 : 30, unduh:true, kartu:true};
  const gambar = () => { d.replaceChildren(el('h2', {}, ep ? 'Episode berikutnya' : 'Proyek baru'),
    el('div', {class:'row2', style:'margin-bottom:6px'}, el('button', {class:'btn' + (!ep ? ' pr' : ''), onclick:() => { ep = false; S.dur = 30; S.lokasi = P.adegan[0].id; gambar(); }}, 'Proyek kosong'), el('button', {class:'btn' + (ep ? ' pr' : ''), onclick:() => { ep = true; S.dur = 60; S.lokasi = P.adegan[P.adegan.length - 1].id; gambar(); }}, 'Episode berikutnya')),
    el('p', {class:'note'}, ep ? 'Mulai episode baru dengan pengaturan yang sama: tokoh, tampilan teks, kredit, watermark, gerak, bibir, wajah, pose tersimpan, dan ekspor. Dialog, kamera, aksi, dan suara dikosongkan.' : 'Mulai dari layar kosong dengan pengaturan yang sama. Dialog, kamera, aksi, dan suara dikosongkan.'),
    ep ? FD('Nomor episode', numIn(S.no, x => { S.no = Math.max(1, Math.round(x ?? S.no)); }, {step:1, min:1})) : null,
    FD(ep ? 'Judul episode' : 'Judul proyek', el('input', {value:S.judul, placeholder:ep ? 'mis. Kenalan di Kantin' : 'mis. Uji adegan', oninput:e => { S.judul = e.target.value; }})),
    FD('Lokasi awal', pilihIn(lok, S.lokasi, x => { S.lokasi = x; })), FD('Durasi awal (dtk)', numIn(S.dur, x => { S.dur = Math.max(5, x ?? 30); }, {step:5, min:5})),
    FD('Kartu judul', cekIn(S.kartu, x => { S.kartu = x; })), FD('Unduh berkas proyek sekarang', cekIn(S.unduh, x => { S.unduh = x; })),
    ep && bers ? el('p', {class:'note'}, 'Akhir episode sebelumnya: ' + String(bers.teks).replace(/\\N/g, ' ')) : null,
    el('p', {class:'note'}, 'Proyek yang sekarang disimpan otomatis sebagai versi di browser, dan perubahan ini bisa diurungkan dengan Ctrl+Z. Tokoh dimulai dari posisi awal lokasi yang dipilih. Durasi bisa diperpanjang nanti dengan menarik blok kamera.'),
    el('div', {class:'row2', style:'margin-top:8px'}, el('button', {class:'btn pr', style:'min-height:44px', onclick:() => { d.close(); buatProyekBaru(S, ep); }}, ep ? 'Buat episode' : 'Buat proyek'), el('button', {class:'btn', style:'min-height:44px', onclick:() => d.close()}, 'Batal'))); };
  gambar(); d.showModal(); }
function panelBaruProyek(p){ p.append(el('h3', {}, 'Proyek dan episode'), el('p', {class:'note'}, 'Mulai pekerjaan baru tanpa kehilangan yang lama. Yang sekarang tersimpan sebagai versi, dan perubahannya bisa diurungkan.'),
  el('div', {class:'row2'}, el('button', {class:'btn pr', onclick:() => dialogBaru('proyek')}, '＋ Proyek baru'), el('button', {class:'btn pr', onclick:() => dialogBaru('episode')}, 'Episode berikutnya →')),
  el('div', {class:'row2', style:'margin-top:6px'}, el('button', {class:'btn', onclick:() => bukaBawaan(1)}, '🎬 Buka Episode 1 bawaan'), el('button', {class:'btn', onclick:() => bukaBawaan(2)}, '🎬 Buka Episode 2 bawaan'), el('button', {class:'btn', onclick:() => bukaBawaan(3)}, '🎬 Buka Episode 3 bawaan'), el('button', {class:'btn', onclick:() => bukaBawaan(4)}, '🎬 Buka Episode 4 bawaan'))); }
function bukaBawaan(no){ const src = no === 4 ? (typeof PROYEK_EPS4 !== 'undefined' ? PROYEK_EPS4 : null) : no === 3 ? (typeof PROYEK_EPS3 !== 'undefined' ? PROYEK_EPS3 : null) : no === 2 ? (typeof PROYEK_EPS2 !== 'undefined' ? PROYEK_EPS2 : null) : PROYEK_BAWAAN; if (!src) return; if (!confirm('Buka Episode ' + no + ' bawaan? Proyek yang sekarang tersimpan sebagai versi dan bisa diurungkan (Ctrl+Z).')) return; simpanVersi('Sebelum buka Episode ' + no); dorong(); P = JSON.parse(JSON.stringify(src)); P.TRACKS = P.TRACKS || []; ED.sel = null; ED.pilihEv = null; ED.t = 0; ED.bebas = false; ED.tab = 'dialog'; sinkron(); segar(); toast('Episode ' + no + ' bawaan dibuka.', 4000); }
PANDUAN.push(['tataletak', 'Ukuran pratinjau, mode, dan proyek baru', 'ui', [
  'Tombol ⛶ di bilah atas mengganti ukuran pratinjau: Normal, Lebar (panel disembunyikan dan timeline diperkecil), dan Penuh (hanya layar film). Pintasan: tombol F. Di HP, putar ke samping supaya layar film lebih besar.',
  'Seret garis pemisah di antara layar film dan panel (lebar panel) atau timeline (tinggi timeline) untuk menyesuaikan sendiri. Ukurannya diingat.',
  'Mode Sederhana menampilkan alat utama saja, melipat bagian panel yang jarang dipakai, dan menyembunyikan baris timeline yang masih kosong. Mode Lengkap menampilkan semuanya. Semua alat tetap ada di tab “Lainnya”.',
  'Setiap bagian panel bisa dilipat atau dibuka dengan mengetuk judulnya. Tombol Buka semua dan Tutup semua ada di atas panel.',
  'Tombol ＋ Baru (atau tab Proyek) membuka Proyek baru dan Episode berikutnya. Proyek yang sekarang disimpan sebagai versi, dan bisa diurungkan dengan Ctrl+Z.']]);
