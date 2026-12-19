# Membuat proyek Episode 4 "Kapten Tim Kelas Sepuluh": python3 arahan_eps4.py  ->  proyek-eps4.json
import json, os, math, shutil, subprocess, array
d = os.path.dirname(os.path.abspath(__file__))
B = json.load(open(os.path.join(d, 'proyek-eps1.json')))
P = {k: B[k] for k in ('v', 'fps', 'watermark', 'kredit', 'MIKS', 'ANIM')}
P['judul'] = 'Absen Eps 4: Kapten Tim Kelas Sepuluh'; P['rev'] = 'eps4-1'
P['otomatis'] = {**B['otomatis'], 'suasana': False, 'musik': False}
EV, LINES, SH, CARDS, TRACKS, BENDA, LOOK = [], [], [], [], [], [], []
P.update(EV=EV, LINES=LINES, SHOTS=SH, CARDS=CARDS, EXTRA=[], TRACKS=TRACKS, BENDA=BENDA, LOOK=LOOK)

# ---------------- suara ----------------
SRC = os.path.join(d, 'suara_eps4'); SU = json.load(open(os.path.join(d, 'suara.json')))
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.mp3'): continue
    n = 'E4_' + f[:-4]; dst = os.path.join(d, 'suara', n + '.mp3'); shutil.copy(os.path.join(SRC, f), dst)
    x = array.array('f', subprocess.run(['ffmpeg', '-v', 'error', '-i', dst, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], capture_output=True).stdout)
    fr = [math.sqrt(sum(v*v for v in x[i:i+1000])/1000) for i in range(0, len(x) - 1000, 1000)]
    mx = max(fr) or 1; SU[n] = {'dur': round(len(x)/24000, 3), 'env': [round(f_/mx, 2) for f_ in fr]}
    act = [v for v in fr if v > mx*.15]; SU[n]['_rms'] = math.sqrt(sum(v*v for v in act)/len(act)) * 1.0
json.dump({k: {'dur': v['dur'], 'env': v['env']} for k, v in SU.items()}, open(os.path.join(d, 'suara.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
def dur(n): return SU['E4_' + n]['dur']

def hadap(a, b): return round(math.atan2(b[0] - a[0], b[1] - a[1]), 3)
POS = {}
def E(t, id, sc, n=0, **o): EV.append({'t': round(t, 3), 'id': id, 'sc': sc, 'n': n, 'o': o})
n_line = [0]
def L(id, suara, t0, teks, ex=None, **kw):
    n_line[0] += 1; dd = dur(suara)
    r = {'n': n_line[0], 'id': id, 'teks': teks, 't0': round(t0, 3), 'dur': dd, 'suara': 'E4_' + suara, 'off': 0, 'lanjut': False, 'vol': 1.0}
    if ex: r['ex'] = ex
    r.update(kw); LINES.append(r); return r
def S(t0, t1, sc, k, a, **kw): SH.append({'t0': round(t0, 3), 't1': round(t1, 3), 'sc': sc, 'cam': {'k': k, 'a': a}, **kw})

exec(open(os.path.join(d, 'eps4_adegan.py')).read())

# ekspresi berganti di tengah kalimat, mengikuti arahan dua-emosi di naskah ('kata' = mulai berganti di kata itu)
EXK = {'E4_Dhimas_1': [[0, 'jahil'], ['Gue', 'sombong']], 'E4_Dhimas_2': [[0, 'heran'], ['nyulap', 'curiga']],
  'E4_Dhimas_3': [[0, 'santai'], ['Itu', 'meledek']], 'E4_Rahmat_1': [[0, 'takut'], ['kiper', 'polos']],
  'E4_Rendy_1': [[0, 'datar'], ['Nggak', 'geli']], 'E4_Rendy_2': [[0, 'kagum'], ['jago', 'antusias']],
  'E4_Arief_3': [[0, 'bingung'], ['beruntung', 'canggung']], 'E4_Malik_1': [[0, 'girang'], ['kapten', 'bangga']],
  'E4_Rahmat_2': [[0, 'kaget'], ['nimpuk', 'protes']], 'E4_Rahmat_3': [[0, 'kesal'], ['nimpuk', 'ngotot']],
  'E4_Umi_1': [[0, 'keibuan'], ['ya', 'senyumtipis']], 'E4_Elsa_1': [[0, 'heran'], ['Arief', 'datar']],
  'E4_Umi_2': [[0, 'mengelak'], ['Arief', 'senyumtipis']], 'E4_Pak_budi_1': [[0, 'tegas'], ['Rahmat', 'lantang']],
  'E4_Rahmat_4': [[0, 'protes'], ['nimpuk', 'merengek']], 'E4_Pak_budi_2': [[0, 'tegas'], ['tetap melanggar', 'lantang']],
  'E4_Arief_4': [[0, 'santai'], ['Sebentar', 'lelah']], 'E4_Malik_2': [[0, 'kagum'], ['Dulu', 'rindu']], 'E4_Malik_3': [[0, 'sedih'], ['dengar', 'lirih']]}
for L_ in P['LINES']:
    if L_.get('suara') in EXK: L_['exk'] = EXK[L_['suara']]
P.setdefault('otomatis', {})['langkah'] = 'semua'   # langkah kaki semua tokoh yang berjalan
P['otomatis']['langkahNpc'] = False   # langkah NPC latar dimatikan: puluhan langkah sintetis terdengar kresek
P['otomatis']['langkahVol'] = .45
json.dump(P, open(os.path.join(d, 'proyek-eps4.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', P['TOTAL'], len(EV), len(LINES), len(SH))
