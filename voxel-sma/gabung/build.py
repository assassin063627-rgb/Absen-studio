# Halaman gabungan: halaman karakter + kompleks sekolah (lokasi "sekolah").
import os
d=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(d)
r=lambda p: open(os.path.join(root,p)).read()
h=r('index.html')
def R(a,b):
    global h; n=h.count(a); assert n==1,(a[:70],n); h=h.replace(a,b)
lib=''.join('<script>\n'+(r('sekolah/src/'+f).replace('/*@@KAMPUNG@@*/', r('sekolah/src/kampung.js')) if f=='main.js' else r('sekolah/src/'+f))+'\n</script>\n' for f in ['lib_perabot.js','lib_tamu.js','lib_pohon.js','main.js'])
R('<script>\n{\nconst V = 0.1;', lib+'<script>\n{\nconst V = 0.1;')
R("!p.userData.ramai){ ps = 'diam'", "!p.userData.ramai && !p.userData.sekolah){ ps = 'diam'")
R("shown().forEach(p => { animate(p, t); if (p.userData.J.rok) rokUpdate(p.userData.J); });",
  "shown().forEach(p => { animate(p, t); if (p.userData.kursiSek && p.userData.props?.kursi) p.userData.props.kursi.visible = false; if (p.userData.J.rok) rokUpdate(p.userData.J); });")
R("  renderer.render(scene, camera);\n  requestAnimationFrame(loop);", "  if (SEK.on) SEK.api.update();\n  renderer.render(scene, camera);\n  requestAnimationFrame(loop);")
R("showInfo(); if (typeof markExpr === 'function') markExpr();", "showInfo(); if (typeof markExpr === 'function') markExpr();\n  if (window.__sekOn){ sekFocus(f); return; }")
R("function theme(){\n", "function theme(){\n  if (window.__sekOn) return;\n")
R('<button id="allBtn" aria-pressed="false">Tampilkan semua karakter</button>', '<button id="allBtn" aria-pressed="false">Tampilkan semua karakter</button><button id="sekBtn" aria-pressed="false">Lokasi: sekolah</button>')
R("resize(); setShowAll(false); camera.position.copy", r('gabung/sekolah_mode.js')+"\nresize(); setShowAll(false); camera.position.copy")
R("window.__voxel = {SC,", "window.__voxel = {SEK, setSekolah, SC,")
import re
h=re.sub(r'<title>[^<]*</title>','<title>Karakter di sekolah voxel</title>',h,1)
open(os.path.join(d,'index.html'),'w').write(h); print(len(h))
