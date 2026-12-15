# isi adegan Eps 2 (dijalankan dari arahan_eps2.py)
import math
PI = math.pi
SEMUA_DUDUK = ['arief', 'rendy', 'dhimas', 'elsa', 'rahmat', 'umi'] + NPC
def lihatf(t, id, sc, target, f=.9, rd=.5, expr=None, n=0, **o):
    tg = POS[target] if isinstance(target, str) else target
    q = dict(ry=round(hadap(POS[id], tg)*f, 3), rd=rd, **o)
    if expr: q['expr'] = expr
    E(t, id, sc, n, **q)

# ======================= HOOK =======================
sc = 'hook'
for i in ('arief', 'rendy'): duduk(0, i, sc)
langit(sc, 0, 3.6); lampu(sc, 0, 3.6, [(.35, .5), (.8, .9)]); kedip_cahaya([(.35, .5), (.8, .9)])
L('malikhantu', 'Malik_1', 1.5, '(berbisik) ...hadir.', gaib=True)
E(2.7, 'arief', sc, 1, expr='kaget')
S(0, 1.2, sc, 'tetap', [[-58.6, 2.0, 3.6], [-58.6, 3.78, 5.5], 50])
S(1.2, 2.7, sc, 'tetap', [[-58.55, 1.62, 5.1], [-57.62, 1.58, 5.5], 28])
S(2.7, 3.6, sc, 'depan', ['arief', .5, 0, 0, 22])

# ======================= KELAS 1 =======================
sc = 'kelas1'; t0 = T_K1
langit(sc, t0, T_K2); lampu(sc, t0, T_K2, [(28.75, 28.9)]); kedip_cahaya([(28.75, 28.9)])
for i in SEMUA_DUDUK:
    if i in ('arief', 'rendy'): continue
    duduk(t0, i, sc)
# obrolan sebelum Bu Mela bicara
# pasangan ngobrol: utamanya dengan bangku sebelah (lintas meja), sisa dipasangkan terdekat
_baris = {}
for _i in NPC + ['dhimas', 'elsa', 'rahmat', 'umi']: _baris.setdefault(POS[_i][1], []).append(_i)
pasangan, _sisa = [], []
for _z in sorted(_baris, reverse=True):
    _r = sorted(_baris[_z], key=lambda i: POS[i][0]); _k = 1
    _sisa += [_r[0]]
    while _k + 1 < len(_r): pasangan.append((_r[_k], _r[_k+1])); _k += 2
    if _k < len(_r): _sisa.append(_r[_k])
    if len(_r) == 2: pasangan.append((_r[0], _r[1])); _sisa.remove(_r[0])
while len(_sisa) > 1:
    _a = _sisa.pop(0); _b = min(_sisa, key=lambda i: math.hypot(POS[i][0]-POS[_a][0], POS[i][1]-POS[_a][1]))
    if math.hypot(POS[_b][0]-POS[_a][0], POS[_b][1]-POS[_a][1]) < 2.6: pasangan.append((_a, _b)); _sisa.remove(_b)
for k, (a, b) in enumerate(pasangan):
    lihatf(t0 + .05*k, a, sc, b, rd=.4, expr='senyumkecil' if k % 2 else 'netral'); lihatf(t0 + .05*k, b, sc, a, rd=.4, expr='bercanda' if k % 3 == 0 else 'senyumkecil')
    tt = t0 + .3*k
    for j in range(4):
        if tt + j*1.7 > 10.2: break
        E(tt + j*1.7, a if j % 2 == 0 else b, sc, 2, mu='a'); E(tt + j*1.7, b if j % 2 == 0 else a, sc, 2, mu=None)
for (a, b) in pasangan[::2]:
    for tl in (5.1, 7.6):
        E(tl, a, sc, 3, expr='tertawa'); E(tl + 1.2, a, sc, 3, expr='senyumkecil')
for a, b in pasangan:
    for x in (a, b): E(10.2, x, sc, 4, mu=None)
    lihatf(10.35, a, sc, (POS[a][0], POS[a][1] + 5), f=1, rd=.6, expr='netral'); lihatf(10.35, b, sc, (POS[b][0], POS[b][1] + 5), f=1, rd=.6, expr='netral')
# Bu Mela masuk
E(t0, 'mela', sc, 0, pos=[-55.0, 14.2], ry=PI, pose=None, expr='netral')
E(4.2, 'mela', sc, 1, jalanSpec={'pts': [[-55.0, 14.2], [-55.0, 10.8], [-56.8, 10.8], list(MELA_DEPAN)], 'v': 1.2, 'ryAkhir': PI, 'gaya': 'jalan'})
E(10.7, 'mela', sc, 2, expr='tersenyum')
# Arief & Rendy menyusul
E(t0, 'arief', sc, 0, pos=[-54.0, 12.6], ry=PI, pose=None, expr='netral')
E(t0, 'rendy', sc, 0, pos=[-54.0, 13.5], ry=PI, pose=None, expr='netral')
E(8.6, 'arief', sc, 1, jalanSpec={'pts': [[-54.0, 12.6], [-54.6, 10.8], [-56.3, 10.8], [-56.3, 5.5]], 'v': 1.2, 'ryAkhir': -PI/2, 'gaya': 'jalan'})
E(8.95, 'rendy', sc, 1, jalanSpec={'pts': [[-54.0, 13.5], [-54.6, 10.8], [-56.3, 10.8], [-56.3, 6.5]], 'v': 1.2, 'ryAkhir': PI, 'gaya': 'jalan'})
L('mela', 'Bu_mela_1', 10.8, 'Selamat pagi, anak-anak. Duduk yang rapi. Ibu akan absen satu-satu.', 'tersenyum')
E(15.9, 'arief', sc, 3, pose='tunjuk', expr='netral')
L('arief', 'Arief_1', 16.2, '(menunjuk) Ini kosong, kan?', 'netral')
E(17.6, 'arief', sc, 3, pose=None)
L('rendy', 'Rendy_1', 17.5, 'Kosong sih. Tapi kok anak-anak pada nggak mau duduk di situ, ya?', 'netral')
lihatf(17.4, 'dhimas', sc, 'arief', f=.8, rd=.5, n=5)
L('dhimas', 'Dhimas_1', 22.4, '(berbisik) Kata kakak kelas, bangku itu sial.', 'jahil')
E(25.4, 'dhimas', sc, 5, ry=0, rd=.5, expr='netral')
L('arief', 'Arief_2', 25.9, 'Ah, bangku ya bangku.', 'netral')
# duduk (dipotong kamera)
E(27.95, 'arief', sc, 6, pos=list(POS['arief']), ry=0, duduk=True, expr='netral', pose=None)
E(27.95, 'rendy', sc, 6, pos=list(POS['rendy']), ry=0, duduk=True, expr='netral', pose=None)
lihatf(29.0, 'umi', sc, 'elsa', f=1, rd=.8, expr='waswas')
L('umi', 'Umi_1', 30.0, '(berbisik, ke Elsa) Sa, kamu ngerasa dingin nggak?', 'waswas')
lihatf(30.2, 'elsa', sc, 'umi', f=1, rd=.5, n=7)
L('elsa', 'Elsa_1', 33.0, 'Itu AC. Ya ampun.', 'ketus')
L('umi', 'Umi_2', 36.6, 'Kelas ini nggak ada AC.', 'datar')
depan(38.9, 'elsa', sc, expr='netral', rd=.6, n=7, kp=[0, .2])
E(39.2, 'umi', sc, 8, ry=0, rd=.8, expr='netral')
# absen
E(39.9, 'mela', sc, 3, pose='bacaabsen', expr='netral')
L('mela', 'Bu_mela_2', 40.6, 'Rahmat?', 'netral')
L('rahmat', 'Rahmat_1', 41.7, 'Hadir, Bu!', 'semangat')
L('mela', 'Bu_mela_3', 43.3, 'Rendy?', 'netral')
L('rendy', 'Rendy_2', 44.4, 'Hadir!', 'netral')
E(47.0, 'mela', sc, 4, expr='bingung')
L('mela', 'Bu_mela_4', 47.3, '...Malik?', 'bingung')
E(49.2, 'mela', sc, 5, expr='pucat')
E(50.9, 'mela', sc, 6, pose='tutupbuku', expr='gugup')
L('mela', 'Bu_mela_5', 51.2, '(gugup, tertawa kaku) Maaf, daftar tahun lalu terselip. Ibu lanjut.', 'gugup')
E(52.4, 'mela', sc, 7, expr='tawakaku')
E(56.0, 'mela', sc, 7, expr='netral', pose=None)
E(56.6, 'arief', sc, 8, kp=[0, .45])
L('malikhantu', 'Malik_1', 58.2, '(berbisik) ...hadir.', gaib=True)
E(58.5, 'arief', sc, 9, kp=[0, 0], expr='kaget')
E(59.9, 'arief', sc, 9, ry=-.9, rd=.4); E(60.9, 'arief', sc, 9, ry=.9, rd=.45); E(62.0, 'arief', sc, 9, ry=0, rd=.4)
E(57.0, 'rendy', sc, 9, kp=[0, .5])
# kamera kelas 1
S(t0, 6.8, sc, 'tetap', [[-54.8, 1.6, 9.3], [-60.5, 1.3, 8.3], 50, [-54.8, 1.6, 6.9], [-60.5, 1.3, 5.9]])
S(6.8, 8.6, sc, 'rel', ['mela', 2.3, 1.6, -1.6, 2.0, 40])
S(8.6, 15.9, sc, 'tetap', [[-61.6, 2.1, 11.7], [-58.8, .9, 5.5], 60])
S(15.9, 22.4, sc, 'tetap', [[-58.4, 2.0, 4.4], [-56.4, 1.3, 6.0], 44])
S(22.4, 25.9, sc, 'depan', ['dhimas', .8, 0, 0, 32])
S(25.9, 27.95, sc, 'depan', ['arief', 1.0, 0, 0, 32])
S(27.95, 28.55, sc, 'tetap', [[-63.3, 3.5, 3.3], [-57.4, 1.0, 5.5], 45])
S(28.55, 29.4, sc, 'tetap', [[-58.6, 2.0, 3.6], [-58.6, 3.78, 5.5], 50])
S(29.4, 32.8, sc, 'depan', ['umi', .8, 0, 0, 32])
S(32.8, 36.4, sc, 'depan', ['elsa', .8, 0, 0, 32])
S(36.4, 39.0, sc, 'depan', ['umi', .8, 0, 0, 32])
S(39.0, 40.5, sc, 'depan', ['elsa', .8, 0, 0, 32])
S(40.5, 41.5, sc, 'depan', ['mela', 1.7, 0, 0, 34])
S(41.5, 43.1, sc, 'depan', ['rahmat', .8, 0, 0, 32])
S(43.1, 44.2, sc, 'depan', ['mela', 1.7, 0, 0, 34])
S(44.2, 45.8, sc, 'depan', ['rendy', .8, 0, 0, 32])
S(45.8, 47.4, sc, 'tetap', [[-59.0, 1.95, 9.6], [-59.4, 1.5, 10.85], 32])
S(47.4, 51.3, sc, 'tetap', [[-59.4, 2.2, 8.9], [-59.4, 2.12, 10.95], 28, [-59.4, 2.15, 9.9], [-59.4, 2.12, 10.95]])
S(51.3, 56.3, sc, 'depan', ['mela', 1.7, 0, 0, 34])
S(56.3, 58.1, sc, 'tetap', [[-63.3, 3.5, 3.3], [-57.4, 1.0, 5.5], 45])
S(58.1, 59.6, sc, 'tetap', [[-58.55, 1.62, 5.1], [-57.62, 1.58, 5.5], 28])
S(59.6, 61.0, sc, 'depan', ['arief', .5, 0, 0, 22])
S(61.0, T_K2, sc, 'tetap', [[-59.0, 2.1, 6.9], [-57.4, 1.4, 5.5], 36])

# ======================= KELAS 2 =======================
sc = 'kelas2'; t0 = T_K2
langit(sc, t0, T_END); lampu(sc, t0, T_END, []); P['HANTU'] = {'id': 'malikhantu', 'opasitas': .38, 'masuk': .5, 'keluar': .7, 'jendela': []}
for i in SEMUA_DUDUK + ['malikhantu']: duduk(t0, i, sc)
E(t0, 'tono', sc, 0, pos=[-54.3, 10.8], ry=-PI/2, pose=None, expr='tersenyum')
E(64.0, 'tono', sc, 1, jalanSpec={'pts': [[-54.3, 10.8], [-56.8, 10.8], list(TONO_DEPAN)], 'v': 1.15, 'ryAkhir': PI, 'gaya': 'jalan'})
L('tono', 'Pak_tono_1', 69.6, 'Assalamualaikum, anak-anak. Hari ini kita mulai dari satu kata sederhana: sabar. Ada yang tahu artinya?', 'tersenyum')
E(77.0, 'dhimas', sc, 2, ang={'aR': {'d': 2.6, 'p': 0, 's': .2, 't': .2}}, expr='jahil')
L('dhimas', 'Dhimas_2', 77.4, '(angkat tangan) Nunggu bakwan Bu Dini jadi, Pak!', 'jahil')
E(79.6, 'dhimas', sc, 2, ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}}, expr='senyumlebar')
E(79.6, 'tono', sc, 2, expr='tersenyum')
for i in NPC[:12]: E(79.7, i, sc, 3, expr='tertawa'); E(81.0, i, sc, 3, expr='netral')
TRACKS.append({'nama': 'Tawa kelas', 'berkas': 'Efek_tawa_siswa', 't': 79.7, 'vol': .9, 'fadeIn': .1, 'fadeOut': 1.0, 'off': 0, 'loop': False, 'jenis': 'sfx'})
E(80.8, 'tono', sc, 3, expr='hangat')
L('tono', 'Pak_tono_2', 81.0, 'Hampir benar, Dhimas. Bukan cuma menunggu, tapi menahan diri sambil tetap berbaik sangka. Siapa yang mau menjelaskan lebih lengkap?', 'hangat')
E(89.9, 'tono', sc, 4, expr='netral', pose='menulispapan', ry=0, rd=.6)
# kelas hening: murid saling pandang
for k, (a, b) in enumerate(pasangan[:6]): lihatf(90.3 + .1*k, a, sc, b, f=.6, rd=.6)
L('malikhantu', 'Malik_2', 92.2, '(berbisik, lembut) Sabar itu... menahan diri dari mengeluh, tapi tetap berusaha. Kata Pak Tono dulu.', 'rindu')
for k, (a, b) in enumerate(pasangan[:6]): depan(98.6 + .1*k, a, sc, rd=.5)
lihatf(99.3, 'arief', sc, 'rendy', f=1, rd=.3, expr='kaget')
E(100.0, 'arief', sc, 5, expr='bingung')
L('arief', 'Arief_3', 99.9, '(berbisik) Ren, lo barusan ngomong?', 'bingung')
lihatf(101.0, 'rendy', sc, 'arief', f=1, rd=.4, expr='bingung')
L('rendy', 'Rendy_3', 102.2, '(bingung) Gue? Dari tadi gue cuma ngitung bulu mata Rahmat.', 'bingung')
E(104.6, 'rendy', sc, 5, expr='bercanda')
lihatf(105.9, 'rahmat', sc, 'rendy', f=1, rd=.35, expr='kesal')
L('rahmat', 'Rahmat_2', 106.2, 'Heh!', 'kesal')
depan(107.0, 'rahmat', sc, rd=.5, expr='netral')
depan(107.0, 'rendy', sc, rd=.5, expr='netral'); depan(107.1, 'arief', sc, rd=.5, expr='bingung')
E(107.3, 'arief', sc, 6, ang={'aR': {'d': 2.4, 'p': .3, 's': -.5, 't': 2.0}})
E(108.8, 'arief', sc, 6, ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}}, expr='netral')
E(109.0, 'tono', sc, 5, pose=None)
E(110.7, 'tono', sc, 6, ry=hadap(TONO_DEPAN, POS['malikhantu']), rd=1.3, expr='heran')
E(112.3, 'tono', sc, 6, expr='haru')
E(112.6, 'tono', sc, 6, ry=0, rd=.7)
E(113.4, 'tono', sc, 7, pose='menulispapan')
E(114.9, 'tono', sc, 8, pose=None, ry=PI, rd=.7, expr='haru')
L('tono', 'Pak_tono_3', 115.1, 'Sabar, sebagaimana yang pernah diajarkan kepada saya, adalah menahan diri dari mengeluh sambil tetap berusaha. Bagus sekali jawaban dari belakang.', 'haru')
for k, (a, b) in enumerate(pasangan): lihatf(125.2 + .08*k, a, sc, b, f=.7, rd=.5)
lihatf(127.0, 'elsa', sc, 'umi', f=1, rd=.4, expr='heran')
L('elsa', 'Elsa_2', 127.2, '(berbisik, ke Umi) Siapa yang jawab?', 'heran')
lihatf(128.7, 'umi', sc, 'elsa', f=.6, rd=.5, expr='senyumtipis', kp=[0, .3])
L('umi', 'Umi_3', 129.2, '(menunduk, tersenyum samar) Mungkin seseorang yang sudah lama menunggu giliran.', 'senyumtipis')
L('elsa', 'Elsa_3', 133.5, 'Kamu aneh, Mi.', 'sinis')
E(135.2, 'malikhantu', sc, 5, ang={'aR': {'d': 1.9, 'p': .2, 's': -.3, 't': 2.2}, 'aL': {'d': 1.9, 'p': .2, 's': -.3, 't': 2.2}}, expr='bahagia')
P['HANTU']['jendela'].append([135.2, 138.6])
L('malikhantu', 'Malik_3', 136.2, '(lirih, haru) Beliau dengar aku...', 'haru')
E(138.6, 'tono', sc, 9, pose='berdoa', ry=0, rd=1.0, expr='haru')
E(139.2, 'tono', sc, 9, mu='a')
# kamera kelas 2
S(t0, 69.6, sc, 'tetap', [[-62.3, 1.7, 11.4], [-58.2, 1.3, 8.8], 48])
S(69.6, 77.4, sc, 'depan', ['tono', 1.7, 0, 0, 34])
S(77.4, 79.9, sc, 'samping', ['dhimas', .55, -.25, 26])
S(79.9, 81.0, sc, 'depan', ['tono', 1.1, 0, 0, 30])
S(81.0, 85.5, sc, 'depan', ['tono', 1.7, 0, 0, 34])
S(85.5, 92.3, sc, 'tetap', [[-61.6, 2.1, 11.7], [-58.8, .9, 5.5], 60])
S(92.3, 99.3, sc, 'tetap', [[-56.7, 2.1, 3.0], [-57.4, 1.55, 5.5], 36])
S(99.3, 109.0, sc, 'tetap', [[-58.2, 3.3, 6.9], [-57.3, 1.45, 5.49], 38])
S(109.0, 109.9, sc, 'tetap', [[-58.0, 1.8, 11.15], [-59.4, 1.8, 11.8], 26])
S(109.9, 110.9, sc, 'tetap', [[-59.9, 2.2, 9.5], [-59.9, 1.9, 11.2], 36])
S(110.9, 112.8, sc, 'depan', ['tono', 1.1, 0, 0, 26])
S(112.8, 114.9, sc, 'tetap', [[-58.0, 1.8, 11.15], [-59.4, 1.8, 11.8], 26])
S(114.9, 120.7, sc, 'depan', ['tono', 1.3, 0, 0, 28])
S(120.7, 123.5, sc, 'tetap', [[-61.6, 2.1, 11.7], [-58.8, .9, 5.5], 60])
S(123.5, 127.2, sc, 'tetap', [[-63.3, 3.5, 3.3], [-58.8, 1.0, 6.5], 52])
S(127.2, 129.2, sc, 'depan', ['elsa', .8, 0, 0, 32])
S(129.2, 133.4, sc, 'depan', ['umi', .8, 0, 0, 32])
S(133.4, 135.2, sc, 'depan', ['elsa', .8, 0, 0, 32])
S(135.2, 138.6, sc, 'tetap', [[-57.0, 3.3, 6.7], [-57.63, 1.6, 4.11], 30])
S(138.6, 140.4, sc, 'tetap', [[-59.9, 1.9, 8.8], [-59.9, 1.7, 11.5], 40])
S(140.4, T_END, sc, 'tetap', [[-59.9, 2.05, 11.85], [-59.9, 2.0, 11.05], 22])
CARDS.append({'t0': 3.9, 't1': 8.0, 'teks': 'ABSEN\\NEps 2 · Yang Menjawab dari Belakang', 'gaya': 'judul'})
CARDS.append({'t0': 141.2, 't1': T_END, 'teks': 'BERSAMBUNG KE EPS 3\\N"Pak Tono menangis. Siapa yang beliau dengar?"', 'gaya': 'bersambung'})
# suara
TRACKS.append({'nama': 'Obrolan kelas', 'berkas': 'Keramaian_kelas', 't': 3.6, 'vol': .5, 'fadeIn': .6, 'fadeOut': .8, 'off': 0, 'loop': False, 'durS': 7.0, 'jenis': 'sfx'})
# volume suara dari kekuatan rekaman
for l in LINES:
    r = SU[l['suara']]['_rms']; tgt = .06 if ('berbisik' in l['teks'] or l['id'] == 'malikhantu') else .09
    l['vol'] = round(min(1.8, max(.3, tgt/r)), 2)
LINES.sort(key=lambda l: l['t0'])
