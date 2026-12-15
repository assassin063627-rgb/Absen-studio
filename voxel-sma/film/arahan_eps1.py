# Arahan sutradara Eps 1: mengubah proyek-eps1.json (asli disimpan di proyek-eps1.asli.json)
import json, os, copy
d = os.path.dirname(os.path.abspath(__file__))
asli = os.path.join(d, 'proyek-eps1.asli.json')
if not os.path.exists(asli): open(asli, 'w').write(open(os.path.join(d, 'proyek-eps1.json')).read())
P = json.load(open(asli))
r3 = lambda v: round(v, 3)
# ---- 1. sisipkan 5 dtk di awal lapangan agar ada waktu turun dari langit + putar sebelum Pak Budi bicara
T0, DT = 68.114, 5.0
g = lambda v: r3(v + DT) if v >= T0 - 1e-6 else v
for e in P['EV']: e['t'] = g(e['t'])
for L in P['LINES']: L['t0'] = g(L['t0'])
for c in P['CARDS']: c['t0'] = g(c['t0']); c['t1'] = g(c['t1'])
for x in P['EXTRA']: x['t0'] = g(x['t0']); x['berhenti'] = [g(b) for b in x['berhenti']]
for a in P['adegan']: a['t0'] = g(a['t0']); a['t1'] = g(a['t1'])
for s in P['SHOTS']:
    if s['t0'] >= T0 - 1e-6: s['t0'] = r3(s['t0'] + DT)
    if s['t1'] > T0 + 1e-6: s['t1'] = r3(s['t1'] + DT)
P['TOTAL'] = r3(P['TOTAL'] + DT)
for L in P['LINES']:
    if 'dur' in L: pass
def E(t, id, sc, **o): P['EV'].append({'t': t, 'id': id, 'sc': sc, 'n': 0, 'o': o})
def hapus(f): P['EV'] = [e for e in P['EV'] if not f(e)]
def line(n): return next(L for L in P['LINES'] if L['n'] == n)
# ---- 2. ADEGAN 1: gerbang
hapus(lambda e: e['id'] == 'arief' and e['sc'] == 'gerbang' and e['t'] in (3.4, 9, 13.9, 41.2, 41.213))
hapus(lambda e: e['id'] == 'arief' and e['sc'] == 'gerbang' and abs(e['t'] - 9) < .05)
hapus(lambda e: e['id'] == 'arief' and e['sc'] == 'gerbang' and abs(e['t'] - 3.4) < .05)
hapus(lambda e: e['id'] == 'arief' and e['sc'] == 'gerbang' and abs(e['t'] - 13.9) < .05)
hapus(lambda e: e['id'] == 'arief' and e['sc'] == 'gerbang' and abs(e['t'] - 41.2) < .1 and e['o'].get('expr') == 'kaget')
E(.5, 'arief', 'gerbang', sembunyi=False, pos=[-14, 60.7], ry=1.5708, expr='senyumkecil', pose=None, tas=True)
E(.5, 'arief', 'gerbang', jalanSpec={'pts': [[-14, 60.7], [0.3, 60.7]], 'v': 1.55, 'ryAkhir': 2.6, 'gaya': 'jalanransel'})
for e in P['EV']:
    if e['id'] == 'arief' and e['sc'] == 'gerbang' and 'jalanSpec' in e['o'] and abs(e['t'] - 13.8) < .05:
        e['o']['jalanSpec']['pts'] = [[0.3, 60.7], [1.2, 58], [3, 55.6], [5.2, 54.3], [8.75, 53.55]]; e['o']['jalanSpec']['v'] = 1.1
line(31)['ex'] = 'tersenyum'
E(13.9, 'arief', 'gerbang', expr='senyumkecil')
E(25.6, 'arief', 'gerbang', expr='sopan')          # menyapa penjaga
E(38.3, 'arief', 'gerbang', expr='curiga')         # Pak Bombom bicara: curiga tapi acuh
E(43.2, 'arief', 'gerbang', expr='canggung')
# Pak Rama: berhenti menulis hanya saat berbicara, selain itu menulis santai
for t, p in [(25.55, None), (27.5, 'menulis'), (30.0, None), (34.3, 'menulis'), (35.7, None), (38.25, 'menulis')]:
    E(t, 'rama', 'gerbang', pose=p)
# kamera gerbang
SH = []
def S(t0, t1, sc, k, a, **kw): SH.append({'t0': t0, 't1': t1, 'sc': sc, 'cam': {'k': k, 'a': a}, **kw})
old = P['SHOTS']
S(0, 3.4, 'gerbang', 'depan', ['bombom', 1.2, .2, -.25, 30])
S(3.4, 6.8, 'gerbang', 'tetap', [[7.5, .9, 74], [-1, 3.2, 54], 46, [6.5, 1, 73], [-1.5, 3, 54]])
S(6.8, 10, 'gerbang', 'rel', ['arief', -.4, 1.55, -2.6, 1.5, 36])
S(10, 13.8, 'gerbang', 'depan', ['arief', 1.3, .1, .15, 30])
S(13.8, 19.5, 'gerbang', 'tetap', [[4.5, 1.6, 50.8], [10.6, 1.35, 53.4], 38, [6.5, 1.5, 51.3], [10.6, 1.35, 53.4]])
S(19.5, 25.598, 'gerbang', 'ikuti', ['arief', 1.4, 2.1, -3.8, 1.55, 40])
B = ['bombom', 1.2, .2, -.25, 30]
RC = [[8.4, 1.72, 55.7], [10.1, 1.62, 53.5], 28]      # close-up Rama (dari barat laut, tidak terhalang Arief)
AC_ = [[10.6, 1.66, 51.4], [8.75, 1.56, 53.55], 27]    # close-up Arief (dari timur laut)
for t0, t1, k, a in [(25.598, 27.565, 'tetap', RC), (27.565, 30.116, 'tetap', AC_), (30.116, 34.365, 'tetap', RC), (34.365, 35.793, 'tetap', AC_), (35.793, 38.344, 'tetap', RC), (38.344, 39.9, 'depan', B), (39.9, 42.6, 'tetap', AC_)]:
    S(t0, t1, 'gerbang', k, a)
S(42.6, 45.013, 'gerbang', 'tetap', [[7.5, 2.6, 55.6], [10.8, 1.3, 53.4], 40])
S(45.013, 48.452, 'gerbang', 'tetap', [[9.0, 1.6, 51.4], [10.55, 1.62, 53.45], 28])
S(48.452, 53.014, 'gerbang', 'depan', ['bombom', 1.3, .2, -.25, 32])
S(53.014, 54.614, 'gerbang', 'tetap', AC_)
S(54.614, 57.214, 'gerbang', 'depan', B)
S(57.214, 62.614, 'gerbang', 'tetap', [[8.8, 1.8, 55.4], [5.2, 1.3, 49.6], 40, [8.2, 2.0, 54.8], [3.4, 1.4, 47.0]])
# ---- 3. ADEGAN 2: lapangan (waktu sudah +5)
S(62.614, 67.6, 'lapangan', 'tetap', [[0, 72, 27], [0, 0, 13.5], 50, [2.5, 5.5, 24], [0, 1.5, 12.8]], ease='mulus')
S(67.6, 73.114, 'lapangan', 'tetap', [[-13, 2.3, 16], [0, 1.4, 14.2], 44], orbit=-42)
S(73.114, 83.345, 'lapangan', 'depan', ['budi', 1.7, .2, .05, 32])
S(83.345, 85.345, 'lapangan', 'tetap', [[-2.5, 2.6, 8.2], [0, 1.4, 14.5], 44])
S(85.345, 91.109, 'lapangan', 'depan', ['budi', 1.6, .2, -.1, 32])
S(91.109, 96.744, 'lapangan', 'tetap', [[0.6, 1.55, 9.6], [0.55, 1.45, 12.6], 34])
S(96.744, 103.37, 'lapangan', 'tetap', [[0.3, 1.6, 9.4], [0.1, 1.45, 12.6], 42])
for s in old:
    if s['sc'] == 'lapangan' and s['t0'] >= 103.37 - 1e-6:
        if s['cam']['k'] == 'ots' and s['cam']['a'][1] == 'umi': s = {**s, 'cam': {'k': 'depan', 'a': ['umi', 1.5, 1.1, .1, 26]}}
        SH.append(s)
# ---- 4. ADEGAN 3: kantin (waktu sudah +5)
S(131.69, 134.4, 'kantin', 'ots', ['arief', 'dini', 40, 1.4])
S(134.4, 138.44, 'kantin', 'tetap', [[34.6, 1.9, -13.8], [41.4, 1.5, -19.8], 40, [35.4, 1.9, -14.2], [41.4, 1.5, -19.8]])
for s in old:
    if s['sc'] == 'kantin' and s['t0'] >= 138.44 - 1e-6:
        if s['cam']['k'] == 'depan' and s['cam']['a'][0] == 'arief': s = {**s, 'cam': {'k': 'tetap', 'a': [[44.2, 1.75, -17.2], [41.15, 1.5, -19.1], 28]}}
        SH.append(s)
P['SHOTS'] = SH
# kantin: Arief berdiri melihat kiri-kanan lalu masuk ke kedai sambil bicara; tetap di kedai
for e in P['EV']:
    if e['sc'] == 'kantin' and e['id'] == 'arief' and abs(e['t'] - 131.69) < .05: e['o']['pos'] = [38.4, -16.2]
hapus(lambda e: e['sc'] == 'kantin' and e['id'] == 'arief' and ('jalanSpec' in e['o'] or e['o'].get('duduk')) and 154 < e['t'] < 159)
for dt, ry in [(.5, 3.14 + .7), (1.7, 3.14 - .7), (2.9, 3.14)]: E(r3(131.69 + dt), 'arief', 'kantin', ry=ry, rd=.9)
E(134.4, 'arief', 'kantin', jalanSpec={'pts': [[38.4, -16.2], [39.9, -18.0], [41.15, -19.1]], 'v': 1.1, 'ryAkhir': 3.14159, 'gaya': 'jalanransel'})
E(154.3, 'arief', 'kantin', expr='santai')
# Arief masuk gerbang: jalan selesai sebelum adegan lapangan mulai (62.6)
for e in P['EV']:
    if e['id'] == 'arief' and e['sc'] == 'gerbang' and 'jalanSpec' in e['o'] and abs(e['t'] - 54.6) < .05:
        e['o']['jalanSpec']['pts'] = [[8.75, 53.55], [6.2, 51.4], [3.0, 47.0]]
# lapangan: seluruh siswa tertawa saat bercanda; Arief refleks menoleh ke Rendy
ids = sorted({e['id'] for e in P['EV'] if e['sc'] == 'lapangan' and e['id'].startswith('npc')}, key=lambda s: int(s[3:]))
for i, n in enumerate(ids):
    if n == 'npc1': continue
    E(r3(83.3 + (i % 5)*.12), n, 'lapangan', expr='tertawa'); E(r3(85.3 + (i % 4)*.1), n, 'lapangan', expr='netral')
for e in P['EV']:
    if e['sc'] == 'lapangan' and e['id'] == 'arief' and abs(e['t'] - 92.6) < .05 and 'ry' in e['o']: e['t'] = 91.2; e['o']['rd'] = .45
P['EV'].sort(key=lambda e: (e['t'], e.get('n', 0)))
# ---- 5. suara: dialog lebih lembut, musik turun pelan saat dialog, keramaian kantin tetap tapi lebih kecil
P['MIKS'] = {'master': 1, 'dlg': .7, 'mus': .8, 'sfx': 1, 'duck': True, 'duckDalam': .05, 'duckSerang': .9, 'duckLepas': 1.4}
P['otomatis'] = {'langkah': 'mati', 'langkahVol': .6, 'suasana': False, 'suasanaJenis': 'Suasana: Keramaian', 'suasanaAdegan': {'kantin': 'Suasana: Keramaian'}, 'suasanaVol': .16, 'musik': False, 'musikVol': .4, 'mood': {}}

# ---- 6. suara dialog yang kurang, efek, musik (rev arahan-3)
line(45)['suara'] = 'Pak_bombom_3'; line(45)['off'] = 0; line(45)['dur'] = 1.724
line(147)['suara'] = 'Dhimas_2'; line(147)['off'] = 0; line(147)['dur'] = 2.194
line(199)['suara'] = 'Dhimas_3'; line(199)['off'] = 0; line(199)['dur'] = 1.959
P['TRACKS'] = [
  {'nama': 'Keramaian gerbang', 'berkas': 'Suasana_halaman_sekolah', 't': 0, 'vol': .22, 'fadeIn': 1.5, 'fadeOut': 2.5, 'off': 0, 'loop': True, 'durS': 62.6, 'jenis': 'sfx'},
  {'nama': 'Bel sekolah', 'berkas': 'Efek_bel_sekolah', 't': 53.1, 'vol': .55, 'fadeIn': 0, 'fadeOut': .6, 'off': 0, 'loop': False, 'jenis': 'sfx'},
  {'nama': 'Backsound lapangan', 'berkas': 'Musik_backsound', 't': 62.614, 'vol': .75, 'fadeIn': 2, 'fadeOut': 2.5, 'off': 0, 'loop': False, 'durS': 12.5, 'jenis': 'musik'},
  {'nama': 'Tawa siswa', 'berkas': 'Efek_tawa_siswa', 't': 83.25, 'vol': .5, 'fadeIn': .1, 'fadeOut': 1.2, 'off': 0, 'loop': False, 'jenis': 'sfx'},
  {'nama': 'Between the shelves (kantin)', 'berkas': 'Musik_between_the_shelves', 't': 131.69, 'vol': .7, 'fadeIn': 2.5, 'fadeOut': 3, 'off': 0, 'loop': True, 'durS': 57.75, 'jenis': 'musik'},
  {'nama': 'Keramaian kantin', 'berkas': 'Suasana_halaman_sekolah', 't': 131.69, 'vol': .13, 'fadeIn': 2, 'fadeOut': 2.5, 'off': 10, 'loop': True, 'durS': 57.75, 'jenis': 'sfx'},
]
P['ANIM'] = {'kec': {'budi': .55, 'rama': .7}, 'kecAll': 1, 'peralihan': 1.25}
# 'Mulai deh' lebih panjang dari celahnya: sisipkan .6 dtk sebelum Rahmat menyahut
def geser(T0, DT):
    g = lambda v: round(v + DT, 3) if v >= T0 - 1e-6 else v
    for e in P['EV']: e['t'] = g(e['t'])
    for L in P['LINES']: L['t0'] = g(L['t0'])
    for c in P['CARDS']: c['t0'] = g(c['t0']); c['t1'] = g(c['t1'])
    for T in P['TRACKS']: T['t'] = g(T['t'])
    for a in P['adegan']: a['t0'] = g(a['t0']); a['t1'] = g(a['t1'])
    for x in P['SHOTS']:
        if x['t0'] >= T0 - 1e-6: x['t0'] = round(x['t0'] + DT, 3)
        if x['t1'] > T0 + 1e-6: x['t1'] = round(x['t1'] + DT, 3)
    P['TOTAL'] = round(P['TOTAL'] + DT, 3)
geser(111.0, .6)

# ---- 7. samakan kekerasan suara tiap dialog (RMS bagian bicara), yang berbisik/pelan sedikit lebih pelan
import subprocess, array, math
_rms = {}
def rms(n):
    if n not in _rms:
        x = array.array('f', subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(d, 'suara', n + '.mp3'), '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True).stdout)
        fr = [math.sqrt(sum(v*v for v in x[i:i+400])/400) for i in range(0, len(x) - 400, 400)]
        act = [f for f in fr if f > max(fr)*.15]; _rms[n] = math.sqrt(sum(f*f for f in act)/len(act))
    return _rms[n]
for L in P['LINES']:
    if not L.get('suara'): continue
    tgt = .07 if any(k in L['teks'] for k in ('berbisik', 'pelan')) else .1 if L['id'] == 'budi' else .088
    L['vol'] = round(min(1.6, max(.3, tgt/rms(L['suara']))), 2)
for T in P['TRACKS']:
    if T['berkas'] == 'Efek_tawa_siswa': T['vol'] = 1.3
    if T['berkas'] == 'Efek_bel_sekolah': T['vol'] = .85
P['rev'] = 'arahan-3'

# ---- 8. revisi arahan-4
for n in (45, 147, 199): line(n)['lanjut'] = False          # suara ikut diputar (sebelumnya dianggap lanjutan)
for T in P['TRACKS']:
    if T['nama'] == 'Keramaian gerbang': T['vol'] = .14
    if T['nama'] == 'Keramaian kantin': T['vol'] = .08
    if T['berkas'] == 'Musik_between_the_shelves': T['vol'] = .28
# Arief & Rendy saling berhadapan (Rendy di kanan Arief, x lebih besar)
for e in P['EV']:
    if e['sc'] != 'lapangan': continue
    o = e['o']
    if e['id'] == 'arief' and abs(e['t'] - 91.2) < .01: o['ry'] = 2.44
    if e['id'] == 'rendy' and abs(e['t'] - 92.609) < .01: o['ry'] = 4.14
    if e['id'] == 'arief' and abs(e["t"] - 125.177) < .02: o['ry'] = -0.70   # menoleh ke Umi (belakang kiri)
    if e['id'] == 'umi' and abs(e["t"] - 125.177) < .02: o['ry'] = 2.44      # Umi menghadap Arief
# Pak Bombom makan: kepala diam, menikmati (mata terpejam saat suapan masuk, terbuka di sela)
hapus(lambda e: e['id'] == 'bombom' and e['sc'] == 'gerbang' and abs(e['t'] - 54.614) < .01)
E(0, 'bombom', 'gerbang', kd=[.16, 0])
E(54.614, 'bombom', 'gerbang', pose='makanbubur')
bicara = [(0.3, 3.4), (38.2, 41.3), (41.6, 43.8), (48.3, 52.8)]
for tb, ta, tz in [(0, 0, 50.9), (54.614, 54.614, 62.6)]:
    k = 0
    while True:
        c0 = tb + k*4.4; k += 1
        if c0 > tz: break
        for a, ex in [(0, 'santai'), (.5, 'puas'), (1.4, 'santai'), (3.45, 'puas'), (4.15, 'santai')]:
            t = round(c0 + a, 3)
            if ta <= t < tz and not any(x <= t < y for x, y in bicara): E(t, 'bombom', 'gerbang', expr=ex)
E(41.6, 'bombom', 'gerbang', expr='kaget'); E(43.0, 'bombom', 'gerbang', expr='canggung')
# setelah "Dan jangan dekat toilet lama": langsung shot ke mereka, Pak Rama menyikut Pak Bombom
for e in P['EV']:
    if e['id'] == 'rama' and e['sc'] == 'gerbang' and abs(e['t'] - 43.213) < .01: e['t'] = 41.9; e['o'] = {'pose': 'menyikut', 'expr': 'kesal', 'ry': 2.77, 'rd': .5}
hapus(lambda e: e['id'] == 'rama' and e['sc'] == 'gerbang' and abs(e['t'] - 38.25) < .01)
E(38.25, 'rama', 'gerbang', pose='menulis')
E(41.25, 'rama', 'gerbang', jalanSpec={'pts': [[10.1, 53.5], [10.55, 53.45]], 'v': .7, 'ryAkhir': 2.77, 'gaya': 'jalan'})
SH2 = [x for x in P['SHOTS'] if not (x['sc'] == 'gerbang' and 39.8 < x['t0'] < 45)]
for x in SH2:
    if x['sc'] == 'gerbang' and abs(x['t0'] - 38.344) < .01: x['t1'] = 40.0
SH2 += [{'t0': 40.0, 't1': 41.2, 'sc': 'gerbang', 'cam': {'k': 'tetap', 'a': AC_}},
        {'t0': 41.2, 't1': 45.013, 'sc': 'gerbang', 'cam': {'k': 'tetap', 'a': [[9.3, 1.55, 51.0], [10.85, 1.3, 53.4], 36, [9.5, 1.55, 51.3], [10.85, 1.3, 53.4]]}}]
P['SHOTS'] = sorted(SH2, key=lambda x: x['t0'])
P['rev'] = 'arahan-4'

# ---- 9. revisi arahan-5: Rendy menyikut dengan tangan kiri (Arief di sisi kirinya); Pak Rama sikap siap saat bicara
for e in P['EV']:
    if e['id'] == 'rendy' and e['sc'] == 'lapangan' and e['o'].get('pose') == 'menyikut': e['o']['pose'] = 'menyikutkiri'
    if e['id'] == 'rama' and e['sc'] == 'gerbang' and e['o'].get('pose', 1) is None and 25 < e['t'] < 40: e['o']['pose'] = 'siap'
E(44.6, 'rama', 'gerbang', pose='siap')
for e in P['EV']:
    if e['id'] == 'rama' and e['o'].get('pose') == 'siap' and e['t'] < 40: e['t'] = round(e['t'] - .55, 3)
for L in P['LINES']:
    if L['id'] == 'rama' and 'pose' in L: L['pose'] = 'siap'
P['rev'] = 'arahan-5'

# ---- 10. revisi arahan-6: suara dialog baru, naskah revisi, ekspresi netral, pos satpam bergeser, close-up, adegan bakwan
import shutil, math as _m
SB = os.path.join(d, 'suara_baru'); SU = json.load(open(os.path.join(d, 'suara.json')))
BARU = {'Pak_mariyadi_1': 'Pak_mariyadi'}
for n in ['Arief_%d' % i for i in range(1, 8)] + ['Bu_dini_%d' % i for i in range(1, 5)] + ['Dhimas_1', 'Dhimas_2', 'Dhimas_3', 'Elsa_1', 'Pak_bombom_1', 'Pak_bombom_2',
          'Pak_budi_1', 'Pak_budi_2', 'Pak_rama_1', 'Pak_rama_2', 'Pak_rama_3', 'Pak_sigit_1', 'Pak_sigit_2', 'Rahmat_1', 'Rahmat_2', 'Rahmat_3', 'Rendy_1', 'Rendy_2',
          'Umi_1', 'Umi_2', 'Pak_mariyadi_1', 'Pak_rama_licin']:
    tujuan = BARU.get(n, n); src = os.path.join(SB, n + '.mp3'); dst = os.path.join(d, 'suara', tujuan + '.mp3')
    if os.path.exists(src): shutil.copy(src, dst)
    x = array.array('f', subprocess.run(['ffmpeg', '-v', 'error', '-i', dst, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], capture_output=True).stdout)
    fr = [_m.sqrt(sum(v*v for v in x[i:i+1000])/1000) for i in range(0, len(x) - 1000, 1000)]
    mx = max(fr) or 1; SU[tujuan] = {'dur': round(len(x)/24000, 3), 'env': [round(f/mx, 2) for f in fr]}
    _rms.pop(tujuan, None)
json.dump(SU, open(os.path.join(d, 'suara.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
def ln_(nama, k=0): return [L for L in P['LINES'] if L.get('suara') == nama][k]
# naskah revisi (teks subtitle)
ln_('Arief_2')['teks'] = '(sopan, agak gugup) Saya Arief, Pak. Kelas X-2.'
ln_('Pak_rama_1')['teks'] = 'Murid baru ya? Nama?'
ln_('Pak_rama_2')['teks'] = 'Kelas X-2, paling ujung, belok kiri. Jangan lewat koridor belakang.'
ln_('Arief_3')['teks'] = 'Emang kenapa, Pak?'
ln_('Pak_rama_3')['teks'] = 'Lantai nya licin. Baru dipel.'
L_licin = ln_('Pak_rama_3'); L_bombom_r = ln_('Pak_rama_4')
L_licin['suara'] = 'Pak_rama_licin'; L_bombom_r['suara'] = 'Pak_rama_3'     # Pak_rama_3 (unggahan baru) = "Bombom! Anak baru..."
ln_('Arief_4')['teks'] = 'Gue Arief.'
ln_('Dhimas_1')['teks'] = '(nyengir) Ehh fitnah itu anjirr.'
ln_('Rahmat_3')['teks'] = 'Heh! Itu punya gue!'
ln_('Pak_mariyadi')['teks'] = '(berbisik ke Pak Sigit) Rutinitas pagi, ya.'
ln_('Arief_5')['teks'] = 'Oh. Salam kenal.'
ln_('Arief_7')['teks'] = 'Emang siapa, Bu?'
ln_('Bu_dini_1')['teks'] = 'Anak baru ya, mau apa? Nasi uduk, gorengan, es teh?'
# Pak Bombom: "Saya cuma bilang... toilet lama itu rusak" kini satu berkas
b2 = ln_('Pak_bombom_2'); b3 = ln_('Pak_bombom_3')
OLDEND = {id(b2): b3['t0'] + b3['dur']}
b2['teks'] = '(menggumam, menunduk ke buburnya) Saya cuma bilang... toilet lama itu rusak.'; b2['pose'] = b3.get('pose'); b2['ex'] = 'netral'
P['LINES'] = [L for L in P['LINES'] if L is not b3]
for L in P['LINES']:
    if L.get('suara') and 'durS' in L: L['durS'] = SU[L['suara']]['dur']
# --- ekspresi: Arief, Pak Rama, Pak Bombom netral sepanjang animasi
for L in P['LINES']:
    if L['id'] in ('arief', 'rama', 'bombom'): L['ex'] = 'netral'
for e in P['EV']:
    if e['id'] in ('arief', 'rama', 'bombom') and 'expr' in e['o']: e['o']['expr'] = 'netral'
for e in P['EV']:
    if e['id'] in ('arief', 'rama', 'bombom') and e['o'].get('exk'): e['o'].pop('exk')
for k in (0, 1):
    L = ln_('Pak_bombom_1', 1) if k else b2
    if k == 0: continue
    E(L['t0'], 'arief', 'gerbang', expr='bingung'); E(r3(L['t0'] + L['dur']), 'arief', 'gerbang', expr='netral')
E(b2['t0'], 'arief', 'gerbang', expr='bingung'); E(r3(OLDEND[id(b2)]), 'arief', 'gerbang', expr='netral')
for e in P['EV']:
    if e['id'] == 'rama' and e['sc'] == 'gerbang' and 41.8 <= e['t'] <= L_bombom_r['t0'] + L_bombom_r['dur'] and 'expr' in e['o']: e['o']['expr'] = 'kesal'
L_bombom_r['ex'] = 'kesal'; E(r3(L_bombom_r['t0'] + L_bombom_r['dur'] + .3), 'rama', 'gerbang', expr='netral')
a4 = ln_('Arief_4')
for e in P['EV']:
    if e['id'] == 'arief' and e['sc'] == 'lapangan' and e['o'].get('expr') == 'netral' and abs(e['t'] - 91.109) < .01: e['t'] = 91.5; e['o']['expr'] = 'kaget'   # kaget saat siku mengenai badan
    if e['id'] == 'arief' and e['sc'] == 'lapangan' and abs(e['t'] - 91.2) < .01 and 'ry' in e['o']: e['t'] = 91.6; e['o']['rd'] = .5; e['o']['ry'] = 1.9       # lalu berbalik menengok Rendy
E(92.9, 'arief', 'lapangan', expr='sungkan', pose='malumalu'); E(r3(a4['t0'] + a4['dur']), 'arief', 'lapangan', expr='netral', pose=None)
# Rendy melangkah mendekat agar sikunya benar-benar mengenai badan Arief
E(89.9, 'rendy', 'lapangan', jalanSpec={'pts': [[1.15, 12.6], [.62, 12.55]], 'v': .6, 'ryAkhir': 3.14159, 'gaya': 'jalan'})
# kantin: Dhimas benar-benar mengambil bakwan (lengan kanan menjangkau piring, genggam, bakwan di tangan, dimakan); Rahmat menoleh ke Dhimas dengan muka kesal dan jutek
hapus(lambda e: e['id'] == 'dhimas' and e['sc'] == 'kantin' and e['o'].get('pose') in ('comotbakwan', 'makan', None) and 'pose' in e['o'] and e['t'] > 150)
E(154.942, 'dhimas', 'kantin', expr='jahil', ang={'aR': {'d': 1.05, 'p': 0, 's': -.5, 't': .55}}, jr={'R': [.1, .1, .1, .1, .1]})
E(155.75, 'dhimas', 'kantin', jr={'R': [.8, .85, .85, .85, .85]}, bp=['bakwanTangan'])
E(156.3, 'dhimas', 'kantin', ang={'aR': {'d': 2.2, 'p': 1.34, 's': -.3, 't': 1.0}}, expr='mulutpenuh')
E(157.3, 'dhimas', 'kantin', bp=[], jr={'R': [.1, .1, .1, .1, .1]}, expr='jahil')
E(157.7, 'dhimas', 'kantin', ang=None)
E(157.6, 'rahmat', 'kantin', ry=1.25, rd=.5, expr='kesal', fx={'lid': [.3, .55], 'b': [-.42, .25]})   # kesal + jutek
ln_('Rahmat_3')['ex'] = 'kesal'
E(r3(160.3 + 1.2), 'rahmat', 'kantin', ry=0, rd=.7, fx={})
# --- pos satpam: geser ke rumput di dalam gerbang (area yang dilingkari)
DX = -3.0
for e in P['EV']:
    if e['sc'] != 'gerbang': continue
    o = e['o']
    if e['id'] in ('rama', 'bombom'):
        if 'pos' in o: o['pos'] = [r3(o['pos'][0] + DX), o['pos'][1]]
        if 'jalanSpec' in o: o['jalanSpec']['pts'] = [[r3(a + DX), b] for a, b in o['jalanSpec']['pts']]
    if e['id'] == 'arief' and 'jalanSpec' in o:
        o['jalanSpec']['pts'] = [[r3(a + DX), b] if (abs(a - 8.75) < .01 and abs(b - 53.55) < .01) else [a, b] for a, b in o['jalanSpec']['pts']]
def geserkam(a):
    return [[r3(q[0] + DX), q[1], q[2]] if isinstance(q, list) and len(q) == 3 else q for q in a]
for x in P['SHOTS']:
    if x['sc'] == 'gerbang' and 13.0 <= x['t0'] < 57.0 and x['cam']['k'] == 'tetap': x['cam']['a'] = geserkam(x['cam']['a'])
# --- close-up Dhimas (dua jari) lalu Rahmat (jempol) saat Rendy memperkenalkan
r2 = ln_('Rendy_2'); fk = r2['dur']/SU['Rendy_2']['dur']
tD, tR, tE = r3(r2['t0'] + 2.2*fk), r3(r2['t0'] + 4.85*fk), r3(r2['t0'] + r2['dur'] + .2)
E(tD, 'dhimas', 'lapangan', pose='duajari', expr='tersenyum'); E(tR, 'dhimas', 'lapangan', pose=None)
E(tR, 'rahmat', 'lapangan', pose='jempol', expr='senyumkecil'); E(r3(tE + 1.6), 'rahmat', 'lapangan', pose=None, expr='takut')
SH3 = [x for x in P['SHOTS'] if not (x['sc'] == 'lapangan' and abs(x['t0'] - 96.744) < .01)]
SH3 += [{'t0': 96.744, 't1': tD - .2, 'sc': 'lapangan', 'cam': {'k': 'tetap', 'a': [[0.3, 1.6, 9.4], [0.1, 1.45, 12.6], 42]}},
        {'t0': r3(tD - .2), 't1': tR, 'sc': 'lapangan', 'cam': {'k': 'tetap', 'a': [[-0.1, 1.45, 10.3], [-1.15, 1.38, 12.6], 32]}},
        {'t0': tR, 't1': 103.37, 'sc': 'lapangan', 'cam': {'k': 'tetap', 'a': [[-1.0, 1.55, 10.3], [-2.3, 1.42, 12.6], 32]}}]
P['SHOTS'] = sorted(SH3, key=lambda x: x['t0'])
# --- kantin: kamera ke piring bakwan saat Dhimas mengambil; saat Rahmat bicara keduanya terlihat
SH4 = [x for x in P['SHOTS'] if not (x['sc'] == 'kantin' and 154.9 < x['t0'] < 160.4)]
SH4 += [{'t0': 154.942, 't1': 158.142, 'sc': 'kantin', 'cam': {'k': 'tetap', 'a': [[44.0, 1.65, -14.9], [42.6, 1.0, -16.9], 34]}},
        {'t0': 158.142, 't1': 160.301, 'sc': 'kantin', 'cam': {'k': 'tetap', 'a': [[44.4, 1.75, -14.1], [42.2, 1.15, -17.14], 34]}},
        {'t0': 160.301, 't1': 162.651, 'sc': 'kantin', 'cam': {'k': 'samping', 'a': ['dhimas', 1.8, 1.1]}}]
P['SHOTS'] = sorted(SH4, key=lambda x: x['t0'])
# --- penyesuaian waktu mengikuti durasi suara baru (jeda antardialog dipertahankan)
Ls = sorted(P['LINES'], key=lambda L: L['t0'])
anc = []; pn = None
for i, L in enumerate(Ls):
    dl_old = (OLDEND[id(L)] - L['t0']) if id(L) in OLDEND else L['dur']
    dl_new = SU[L['suara']]['dur'] if L.get('suara') else L['dur']
    if i == 0: n0 = L['t0']
    else:
        P_ = Ls[i-1]; gap = max(.2, L['t0'] - (P_['t0'] + pold)); n0 = pn + pnew + gap
    anc.append((L['t0'], r3(n0))); pn, pold, pnew = n0, dl_old, dl_new
anc.append((1e9, 1e9 + anc[-1][1] - anc[-1][0]))
def w(t):
    if t <= anc[0][0]: return r3(t + anc[0][1] - anc[0][0])
    for (a0, b0), (a1, b1) in zip(anc, anc[1:]):
        if a0 <= t < a1: return r3(b0 + (t - a0)*(b1 - b0)/(a1 - a0)) if a1 < 1e8 else r3(t + b0 - a0)
    return t
for e in P['EV']: e['t'] = w(e['t'])
for L in P['LINES']:
    L['t0'] = w(L['t0'])
    if L.get('suara'): L['dur'] = SU[L['suara']]['dur']
for c in P['CARDS']: c['t0'] = w(c['t0']); c['t1'] = w(c['t1'])
for T in P['TRACKS']: T['t'] = w(T['t'])
for a in P['adegan']: a['t0'] = w(a['t0']); a['t1'] = w(a['t1'])
for x in P['EXTRA']: x['t0'] = w(x['t0']); x['berhenti'] = [w(b) for b in x['berhenti']]
for x in P['SHOTS']: x['t0'] = w(x['t0']); x['t1'] = w(x['t1'])
P['TOTAL'] = w(P['TOTAL'])
for T in P['TRACKS']:   # soundtrack disesuaikan dengan waktu baru
    if T['nama'] == 'Backsound lapangan': T['durS'] = r3(ln_('Pak_budi_1')['t0'] + 1.2 - T['t']); T['fadeOut'] = 2.2
    if T['nama'] == 'Keramaian gerbang': T['durS'] = r3(next(a for a in P['adegan'] if a['id'] == 'lapangan')['t0'] + .5)
for L in P['LINES']:
    if not L.get('suara'): continue
    tgt = .07 if any(k in L['teks'] for k in ('berbisik', 'pelan')) else .1 if L['id'] == 'budi' else .088
    L['vol'] = round(min(1.6, max(.3, tgt/rms(L['suara']))), 2)
P['rev'] = 'arahan-6'
P['EV'].sort(key=lambda e: (e['t'], e.get('n', 0)))
json.dump(P, open(os.path.join(d, 'proyek-eps1.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', P['TOTAL'], len(P['SHOTS']), len(P['EV']))
