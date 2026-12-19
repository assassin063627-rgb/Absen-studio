# isi adegan Eps 4 "Kapten Tim Kelas Sepuluh" (dijalankan dari arahan_eps4.py)
import math
PI = math.pi

# ---------------- waktu (detik) ----------------
T_HOOK = 3.6
T_LAP = 84.0            # akhir adegan lapangan basket
T_LANGIT = T_LAP + 6.0  # bulan -> rumah (tilt), lalu potong ke kamar
T_END = 149.0
P['adegan'] = [{'id': 'hook', 'nama': 'Hook', 't0': 0.0, 't1': T_HOOK},
               {'id': 'lapangan', 'nama': 'Lapangan basket: sore', 't0': T_HOOK, 't1': T_LAP},
               {'id': 'rumah', 'nama': 'Rumah Arief: malam', 't0': T_LAP, 't1': T_END}]
P['TOTAL'] = T_END
HJ = []   # jendela tampil Malik (hantu)
P['HANTU'] = {'id': 'malikhantu', 'opasitas': .4, 'masuk': .5, 'keluar': .7, 'jendela': HJ}

# ---------------- cahaya ----------------
LOOK_SORE = dict(sunI=1.45, sunC='#ffa04a', hemiI=.6, hemiC='#ffd2a0', hemiG='#8a6a48', bg='#f2a866', exp=1, az=-70, el=16, lampu=0, kamar=1)
LOOK_MALAM = dict(sunI=.25, sunC='#9fb4ff', hemiI=.32, hemiC='#ffd9a8', hemiG='#4a3a30', bg='#0c1630', exp=1, az=20, el=40, lampu=1, kamar=1)
LOOK.append({'t': 0, 'dur': 0, **LOOK_SORE})
LOOK.append({'t': T_LAP, 'dur': 0, **LOOK_MALAM})

# ---------------- bola basket (benda berkunci gerak) ----------------
RB = .125                       # jari-jari bola (m)
GND = .075                      # permukaan lapangan
YB = GND + RB                   # pusat bola saat di tanah
RIM = (-22.48, 3.11, -32.5)     # ring kanan (x, y, z)
_bola = []                      # potongan [t0, t1, kf]
def lintas(t0, p0, t1, p1, puncak=None, putar=(0, 0, 0), n=None, rot0=(0, 0, 0)):
    """lintasan parabola p0 -> p1 (x, y, z); puncak = tinggi tertinggi (mutlak) atau None = lurus"""
    n = n or max(2, int((t1 - t0)*24))
    K = []
    for i in range(n + 1):
        u = i/n; x = p0[0] + (p1[0] - p0[0])*u; z = p0[2] + (p1[2] - p0[2])*u
        if puncak is None: y = p0[1] + (p1[1] - p0[1])*u
        else:
            # parabola lewat p0, p1 dengan titik tertinggi 'puncak'
            a0, a1, h = p0[1], p1[1], max(puncak, p0[1], p1[1]) + 1e-4
            s0 = math.sqrt(h - a0); s1 = math.sqrt(h - a1); um = s0/(s0 + s1)
            y = h - (h - a0)*((u - um)/um)**2 if u <= um else h - (h - a1)*((u - um)/(1 - um))**2
        K.append({'t': round(t0 + (t1 - t0)*u, 3), 'x': round(x, 3), 'yc': round(y, 3), 'z': round(z, 3),
                  'rx': round(rot0[0] + putar[0]*u, 1), 'ry': round(rot0[1] + putar[1]*u, 1), 'rz': round(rot0[2] + putar[2]*u, 1)})
    return K
def bola(K, sc):
    if not K: return
    _bola.append((sc, K))
def bola_selesai():
    for sc, K in _bola: pass
    # gabung per adegan jadi satu benda per adegan
    per = {}
    for sc, K in _bola: per.setdefault(sc, []).extend(K)
    for sc, K in per.items():
        K.sort(key=lambda k: k['t'])
        a = next(x for x in P['adegan'] if x['id'] == sc)
        BENDA.append({'id': 'bola_' + sc, 'bentuk': 'basket', 'ukuran': [2*RB, 2*RB, 2*RB], 'pos': [K[0]['x'], K[0]['z']], 'yc': K[0]['yc'], 'ry': 0, 'warna': '#d8662a',
                      't0': a['t0'], 't1': a['t1'], 'kf': K})
def diam(t0, t1, p, rot=(0, 0, 0)):
    return [{'t': round(t0, 3), 'x': p[0], 'yc': p[1], 'z': p[2], 'rx': rot[0], 'ry': rot[1], 'rz': rot[2]},
            {'t': round(t1, 3), 'x': p[0], 'yc': p[1], 'z': p[2], 'rx': rot[0], 'ry': rot[1], 'rz': rot[2]}]
def pantul(t0, p0, t1, p1, puncak, putar=(0, 0, 0), rot0=(0, 0, 0)):
    return lintas(t0, p0, t1, p1, puncak, putar, rot0=rot0)
def gelinding(t0, p0, t1, p1, rot0=(0, 0, 0)):
    # menggelinding melambat (rx sesuai jarak)
    n = max(3, int((t1 - t0)*12)); K = []; L_ = math.hypot(p1[0] - p0[0], p1[2] - p0[2]); ar = math.degrees(math.atan2(p1[0] - p0[0], p1[2] - p0[2]))
    for i in range(n + 1):
        u = i/n; e = 1 - (1 - u)**2
        K.append({'t': round(t0 + (t1 - t0)*u, 3), 'x': round(p0[0] + (p1[0] - p0[0])*e, 3), 'yc': YB, 'z': round(p0[2] + (p1[2] - p0[2])*e, 3),
                  'rx': round(rot0[0] + math.degrees(L_*e/RB), 1), 'ry': round(ar, 1), 'rz': 0})
    return K
def sfx(nama, berkas, t, vol=1.0, durS=None, fadeOut=.3, fadeIn=0, loop=False, off=0):
    r = {'nama': nama, 'berkas': berkas, 't': round(t, 3), 'vol': vol, 'fadeIn': fadeIn, 'fadeOut': fadeOut, 'off': off, 'loop': loop, 'jenis': 'sfx'}
    if durS: r['durS'] = round(durS, 3)
    TRACKS.append(r)
PANTUL0 = 1.65   # pantulan pertama pada berkas Suara_bola_pantul (detik)
def tangan(id_, t, d=1.3, p=.25, s=0, tk=.4, sisi='aRaL', n=0, sc='lapangan', **o):
    a = {}
    if 'aR' in sisi: a['aR'] = {'d': d, 'p': p, 's': s, 't': tk}
    if 'aL' in sisi: a['aL'] = {'d': d, 'p': p, 's': s, 't': tk}
    E(t, id_, sc, n, ang=a, **o)
def lepas(id_, t, n=0, sc='lapangan', **o):
    E(t, id_, sc, n, ang={'aR': {'d': .1, 'p': 0, 's': 0, 't': 0}, 'aL': {'d': .1, 'p': 0, 's': 0, 't': 0}}, **o)
def kosong(id_, t, n=0, sc='lapangan', **o):
    E(t, id_, sc, n, ang={}, **o)

# ======================= HOOK (0 - 3.6): bola terangkat sendiri, masuk ring =======================
sc = 'hook'
B0 = (-24.6, YB, -33.4)
bola(diam(0, .7, B0), sc)
# terangkat pelan, melayang, lalu melengkung masuk ring
bola(lintas(.7, B0, 1.35, (-24.3, 1.25, -33.25), None, (0, 0, 40), rot0=(0, 0, 0)), sc)
bola(lintas(1.35, (-24.3, 1.25, -33.25), 2.35, (RIM[0], RIM[1] + .12, RIM[2]), 4.3, (-260, 0, 40), rot0=(0, 0, 40)), sc)
bola(lintas(2.35, (RIM[0], RIM[1] + .12, RIM[2]), 2.62, (RIM[0] - .02, 2.62, RIM[2]), None, (-60, 0, 0), rot0=(-260, 0, 80)), sc)
bola(lintas(2.62, (RIM[0] - .02, 2.62, RIM[2]), 2.95, (-22.62, YB, -32.42), None, (-60, 0, 0), rot0=(-320, 0, 80)), sc)
bola(pantul(2.95, (-22.62, YB, -32.42), 3.6, (-22.9, YB, -32.3), 1.0, (-120, 0, 0), rot0=(-380, 0, 80)), sc)
sfx('Pantulan bola (hook)', 'E4_Suara_bola_pantul', 2.95 - PANTUL0, 1.0, durS=PANTUL0 + 1.0, fadeOut=.35)
S(0, 1.4, sc, 'tetap', [[-26.3, .32, -35.6], [-24.6, .35, -33.4], 34, [-26.0, .5, -35.5], [-24.4, 1.1, -33.3]])
S(1.4, 2.3, sc, 'tetap', [[-26.8, 1.1, -36.6], [-23.2, 2.9, -32.8], 46])
S(2.3, T_HOOK, sc, 'tetap', [[-24.6, .75, -33.7], [-22.5, 2.6, -32.5], 52])

# ======================= LAPANGAN BASKET (sore) =======================
sc = 'lapangan'; t0 = T_HOOK
POS.update({'dhimasor': (-27.2, -30.7), 'ariefor': (-28.6, -34.2), 'rendyor': (-30.0, -32.0), 'rahmator': (-26.4, -35.3),
            'malikhantu': (-21.35, -34.15), 'elsa': (-26.45, -22.45), 'umi': (-25.55, -22.45), 'budi': (-37.0, -24.8)})
PEMAIN = ['dhimasor', 'ariefor', 'rendyor', 'rahmator']
CEN = (-28.1, -32.6)
for i in PEMAIN:
    E(t0, i, sc, 0, pos=list(POS[i]), ry=hadap(POS[i], CEN), pose=None, expr='netral')
E(t0, 'dhimasor', sc, 0, pose='dribel', ry=hadap(POS['dhimasor'], POS['ariefor']), expr='sombong')
for i in ('elsa', 'umi'):
    E(t0, i, sc, 0, pos=[POS[i][0], POS[i][1], .06], ry=PI, duduk=True, pose=None, expr='netral')
# botol minum berdiri di lantai depan kaki (tangan bebas saat bicara)
for k, (bx, bz) in enumerate([(-26.8, -22.95), (-25.2, -22.95)]):
    BENDA.append({'id': 'botol_%d' % k, 'bentuk': 'silinder', 'ukuran': [.085, .2, .085], 'pos': [bx, bz], 'yc': .1, 'ry': 0, 'warna': '#9fd8f0', 't0': T_HOOK, 't1': T_LAP})
    BENDA.append({'id': 'tutup_%d' % k, 'bentuk': 'silinder', 'ukuran': [.06, .045, .06], 'pos': [bx, bz], 'yc': .222, 'ry': 0, 'warna': '#2f6db0', 't0': T_HOOK, 't1': T_LAP})
    BENDA.append({'id': 'label_%d' % k, 'bentuk': 'silinder', 'ukuran': [.09, .06, .09], 'pos': [bx, bz], 'yc': .09, 'ry': 0, 'warna': '#3a9a6a', 't0': T_HOOK, 't1': T_LAP})
E(t0, 'malikhantu', sc, 0, pos=list(POS['malikhantu']), ry=hadap(POS['malikhantu'], CEN), pose=None, expr='senyumkecil')
E(t0, 'budi', sc, 0, pos=list(POS['budi']), ry=PI/2, pose=None, expr='netral', sembunyi=True)
HJ.append([t0, T_LAP])   # Malik samar sepanjang adegan
sfx('Suasana sekolah sore', 'Suasana_halaman_sekolah', t0, .16, durS=T_LAP - t0, fadeIn=.8, fadeOut=1.5)
CARDS.append({'t0': 3.9, 't1': 8.0, 'teks': 'ABSEN\\NEps 4 · Kapten Tim Kelas Sepuluh', 'gaya': 'judul'})

# ---- NPC lalu-lalang di latar (jalan di tepi lapangan, bolak-balik) ----
JALUR = [((-50.5, -21.0), (-17.5, -21.0)), ((-17.5, -20.2), (-50.5, -20.2)), ((-18.2, -43.0), (-18.2, -22.0)), ((-51.5, -43.5), (-18.0, -43.5)),
         ((-18.0, -44.3), (-51.5, -44.3)), ((-52.0, -24.0), (-52.0, -42.0))]
NPC_PAKAI = ['npc3', 'npc8', 'npc11', 'npc14', 'npc5', 'npc17', 'npc2', 'npc19']
for k, nid in enumerate(NPC_PAKAI):
    a, b = JALUR[k % len(JALUR)]
    v = 1.05 + (k % 3)*.12
    L_ = math.hypot(b[0] - a[0], b[1] - a[1]); T_ = L_/v
    ts = t0 - (k*7.3) % T_            # sudah berjalan sebelum adegan mulai
    E(t0, nid, sc, 0, pos=list(a), ry=hadap(a, b), pose=None, expr='netral', tas=(k % 2 == 0))
    tt = ts; arah = 0; n = 1
    while tt < T_LAP:
        p, q = (a, b) if arah == 0 else (b, a)
        if tt + T_ > t0: E(max(t0, tt), nid, sc, n, jalanSpec={'pts': [list(p), list(q)], 'v': v, 'ryAkhir': hadap(q, p), 'gaya': 'jalan'}, _mulai=round(tt, 3))
        tt += T_ + 2.5; arah ^= 1; n += 1
# dua NPC duduk di bangku lain, satu lagi berdiri ngobrol
E(t0, 'npc6', sc, 0, pos=[-38.4, -22.45, .06], ry=PI, duduk=True, pose=None, expr='senyumkecil')
E(t0, 'npc9', sc, 0, pos=[-37.6, -22.45, .06], ry=PI, duduk=True, pose=None, expr='netral')
E(t0, 'npc12', sc, 0, pos=[-44.2, -21.6], ry=PI*.75, pose=None, expr='tersenyum')
E(t0, 'npc15', sc, 0, pos=[-43.4, -22.3], ry=-PI*.4, pose=None, expr='netral')

R = lambda x: round(x, 3)
# ---- pembuka: wide dari atas tiang ring ----
S(t0, 8.6, sc, 'tetap', [[-19.6, 5.6, -31.2], [-28.0, .7, -33.0], 50, [-19.9, 5.3, -31.6], [-28.2, .8, -32.8]])
L('dhimasor', 'Dhimas_1', 5.0, 'Rief, nggak usah sungkan. Gue cuma bakal kalah dikit.', 'jahil')
S(8.6, 9.5, sc, 'depan', ['dhimasor', 1.5, 0, .2, 34])
E(9.4, 'dhimasor', sc, 1, pose=None, expr='jahil', bp=['basket'])
tangan('dhimasor', 9.4, d=1.0, p=.35, tk=1.2, n=1)
lihat_ = lambda t, i, tg, n, **o: E(t, i, sc, n, ry=hadap(POS[i], POS[tg] if isinstance(tg, str) else tg), rd=.4, **o)
lihat_(5.0, 'ariefor', 'dhimasor', 1, expr='ragu')
lihat_(5.0, 'rendyor', 'dhimasor', 1, expr='senyumkecil')
lihat_(5.0, 'rahmator', 'dhimasor', 1, expr='takut')
L('ariefor', 'Arief_1', 9.7, 'Gue nggak jago, Dhim.', 'ragu')
S(9.5, 11.9, sc, 'depan', ['ariefor', 1.4, 0, -.2, 34])
lihat_(11.7, 'rahmator', 'rendyor', 2, expr='takut')
L('rahmator', 'Rahmat_1', 12.1, 'Aku jadi kiper aja, ya?', 'takut')
S(11.9, 14.1, sc, 'depan', ['rahmator', 1.4, 0, .2, 34])
lihat_(14.0, 'rendyor', 'rahmator', 2, expr='datar')
L('rendyor', 'Rendy_1', 14.3, 'Ini basket, Mat. Nggak ada kiper.', 'datar')
S(14.1, 17.3, sc, 'depan', ['rendyor', 1.4, 0, -.2, 34])
E(17.2, 'rendyor', sc, 3, expr='geli')

# ---- Dhimas melempar ke Arief: bola memantul liar, menggelinding ke Malik ----
TL = 17.6
H_D = (POS['dhimasor'][0] - .1, 1.15, POS['dhimasor'][1] - .38)
bola(diam(t0, TL, H_D), sc)
E(TL - .3, 'dhimasor', sc, 2, bp=[], expr='jahil')
tangan('dhimasor', TL - .3, d=.7, p=.3, tk=1.5, n=2)
tangan('dhimasor', TL, d=1.6, p=.1, tk=.1, n=3)
lepas('dhimasor', TL + .6, n=4)
lihat_(TL - .4, 'ariefor', 'dhimasor', 2, expr='waswas')
H_A = (POS['ariefor'][0] + .08, 1.18, POS['ariefor'][1] + .34)
TK = TL + .5
tangan('ariefor', TK - .25, d=1.25, p=.2, tk=.6, n=3)
bola(lintas(TL, H_D, TK, H_A, 1.95, (-200, 0, 0)), sc)
# memantul dari tangan Arief, liar ke arah tiang ring
P1 = (-26.9, YB, -34.6)
bola(lintas(TK, H_A, 18.85, P1, 2.15, (-160, 60, 30), rot0=(-200, 0, 0)), sc)
E(TK + .02, 'ariefor', sc, 4, expr='kaget', pose='kagetmundur')
E(TK + 1.1, 'ariefor', sc, 5, pose=None, expr='kaget')
lepas('ariefor', TK + .4, n=4)
P2 = (-25.4, YB, -34.65); P3 = (-24.3, YB, -34.6); P4 = (-23.5, YB, -34.5)
bola(pantul(18.85, P1, 19.7, P2, .95, (-180, 60, 30), rot0=(-360, 60, 30)), sc)
bola(pantul(19.7, P2, 20.3, P3, .55, (-160, 60, 30), rot0=(-540, 120, 60)), sc)
bola(pantul(20.3, P3, 20.8, P4, .3, (-140, 60, 30), rot0=(-700, 180, 90)), sc)
PM = (-21.78, YB, -34.32)
bola(gelinding(20.8, P4, 22.3, PM, rot0=(-840, 0, 0)), sc)
sfx('Bola memantul liar', 'E4_Suara_bola_pantul', 18.85 - PANTUL0, 1.0, durS=PANTUL0 + 2.6, fadeOut=.5)
for i in ('rendyor', 'rahmator', 'dhimasor'): lihat_(18.6, i, (-23.5, -34.5), 4, expr='heran')
S(17.3, 18.5, sc, 'tetap', [[-24.6, 1.8, -29.4], [-28.1, 1.1, -32.7], 44])
# tracking bola (medium) menggelinding ke kaki Malik
S(18.5, 21.7, sc, 'tetap', [[-26.4, 1.2, -38.6], [-26.0, .4, -34.5], 44, [-23.2, 1.0, -38.4], [-22.1, .45, -34.3]])
# Malik menatap bola, mata berbinar (close-up wajah bercahaya)
E(20.4, 'malikhantu', sc, 1, ry=hadap(POS['malikhantu'], (-23.5, -34.5)), rd=.5, expr='kagum', kp=[0, .25])
S(21.7, 22.6, sc, 'rel', ['malikhantu', -3.3, 1.75, -1.4, 1.5, 22])
# menendang pelan (low angle)
TT_ = 23.0
E(22.6, 'malikhantu', sc, 2, kp=[0, .1], expr='girang')
E(TT_ - .35, 'malikhantu', sc, 3, ang={'kR': {'d': -.5, 's': 0, 't': .9}, 'aL': {'d': .4, 'p': 0, 's': .3, 't': .2}})
E(TT_, 'malikhantu', sc, 4, ang={'kR': {'d': .9, 's': 0, 't': .15}, 'aL': {'d': -.3, 'p': 0, 's': .3, 't': .2}})
E(TT_ + .5, 'malikhantu', sc, 5, ang={}, kp=[0, 0])
bola(diam(22.3, TT_, PM), sc)
H_A2 = (POS['ariefor'][0] + .1, 1.22, POS['ariefor'][1] + .33)
TK2 = TT_ + 1.05
bola(lintas(TT_, PM, TK2, H_A2, 2.25, (-120, 900, 0)), sc)
S(22.6, 23.7, sc, 'tetap', [[-23.0, .32, -35.6], [-21.6, 1.0, -34.1], 44])
lihat_(22.8, 'ariefor', (-21.9, -34.3), 6, pose=None, expr='bingung')
tangan('ariefor', TK2 - .35, d=1.3, p=.25, tk=.5, n=7)
bola(diam(TK2, 26.25, H_A2), sc)
E(TK2, 'ariefor', sc, 8, expr='kaget')
S(23.7, 24.5, sc, 'depan', ['ariefor', 1.9, 0, -.5, 40])
L('ariefor', 'Arief_2', 24.0, 'Eh?', 'kaget')
for i in ('rendyor', 'rahmator', 'dhimasor'): lihat_(23.9, i, 'ariefor', 5, expr='kaget')
L('dhimasor', 'Dhimas_2', 24.7, 'Lo nyulap?', 'heran')
S(24.5, 26.0, sc, 'depan', ['dhimasor', 1.3, 0, .2, 34])

# ---- Arief melempar asal, Malik mendorong bola dari bawah: masuk bersih ----
TA = 26.4
E(26.0, 'ariefor', sc, 9, ry=hadap(POS['ariefor'], (RIM[0], RIM[2])), rd=.35, expr='canggung')
tangan('ariefor', 26.0, d=1.0, p=.2, tk=1.4, n=10)
tangan('ariefor', TA, d=2.3, p=.15, tk=.2, n=11)
lepas('ariefor', TA + .8, n=12)
H_A3 = (POS['ariefor'][0] + .25, 1.75, POS['ariefor'][1] + .25)
bola(diam(26.25, TA, H_A3), sc)
JP = (-23.45, 2.25, -32.75)   # bola jatuh pendek, di atas tangan Malik
TJ = 27.55
bola(lintas(TA, H_A3, TJ, JP, 3.55, (-300, 0, 0)), sc)
# Malik berlari ke bawah ring
MK2 = (-23.3, -32.85)
E(26.2, 'malikhantu', sc, 6, jalanSpec={'pts': [list(POS['malikhantu']), [-22.6, -33.6], list(MK2)], 'v': 3.0, 'ryAkhir': hadap(MK2, (RIM[0], RIM[2])), 'gaya': 'lari'}, expr='semangat')
E(27.2, 'malikhantu', sc, 7, pos=list(MK2), ry=hadap(MK2, (RIM[0] - 1, RIM[2])), pose=None, ang={'aR': {'d': 2.6, 'p': .1, 's': 0, 't': .5}, 'aL': {'d': 2.6, 'p': .1, 's': 0, 't': .5}})
E(TJ, 'malikhantu', sc, 8, ang={'aR': {'d': 3.0, 'p': .05, 's': 0, 't': .05}, 'aL': {'d': 3.0, 'p': .05, 's': 0, 't': .05}}, expr='girang')
E(TJ + .7, 'malikhantu', sc, 9, ang={})
TM = TJ + .5   # masuk ring
bola(lintas(TJ, JP, TM, (RIM[0], RIM[1] + .14, RIM[2]), 3.75, (-200, 0, 0), rot0=(-300, 0, 0)), sc)
bola(lintas(TM, (RIM[0], RIM[1] + .14, RIM[2]), TM + .25, (RIM[0] - .02, 2.65, RIM[2]), None, (-50, 0, 0), rot0=(-500, 0, 0)), sc)
TG = TM + .62
bola(lintas(TM + .25, (RIM[0] - .02, 2.65, RIM[2]), TG, (-22.7, YB, -32.35), None, (-60, 0, 0), rot0=(-550, 0, 0)), sc)
bola(pantul(TG, (-22.7, YB, -32.35), TG + .7, (-23.3, YB, -32.1), 1.0, (-120, 0, 0), rot0=(-610, 0, 0)), sc)
bola(pantul(TG + .7, (-23.3, YB, -32.1), TG + 1.2, (-23.8, YB, -31.9), .45, (-100, 0, 0), rot0=(-730, 0, 0)), sc)
sfx('Pantulan bola masuk', 'E4_Suara_bola_pantul', TG - PANTUL0, 1.0, durS=PANTUL0 + 1.4, fadeOut=.4)
S(26.0, 27.0, sc, 'tetap', [[-29.9, 1.5, -36.6], [-27.2, 1.7, -33.6], 40])
# dari bawah ring, menembus jaring
S(27.0, 27.95, sc, 'tetap', [[-25.6, .55, -30.2], [-22.9, 2.75, -32.6], 50])
S(27.95, 29.0, sc, 'tetap', [[-22.3, 1.25, -31.9], [-22.5, 3.4, -32.55], 66])
# ---- Rendy kagum ----
for i in ('rendyor', 'rahmator', 'dhimasor'): E(TG, i, sc, 6, ry=hadap(POS[i], (RIM[0], RIM[2])), rd=.35, expr='kaget')
E(28.9, 'rendyor', sc, 7, ry=hadap(POS['rendyor'], POS['ariefor']), rd=.35, expr='kagum')
L('rendyor', 'Rendy_2', 29.1, 'Bro, lo bohong! Lo jago banget!', 'kagum')
S(29.0, 32.5, sc, 'depan', ['rendyor', 1.0, 0, 0, 30])
# bola menggelinding pelan ke arah Dhimas
bola(gelinding(TG + 1.2, (-23.8, YB, -31.9), 33.5, (-26.85, YB, -30.95), rot0=(-830, 0, 0)), sc)
E(32.4, 'ariefor', sc, 13, ry=hadap(POS['ariefor'], POS['rendyor']), rd=.4, expr='bingung')
L('ariefor', 'Arief_3', 32.6, 'Gue... beruntung.', 'bingung')
E(33.3, 'ariefor', sc, 14, pose='garuk')
E(35.0, 'ariefor', sc, 15, pose=None)
S(32.5, 34.8, sc, 'depan', ['ariefor', 1.1, 0, 0, 30])
# ---- Malik melompat girang, tepuk tangan ----
E(29.5, 'malikhantu', sc, 10, ry=hadap(MK2, POS['ariefor']), rd=.5, expr='girang')
E(34.8, 'malikhantu', sc, 11, pose='lompattepuk', expr='girang')
L('malikhantu', 'Malik_1', 35.8, '(berbisik) Dulu aku kapten tim kelas sepuluh!', 'girang')
E(38.6, 'malikhantu', sc, 12, pose=None, expr='bangga')
S(34.8, 39.0, sc, 'tetap', [[-24.6, 1.55, -36.2], [-23.3, 1.35, -32.85], 36, [-24.3, 1.5, -35.6], [-23.3, 1.4, -32.85]])
# Dhimas memungut bola
E(33.6, 'dhimasor', sc, 7, pose='memungut', expr='curiga')
bola(diam(33.5, 34.3, (-26.85, YB, -30.95)), sc)
H_D2 = (POS['dhimasor'][0] - .02, 1.15, POS['dhimasor'][1] - .36)
bola(lintas(34.3, (-26.85, YB, -30.95), 34.8, H_D2, None), sc)
E(34.8, 'dhimasor', sc, 8, pose=None, ry=hadap(POS['dhimasor'], POS['rahmator']), rd=.4, expr='jahil')
tangan('dhimasor', 34.8, d=1.0, p=.35, tk=1.2, n=9)

# ---- Dhimas melempar ke Rahmat; Malik membelokkan bola ke punggung Rahmat ----
TR = 39.4
E(t0, 'rahmator', sc, 0, ry=hadap(POS['rahmator'], CEN))
E(38.9, 'rahmator', sc, 3, ry=hadap(POS['rahmator'], POS['dhimasor']), rd=.4, expr='takut')
MR = (-25.75, -36.35)   # Malik di belakang Rahmat
E(38.9, 'malikhantu', sc, 13, pos=list(MR), ry=hadap(MR, POS['dhimasor']), pose=None, expr='jahil', ang={})
bola(diam(34.8, TR, H_D2), sc)
tangan('dhimasor', TR - .3, d=.7, p=.3, tk=1.5, n=10)
tangan('dhimasor', TR, d=1.9, p=.1, tk=.1, n=11)
lepas('dhimasor', TR + .6, n=12)
# lambung di atas kepala Rahmat
TS = TR + .75
SW = (-25.95, 2.35, -36.05)
bola(lintas(TR, H_D2, TS, SW, 3.1, (-260, 0, 0)), sc)
tangan('rahmator', TR + .3, d=2.4, p=.2, tk=.3, n=4)
E(TS - .25, 'malikhantu', sc, 14, ang={'aR': {'d': 2.7, 'p': .4, 's': .2, 't': .3}})
E(TS, 'malikhantu', sc, 15, ang={'aR': {'d': 1.6, 'p': -.3, 's': .2, 't': .1}}, expr='tertawa')
E(TS + .6, 'malikhantu', sc, 16, ang={})
TH = TS + .2   # mengenai punggung Rahmat
PG = (POS['rahmator'][0] + .08, 1.3, POS['rahmator'][1] - .28)
bola(lintas(TS, SW, TH, PG, None, (-120, 0, 0), rot0=(-260, 0, 0)), sc)
TJ2 = TH + .85
PJ = (-25.3, YB, -34.5)
bola(lintas(TH, PG, TJ2, PJ, 1.6, (-160, 0, 0), rot0=(-380, 0, 0)), sc)
bola(pantul(TJ2, PJ, TJ2 + .55, (-24.9, YB, -34.0), .55, (-120, 0, 0), rot0=(-540, 0, 0)), sc)
bola(gelinding(TJ2 + .55, (-24.9, YB, -34.0), TJ2 + 2.6, (-24.0, YB, -33.2), rot0=(-660, 0, 0)), sc)
bola(diam(TJ2 + 2.6, T_LAP, (-24.0, YB, -33.2)), sc)
lepas('rahmator', TH - .05, n=5)
E(TH, 'rahmator', sc, 6, pose='kagetmundur', expr='kaget')
E(TH + 1.3, 'rahmator', sc, 7, pose=None, expr='kaget')
sfx('Bola kena punggung', 'E4_Suara_bola_pantul', TH - PANTUL0, 1.0, durS=PANTUL0 + 1.6, fadeOut=.5)
S(39.0, 41.7, sc, 'tetap', [[-29.9, 2.0, -39.4], [-26.2, 1.3, -34.6], 42])
L('rahmator', 'Rahmat_2', 41.9, 'Ada yang nimpuk aku!', 'kaget')
E(41.8, 'rahmator', sc, 8, expr='kaget')
S(41.7, 44.0, sc, 'tetap', [[-26.9, 1.75, -33.2], [-26.4, 1.55, -35.3], 34])
MR2 = (-24.7, -36.9)
E(41.0, 'malikhantu', sc, 17, jalanSpec={'pts': [list(MR), list(MR2)], 'v': 1.0, 'ryAkhir': hadap(MR2, POS['rahmator']), 'gaya': 'jalan'}, expr='tahantawa')
L('dhimasor', 'Dhimas_3', 44.1, 'Nggak ada, Mat. Itu tiang.', 'santai')
E(45.6, 'dhimasor', sc, 13, pose='tunjuk', ry=hadap(POS['dhimasor'], (-20.85, -32.5)), rd=.4)
E(47.2, 'dhimasor', sc, 14, pose=None, ry=hadap(POS['dhimasor'], POS['rahmator']), rd=.4)
S(44.0, 47.2, sc, 'depan', ['dhimasor', 1.3, 0, -.2, 34])
L('rahmator', 'Rahmat_3', 47.3, 'Tiangnya nimpuk aku!', 'kesal')
E(47.3, 'rahmator', sc, 9, pose='tunjuk', ry=hadap(POS['rahmator'], (-20.85, -32.5)), rd=.3, expr='kesal')
E(49.2, 'rahmator', sc, 10, pose=None, ry=hadap(POS['rahmator'], POS['dhimasor']), rd=.4)
S(47.2, 49.3, sc, 'ots', ['dhimasor', 'rahmator', 32])
E(47.0, 'malikhantu', sc, 18, ry=hadap(MR2, POS['dhimasor']), rd=.5, expr='senyumlebar')

# ---- bangku: Elsa memutar bola mata, Umi menatap lembut ----
E(49.3, 'elsa', sc, 1, gz=[.0, .55], expr='malas')
E(50.4, 'elsa', sc, 2, gz=None, expr='datar')
E(49.3, 'umi', sc, 1, ry=PI + .35, rd=.6, expr='keibuan')
S(49.3, 50.6, sc, 'tetap', [[-26.0, 1.15, -24.6], [-26.0, 1.0, -22.45], 40])
L('umi', 'Umi_1', 50.8, 'Dia senang sekali, ya.', 'keibuan')
S(50.6, 54.2, sc, 'depan', ['umi', 1.2, 0, .3, 32])
E(54.0, 'elsa', sc, 3, ry=PI - .7, rd=.4, expr='heran')
L('elsa', 'Elsa_1', 54.3, 'Siapa? Arief?', 'heran')
S(54.2, 56.5, sc, 'depan', ['elsa', 1.2, 0, -.3, 32])
E(56.4, 'umi', sc, 2, ry=PI - .3, rd=.4, expr='mengelak')
L('umi', 'Umi_2', 56.6, 'Iya. Arief.', 'mengelak')
E(56.4, 'elsa', sc, 4, expr='datar')
S(56.5, 58.9, sc, 'tetap', [[-26.0, 1.2, -24.5], [-25.8, 1.05, -22.45], 38, [-25.95, 1.2, -24.2], [-25.75, 1.05, -22.45]])

# ---- Pak Budi lewat: peluit + buku peraturan ----
BD = (-29.4, -27.4)
E(54.5, 'budi', sc, 1, pos=list(POS['budi']), ry=PI/2, pose=None, expr='serius', sembunyi=False, bp=['bukuKiri'])
E(54.6, 'budi', sc, 2, jalanSpec={'pts': [list(POS['budi']), [-33.0, -25.6], list(BD)], 'v': 2.0, 'ryAkhir': hadap(BD, POS['rahmator']), 'gaya': 'jalan'})
TP_ = 60.5   # tiupan pertama (tangan sampai di mulut ±1,9 dtk setelah pose mulai)
E(58.9, 'budi', sc, 3, pose='tiuppeluit', bp=['bukuKiri'], expr='tegas')
sfx('Peluit Pak Budi', 'E4_Suara_peluit', TP_ + .35 - 1.8, 1.0, durS=2.6, fadeOut=.3)
for k, i in enumerate(PEMAIN): E(TP_ + .5 + .05*k, i, sc, 20, ry=hadap(POS[i], BD), rd=.35, expr='kaget')
E(TP_ + .5, 'elsa', sc, 5, ry=PI - .25, rd=.4, expr='kaget'); E(TP_ + .5, 'umi', sc, 3, ry=PI - .25, rd=.4, expr='kaget')
# Malik pindah ke bangku kosong (tak terlihat kamera)
MB = (-32.0, -22.45)
E(58.9, 'malikhantu', sc, 19, pos=[MB[0], MB[1], .06], ry=PI, duduk=True, pose=None, expr='senyumkecil', ang={})
# dari balik tiang, peluit masuk bingkai
S(58.9, 62.0, sc, 'tetap', [[-28.3, 1.7, -31.3], [-29.4, 1.65, -27.4], 26])
BENDA.append({'id': 'tiang_depan', 'bentuk': 'silinder', 'ukuran': [.12, 3.2, .12], 'pos': [-28.33, -30.53], 'ry': 0, 'warna': '#3a3f46', 't0': 58.9, 't1': 62.0})
E(62.1, 'budi', sc, 4, pose=None, bp=['bukuKiri'], expr='tegas')
L('budi', 'Pak_budi_1', 62.2, 'Pasal dua belas: dilarang bermain basket tanpa memakai sepatu olahraga! Rahmat, kamu pakai sandal!', 'tegas')
E(66.6, 'budi', sc, 5, pose='tunjuk', bp=['bukuKiri'], ry=hadap(BD, POS['rahmator']))
E(69.2, 'budi', sc, 6, pose=None, bp=['bukuKiri'])
S(62.0, 65.2, sc, 'depan', ['budi', 2.7, 0, .2, 34])   # medium: buku di tangan kiri terlihat
# sisipan: sandal Rahmat
S(65.2, 66.7, sc, 'tetap', [[POS['rahmator'][0] - .55, .32, POS['rahmator'][1] + .75], [POS['rahmator'][0], .12, POS['rahmator'][1]], 34])
S(66.7, 69.6, sc, 'depan', ['budi', 2.3, 0, .2, 34])
E(65.0, 'rahmator', sc, 21, expr='kaget', kp=[0, .45]); E(66.9, 'rahmator', sc, 22, kp=[0, 0])
L('rahmator', 'Rahmat_4', 69.8, 'Saya baru kena nimpuk, Pak!', 'protes')
E(69.7, 'rahmator', sc, 23, expr='protes')
S(69.6, 72.1, sc, 'depan', ['rahmator', 1.3, 0, .2, 34])
L('budi', 'Pak_budi_2', 72.2, 'Tetap sandal, tetap melanggar!', 'tegas')
E(72.2, 'budi', sc, 7, pose='tunjuk', bp=['bukuKiri'])
E(74.6, 'budi', sc, 8, pose=None, bp=['bukuKiri'])
S(72.1, 75.0, sc, 'depan', ['budi', 1.2, 0, -.2, 32])

# ---- semua tertawa; Malik di pinggir tersenyum sedih; cahaya keemasan ----
TW_ = 75.0
sfx('Tawa', 'Efek_tawa_siswa', TW_, .85, durS=4.5, fadeIn=.1, fadeOut=1.0)
for k, i in enumerate(['dhimasor', 'rendyor', 'ariefor']):
    E(TW_ + .1*k, i, sc, 30, pose='terbahak' if i != 'ariefor' else None, expr='tertawa', ry=hadap(POS[i], POS['rahmator']), rd=.3)
E(TW_, 'rahmator', sc, 30, expr='cemberut' if False else 'kesal')
E(TW_ + 1.2, 'rahmator', sc, 31, expr='tertawa')
E(TW_, 'elsa', sc, 6, expr='tertawa', ry=PI - .3); E(TW_, 'umi', sc, 4, expr='tertawa', ry=PI - .3)
E(TW_, 'budi', sc, 9, expr='bingung')
E(TW_, 'malikhantu', sc, 20, expr='senyumsedih', ry=PI + .5, rd=.6)
LOOK.append({'t': TW_, 'dur': 4.0, 'sunI': 1.6, 'sunC': '#ff9a3a', 'hemiC': '#ffc890', 'el': 11})
S(TW_, 78.8, sc, 'tetap', [[-27.4, 2.3, -38.6], [-29.0, 1.0, -27.0], 52, [-28.9, 1.9, -31.0], [-31.6, 1.15, -23.6]])
S(78.8, T_LAP, sc, 'tetap', [[-30.2, 1.5, -26.0], [-32.0, 1.38, -22.45], 16, [-30.5, 1.48, -25.4], [-32.0, 1.4, -22.45]])

bola_selesai()

# ======================= RUMAH ARIEF (malam) =======================
# denah kamar (dunia, m): dinding pintu z=145.35 (pintu x 37.0-37.8, daun pintu terbuka di x~36.9), jendela depan z=150,
# kasur x 40.1-41.8 z 145.5-147.5 (kepala di z 145.5, kasur tinggi .88), meja belajar x 38.4-40.0 z 148.9-149.6 (tinggi 1.09),
# kursi (39.25, 148.6), lemari x 36.4-37.1 z 147.9-149.5, kipas (37.0, 147.0), lampu langit-langit (39.2, 3.05, 147.7)
sc = 'rumah'; t0 = T_LAP
sfx('Suasana malam', 'E4_Suara_malam', t0, 1.5, durS=T_END - t0, fadeIn=1.2, fadeOut=2.0, loop=True)
TRACKS[-1].update({'filter': 'lowpass', 'frek': 5200})   # redam desis jangkrik yang terdengar seperti kresek
# langit & bulan, lalu turun ke rumah Arief (tilt)
S(t0, T_LANGIT, sc, 'tetap', [[35.6, 1.7, 163.8], [38.56, 16.68, 137.86], 52, [35.6, 1.75, 163.8], [36.0, 2.3, 148.0]])
KAMAR_PINTU = (37.4, 145.2)
AR0 = (39.4, 147.3); AR = (38.75, 148.4)     # Arief: masuk kamar -> berdiri di depan meja (kiri kursi)
E(t0, 'arief', sc, 0, pos=list(AR0), ry=hadap(AR0, AR), pose=None, expr='lelah', tas=True)
E(t0, 'melda', sc, 0, pos=[37.4, 144.75], ry=0, pose=None, expr='keibuan', sembunyi=True)
E(t0, 'doni', sc, 0, pos=[32.75, 143.65], ry=PI/2, duduk=True, pose=None, expr='netral')
E(t0, 'kakek', sc, 0, pos=[34.15, 143.65], ry=-PI/2, duduk=True, pose=None, expr='netral')
E(t0, 'nenek', sc, 0, pos=[34.15, 142.75], ry=-PI/2, duduk=True, pose=None, expr='tersenyum')
MK = (41.55, 148.85)    # Malik: sudut kamar dekat jendela
E(t0, 'malikhantu', sc, 0, pos=list(MK), ry=hadap(MK, AR), pose=None, expr='netral')
T0K = T_LANGIT
# wide kamar dari sudut pintu (cahaya hangat)
S(T0K, 93.2, sc, 'tetap', [[37.45, 2.2, 145.6], [40.0, 1.0, 148.4], 64])
E(T0K + .2, 'arief', sc, 1, jalanSpec={'pts': [list(AR0), [38.5, 147.4], list(AR)], 'v': .9, 'ryAkhir': 0, 'gaya': 'jalan'})
E(T0K + 2.9, 'arief', sc, 2, tas=False, expr='lelah')
# ketukan pintu
TKT = 92.0
sfx('Ketuk pintu', 'E4_Suara_ketuk_pintu', TKT - 1.95, 1.0, durS=2.9, fadeOut=.4)
E(TKT - .6, 'melda', sc, 1, sembunyi=False, pos=[37.4, 144.75], ry=0, pose='ketuk', expr='keibuan')
E(TKT + 1.0, 'melda', sc, 2, pose=None)
E(TKT + .2, 'arief', sc, 3, ry=hadap(AR, KAMAR_PINTU), rd=.6, expr='netral')
L('melda', 'Bu_melda_1', 93.4, 'Rief, makan dulu. Ibu masak sayur asem.', 'keibuan')
S(93.2, 97.3, sc, 'tetap', [[38.75, 1.95, 147.4], [37.4, 1.8, 144.8], 40])
# keluarga di ruang makan
L('doni', 'Pak_doni_1', 97.5, 'Rief, Bapak tunggu ya. Kopinya sampai dingin nungguin kamu.', 'bercanda')
E(97.4, 'doni', sc, 1, expr='bercanda', ry=PI/2 + .5, rd=.5)
E(97.4, 'kakek', sc, 1, ry=-PI/2 - .3, rd=.5, expr='tersenyum')
S(97.3, 101.9, sc, 'tetap', [[35.9, 1.85, 144.3], [33.4, 1.05, 142.9], 52])
L('kakek', 'Kakek_1', 102.1, 'Biarkan dia mandi dulu, Nak Doni. Tapi sayur asemnya nggak bisa nunggu lama.', 'bercanda')
E(102.0, 'kakek', sc, 2, ry=-PI/2 + .6, rd=.5, expr='bercanda')
E(102.0, 'doni', sc, 2, ry=PI/2 - .25, rd=.5, expr='tertawa')
S(101.9, 107.4, sc, 'tetap', [[33.45, 1.72, 145.5], [34.15, 1.38, 143.65], 32])   # dari ujung meja: tangan Doni tidak masuk bingkai
L('nenek', 'Nenek_1', 107.6, 'Rief, makan yang banyak ya, Nak. Kamu kelihatan capek.', 'keibuan')
E(107.5, 'nenek', sc, 1, expr='keibuan', ry=-PI/2 - .3, rd=.5)
S(107.4, 112.4, sc, 'tetap', [[32.45, 1.65, 142.2], [34.15, 1.32, 142.75], 38])
L('arief', 'Arief_4', 112.6, 'Iya, Bu. Sebentar.', 'santai')
S(112.4, 115.0, sc, 'depan', ['arief', 1.3, 0, -.2, 34])
E(114.9, 'melda', sc, 3, jalanSpec={'pts': [[37.4, 144.75], [37.3, 143.6], [35.8, 143.4]], 'v': 1.0, 'ryAkhir': -PI/2, 'gaya': 'jalan'})
E(117.6, 'melda', sc, 4, sembunyi=True)
# pensil M dari saku seragam ke meja
E(115.0, 'arief', sc, 4, ry=0, rd=.6, expr='netral')
E(115.6, 'arief', sc, 5, pose='rogohsaku', expr='netral')
E(117.4, 'arief', sc, 6, pose=None, bp=['pensilGenggam'], expr='rindu')
Y_MEJA = 1.09
PX, PZ = 38.95, 149.05
tangan('arief', 117.6, d=.95, p=-.1, tk=.55, sisi='aR', n=7, sc=sc)
BENDA.append({'id': 'pensil_meja', 'bentuk': 'pensil', 'ukuran': [.014, .105, .014], 'pos': [PX, PZ], 'yc': Y_MEJA + .008, 'ry': 25, 'rx': 0, 'rz': 90, 'huruf': 'M', 'warna': '#d9a53a', 't0': 118.4, 't1': T_END})
E(118.4, 'arief', sc, 8, bp=[])
lepas('arief', 118.9, n=9, sc=sc)
S(115.0, 117.6, sc, 'tetap', [[37.55, 1.75, 149.3], [38.75, 1.3, 148.4], 55])
S(117.6, 118.9, sc, 'tetap', [[37.7, 1.55, 149.35], [38.95, 1.1, 149.05], 26])
# sisipan huruf M
S(118.9, 120.2, sc, 'tetap', [[PX - .04, Y_MEJA + .2, PZ - .19], [PX, Y_MEJA + .01, PZ], 18])
L('arief', 'Arief_5', 120.3, '(bergumam) Besok kukembalikan.', 'rindu')
S(120.2, 122.3, sc, 'depan', ['arief', 1.1, 0, 0, 30])
# Arief duduk di tepi kasur main HP
KS = (40.3, 146.9)
E(122.0, 'arief', sc, 10, jalanSpec={'pts': [list(AR), [39.6, 147.6], [39.75, 146.95]], 'v': .9, 'ryAkhir': PI/2, 'gaya': 'jalan'}, expr='lelah')
E(124.6, 'arief', sc, 11, pos=[KS[0], KS[1], .45], ry=-PI/2, duduk=True, pose='mainhp', expr='santai')
# Malik di sudut kamar, mengikuti tatapannya ke HP
HJ.append([120.3, T_END])
E(121.0, 'malikhantu', sc, 1, ry=hadap(MK, AR), rd=.5, expr='rindu')
MH = (39.5, 146.7)
E(123.6, 'malikhantu', sc, 2, jalanSpec={'pts': [list(MK), [40.0, 148.3], [39.4, 147.6], list(MH)], 'v': .85, 'ryAkhir': hadap(MH, KS), 'gaya': 'jalan'})
S(122.3, 125.8, sc, 'tetap', [[37.6, 1.95, 148.6], [40.4, 1.3, 147.6], 50, [37.7, 1.95, 148.4], [39.9, 1.2, 147.1]])
L('malikhantu', 'Malik_2', 126.0, '(berbisik) Wah, HP-nya tipis banget. Dulu aku cuma punya yang ada senternya.', 'kagum')
E(125.8, 'malikhantu', sc, 3, expr='kagum', kp=[0, .35])
S(125.8, 131.3, sc, 'tetap', [[40.3, 1.85, 149.4], [39.9, 1.15, 146.8], 50])
# tangan tembus HP
E(131.3, 'malikhantu', sc, 4, pose='tangantembus', buangProp=['mejaGelas'], expr='penasaran')
S(131.3, 134.3, sc, 'tetap', [[39.0, 2.4, 147.9], [39.9, .95, 146.85], 40])
E(134.4, 'malikhantu', sc, 5, pose=None, buangProp=None, ry=0, rd=.8, expr='sedih', kp=[0, .2])
L('malikhantu', 'Malik_3', 134.6, 'Kenapa nggak ada yang bisa dengar aku?', 'sedih')
S(134.3, 137.4, sc, 'tetap', [[39.8, 1.75, 148.8], [39.5, 1.75, 146.7], 38])
# lampu berkedip
TK0 = 137.4; TM0_ = 142.2
sfx('Lampu berkedip', 'E4_Suara_lampu_kedip', TK0 - 2.8, 1.0, durS=7.6, fadeOut=.5)
KD = [(0.0, .08), (.2, .05), (.45, .1), (.62, .04), (.95, .12), (1.35, .06), (2.1, .1), (2.3, .05), (3.9, .1), (4.1, .06)]
for a, w in KD:
    LOOK.append({'t': round(TK0 + a, 3), 'dur': .02, 'kamar': .12}); LOOK.append({'t': round(TK0 + a + w, 3), 'dur': .03, 'kamar': 1})
S(TK0, 139.3, sc, 'tetap', [[38.3, 1.35, 148.4], [39.2, 3.05, 147.7], 50])
E(TK0 + .2, 'arief', sc, 12, pose=None, duduk=True, expr='waswas', kp=[0, -.5])
E(139.3, 'arief', sc, 13, ry=-PI/2 - .9, rd=.6, kp=[0, 0], expr='bingung')
S(139.3, TM0_, sc, 'tetap', [[38.2, 1.6, 148.2], [40.3, 1.3, 146.9], 40])
E(140.6, 'arief', sc, 14, pose='garuk', expr='bingung')
E(141.4, 'arief', sc, 15, pose=None, ry=-PI/2, rd=.5, expr='lelah')
# mematikan lampu, berbaring tidur; Malik duduk di ujung kasur menatap langit-langit
TM_ = 142.2
tangan('arief', TM_ - .5, d=2.4, p=.1, tk=.2, sisi='aR', n=16, sc=sc)
LOOK.append({'t': TM_, 'dur': .05, 'kamar': 0})
lepas('arief', TM_ + .4, n=17, sc=sc)
E(TM_ + .5, 'arief', sc, 18, pos=[40.95, 147.3, .52], ry=0, duduk=False, pose='berbaring', buangProp=['kasur', 'pena'], expr='mengantuk', mt={'lid': [1, 1]},
  ang={'aR': {'d': 0, 'p': 0, 's': .1, 't': .2}, 'aL': {'d': 0, 'p': 0, 's': .1, 't': .2}})
E(TM_ + .2, 'malikhantu', sc, 6, pos=[41.35, 147.5, .45], ry=0, duduk=True, pose=None, expr='senyumsedih', kp=[0, -.55])
S(TM_, TM_ + 1.9, sc, 'tetap', [[37.45, 2.2, 145.6], [40.4, .9, 147.2], 60])
S(TM_ + 1.9, T_END, sc, 'tetap', [[38.9, 1.5, 146.95], [41.0, 1.0, 146.95], 50, [37.8, 1.8, 147.0], [40.9, 1.0, 146.95]])
CARDS.append({'t0': 144.0, 't1': T_END, 'teks': 'BERSAMBUNG KE EPS 5\\N"Pensil itu ikut pulang. Malik juga."', 'gaya': 'bersambung'})

# ---------------- volume suara ----------------
for l in LINES:
    r = SU[l['suara']]['_rms']; tgt = .06 if ('berbisik' in l['teks'] or l['id'] == 'malikhantu') else .09
    l['vol'] = round(min(1.8, max(.3, tgt/r)), 2)
    l['teks'] = l['teks'].replace('(berbisik) ', '').replace('(bergumam) ', '')
LINES.sort(key=lambda l: l['t0'])
EV.sort(key=lambda e: e['t'])
