# Halaman preview "Lemari Baju" (Arief polos + 4 set berlapis). python3 build_baju.py
import os, subprocess, re
d = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(d)
tmp = '/tmp/claude-0/s/828173641573/scratchpad/baju-tmp.html'
subprocess.run(['python3', os.path.join(d, 'build_tokoh.py'), 'arief', tmp], check=True)
h = open(tmp).read()
# Arief polos: kulit di mana-mana + celana dalam pendek (pakaian menimpa di atasnya)
a = "{...SISWA, id:'arief',"
assert h.count(a) == 1
h = h.replace(a, "{...SISWA, tie:false, kind:'polos', noCollar:true, noBelt:true, top:0xd9a074, bottom:0x4a4e5a, shorts:true, id:'arief',")
N = '/tmp/claude-0/s/828173641573/scratchpad/w/node_modules/three/examples/js/exporters/GLTFExporter.js'
js = open(os.path.join(d, 'baju.js')).read()
ui = open(os.path.join(d, 'baju_ui.html')).read()
h = h.replace('</body>', '<script>' + open(N).read().replace('</script', '<\\/script') + '</script>\n' + ui + '\n<script>' + js.replace('</script', '<\\/script') + '</script></body>', 1)
h = re.sub(r'<title>[^<]*</title>', '<title>Lemari Baju Arief: pakaian berlapis (preview)</title>', h, 1)
out = os.path.join(root, 'baju-preview.html'); open(out, 'w').write(h); print(out, len(h))
