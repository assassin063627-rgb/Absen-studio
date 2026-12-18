import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f: open(os.path.join(d,'src',f)).read()
out=r('head.html')
for f in ['lib_perabot.js','lib_tamu.js','lib_pohon.js','main.js']:
    isi=r(f)
    if f=='main.js': isi=isi.replace('/*@@KAMPUNG@@*/', r('kampung.js'))
    out+='<script>\n'+isi+'\n</script>\n'
out+='<script>bangunSekolah();</script>\n</body>\n</html>\n'
open(os.path.join(d,'index.html'),'w').write(out)
print(len(out))
