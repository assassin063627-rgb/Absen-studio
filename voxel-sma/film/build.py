# Membangun halaman film.
#   python3 build.py gen     -> gen.html     : pemutar + sutradara (pembuat proyek Eps 1), dipakai untuk membuat proyek-eps1.json
#   python3 build.py editor  -> editor.html  : pemutar + editor + proyek bawaan (halaman editor di browser)
import os, sys, subprocess, json, re
d=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(d)
mode=sys.argv[1] if len(sys.argv)>1 else 'editor'
if '--cepat' not in sys.argv:
    subprocess.run(['python3',os.path.join(root,'sekolah','build.py')],check=True,stdout=subprocess.DEVNULL)
    subprocess.run(['python3',os.path.join(root,'gabung','build.py')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
h=open(os.path.join(root,'gabung','index.html')).read()
def R(a,b):
    global h; n=h.count(a); assert n==1,(a[:70],n); h=h.replace(a,b)

rd=lambda n: open(os.path.join(d,n)).read()
R("const IRIS = ['#4a2c1c','#2e1f17','#5b3a22','#3a2a22','#6a4527'];", """const IRIS = ['#4a2c1c','#2e1f17','#5b3a22','#3a2a22','#6a4527'];
const KM = 1.9;   // pembesar mulut
const GAYA_MATA = {arief:'standar', rendy:'cerah', rahmat:'bulat', dhimas:'sipit', elsa:'sayu', umi:'lembut'};
const IRIS_TOKOH = {arief:'#5a341f', rendy:'#8a5a1f', rahmat:'#243246', dhimas:'#2f5a3a', elsa:'#5a6a7a', umi:'#7a4a2a'};""")
# ---- desain baru Bu Mela dan Pak Tono (Eps 2) ----
def GANTI_TOKOH(id_, baris):
    global h
    m = re.search(r"^  \{\.\.\.GURU, id:'"+id_+r"',.*$", h, re.M); assert m, id_
    h = h[:m.start()] + baris + h[m.end():]
R("id:'malikhantu', name:'Malik (hantu)'", "id:'malikhantu', name:'Malik'")
R("const iris = d.ghost ? '#5fd2ff' : IRIS[i % IRIS.length];", "const iris = d.ghost ? '#5fd2ff' : (IRIS_TOKOH[d.id] || IRIS[i % IRIS.length]);")
R("skin:css(d.skin), w:d.wajah};", "skin:css(d.skin), w:{...(d.wajah || {}), gy:(d.wajah && d.wajah.gy) || GAYA_MATA[d.id]}};")
R("  const {S, INK, P, ln, ell, drop, EY, EX, eh, ew} = T, W = v.w || {}, MY = 2.25 + (W.my || 0), BY = 5.3 + (W.by || 0) + (W.ey || 0)*.7;\n  const xs = X.x || [], has = k => xs.includes(k);",
  "  let {S, INK, P, ln, ell, drop, EY, EX, eh, ew} = T; const W = v.w || {}, MY = 2.25 + (W.my || 0), BY = 5.3 + (W.by || 0) + (W.ey || 0)*.7;\n  const xs = X.x || [], has = k => xs.includes(k), GY = W.gy;\n  if (GY === 'bulat'){ ew *= 1.12; eh = Math.max(eh, ew)*1.06; } else if (GY === 'sipit'){ eh *= .74; ew *= 1.14; } else if (GY === 'sayu'){ eh *= .88; ew *= 1.05; } else if (GY === 'lembut'){ eh *= 1.14; ew *= .92; } else if (GY === 'cerah'){ ew *= 1.08; eh *= 1.04; }")
R("const irs = X.i ?? 1, dx = X.dx ?? 0, dy = X.dy ?? 0;\n    const lid = X.lid ? [EY + X.lid[0], EY + X.lid[1]] : null, low = X.low;",
  "const irs = (X.i ?? 1)*(GY === 'bulat' ? 1.18 : GY === 'sipit' ? .86 : 1), dx = X.dx ?? 0, dy = X.dy ?? 0;\n    const lid = X.lid ? [EY + X.lid[0], EY + X.lid[1]] : (GY === 'sayu' ? [EY + .2, EY + .2] : GY === 'sipit' ? [EY + .18, EY + .32] : null), low = X.low;")
R("  // alis\n  ln((v.f ? .12 : .17)*(W.bw ?? 1), v.brow);\n  for (const s of [-1,1]){\n    const b = (s > 0 && X.bR)",
  "  if (GY && GY !== 'standar' && GY !== 'bulat' && !blink) for (const s of [-1,1]){ if ((s > 0 && X.eR || X.e || 'o') !== 'o') continue; const cx = s*EX;\n    if (GY === 'lembut'){ ln(.26); g.beginPath(); g.ellipse(cx, EY, ew/2 + .03, eh/2 + .03, 0, .06*P, .94*P); g.stroke(); ln(.12); for (const a of [.1, .2, .3]){ g.beginPath(); g.moveTo(cx + s*(ew/2 - .02), EY + eh*.18); g.lineTo(cx + s*(ew/2 + .2 + a*.4), EY + eh*.18 + a*.9); g.stroke(); } }\n    else if (GY === 'cerah'){ ln(.13); for (const a of [.12, .26]){ g.beginPath(); g.moveTo(cx + s*(ew/2 - .04), EY + eh*.2 + a); g.lineTo(cx + s*(ew/2 + .22), EY + eh*.2 + a + .12); g.stroke(); } }\n    else if (GY === 'sipit'){ ln(.3); g.beginPath(); g.ellipse(cx, EY, ew/2 + .03, eh/2 + .03, 0, .08*P, .92*P); g.stroke(); }\n    else if (GY === 'sayu'){ ln(.22); g.beginPath(); g.moveTo(cx - ew/2 - .04, EY + .2); g.lineTo(cx + ew/2 + .04, EY + .2); g.stroke(); ln(.07, 'rgba(90,60,50,.55)'); g.beginPath(); g.arc(cx, EY - .05, ew/2 - .05, 1.15*P, 1.85*P); g.stroke(); } }\n  // alis\n  ln((v.f ? .12 : .17)*(W.bw ?? 1), v.brow);\n  for (const s of [-1,1]){\n    const b = (s > 0 && X.bR)")
R("  // mulut\n  const M = X.m || ['c', .3, .15], mt = M[0];", "  // mulut\n  g.save(); g.translate(0, MY); g.scale(KM*(W.mk || 1), KM*(W.mk || 1)); g.translate(0, -MY);\n  const M = X.m || ['c', .3, .15], mt = M[0];")
R("\n  // tambahan di depan\n", "\n  g.restore();\n  // tambahan di depan\n")
R("  const MY = 2.25 + (W.my || 0);\n  if (ex === 'netral')", "  const MY = 2.25 + (W.my || 0);\n  g.save(); g.translate(0, MY); g.scale(KM*(W.mk || 1), KM*(W.mk || 1)); g.translate(0, -MY);\n  if (ex === 'netral')")
R("\n}\n// menggambar wajah dari resep FX", "\n  g.restore();\n}\n// menggambar wajah dari resep FX")
R("  ['menyikut','Menyikut teman','gs',{dur:1.8, ex:'jahil', exk:[[0,'jahil'],[.5,'bercanda']], keys:[[0,{aR:[-.15,0,-.25,-1.75,0], hd:[0,-.35,0], sp:[0,.12,0]}],[.16,{aR:[.25,0,-1.25,-1.95,0], hd:[0,-.4,.05], sp:[0,-.25,-.12], y:-.2}],[.32,{aR:[-.15,0,-.25,-1.75,0], hd:[0,-.35,0], sp:[0,.12,0]}],[.48,{aR:[.25,0,-1.25,-1.95,0], hd:[0,-.4,.05], sp:[0,-.25,-.12], y:-.2}],[.66,{aR:[-.15,0,-.25,-1.75,0], hd:[.05,-.25,.06], sp:[0,.05,0]}]]}],\n","  ['menyikut','Menyikut teman','gs',{dur:1.8, ex:'jahil', exk:[[0,'jahil'],[.5,'bercanda']], keys:[[0,{aR:[-.15,0,-.25,-1.75,0], hd:[0,-.35,0], sp:[0,.12,0]}],[.16,{aR:[.25,0,-1.25,-1.95,0], hd:[0,-.4,.05], sp:[0,-.25,-.12], y:-.2}],[.32,{aR:[-.15,0,-.25,-1.75,0], hd:[0,-.35,0], sp:[0,.12,0]}],[.48,{aR:[.25,0,-1.25,-1.95,0], hd:[0,-.4,.05], sp:[0,-.25,-.12], y:-.2}],[.66,{aR:[-.15,0,-.25,-1.75,0], hd:[.05,-.25,.06], sp:[0,.05,0]}]]}],\n  ['menyikutkiri','Menyikut teman (tangan kiri)','gs',{dur:1.8, ex:'jahil', exk:[[0,'jahil'],[.5,'bercanda']], keys:[[0,{aL:[-.15,0,-.25,-1.75,0], hd:[0,.35,0], sp:[0,-.12,0]}],[.16,{aL:[.25,0,-1.25,-1.95,0], hd:[0,.4,-.05], sp:[0,.25,.12], y:-.2}],[.32,{aL:[-.15,0,-.25,-1.75,0], hd:[0,.35,0], sp:[0,-.12,0]}],[.48,{aL:[.25,0,-1.25,-1.95,0], hd:[0,.4,-.05], sp:[0,.25,.12], y:-.2}],[.66,{aL:[-.15,0,-.25,-1.75,0], hd:[.05,.25,-.06], sp:[0,-.05,0]}]]}],\n")
R("  ['menyikutkiri','Menyikut teman (tangan kiri)','gs',","  ['duajari','Pose dua jari (peace)','gs',{dur:3.4, ex:'tersenyum', exk:[[0,'tersenyum']], gripK:{R:[[0,[1,0,0,1,1]],[1,[1,0,0,1,1]]]}, keys:[[0,{aR:[-.1,0,-.15,-.2,0]}],[.16,{aR:[-1.1,0,-.3,-1.3,0], hd:[-.04,0,.08]}],[.88,{aR:[-1.1,0,-.3,-1.3,0], hd:[-.04,0,.08]}],[1,{aR:[-.1,0,-.15,-.2,0]}]]}],\n  ['jempol','Pose jempol','gs',{dur:3.4, ex:'senyumkecil', exk:[[0,'senyumkecil']], gripK:{R:[[0,[0,1,1,1,1]],[1,[0,1,1,1,1]]]}, keys:[[0,{aR:[-.1,0,-.15,-.2,0]}],[.16,{aR:[-1.0,0,-.3,-1.25,0], hd:[-.03,0,.06]}],[.88,{aR:[-1.0,0,-.3,-1.25,0], hd:[-.03,0,.06]}],[1,{aR:[-.1,0,-.15,-.2,0]}]]}],\n  ['menyikutkiri','Menyikut teman (tangan kiri)','gs',")
R("const X = FX[ex] || FX.tenang, w0 = X.m?.[1] ?? .3;","const X = FX[ex] || (ex === 'netral' ? {b:[0,0], i:1, m:['c',.3,.12], bl:.3} : FX.tenang), w0 = X.m?.[1] ?? .3;")
R("function setFaceExpr(F, ex, gz){\n  const key = gz ? gz[0] + ',' + gz[1] : '0,0';\n  if (F.ex !== ex){ drawFace(F.shut.image.getContext('2d'), F.v, ex, true); F.shut.needsUpdate = true; }\n  if (F.ex === ex && F.gk === key) return;\n  F.ex = ex; F.gk = key;\n  drawFace(F.open.image.getContext('2d'), F.v, ex, false, false, gz); F.open.needsUpdate = true;\n}",
"""function setFaceExpr(F, ex, gz, mix){
  const key = (gz ? gz[0] + ',' + gz[1] : '0,0') + (mix ? '|' + mix.from + Math.round(mix.a*8) : '');
  if (F.ex !== ex){ drawFace(F.shut.image.getContext('2d'), F.v, ex, true); F.shut.needsUpdate = true; }
  if (F.ex === ex && F.gk === key) return;
  F.ex = ex; F.gk = key;
  const cx = F.open.image.getContext('2d');
  if (mix && mix.from !== ex){
    const W = cx.canvas.width, H = cx.canvas.height, tmp = F._tmp || (F._tmp = document.createElement('canvas')); if (tmp.width !== W) tmp.width = W; if (tmp.height !== H) tmp.height = H; const tc = tmp.getContext('2d');
    cx.setTransform(1,0,0,1,0,0); cx.clearRect(0, 0, W, H);
    drawFace(tc, F.v, mix.from, false, false, gz); cx.globalAlpha = 1 - mix.a; cx.drawImage(tmp, 0, 0);
    drawFace(tc, F.v, ex, false, false, gz); cx.globalAlpha = mix.a; cx.drawImage(tmp, 0, 0); cx.globalAlpha = 1;
  } else drawFace(cx, F.v, ex, false, false, gz);
  F.open.needsUpdate = true;
}""")
R("setFaceExpr(F, simOn(ud0) && ud0.sim?.talk ? talkEx(ex, t, ud0) : ex, eyesOpen ? gq : null);","setFaceExpr(F, simOn(ud0) && ud0.sim?.talk ? talkEx(ex, t, ud0) : ex, eyesOpen ? gq : null, ud0.exMix);")
# mulut mengikuti suara; benda tetap (ransel); getaran gugup lebih halus; gerak mulai dari waktu kejadian
R("setFaceExpr(F, simOn(ud0) && ud0.sim?.talk ? talkEx(ex, t, ud0) : ex,","setFaceExpr(F, (ud0.bicara || simOn(ud0) && ud0.sim?.talk) ? talkEx(ex, t, ud0) : ex,")
R("  const lvl = gap ? 0 : s > .55 ? 2 : s > -.35 ? 1 : 0;", "  const lvl = ud.lvlFilm !== undefined ? ud.lvlFilm : gap ? 0 : s > .55 ? 2 : s > -.35 ? 1 : 0;")
R("  if (!reduce && t > ud.gzNext && !simOn(ud0)){","  if (ud.gzFilm){ ud.gz = ud.gzFilm.slice(); ud.gzNext = t + 1; }\n  else if (!reduce && window.__wk?.lirik !== false && t > ud.gzNext && !simOn(ud0)){")
R("  const shut = canBlink && !reduce && t > ud.nextBlink && t < ud.nextBlink + .13;\n  if (t > ud.nextBlink + .13) ud.nextBlink = t + 2.2 + Math.random()*3.5;", "  const kdp = window.__wk?.kedip ?? 1, kdd = window.__wk?.dur ?? .13;\n  const shut = canBlink && kdp > 0 && !reduce && t > ud.nextBlink && t < ud.nextBlink + kdd;\n  if (t > ud.nextBlink + kdd) ud.nextBlink = t + (2.2 + Math.random()*3.5)/Math.max(.05, kdp);")
R("  if (M?.gz && ud.gzBase !== M.id){","  if (!ud.gzFilm && M?.gz && ud.gzBase !== M.id){")
R("  if (ps === 'duduk' && J.spine.rotation.x < 0 && Math.abs(J.spine.rotation.y) < 1.5){","  if (ud.kepDiam){ J.head.rotation.set(ud.kepDiam[0], ud.kepDiam[1] || 0, 0); J.spine.rotation.y = 0; }\n  { ud.kepP = ud.kepP || [0, 0, 0]; const kt = ud.kepFilm || [0, 0], bt = ud.badanFilm || 0, kk = Math.min(1, dt*6); ud.kepP[0] += (kt[0] - ud.kepP[0])*kk; ud.kepP[1] += (kt[1] - ud.kepP[1])*kk; ud.kepP[2] += (bt - ud.kepP[2])*kk;\n    J.head.rotation.y += ud.kepP[0]; J.head.rotation.x += ud.kepP[1]; J.spine.rotation.y += ud.kepP[2]; }\n  { const LM = ud.lmbFilm || {}, lp = ud.lmbP || (ud.lmbP = {}), lt = ud.lmbT || (ud.lmbT = {}), k3 = Math.min(1, dt*8);\n    for (const jn of ['shR', 'shL', 'elR', 'elL', 'hipR', 'hipL', 'kneeR', 'kneeL']){ if (LM[jn]) lt[jn] = LM[jn]; lp[jn] = (lp[jn] ?? 0) + ((LM[jn] ? 1 : 0) - (lp[jn] ?? 0))*k3; if (lp[jn] < .003 || !lt[jn]) continue;\n      const r = J[jn].rotation, w = lp[jn], T = lt[jn]; r.x += (T[0] - r.x)*w; r.y += (T[1] - r.y)*w; r.z += (T[2] - r.z)*w; } }\n  if (ps === 'duduk' && J.spine.rotation.x < 0 && Math.abs(J.spine.rotation.y) < 1.5){")
R("    for (const [sd, v] of [['L', gL], ['R', gR]]){ const h = J.hand?.[sd]; if (!h) continue;","    if (ud.jariFilm){ if (ud.jariFilm.L) gL = ud.jariFilm.L; if (ud.jariFilm.R) gR = ud.jariFilm.R; }\n    for (const [sd, v] of [['L', gL], ['R', gR]]){ const h = J.hand?.[sd]; if (!h) continue;")
R("  const X0 = FX[ex], eyesOpen =","  if (ud.exMan){ const key = ex + '#' + JSON.stringify(ud.exMan); if (!FX[key]) FX[key] = {...(FX[ex] || FX.tenang), ...ud.exMan}; ex = key; }\n  const X0 = FX[ex], eyesOpen =")
R("const SUN_DIR = new V3(-.5, 1, .42).normalize();","const SUN_DIR = new V3(-.5, 1, .42).normalize(); sun.userData.dir = SUN_DIR;")
R("const wantP = M?.props || [],", "const wantP = (M?.props || []).filter(n => !(p.userData.buangProp || []).includes(n)).concat(p.userData.propsTetap || []),")
R("ud.blendDur = Math.min(1.2, Math.max(.3, .22 + ang*.09 + Math.abs(dy)*.05 + dxz*.03 + rot*.2));", "ud.blendDur = (window.__peralihan ?? 1)*Math.min(1.2, Math.max(.3, .22 + ang*.09 + Math.abs(dy)*.05 + dxz*.03 + rot*.2));")
R("  const km = k - (ud0.motK0 ?? 0);", "  if (ud0.filmT0 !== undefined) ud0.motK0 = (ud0.filmT0 + p.userData.phase)*(S.tp ?? 1);\n  const km = k - (ud0.motK0 ?? 0);")
R("Math.sin(t*40)*.025*X.sh*V; J.head.rotation.z += Math.sin(t*33)*.012*X.sh;", "Math.sin(t*8)*.01*X.sh*V; J.head.rotation.z += Math.sin(t*6.5)*.005*X.sh;")
# ---- kaos olahraga (Eps 4): varian tokoh <id>or, wajah/tinggi/watak ikut tokoh aslinya ----
# buku dipegang tangan kiri, menjuntai di samping paha (Pak Budi Eps 4)
R("  else if (name === 'tasTenteng'){", "  else if (name === 'bukuKiri'){ J.wrL.add(g); g.position.set(-1.05*V, -1.6*V, .2*V); box(g,.8,6.4,4.6,0,-2.4,0,0x2f6db0,{r:.2}); box(g,.6,6.0,4.2,-.12,-2.4,.3,0xfbf8ee,{r:.15,outline:false}); box(g,.85,6.4,.5,0,-2.4,-2.1,0x24558a,{r:.1,outline:false}); box(g,.1,1.2,2.6,.42,-1.2,0,0xf2c14e,{r:.1,outline:false}); }\n  else if (name === 'tasTenteng'){")
OR_IDS = [('arief', 23.0), ('rendy', 24.8), ('dhimas', 26.6), ('rahmat', 28.4)]
R("\n\n// ---------- kakek & nenek", "\nfor (const [a, x] of " + json.dumps(OR_IDS) + "){ const b = CHARS.find(c => c.id === a); const o = {...b, id:a + 'or', group:'olahraga', name:b.name, role:'Siswa SMA, jam olahraga (kaos olahraga)', kind:'kasual', tie:false, noCollar:true, untucked:true, noBelt:true, top:0x2f6fc8, bottom:0x22304f, bottomD:0x1a253d, shoe:0xf4f4f0, sole:0xc4c4c4, pos:[x, 0], seragam:'Kaos olahraga biru, celana training biru tua, sepatu putih'};\n  if (a === 'rahmat'){ o.sandal = 0x2f6fd0; o.seragam = 'Kaos olahraga biru, celana training biru tua, sandal jepit biru'; } CHARS.push(o); }\n\n// ---------- kakek & nenek")
R("const people = CHARS.map(() => null);", "for (const [a] of " + json.dumps(OR_IDS) + "){ const n = a + 'or'; ALIAS_WAJAH[n] = a; for (const M of [TINGGI, GAYA, GAYA_MATA, IRIS_TOKOH]) if (M[a] !== undefined) M[n] = M[a]; }\nconst people = CHARS.map(() => null);")
exec(open(os.path.join(d,'hidup.py')).read())   # gerak hidup, mulut bicara ekspresif, wajah per tokoh
mark="\nresize(); setShowAll(false); camera.position.copy"
R(mark, "\nfor (const [a] of " + json.dumps(OR_IDS) + "){ const n = a + 'or'; for (const M of [WATAK_JALAN, WRX]) if (M[a] !== undefined) M[n] = M[a]; }" + mark)
if mode=='gen':
    pre="\nconst SUARA = "+rd('suara.json')+";\nconst PUSTAKA = SUARA;\n"
    post="\nFILM = bangunFilm(PROYEK0);\nwindow.__film = {renderer, scene, camera, people, siapkan:filmSiapkan, frame:filmFrame, FILM, jpeg:q => renderer.domElement.toDataURL('image/jpeg', q || .9)};\n"
    R(mark,"\n"+pre+rd('pemutar.js')+"\n"+rd('sutradara.js')+post+mark)
    open(os.path.join(d,'gen.html'),'w').write(h); print('gen',len(h))
else:
    # editor: halaman lama disembunyikan, stage dipindah ke editor; loop & resize lama tunduk pada editor
    R("function loop(){\n  const t = FREEZE ?? (reduce ? 0 : clock.elapsedTime);","function loop(){\n  if (window.__edOn){ requestAnimationFrame(loop); return; }\n  const t = FREEZE ?? (reduce ? 0 : clock.elapsedTime);")
    R("function resize(){ const w = stage.clientWidth, h = stage.clientHeight;","function resize(){ if (window.__edLock) return; const w = stage.clientWidth, h = stage.clientHeight;")
    proj=open(os.path.join(d,'proyek-eps1.json')).read().replace('<','\\u003c')
    pre="\nconst PROYEK_BAWAAN = "+proj+";\n"
    if os.path.exists(os.path.join(d,'proyek-eps2.json')): pre+="const PROYEK_EPS2 = "+open(os.path.join(d,'proyek-eps2.json')).read().replace('<','\\u003c')+";\n"
    if os.path.exists(os.path.join(d,'proyek-eps3.json')): pre+="const PROYEK_EPS3 = "+open(os.path.join(d,'proyek-eps3.json')).read().replace('<','\\u003c')+";\n"
    if os.path.exists(os.path.join(d,'proyek-eps4.json')): pre+="const PROYEK_EPS4 = "+open(os.path.join(d,'proyek-eps4.json')).read().replace('<','\\u003c')+";\n"
    import glob
    ed="\n".join(open(f).read() for f in sorted(glob.glob(os.path.join(d,'ed_*.js'))))
    _i=h.index('function makeProp(name, p){'); _j=h.index('\nfunction ',_i+10)
    _n=sorted(set(re.findall(r"name === '(\w+)'",h[_i:_j]))-{'outline','mitraKerah','mitraPeluk','mitraSalam','mitraTarik','riak'})
    pre+="const DAFTAR_BENDA = "+json.dumps(_n)+";\n"
    R(mark,"\n"+pre+"const PUSTAKA = {};\n"+rd('pemutar.js')+"\n"+ed+mark)
    h=h.replace('</head>','<style>'+rd('editor.css')+'</style></head>',1)
    h=h.replace('<body>','<body>'+rd('editor.frag.html'),1)
    import re
    h=re.sub(r'<title>[^<]*</title>','<title>Studio Absen: editor film</title><meta name="claude:search" content="Editor film animasi 3D di browser: atur kamera, ekspresi, gerakan dan jalur jalan karakter voxel di sekolah, pasang suara dialog dan soundtrack di timeline, lalu putar atau rekam sebagai video.">',h,1)
    open(os.path.join(d,'studio.html'),'w').write(h); print('studio',len(h))
