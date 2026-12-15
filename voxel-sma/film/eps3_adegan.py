# isi adegan Eps 3 (dijalankan dari arahan_eps3.py)
import math
PI = math.pi
SEMUA_DUDUK = ['arief', 'rendy', 'dhimas', 'elsa', 'rahmat', 'umi'] + NPC
def lihatf(t, id, sc, target, f=.9, rd=.5, expr=None, n=0, **o):
    tg = POS[target] if isinstance(target, str) else target
    q = dict(ry=round(hadap(POS[id], tg)*f, 3), rd=rd, **o)
    if expr: q['expr'] = expr
    E(t, id, sc, n, **q)

# ---------------- waktu (detik) ----------------
T_HOOK = 3.6
T_SORE = 51.2          # akhir adegan sore (Adegan 5)
T_PAGI = T_SORE + 42.2   # akhir Adegan 1
T_GURU = T_PAGI + 25.0   # akhir Adegan 2
T_END = T_GURU + 30.6    # akhir Adegan 3
P['adegan'] = [{'id': 'hook', 'nama': 'Hook', 't0': 0.0, 't1': T_HOOK},
               {'id': 'sore', 'nama': 'Kelas X-2: sore', 't0': T_HOOK, 't1': T_SORE},
               {'id': 'pagi', 'nama': 'Kelas X-2: pagi (Bu Bela)', 't0': T_SORE, 't1': T_PAGI},
               {'id': 'guru', 'nama': 'Ruang guru', 't0': T_PAGI, 't1': T_GURU},
               {'id': 'taman', 'nama': 'Taman sekolah', 't0': T_GURU, 't1': T_END}]
P['TOTAL'] = T_END
HJ = []   # jendela tampil Malik (hantu)
P['HANTU'] = {'id': 'malikhantu', 'opasitas': .38, 'masuk': .5, 'keluar': .7, 'jendela': HJ}

# ---------------- cahaya ----------------
LOOK_PAGI = dict(sunI=.82, sunC='#fff0d6', hemiI=.72, hemiC='#e4f2ff', hemiG='#8f9b72', bg='#b9def2', exp=1, az=-49.97, el=56.86)
LOOK_SORE = dict(sunI=1.5, sunC='#ff8a36', hemiI=.55, hemiC='#ffcc96', hemiG='#8a6a48', bg='#f3a060', exp=1, az=90, el=10)
LOOK.append({'t': 0, 'dur': 0, **LOOK_SORE})
LOOK.append({'t': T_SORE, 'dur': 0, **LOOK_PAGI})

# ---------------- objek ----------------
FL = .3
Y_MEJA = FL + .77   # permukaan meja siswa (m, mutlak)
def pensil(id, sc, t0, t1, x, z, yc, ry=0, rx=0, rz=0, kf=None, huruf='M', ukuran=(.014, .105, .014)):
    b = {'id': id, 'bentuk': 'pensil', 'ukuran': list(ukuran), 'pos': [x, z], 'yc': yc, 'ry': ry, 'rx': rx, 'rz': rz, 'huruf': huruf, 'warna': '#d9a53a', 't0': round(t0, 3), 't1': round(t1, 3)}
    if kf: b['kf'] = kf
    BENDA.append(b)
def lantai_kelas(sc, t0, t1, kedip_semua=False):
    langit(sc, t0, t1)
    if kedip_semua: lampu(sc, t0, t1, [(t0, t1)])
    else: lampu(sc, t0, t1, [])

# ======================= HOOK (0 - 3.6): pensil menggelinding ke ujung sepatu =======================
sc = 'hook'
lantai_kelas(sc, 0, T_HOOK, True)
E(0, 'arief', sc, 0, pos=[-56.0, 10.8], ry=-PI/2, pose=None, expr='netral', tas=True)
E(2.6, 'arief', sc, 1, expr='kaget')
X_STOP = -56.30
def kf_gelinding(ta, tb, x0, x1, z, ry=90):
    # perlambatan halus; putaran dibuat lambat agar tidak berkedip di 24 fps
    n = 8; K = []
    for i in range(n + 1):
        u = i/n; e = 1 - (1 - u)**1.8
        K.append({'t': round(ta + (tb - ta)*u, 3), 'x': round(x0 + (x1 - x0)*e, 4), 'z': z, 'rx': round(-(tb - ta)*u*300, 1), 'yc': FL + .0072, 'ry': ry, 'rz': 90})
    return K
pensil('pensil_hook', sc, 0, T_HOOK, -57.6, 10.8, FL + .0072, ry=90, rz=90, kf=kf_gelinding(.7, 2.9, -57.6, X_STOP, 10.8))
S(0, 1.5, sc, 'tetap', [[-58.5, FL + .09, 11.5], [-57.0, FL + .05, 10.8], 42, [-58.2, FL + .09, 11.4], [-56.9, FL + .05, 10.8]])
S(1.5, 2.8, sc, 'tetap', [[-57.5, FL + .12, 11.15], [-56.45, FL + .06, 10.8], 26])
S(2.8, T_HOOK, sc, 'tetap', [[-57.0, FL + .22, 11.05], [-56.3, FL + .08, 10.8], 24])
TRACKS.append({'nama': 'Pensil jatuh (hook)', 'berkas': 'E3_Suara_pensil_jatuh', 't': .15, 'vol': 1.0, 'fadeIn': 0, 'fadeOut': .3, 'off': 0, 'loop': False, 'jenis': 'sfx'})

# ======================= SORE (Adegan 5) =======================
sc = 'sore'; t0 = T_HOOK
lantai_kelas(sc, t0, T_SORE, True)
teman = {'rahmat': 11.0, 'umi': 10.4, 'elsa': 9.8, 'dhimas': 9.2}
duduk(t0, 'arief', sc)
E(t0, 'arief', sc, 0, kp=[0, .12])
E(t0, 'rendy', sc, 0, pos=[-56.5, 5.2], ry=hadap((-56.5, 5.2), POS['arief']), pose=None, expr='senyumkecil', tas=True)
for i, z in teman.items(): E(t0, i, sc, 0, pos=[-56.35, z], ry=0, pose=None, expr='netral', tas=True)
# dialog
L('rendy', 'Rendy_1', 8.2, 'Pulang bareng?', 'senyumkecil')
lihatf(8.2, 'arief', sc, 'rendy', f=1, rd=.4, n=2, expr='netral')
L('arief', 'Arief_1', 9.5, 'Duluan aja, ada yang ketinggalan.', 'netral')
E(9.5, 'rendy', sc, 3, expr='netral')
E(12.0, 'arief', sc, 3, ry=0, rd=.6)
E(12.4, 'rendy', sc, 3, ry=hadap((-56.5, 5.2), POS['arief']), rd=.1, expr='senyumkecil')
# teman pulang
for k, (i, tt) in enumerate([('rahmat', 11.2), ('umi', 11.5), ('elsa', 11.8), ('dhimas', 12.1), ('rendy', 12.4)]):
    z0 = teman.get(i, 5.2); x0 = -56.35 if i != 'rendy' else -56.5
    E(tt, i, sc, 4, jalanSpec={'pts': [[x0, z0], [-56.35, 9.6], [-56.2, 10.8], [-55.2, 10.8], [-54.5, 12.2], [-54.5, 16.0]], 'v': 1.6, 'ryAkhir': 0, 'gaya': 'jalan'})
    E(tt + 8, i, sc, 5, sembunyi=True)
# Arief sendirian: membuka laci, menemukan pensil
E(17.8, 'arief', sc, 5, kp=[0, .55], expr='netral')
pensil('pensil_meja', sc, 18.9, 33.6, -57.27, 5.98, Y_MEJA + .006, ry=6, rz=90, rx=110)
E(19.4, 'arief', sc, 6, expr='bingung')
L('arief', 'Arief_2', 20.5, 'M...?', 'bingung')
# Pak Mariyadi lewat jendela
E(t0, 'mariyadi', sc, 0, pos=[-55.5, 8.8], ry=PI, pose=None, expr='netral', sembunyi=True)
E(21.6, 'mariyadi', sc, 1, pos=[-55.5, 8.8], ry=PI, pose=None, expr='netral', sembunyi=False, bp=['piring'])
E(21.8, 'mariyadi', sc, 2, jalanSpec={'pts': [[-55.5, 8.8], [-55.5, 5.7]], 'v': 1.1, 'ryAkhir': -PI/2, 'gaya': 'jalan'})
BENDA.append({'id': 'gorengan', 'bentuk': 'gorengan', 'ukuran': [.16, .09, .12], 'pos': [-56.8, 5.7], 'yc': Y_MEJA + .05, 'ry': 20, 'warna': '#c9822b', 't0': 23.4, 't1': T_SORE})
E(23.4, 'mariyadi', sc, 3, expr='kaget', bp=[])
L('mariyadi', 'Pak_mariyadi_1', 23.9, 'Eh, Nak! Belum pulang?', 'kaget')
lihatf(24.4, 'arief', sc, (-55.5, 5.7), f=.9, rd=.5, n=7, expr='bingung')
L('arief', 'Arief_3', 26.2, 'Pak, itu... gorengan buat siapa?', 'bingung')
L('mariyadi', 'Pak_mariyadi_2', 29.2, 'Oh, itu... buat tikus. Iya, tikus. Pulang, Nak. Sudah sore.', 'gugup')
E(29.2, 'mariyadi', sc, 4, expr='gugup')
E(35.2, 'arief', sc, 8, kp=[0, .35]); E(35.7, 'arief', sc, 8, kp=[0, 0])
E(35.6, 'mariyadi', sc, 5, jalanSpec={'pts': [[-55.5, 5.7], [-55.5, 1.5]], 'v': 1.3, 'ryAkhir': PI, 'gaya': 'jalan'})
E(40.0, 'mariyadi', sc, 6, sembunyi=True)
# Arief pergi (berdiri dipotong kamera)
E(36.3, 'arief', sc, 9, pos=[-56.45, 5.6], ry=0, duduk=False, pose=None, kp=[0, 0], expr='netral', tas=True)
E(36.4, 'arief', sc, 10, jalanSpec={'pts': [[-56.45, 5.6], [-56.4, 9.8], [-56.0, 10.8]], 'v': 1.25, 'ryAkhir': PI/2, 'gaya': 'jalan'})
E(40.3, 'arief', sc, 11, ry=-PI/2, rd=.6, expr='ragu')
E(40.35, 'arief', sc, 12, expr='ragu')
# pensil pindah ke lantai (dipotong kamera), menggelinding ke ujung sepatu
pensil('pensil_lantai', sc, 41.1, T_SORE, -57.6, 10.8, FL + .0072, ry=90, rz=90, kf=kf_gelinding(41.5, 44.2, -57.6, -56.2, 10.8))
TRACKS.append({'nama': 'Pensil jatuh', 'berkas': 'E3_Suara_pensil_jatuh', 't': 41.0, 'vol': 1.0, 'fadeIn': 0, 'fadeOut': .3, 'off': 0, 'loop': False, 'jenis': 'sfx'})
E(44.2, 'arief', sc, 13, expr='takut')
E(45.0, 'arief', sc, 14, ry=PI/2, rd=.5, expr='pucat')
E(45.4, 'arief', sc, 15, jalanSpec={'pts': [[-56.0, 10.8], [-55.0, 10.8], [-54.5, 12.0], [-54.5, 16.0]], 'v': 2.3, 'ryAkhir': 0, 'gaya': 'jalan'})
# Malik di bangku belakang
E(t0, 'malikhantu', sc, 0, pos=list(POS['malikhantu']), ry=0, duduk=True, expr='netral', pose=None)
E(45.2, 'malikhantu', sc, 1, ry=hadap(POS['malikhantu'], (-56.0, 10.8)), rd=.8, expr='rindu')
HJ.append([45.0, 50.9])
L('malikhantu', 'Malik_1', 47.2, '(berbisik, polos, penuh harap) ...dia bisa dengar aku?', 'rindu')
# kamera sore
CARDS.append({'t0': 3.9, 't1': 8.0, 'teks': 'ABSEN\\NEps 3 · Pensil Huruf M', 'gaya': 'judul'})
S(t0, 8.0, sc, 'tetap', [[-54.3, 1.5, 6.9], [-58.2, 1.25, 5.5], 55, [-54.4, 1.5, 6.4], [-58.2, 1.25, 5.5]])
S(8.0, 9.4, sc, 'ots', ['arief', 'rendy', 32])
S(9.4, 12.0, sc, 'tetap', [[-57.1, 1.65, 7.4], [-57.1, 1.5, 5.4], 36])
S(12.0, 16.6, sc, 'tetap', [[-60.5, 1.7, 9.2], [-56.3, 1.3, 10.8], 50])
S(16.6, 17.8, sc, 'tetap', [[-55.9, 1.55, 10.85], [-58.0, 1.0, 5.5], 50, [-56.2, 1.5, 10.8], [-58.0, 1.0, 5.5]])
S(17.8, 19.5, sc, 'depan', ['arief', 1.0, 0, 0, 32])
S(19.5, 21.6, sc, 'tetap', [[-57.27, Y_MEJA + .2, 6.35], [-57.27, Y_MEJA, 5.98], 17])
S(21.6, 23.6, sc, 'tetap', [[-58.4, 1.55, 6.3], [-55.5, 1.75, 5.7], 46])
S(23.6, 26.0, sc, 'tetap', [[-56.95, 1.7, 5.7], [-55.5, 2.1, 5.7], 38])
S(26.0, 29.0, sc, 'depan', ['arief', 1.0, 0, 0, 32])
S(29.0, 35.0, sc, 'tetap', [[-56.95, 1.7, 5.7], [-55.5, 2.1, 5.7], 38])
S(35.0, 36.3, sc, 'depan', ['arief', 1.0, 0, 0, 32])
S(36.3, 40.9, sc, 'tetap', [[-57.9, 1.7, 3.4], [-56.1, 1.3, 10.8], 46])
S(40.9, 43.4, sc, 'tetap', [[-58.4, FL + .10, 11.45], [-56.2, FL + .10, 10.8], 40])
S(43.4, 45.0, sc, 'tetap', [[-57.0, FL + .24, 11.1], [-56.25, FL + .08, 10.8], 28])
S(45.0, T_SORE, sc, 'tetap', [[-58.9, 1.7, 7.4], [-57.2, 1.4, 4.2], 36, [-59.9, 1.85, 11.2], [-57.2, 1.4, 4.2]])

# ======================= PAGI (Adegan 1) =======================
sc = 'pagi'; t0 = T_SORE; tp = t0
lantai_kelas(sc, t0, T_PAGI)
for i in SEMUA_DUDUK: duduk(t0, i, sc)
BELA = (-59.6, 10.95)
E(t0, 'bela', sc, 0, pos=list(BELA), ry=PI, pose=None, expr='senyumlebar')
E(t0, 'malikhantu', sc, 0, pos=list(POS['malikhantu']), ry=0, duduk=True, expr='netral', pose=None)
R = lambda x: round(tp + x, 3)
L('bela', 'Bu_bela_1', R(1.0), 'Good morning, class! Today we will learn about... descriptive text!', 'senyumlebar')
E(R(1.2), 'bela', sc, 1, ang={'aR': {'d': 1.4, 'p': .9, 's': 0, 't': .5}}, expr='senyumlebar')
E(R(5.8), 'bela', sc, 1, ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}}, expr='tersenyum')
lihatf(R(6.9), 'dhimas', sc, 'rahmat', f=1, rd=.5, n=2, expr='jahil')
lihatf(R(7.0), 'rahmat', sc, (POS['rahmat'][0], POS['rahmat'][1] + 5), f=1, rd=.3, n=2, expr='netral')
L('dhimas', 'Dhimas_2', R(7.2), '(berbisik, mengejek) Bu Bela tiap hari seperti mau audisi film.', 'jahil')
L('bela', 'Bu_bela_2', R(10.9), '(centil) Dhimas, please describe the person next to you in English.', 'senyumlebar')
E(R(10.9), 'bela', sc, 3, ang={'aR': {'d': 1.6, 'p': .1, 's': .3, 't': 1.4}})
E(R(14.6), 'bela', sc, 3, ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}})
E(R(14.6), 'dhimas', sc, 3, expr='waswas')
L('dhimas', 'Dhimas_3', R(15.3), '(jahil, menoleh ke Rahmat) He is... fat... scared... and always... hungry.', 'jahil')
E(R(15.3), 'dhimas', sc, 4, expr='jahil')
lihatf(R(18.4), 'rahmat', sc, 'dhimas', f=1, rd=.4, n=4, expr='kesal')
L('rahmat', 'Rahmat_2', R(21.1), '(kesal, malu) Aku nggak gendut!', 'kesal')
L('bela', 'Bu_bela_3', R(22.7), '(tegas) In English, Rahmat!', 'serius')
E(R(22.7), 'bela', sc, 5, expr='serius', ang={'aR': {'d': 1.8, 'p': .1, 's': .3, 't': 1.0}})
E(R(24.9), 'bela', sc, 5, ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}})
L('rahmat', 'Rahmat_3', R(25.2), '(kesal, terbata) I am not... fat! I am... big boned!', 'kesal')
E(R(28.9), 'rahmat', sc, 6, expr='malu')
# kelas tertawa
for k, i in enumerate(NPC + ['elsa', 'umi', 'dhimas']): E(R(28.9) + .08*(k % 6), i, sc, 7, expr='tertawa'); E(R(31.0), i, sc, 7, expr='netral')
E(R(28.9), 'bela', sc, 6, expr='tertawa')
E(R(31.0), 'bela', sc, 6, expr='bingung')
TRACKS.append({'nama': 'Tawa kelas', 'berkas': 'Efek_tawa_siswa', 't': R(28.9), 'vol': .9, 'fadeIn': .1, 'fadeOut': .6, 'off': 0, 'loop': False, 'durS': 2.5, 'jenis': 'sfx'})
# buku jatuh dari meja Arief
T_B = R(31.7)   # saat membentur lantai
TRACKS.append({'nama': 'Buku jatuh', 'berkas': 'E3_Suara_buku_jatuh', 't': round(T_B - 2.5, 3), 'vol': 1.0, 'fadeIn': 0, 'fadeOut': .3, 'off': 0, 'loop': False, 'jenis': 'sfx'})
BENDA.append({'id': 'buku_meja', 'bentuk': 'kotak', 'ukuran': [.26, .03, .20], 'pos': [-56.75, 6.0], 'yc': Y_MEJA + .015, 'ry': 15, 'warna': '#3f6fa8', 't0': t0, 't1': round(T_B - .7, 3)})
BENDA.append({'id': 'buku_jatuh', 'bentuk': 'kotak', 'ukuran': [.26, .03, .20], 'pos': [-56.75, 6.0], 'yc': Y_MEJA + .015, 'ry': 15, 'warna': '#3f6fa8', 't0': round(T_B - .7, 3), 't1': R(34.2),
    'kf': [{'t': round(T_B - .7, 3), 'x': -56.75, 'z': 6.0, 'yc': Y_MEJA + .015, 'ry': 15, 'rx': 0, 'e': 's'},
           {'t': round(T_B - .42, 3), 'x': -56.55, 'z': 6.0, 'yc': Y_MEJA + .02, 'ry': 15, 'rx': 0},
           {'t': round(T_B - .24, 3), 'x': -56.45, 'z': 6.02, 'yc': FL + .5, 'ry': 30, 'rx': 70},
           {'t': round(T_B - .0, 3), 'x': -56.30, 'z': 6.05, 'yc': FL + .02, 'ry': 40, 'rx': 180},
           {'t': round(T_B + .12, 3), 'x': -56.27, 'z': 6.06, 'yc': FL + .07, 'ry': 40, 'rx': 180},
           {'t': round(T_B + .26, 3), 'x': -56.25, 'z': 6.06, 'yc': FL + .02, 'ry': 40, 'rx': 180}]})
BENDA.append({'id': 'buku_balik', 'bentuk': 'kotak', 'ukuran': [.26, .03, .20], 'pos': [-57.55, 6.1], 'yc': Y_MEJA + .015, 'ry': 5, 'warna': '#3f6fa8', 't0': R(34.2), 't1': T_PAGI})
# semua menoleh
for i in NPC + ['elsa', 'umi', 'dhimas', 'rahmat', 'rendy']: lihatf(T_B + .15, i, sc, 'arief', f=.8, rd=.25, n=8, expr='kaget')
# Arief memungut buku
E(T_B + .3, 'arief', sc, 8, kp=[0, .1], expr='kaget')
E(R(33.0), 'arief', sc, 9, kp=[0, .5], expr='malu')
E(R(33.2), 'arief', sc, 9, ang={'aR': {'d': .9, 'p': .4, 's': 0, 't': .3}})
E(R(34.4), 'arief', sc, 10, kp=[0, .05], ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}})
L('arief', 'Arief_4', R(33.1), '(canggung, malu) Maaf, Bu. Kesenggol.', 'malu')
# Malik berdiri samar di samping Arief
E(T_B - .6, 'malikhantu', sc, 1, pos=[-56.45, 4.9], ry=-PI/2, duduk=False, expr='rindu', pose=None)
E(T_B + .2, 'malikhantu', sc, 2, ang={'aR': {'d': 2.2, 'p': .25, 's': -.3, 't': 2.0}}, expr='sedih')
HJ.append([T_B - .4, R(41.7)])
L('malikhantu', 'Malik_2', R(35.7), '(berbisik, menyesal, polos) Aku nggak sengaja. Maaf. Aku cuma pengin tahu rasanya pegang buku lagi.', 'sedih')
# kamera pagi
S(tp, R(1.0), sc, 'tetap', [[-60.2, 3.05, 2.8], [-59.6, 1.7, 10.5], 56])
S(R(1.0), R(6.6), sc, 'depan', ['bela', 1.7, 0, 0, 34])
S(R(6.6), R(7.2), sc, 'tetap', [[-60.2, 3.05, 2.8], [-59.6, 1.7, 10.5], 56])
S(R(7.2), R(10.9), sc, 'tetap', [[-57.9, 1.85, 6.8], [-58.77, 1.7, 5.5], 30])
S(R(10.9), R(15.3), sc, 'depan', ['bela', 1.7, 0, 0, 34])
S(R(15.3), R(18.4), sc, 'tetap', [[-57.9, 1.85, 6.8], [-58.77, 1.7, 5.5], 30])
S(R(18.4), R(22.7), sc, 'tetap', [[-58.2, 1.9, 5.7], [-56.91, 1.7, 6.87], 30])
S(R(22.7), R(25.2), sc, 'depan', ['bela', 1.7, 0, 0, 34])
S(R(25.2), R(28.9), sc, 'tetap', [[-58.2, 1.9, 5.7], [-56.91, 1.7, 6.87], 30])
S(R(28.9), R(30.9), sc, 'tetap', [[-60.2, 3.05, 2.8], [-59.6, 1.7, 10.5], 56])
S(R(30.9), R(31.15), sc, 'tetap', [[-60.2, 3.05, 2.8], [-59.6, 1.7, 10.5], 56, [-60.2, 3.05, 2.8], [-56.4, 1.4, 6.0]])
S(R(31.15), R(32.6), sc, 'tetap', [[-56.4, FL + .6, 7.5], [-56.45, FL + .75, 6.0], 44])
S(R(32.6), R(33.0), sc, 'tetap', [[-60.2, 3.05, 2.8], [-59.6, 1.7, 10.5], 56])
S(R(33.0), T_PAGI, sc, 'tetap', [[-55.9, 2.3, 7.4], [-57.4, 1.5, 5.4], 34])

# ======================= RUANG GURU (Adegan 2) =======================
sc = 'guru'; t0 = T_PAGI; tg = t0
G = lambda x: round(tg + x, 3)
E(t0, 'mela', sc, 0, pos=[9.6, 32.9], ry=PI/2, pose=None, expr='tersenyum')
E(t0, 'bela', sc, 0, pos=[11.4, 32.9], ry=-PI/2, pose=None, expr='tersenyum')
E(t0, 'budi', sc, 0, pos=[24.0, 32.9], ry=-PI/2, pose=None, expr='netral', sembunyi=True)
L('mela', 'Bu_mela_1', G(1.0), '(menyindir halus) Bu Bela, tadi kudengar kelas Ibu ramai sekali.', 'senyumtipis')
E(G(1.0), 'bela', sc, 1, expr='tersenyum')
E(G(4.8), 'bela', sc, 2, expr='ketus')
L('bela', 'Bu_bela_4', G(5.2), '(menyindir balik, bangga) Itu namanya kelas hidup, Bu Mela. Bukan kelas membosankan.', 'ketus')
E(G(5.2), 'mela', sc, 1, expr='sinis')
E(G(9.4), 'mela', sc, 2, expr='kesal')
L('mela', 'Bu_mela_2', G(9.8), '(tersinggung, tegas) Sastra itu bukan membosankan, Bu. Sastra itu jiwa.', 'kesal')
E(G(9.8), 'bela', sc, 3, expr='sinis')
# Pak Budi masuk
E(G(11.6), 'budi', sc, 1, pos=[19.0, 32.9], ry=-PI/2, pose=None, expr='netral', sembunyi=False, bp=['kertas'])
E(G(11.7), 'budi', sc, 2, jalanSpec={'pts': [[19.0, 32.9], [13.3, 32.9]], 'v': 1.5, 'ryAkhir': -PI/2, 'gaya': 'jalan'})
E(G(14.0), 'mela', sc, 3, ry=0, rd=.25, expr='kaget'); E(G(14.0), 'bela', sc, 4, ry=0, rd=.25, expr='kaget')
E(G(14.6), 'budi', sc, 3, expr='serius')
L('budi', 'Pak_budi_1', G(14.8), '(tegas, sok wibawa) Ibu-Ibu, pasal sepuluh: dilarang bertengkar di ruang guru.', 'serius')
E(G(19.5), 'mela', sc, 5, ry=PI/2, rd=.2, expr='kesal'); E(G(19.5), 'bela', sc, 5, ry=-PI/2, rd=.2, expr='kesal')
E(G(19.5), 'mela', sc, 5, ry=hadap((9.6, 32.9), (13.3, 32.9)), rd=.25, expr='kesal'); E(G(19.5), 'bela', sc, 5, ry=hadap((11.4, 32.9), (13.3, 32.9)), rd=.25, expr='kesal')
L('mela', 'Bu_mela_3', G(19.9), '(kompak, tersinggung) Kami tidak bertengkar!', 'kesal')
L('bela', 'Bu_bela_5', G(19.9), '(kompak, tersinggung) Kami tidak bertengkar!', 'kesal')
E(G(21.9), 'budi', sc, 4, expr='netral', ry=PI/2, rd=.4)
E(G(22.1), 'budi', sc, 5, jalanSpec={'pts': [[13.3, 32.9], [19.5, 32.9], [24.0, 32.9]], 'v': 1.5, 'ryAkhir': PI/2, 'gaya': 'jalan'})
E(G(23.2), 'budi', sc, 6, sembunyi=True)
E(G(23.0), 'mela', sc, 6, ry=-PI/2*0 + hadap((9.6, 32.9), (6.0, 31.0)), rd=.6, expr='netral'); E(G(23.0), 'bela', sc, 6, ry=hadap((11.4, 32.9), (16.0, 36.0)), rd=.6, expr='netral')
# kamera ruang guru (dari sisi selatan: kedua guru terlihat dari samping/tiga perempat)
DUA = [[10.5, 2.1, 36.4], [10.5, 2.05, 32.9], 40]
S(tg, G(1.0), sc, 'tetap', DUA)
S(G(1.0), G(5.0), sc, 'tetap', [[11.3, 2.2, 35.4], [9.6, 2.15, 32.9], 26])
S(G(5.0), G(9.4), sc, 'tetap', [[9.7, 2.2, 35.4], [11.4, 2.15, 32.9], 26])
S(G(9.4), G(11.6), sc, 'tetap', [[11.3, 2.2, 35.4], [9.6, 2.15, 32.9], 26])
S(G(11.6), G(14.0), sc, 'tetap', DUA)
S(G(14.0), G(14.8), sc, 'tetap', [[10.5, 2.15, 35.2], [10.5, 2.1, 32.9], 30])
S(G(14.8), G(19.6), sc, 'tetap', [[11.9, 2.2, 35.3], [13.3, 2.1, 32.9], 30])
S(G(19.6), G(22.0), sc, 'tetap', DUA)
S(G(22.0), T_GURU, sc, 'tetap', DUA)

# ======================= TAMAN (Adegan 3) =======================
sc = 'taman'; t0 = T_GURU; tt = t0
H = lambda x: round(tt + x, 3)
TX, TZ = -29.0, 17.5   # batang pohon rimbun
CX, CZ, RAD = -27.0, 19.5, 1.15
_L = math.hypot(CX - TX, CZ - TZ); DX, DZ = (CX - TX)/_L, (CZ - TZ)/_L; PX, PZ = -DZ, DX
urut = {'arief': 180, 'rendy': 240, 'elsa': 300, 'dhimas': 0, 'rahmat': 60, 'umi': 120}
TP = {}
for i, a in urut.items():
    x = round(CX + RAD*math.cos(math.radians(a)), 2); z = round(CZ + RAD*math.sin(math.radians(a)), 2); TP[i] = (x, z)
    E(t0, i, sc, 0, pos=[x, z], ry=hadap((x, z), (CX, CZ)), pose='bersila', expr='netral')
for i in TP: POS[i + '_t'] = TP[i]
MK0 = (round(TX - DX*.8, 2), round(TZ - DZ*.8, 2)); MK1 = (round(TX - DX*.8 + PX*.42, 2), round(TZ - DZ*.8 + PZ*.42, 2))
E(t0, 'malikhantu', sc, 0, pos=list(MK0), ry=hadap(MK0, (CX, CZ)), pose=None, expr='netral')
def muka(t0_, t1_, i, d=1.15, y=.95, fov=36):
    x, z = TP[i]; fx, fz = (CX - x), (CZ - z); L_ = math.hypot(fx, fz); fx /= L_; fz /= L_
    S(t0_, t1_, sc, 'rel', [i, round(fx*d, 3), y, round(fz*d, 3), y, fov])
def hadapT(a, b): return hadap(TP[a], TP[b])
L('rendy', 'Rendy_2', H(2.4), '(peduli, santai) Rief, muka lo kusut. Kenapa?', 'senyumkecil')
E(H(2.2), 'rendy', sc, 1, ry=hadapT('rendy', 'arief'), rd=.4, expr='senyumkecil'); E(H(2.2), 'arief', sc, 1, ry=hadapT('arief', 'rendy'), rd=.4, expr='netral')
E(H(5.4), 'arief', sc, 2, ry=hadap(TP['arief'], (CX, CZ)), rd=.5, expr='ragu')
L('arief', 'Arief_5', H(5.8), '(ragu, lesu) Nggak apa-apa. Cuma, perasaan gue, barang gue suka jatuh sendiri.', 'ragu')
E(H(11.2), 'dhimas', sc, 1, ry=hadapT('dhimas', 'arief'), rd=.3, expr='waswas')
L('dhimas', 'Dhimas_1', H(11.3), '(panik, cepat) Bukan gue, ya! Gue nggak ngapa-ngapain!', 'waswas')
E(H(13.7), 'elsa', sc, 1, ry=hadapT('elsa', 'dhimas'), rd=.3, expr='sinis')
L('elsa', 'Elsa_1', H(13.9), '(sinis, malas) Tuh, mulai nuduh.', 'sinis')
E(H(16.2), 'rahmat', sc, 1, ry=hadapT('rahmat', 'arief'), rd=.4, expr='pucat')
L('rahmat', 'Rahmat_1', H(16.3), '(takut, berbisik, pucat) Jangan-jangan... bangku itu.', 'pucat')
E(H(19.0), 'umi', sc, 1, ry=hadapT('umi', 'arief'), rd=.4, expr='senyumtipis'); E(H(19.0), 'arief', sc, 3, ry=hadapT('arief', 'umi'), rd=.5, expr='netral')
L('umi', 'Umi_1', H(19.1), '(lembut, peduli) Rief, kalau ada yang bikin nggak nyaman, bilang ya.', 'senyumtipis')
E(H(22.3), 'arief', sc, 4, expr='senyumtipis')
L('arief', 'Arief_6', H(22.7), '(tersenyum tipis, lega) Iya, Mi. Makasih.', 'senyumtipis')
# Malik mengintip
E(H(24.8), 'malikhantu', sc, 1, pos=list(MK1), ry=hadap(MK1, (CX, CZ)), rd=.4, expr='ragu')
E(H(26.4), 'malikhantu', sc, 2, expr='senyumkecil')
HJ.append([H(24.6), T_END])
CARDS.append({'t0': H(26.4), 't1': T_END, 'teks': 'BERSAMBUNG KE EPS 4\\N"Malik pengin ikut duduk bareng mereka..."', 'gaya': 'bersambung'})
# kamera taman
S(tt, H(2.4), sc, 'tetap', [[CX + 3.0, 2.4, CZ + 7.0], [CX - .3, 1.0, CZ - .3], 50, [CX + 2.0, 2.1, CZ + 5.6], [CX - .3, 1.0, CZ - .3]])
muka(H(2.4), H(5.4), 'rendy'); muka(H(5.4), H(11.3), 'arief')
muka(H(11.3), H(13.9), 'dhimas')
muka(H(13.9), H(16.3), 'elsa'); muka(H(16.3), H(19.1), 'rahmat'); muka(H(19.1), H(22.7), 'umi'); muka(H(22.7), H(25.0), 'arief')
def kamMalik(dd, pp, y=1.3): return [round(MK1[0] + DX*dd + PX*pp, 2), y, round(MK1[1] + DZ*dd + PZ*pp, 2)]
S(H(25.0), H(26.4), sc, 'tetap', [kamMalik(.6, 3.4), [MK1[0], 1.4, MK1[1]], 36])
S(H(26.4), T_END, sc, 'tetap', [kamMalik(.6, 3.5), [MK1[0], 1.4, MK1[1]], 34, kamMalik(.4, 2.3), [MK1[0], 1.42, MK1[1]]])
TRACKS.append({'nama': 'Suasana taman', 'berkas': 'Suasana_halaman_sekolah', 't': tt, 'vol': .25, 'fadeIn': 1.0, 'fadeOut': 1.5, 'off': 0, 'loop': False, 'durS': 30.6, 'jenis': 'sfx'})

# ---------------- volume suara ----------------
for l in LINES:
    r = SU[l['suara']]['_rms']; tgt = .06 if ('berbisik' in l['teks'] or l['id'] == 'malikhantu') else .09
    l['vol'] = round(min(1.8, max(.3, tgt/r)), 2)
LINES.sort(key=lambda l: l['t0'])
