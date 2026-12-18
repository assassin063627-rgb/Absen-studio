# Halaman satu tokoh (semua gerakan & ekspresi) dengan wajah, mulut bicara dan gerak hidup versi film.
#   python3 build_tokoh.py arief [keluar.html] [suara_contoh.mp3]
import os, sys, re, base64
d = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(d)
tok = sys.argv[1] if len(sys.argv) > 1 else 'arief'
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, tok + '-lengkap.html')
contoh = sys.argv[3] if len(sys.argv) > 3 else None
h = open(os.path.join(root, 'index.html')).read()
def R(a, b):
    global h; n = h.count(a)
    if n == 0 and not a.startswith('<script'): print('lewati (khusus sekolah/film):', a[:60].replace('\n', ' ')); return
    assert n == 1, (a[:70], n); h = h.replace(a, b)
src = open(os.path.join(d, 'build.py')).read()
exec(src[src.index('rd=lambda'):src.index('mark="\\nresize();')])   # tambalan wajah/gerak yang sama dengan film
# hanya tokoh ini
i = h.index('\n];', h.index('const CHARS = ['))
h = h if tok == "semua" else h[:i + 3] + "\nconst CHARS_SEMUA = CHARS.slice(); CHARS.splice(0, CHARS.length, ...CHARS.filter(c => c.id === %r));" % tok + h[i + 3:]
h = h if tok == 'semua' else h.replace('makeChar(CHARS.find(', 'makeChar(CHARS_SEMUA.find(')   # tokoh mitra (salaman, peluk) tetap tersedia
# three.js disisipkan supaya bisa dibuka tanpa internet
N = '/tmp/claude-0/s/828173641573/scratchpad/w/node_modules/three/'
for url, f in [('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js', 'build/three.min.js'), ('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js', 'examples/js/controls/OrbitControls.js')]:
    R('<script src="%s">' % url, '<script>' + open(N + f).read().replace('</script', '<\\/script'))
R('const people = CHARS.map(() => null);', 'const people = CHARS.map(() => null); window.__people = people;')
R('const camGoal = {pos:new THREE.Vector3(), tgt:new THREE.Vector3(), t:1};', 'const camGoal = {pos:new THREE.Vector3(), tgt:new THREE.Vector3(), t:1}; window.__camGoal = camGoal;')
R('const clock = new THREE.Clock(); let FREEZE = null;', 'const clock = new THREE.Clock(); let FREEZE = null; window.__waktu = v => { FREEZE = v; };')
# panel uji bicara
b64 = base64.b64encode(open(contoh, 'rb').read()).decode() if contoh else ''
panel = r"""
<div id="uji" style="position:fixed;left:16px;top:230px;z-index:20;background:rgba(255,255,255,.94);border-radius:14px;padding:12px 14px;font:600 14px Nunito,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.15);max-width:250px">
<div style="font:600 17px Fredoka,system-ui,sans-serif;margin-bottom:6px">Uji bicara</div>
<button id="ujiPola" style="margin:2px 0">Bicara (pola)</button>
%s<label style="display:block;margin-top:6px;font-weight:500">Rekaman suara sendiri (mp3/wav):<input id="ujiFile" type="file" accept="audio/*" style="width:100%%;margin-top:4px"></label>
<label style="display:block;margin-top:6px;font-weight:500"><input id="ujiGestur" type="checkbox" checked> Tangan ikut menjelaskan</label>
<p style="font-weight:500;font-size:12px;color:#555;margin:6px 0 0">Mulut mengikuti suara dan tetap membawa ekspresi yang dipilih (coba Senang, Sedih, Marah).</p></div>
<script>
(() => {
  let AC = null, src = null, A = null, t0 = 0, pola = false;
  const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
  const env = b => { const d = b.getChannelData(0), w = Math.round(b.sampleRate/24), n = Math.ceil(d.length/w), e = []; let mx = 1e-9;
    for (let i = 0; i < n; i++){ let s = 0, k = 0; for (let j = i*w; j < Math.min(d.length, (i + 1)*w); j++){ s += d[j]*d[j]; k++; } e.push(Math.sqrt(s/Math.max(1, k))); mx = Math.max(mx, e[i]); } return e.map(v => v/mx); };
  const vis = b => { const d = b.getChannelData(0), w = Math.round(b.sampleRate/24), n = Math.ceil(d.length/w), e = [], r = [];
    for (let i = 0; i < n; i++){ let s = 0, q = 0; for (let j = Math.max(1, i*w); j < Math.min(d.length, (i + 1)*w); j++){ s += d[j]*d[j]; const df = d[j] - d[j-1]; q += df*df; } e.push(s); r.push(s > 1e-9 ? q/s : 0); }
    const mx = Math.max(...e.map(Math.sqrt)) || 1, on = e.map(v => Math.sqrt(v)/mx > .12), rs = r.filter((v, i) => on[i]).sort((a, b) => a - b), lo = rs[Math.floor(rs.length*.3)] ?? 0, hi = rs[Math.floor(rs.length*.72)] ?? 1;
    return e.map((v, i) => { if (!on[i]) return '-'; const a = Math.sqrt(v)/mx, pa = Math.sqrt(e[i-1] || 0)/mx, na = Math.sqrt(e[i+1] || 0)/mx; if (a < .3 && pa > a*1.8 && na > a*1.8) return 'm'; return r[i] >= hi ? 'i' : r[i] <= lo ? 'o' : 'a'; }).join(''); };
  const ud = () => window.__people.find(p => p)?.userData;
  async function main(ab){ const c = ac(); await c.resume(); const b = await c.decodeAudioData(ab); if (src) try { src.stop(); } catch (e){}
    A = {e:env(b), v:vis(b), dur:b.duration}; src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); t0 = c.currentTime + .05; src.start(t0); src.onended = () => { A = null; const u = ud(); if (u && !pola){ u.bicara = false; u.mulutA = undefined; } }; }
  function tick(){ const u = ud(); if (u){ if (A){ const i = Math.floor((AC.currentTime - t0)*24), v = Math.max(A.e[i] || 0, ((A.e[i-1] || 0) + (A.e[i+1] || 0))*.5); u.bicara = i >= 0; u.mulutA = Math.max(0, Math.min(1, (v - .1)/.62)); u.mulutV = A.v[i] || '-'; } else if (pola){ u.bicara = true; u.mulutA = undefined; } } requestAnimationFrame(tick); }
  tick();
  document.getElementById('ujiPola').onclick = e => { pola = !pola; e.target.textContent = pola ? 'Berhenti bicara' : 'Bicara (pola)'; const u = ud(); if (u && !pola){ u.bicara = false; u.mulutA = undefined; } };
  document.getElementById('ujiFile').onchange = async e => { const f = e.target.files[0]; if (f) main(await f.arrayBuffer()); };
  document.getElementById('ujiGestur').onchange = e => { window.__gestur = e.target.checked; };
  const C = document.getElementById('ujiContoh'); if (C) C.onclick = () => { const s = atob(C.dataset.b), u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); main(u8.buffer); };
})();
</script>
""" % (('<button id="ujiContoh" data-b="%s" style="margin:2px 0 2px 4px">Putar suara contoh</button>\n' % b64) if b64 else '')
h = h.replace('</body>', panel + '</body>', 1)
h = re.sub(r'<title>[^<]*</title>', '<title>%s: karakter lengkap (animasi, ekspresi, bicara)</title>' % tok.capitalize(), h, 1)
open(out, 'w').write(h); print(out, len(h))
