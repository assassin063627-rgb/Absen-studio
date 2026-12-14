import base64, glob, os, re, json, shutil, zipfile
from PIL import Image, ImageDraw
NM='/tmp/claude-0/s/828173641573/scratchpad/w/node_modules/three'
H=open('studio.html').read()
three=open(NM+'/build/three.min.js').read(); orbit=open(NM+'/examples/js/controls/OrbitControls.js').read()
a='<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>'; b='<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>'
assert H.count(a)==1 and H.count(b)==1
# buang tag penelusuran artefak, ganti meta aplikasi
H=H.replace(a,'<script>'+three+'</script>').replace(b,'<script>'+orbit+'</script>')
H=re.sub(r'<meta name="claude:search"[^>]*>\n?','',H)
H=H.replace('<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#e8431e"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Studio Absen"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><script>window.__absenApp=true</script>',1)
fonts=re.compile(r'<link rel="preconnect"[^>]*>\n?|<link href="https://fonts.googleapis[^>]*>\n?')
H=fonts.sub('',H)
os.makedirs('app/suara',exist_ok=True)
# ikon
def ikon(n):
    im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im); d.rounded_rectangle([0,0,n-1,n-1],radius=int(n*.22),fill=(232,67,30,255))
    c=n/2; s=n*.26; d.polygon([(c-s*.7,c-s),(c-s*.7,c+s),(c+s*1.1,c)],fill=(255,255,255,255)); d.rectangle([n*.2,n*.78,n*.8,n*.82],fill=(255,255,255,200)); return im
for n in (192,512): ikon(n).save('app/icon-%d.png'%n)
json.dump({'name':'Studio Absen: editor film','short_name':'Studio Absen','description':'Editor film animasi 3D voxel untuk seri Absen','start_url':'./index.html','scope':'./','display':'standalone','orientation':'any','background_color':'#15171b','theme_color':'#e8431e','lang':'id','icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png','purpose':'any maskable'},{'src':'icon-512.png','sizes':'512x512','type':'image/png','purpose':'any maskable'}]},open('app/manifest.webmanifest','w'),indent=1)
mp3=sorted(glob.glob('suara/*.mp3'))
for f in mp3: shutil.copy(f,'app/suara/')
VER='absen-app-'+str(int(os.path.getmtime('studio.html')))
files=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png']+['suara/'+os.path.basename(f) for f in mp3]
open('app/sw.js','w').write("""const V=%s;const FILES=%s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n&&n.ok&&new URL(e.request.url).origin===location.origin){const c=n.clone();caches.open(V).then(q=>q.put(e.request,c))}return n}).catch(()=>caches.match('index.html'))))});
"""%(json.dumps(VER),json.dumps(files)))
reg="""<script>if('serviceWorker' in navigator&&location.protocol.startsWith('http')){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}</script>"""
P=H.replace('</body>',reg+'</body>',1)
open('app/index.html','w').write(P)
# satu berkas offline: audio dibenamkan
data={os.path.basename(f)[:-4]:'data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in mp3}
S=H.replace("<script>"+three,"<script>window.SUARA_DATA="+json.dumps(data)+";</script><script>"+three,1)
old="await fetch('suara/' + n + '.mp3')"; assert S.count(old)==1
S=S.replace(old,"await fetch((window.SUARA_DATA && SUARA_DATA[n]) || ('suara/' + n + '.mp3'))")
open('app/offline.html','w').write(S)
os.makedirs('out',exist_ok=True)
with zipfile.ZipFile('out/studio-absen-app.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in ['index.html','sw.js','manifest.webmanifest','icon-192.png','icon-512.png']: z.write('app/'+f,f)
    for f in mp3: z.write(f,'suara/'+os.path.basename(f))
    z.writestr('BACA-SAYA.txt',open('app_baca.txt').read())
print(os.path.getsize('app/index.html'),os.path.getsize('app/offline.html'),os.path.getsize('out/studio-absen-app.zip'))
