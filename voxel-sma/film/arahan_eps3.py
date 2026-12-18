# Membuat proyek Episode 3 "Pensil Huruf M": python3 arahan_eps3.py  ->  proyek-eps3.json
import json, os, math, shutil, subprocess, array
d = os.path.dirname(os.path.abspath(__file__))
B = json.load(open(os.path.join(d, 'proyek-eps1.json')))
P = {k: B[k] for k in ('v', 'fps', 'watermark', 'kredit', 'MIKS', 'ANIM')}
P['judul'] = 'Absen Eps 3: Pensil Huruf M'; P['rev'] = 'eps3-1'
P['otomatis'] = {**B['otomatis'], 'suasana': False, 'musik': False}
EV, LINES, SH, CARDS, TRACKS, BENDA, LOOK = [], [], [], [], [], [], []
P.update(EV=EV, LINES=LINES, SHOTS=SH, CARDS=CARDS, EXTRA=[], TRACKS=TRACKS, BENDA=BENDA, LOOK=LOOK)

# ---------------- suara ----------------
SRC = os.path.join(d, 'suara_eps3'); SU = json.load(open(os.path.join(d, 'suara.json')))
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.mp3'): continue
    n = 'E3_' + f[:-4]; dst = os.path.join(d, 'suara', n + '.mp3'); shutil.copy(os.path.join(SRC, f), dst)
    x = array.array('f', subprocess.run(['ffmpeg', '-v', 'error', '-i', dst, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], capture_output=True).stdout)
    fr = [math.sqrt(sum(v*v for v in x[i:i+1000])/1000) for i in range(0, len(x) - 1000, 1000)]
    mx = max(fr) or 1; SU[n] = {'dur': round(len(x)/24000, 3), 'env': [round(f_/mx, 2) for f_ in fr]}
    act = [v for v in fr if v > mx*.15]; SU[n]['_rms'] = math.sqrt(sum(v*v for v in act)/len(act)) * 1.0
json.dump({k: {'dur': v['dur'], 'env': v['env']} for k, v in SU.items()}, open(os.path.join(d, 'suara.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
def dur(n): return SU['E3_' + n]['dur']

# ---------------- geometri kelas X-2 (meter, koordinat sekolah) ----------------
XC = [-62.85, -60.99, -59.13, -57.27]; ZS = [8.25, 6.87, 5.49, 4.11]
def kursi(c, r, sisi): return (round(XC[c] + (.36 if sisi == 'a' else -.36), 2), ZS[r])
def hadap(a, b): return round(math.atan2(b[0] - a[0], b[1] - a[1]), 3)
POS = {}
POS['arief'] = kursi(3, 2, 'b'); POS['rendy'] = kursi(3, 2, 'a')
POS['dhimas'] = kursi(2, 2, 'a'); POS['elsa'] = kursi(2, 2, 'b')
POS['rahmat'] = kursi(3, 1, 'a'); POS['umi'] = kursi(3, 1, 'b')
POS['malikhantu'] = kursi(3, 3, 'b')
npc_seats = [kursi(c, 0, s) for c in range(4) for s in 'ab'] + [kursi(c, 1, s) for c in range(3) for s in 'ab'] + [kursi(c, 2, s) for c in range(2) for s in 'ab'] + [kursi(2, 3, 'a'), kursi(2, 3, 'b')]
NPC = ['npc%d' % (i + 1) for i in range(len(npc_seats))]
for n, s in zip(NPC, npc_seats): POS[n] = s
MELA_DEPAN = (-59.4, 10.95); TONO_DEPAN = (-59.9, 11.05)
PINTU = (-56.0, 10.8)

def E(t, id, sc, n=0, **o): EV.append({'t': round(t, 3), 'id': id, 'sc': sc, 'n': n, 'o': o})
def duduk(t, id, sc, expr='netral', ry=0, n=0): E(t, id, sc, n, pos=list(POS[id]), ry=ry, duduk=True, expr=expr, pose=None)
def lihat(t, id, sc, target, rd=.5, n=0, expr=None, **o):
    tg = POS[target] if isinstance(target, str) else target
    q = dict(ry=hadap(POS[id], tg), rd=rd, **o)
    if expr: q['expr'] = expr
    E(t, id, sc, n, **q)
def depan(t, id, sc, expr=None, rd=.5, n=0, **o):
    q = dict(ry=0, rd=rd, **o)
    if expr: q['expr'] = expr
    E(t, id, sc, n, **q)
n_line = [0]
def L(id, suara, t0, teks, ex=None, **kw):
    n_line[0] += 1; dd = dur(suara)
    r = {'n': n_line[0], 'id': id, 'teks': teks, 't0': round(t0, 3), 'dur': dd, 'suara': 'E3_' + suara, 'off': 0, 'lanjut': False, 'vol': 1.0}
    if ex: r['ex'] = ex
    r.update(kw); LINES.append(r); return r
def S(t0, t1, sc, k, a, **kw): SH.append({'t0': round(t0, 3), 't1': round(t1, 3), 'sc': sc, 'cam': {'k': k, 'a': a}, **kw})

# ================= waktu =================
# (diisi oleh eps3_adegan.py lewat variabel T_*; dihitung dulu di sini agar adegan & total konsisten)
T_HOOK = 3.6; T_SORE = 51.2; T_PAGI = 93.0; T_GURU = 118.0; T_TAMAN = 160.0; T_END = 160.0
# ---------- lampu kelas (benda) & kedip ----------
LAMPU = [(-61.5, 8.5), (-58.5, 8.5), (-61.5, 5.5), (-58.5, 5.5)]
def lampu(sc, t0, t1, kedip):
    # kedip: daftar (a, b) selang padam; lampu menyala di luar selang itu
    seg, a = [], t0
    for (p, q) in kedip: seg.append((a, p, True)); seg.append((p, q, False)); a = q
    seg.append((a, t1, True))
    for i, (x, z) in enumerate(LAMPU):
        for (p, q, on) in seg:
            if q - p < .01: continue
            BENDA.append({'id': 'lampu%d_%s_%d' % (i, sc, len(BENDA)), 'bentuk': 'kotak', 'ukuran': [2.2, .07, .18], 'pos': [x, z], 'yAbs': 3.75, 'ry': 0, 'warna': '#ffffff' if on else '#6f736f', 'tanpaCahaya': True, 't0': round(p, 3), 't1': round(q, 3)})
def langit(sc, t0, t1):
    BENDA.append({'id': 'plafon_' + sc, 'bentuk': 'kotak', 'ukuran': [8.0, .1, 9.4], 'pos': [-60.0, 7.25], 'yAbs': 3.82, 'ry': 0, 'warna': '#d6cfbc', 'tanpaCahaya': True, 't0': t0, 't1': t1})
def kedip_cahaya(kd):
    for (p, q) in kd:
        LOOK.append({'t': round(p, 3), 'sunI': .18, 'hemiI': .22, 'dur': .03}); LOOK.append({'t': round(q, 3), 'sunI': .82, 'hemiI': .72, 'dur': .04})
E_ = lambda *a, **k: None
exec(open(os.path.join(d, 'eps3_adegan.py')).read())

# ekspresi berganti di tengah kalimat, mengikuti arahan dua-emosi di naskah ('kata' = mulai berganti di kata itu)
EXK = {'E3_Rahmat_2': [[0, 'kesal'], ['gendut', 'malu']], 'E3_Rahmat_3': [[0, 'kesal'], ['fat!', 'terbata'], ['big', 'malu']],
  'E3_Arief_4': [[0, 'canggung'], ['Kesenggol', 'malu']], 'E3_Bu_bela_4': [[0, 'menyindir'], ['Bukan', 'bangga']],
  'E3_Bu_mela_2': [[0, 'tersinggung'], ['Sastra itu jiwa', 'tegas']], 'E3_Arief_5': [[0, 'ragu'], ['perasaan', 'lesu']],
  'E3_Arief_6': [[0, 'senyumtipis'], ['Makasih', 'lega']], 'E3_Dhimas_3': [[0, 'jahil'], ['hungry', 'tahantawa']],
  'E3_Rahmat_1': [[0, 'takut'], ['bangku', 'pucat']], 'E3_Umi_1': [[0, 'senyumtipis'], ['bilang', 'peduli']],
  'E3_Pak_mariyadi_2': [[0, 'gugup'], ['Iya, tikus', 'ngarangalasan']]}
for L_ in P['LINES']:
    if L_.get('suara') in EXK: L_['exk'] = EXK[L_['suara']]
P.setdefault('otomatis', {})['langkah'] = 'semua'   # langkah kaki semua tokoh yang berjalan
json.dump(P, open(os.path.join(d, 'proyek-eps3.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', P['TOTAL'], len(EV), len(LINES), len(SH))
