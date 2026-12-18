# Tambalan "hidup": dijalankan (exec) oleh build.py dan build_tokoh.py sesudah tambalan wajah dasar.
#  1. Desain mata & mulut berbeda untuk tiap tokoh (WAJAH_TOKOH)
#  2. Mulut bicara ikut emosi: senyum tetap senyum, sedih tetap sedih; 4 tingkat buka + bentuk a/o/i dari suara
#  3. Gerak hidup: napas & berat badan tidak berulang seperti mesin, angguk dan gestur tangan saat bicara,
#     kepala & badan sedikit tertinggal lalu menyusul (follow-through)
import re
def _R(a, b, n=1):
    global h
    c = h.count(a); assert c == n, (a[:80], c); h = h.replace(a, b)

# ---------- 1. wajah per tokoh ----------
_R("const KM = 1.9;   // pembesar mulut", """const KM = 1.9;   // pembesar mulut
// gaya wajah tiap tokoh: gy = bentuk mata, mw = lebar mulut, lip = warna bibir, bw = tebal alis, bc = lengkung alis, my = tinggi mulut
const ALIAS_WAJAH = {ariefrumah:'arief', ariefkuliah:'arief', malikhantu:'malik', bombomsma:'bombom'};
const WAJAH_TOKOH = {
  arief:{gy:'standar'}, rendy:{gy:'cerah', mw:1.08}, rahmat:{gy:'bulat', mw:.92}, dhimas:{gy:'sipit', mw:1.1, bw:1.25}, elsa:{gy:'sayu', mw:.9}, umi:{gy:'lembut', mw:.88},
  malik:{gy:'bening', mw:.95}, fajar:{gy:'tajam', mw:1.05, bw:1.3}, nadia:{gy:'bening', mw:.88, lip:'#e0707f'}, yoga:{gy:'sipit', mw:1.15, bc:.06},
  mela:{gy:'teduh', mw:.95, lip:'#c95b6c'}, bela:{gy:'bening', mw:.92, lip:'#d36479'}, melati:{gy:'turun', mw:.9, lip:'#c25a68'}, mega:{gy:'tajam', mw:.95, lip:'#b84f5e', bc:-.04},
  melda:{gy:'lembut', mw:.95, lip:'#c96a72'}, lidya:{gy:'sayu', mw:.9, lip:'#b9646e'}, dini:{gy:'cerah', mw:.95, lip:'#d06878'}, ijah:{gy:'bulat', mw:1.05, lip:'#c46a6a'}, narti:{gy:'kecil', mw:1.0, lip:'#b85d66'},
  budi:{gy:'tegas', mw:1.1, bw:1.4}, tono:{gy:'teduh', mw:1.0, bw:1.2}, bambang:{gy:'tajam', mw:1.05, bw:1.5, bc:-.05}, bombom:{gy:'kecil', mw:1.28, bw:1.3}, rama:{gy:'bulat', mw:1.0},
  surya:{gy:'sipit', mw:1.08, bw:1.35}, doni:{gy:'turun', mw:1.0, bw:1.3}, herman:{gy:'tajam', mw:.95, bw:1.2}, mariyadi:{gy:'kecil', mw:1.12, bw:1.1}, sigit:{gy:'sayu', mw:1.05},
  kepsek:{gy:'tegas', mw:1.0, bw:1.6, bc:-.04}
};
const wajahTokoh = id => WAJAH_TOKOH[ALIAS_WAJAH[id] || id] || {};
const FX_NETRAL = {b:[0,-.05], m:['c', .27, .1], bl:.22};
// resep FX untuk ekspresi dasar, dipakai saat tokoh berbicara dengan ekspresi dasar
const FX_DASAR = {netral:FX_NETRAL, senang:{e:'h', b:[.14,.02], m:['grin',.5,.38], bl:.4}, sedih:{b:[.34,-.14], dy:-.08, lid:[.62,.3], wet:1, m:['c',.3,-.15], bl:.15},
  marah:{b:[-.34,.24], i:.8, lid:[.08,.55], m:['teeth',.44,.22], x:['anger'], bl:.1}, malu:{b:[.18,.02], dx:-.2, dy:-.08, lid:[.42,.42], m:['wave',.3,.05,6], bl:.78},
  takut:{b:[.4,.2], i:.55, eh:1.08, m:['wave',.5,.09,8], x:['lines','sweat'], bl:0}, kaget:{b:[.45,.38], i:.62, eh:1.12, m:['open',.22,.3], bl:.12}};""")
_R("skin:css(d.skin), w:{...(d.wajah || {}), gy:(d.wajah && d.wajah.gy) || GAYA_MATA[d.id]}};",
   "skin:css(d.skin), w:{...(d.wajah || {}), ...wajahTokoh(d.id), gy:(d.wajah && d.wajah.gy) || wajahTokoh(d.id).gy || GAYA_MATA[d.id]}};")
# raut netral juga lewat resep FX supaya gaya mata tokoh ikut tampil saat diam
_R("  if (FX[ex]) return drawFX(g, v, FX[ex], blink,", "  if (ex === 'netral' && W.gy) return drawFX(g, v, FX_NETRAL, blink, {S, INK, P, ln, ell, drop, EY, EX, eh, ew});\n  if (FX[ex]) return drawFX(g, v, FX[ex], blink,")
# ukuran mata gaya baru
_R("else if (GY === 'cerah'){ ew *= 1.08; eh *= 1.04; }",
   "else if (GY === 'cerah'){ ew *= 1.08; eh *= 1.04; } else if (GY === 'tajam'){ ew *= 1.12; eh *= .88; } else if (GY === 'teduh'){ eh *= .94; ew *= 1.02; } else if (GY === 'tegas'){ eh *= .84; ew *= 1.08; } else if (GY === 'bening'){ eh *= 1.1; ew *= 1.05; } else if (GY === 'kecil'){ eh *= .78; ew *= .8; } else if (GY === 'turun'){ eh *= .96; ew *= 1.04; }")
_R("(GY === 'bulat' ? 1.18 : GY === 'sipit' ? .86 : 1)", "(GY === 'bulat' ? 1.18 : GY === 'sipit' ? .86 : GY === 'kecil' ? .8 : GY === 'bening' ? 1.1 : 1)")
_R("GY === 'sipit' ? [EY + .18, EY + .32] : null)",
   "GY === 'sipit' ? [EY + .18, EY + .32] : GY === 'tajam' ? [EY + .12, EY + .5] : GY === 'teduh' ? [EY + .36, EY + .3] : GY === 'tegas' ? [EY + .3, EY + .34] : GY === 'turun' ? [EY + .5, EY + .2] : null)")
# hiasan mata gaya baru (garis tebal, bulu mata, kantung, kilau)
_R("    else if (GY === 'sayu'){", """    else if (GY === 'tajam'){ ln(.24); g.beginPath(); g.moveTo(cx + s*(ew/2 - .1), EY + .44); g.lineTo(cx + s*(ew/2 + .26), EY + .62); g.stroke(); }
    else if (GY === 'teduh'){ ln(.06, 'rgba(110,70,55,.5)'); g.beginPath(); g.arc(cx, EY - .02, ew/2 - .02, 1.18*P, 1.82*P); g.stroke(); }
    else if (GY === 'tegas'){ ln(.3); g.beginPath(); g.moveTo(cx - ew/2 - .05, EY + .3 - (s > 0 ? 0 : .04)); g.lineTo(cx + ew/2 + .05, EY + .34 - (s > 0 ? .04 : 0)); g.stroke(); }
    else if (GY === 'bening'){ if (v.f){ ln(.11); for (const a of [.15, .32]){ g.beginPath(); g.moveTo(cx + s*(ew/2 - .05), EY + eh*.22 + a*.5); g.lineTo(cx + s*(ew/2 + .2), EY + eh*.22 + a*.5 + .16); g.stroke(); } }
      ln(.06, 'rgba(60,40,35,.55)'); g.beginPath(); g.ellipse(cx, EY, ew/2 + .02, eh/2 + .02, 0, 1.25*P, 1.75*P); g.stroke(); }
    else if (GY === 'turun'){ ln(.2); g.beginPath(); g.moveTo(cx + s*(ew/2 - .15), EY + .22); g.lineTo(cx + s*(ew/2 + .16), EY + .02); g.stroke(); }
    else if (GY === 'sayu'){""")
# kilau tambahan mata bening (di dalam bola mata)
_R("    if (X.hi) ell(ix + .22*hk, iy + .2*hk, .06*hk, .06*hk, '#fff');", "    if (X.hi || GY === 'bening') ell(ix + .22*hk, iy + .2*hk, .06*hk, .06*hk, '#fff');")
# lebar mulut per tokoh (dua tempat: drawFace & drawFX)
_R("g.scale(KM*(W.mk || 1), KM*(W.mk || 1));", "g.scale(KM*(W.mk || 1)*(W.mw || 1), KM*(W.mk || 1));", 2)
# warna bibir bawah tipis untuk tokoh yang punya 'lip'
_R("\n  g.restore();\n  // tambahan di depan\n", "\n  if (W.lip && !v.ghost && (mt === 'c' || mt === 'tilde' || mt === 'cat')){ const lw = (M[1] ?? .3)*.55; g.globalAlpha = .5; ell(0, MY - .5*Math.max(0, M[2] ?? 0) - .11, lw, .065, W.lip); g.globalAlpha = 1; }\n  else if (W.lip && !v.ghost && mt !== 'puff'){ g.globalAlpha = .35; ln(.08, W.lip); g.beginPath(); g.ellipse(0, MY, (M[1] ?? .3) + .04, Math.max(.06, (M[2] ?? .1)) + .04, 0, 1.15*P, 1.85*P); g.stroke(); g.globalAlpha = 1; }\n  g.restore();\n  // tambahan di depan\n")

# ---------- 2. mulut bicara yang tetap membawa emosi ----------
_m = re.search(r"function talkEx\(ex, t, ud\)\{.*?\n\}\n", h, re.S); assert _m
h = h[:_m.start()] + r"""// keadaan mulut sekarang: [buka 0..1, bentuk a/o/i/m/-]. Dari suara (film), tingkat manual, atau pola suku kata buatan.
const nzH = (t, s) => Math.sin(t + s)*.5 + Math.sin(t*2.137 + s*1.7)*.3 + Math.sin(t*3.71 + s*2.9)*.2;
function mulutNow(ud, t){
  if (ud.mulutA !== undefined) return [ud.mulutA, ud.mulutV || 'a'];
  if (ud.lvlFilm !== undefined) return [[0, .45, .85][ud.lvlFilm] ?? .5, 'a'];
  const ph = (ud.phase || 0)*7.3, u = t*(4.6 + Math.sin(ph)*.6) + ph, n = Math.floor(u), f = u - n;
  const hs = x => { const q = Math.sin(x)*43758.5453; return q - Math.floor(q); }, r = hs(n*12.9898 + ph*78.233);
  if (Math.sin(t*1.7 + ph*3) + Math.sin(t*2.9 + ph)*.5 < -.9 || r < .1) return [0, 'm'];   // jeda antarkata / bibir rapat (m, b, p)
  return [Math.sin(Math.PI*Math.min(1, f/.8))*(.4 + .6*hs(n*3.1 + ph)), 'aaieou'[Math.floor(r*6)]];
}
function talkEx(ex, t, ud){
  const [a, vz] = mulutNow(ud, t), st = vz === 'm' || vz === '-' || a < .12 ? 0 : a < .3 ? 1 : a < .5 ? 2 : a < .72 ? 3 : 4;
  if (!st) return ex;
  const key = ex + '~' + st + vz;
  if (!FX[key]){
    const X = FX[ex] || FX_DASAR[ex] || FX.tenang, M = X.m || ['c', .3, .12], mt = M[0], k = st/4, d = M[2] ?? 0;
    const wv = {i:1.16, e:1.08, o:.7, u:.55}[vz] ?? 1, hv = {i:.66, e:.82, o:1.15, u:.85}[vz] ?? 1, w0 = Math.max(.2, Math.min(.42, M[1] ?? .3));
    let m;
    if (mt === 'grin' || mt === 'sqgrin' || mt === 'cat' || (mt === 'c' && d >= .1)) m = ['grin', Math.min(.5, w0*1.05*wv), (.07 + .25*k)*hv, vz === 'i'];       // bicara sambil tersenyum
    else if (mt === 'wail' || mt === 'wobo' || (mt === 'c' && d <= -.05)) m = ['wail', w0*.85*wv, (.06 + .19*k)*hv];                                            // bicara sedih: sudut bibir turun
    else if (mt === 'teeth') m = ['open', Math.min(.44, w0*1.05*wv), (.08 + .22*k)*hv, true];                                                                       // bicara marah: gigi terlihat
    else if (mt === 'wave' || mt === 'tilde') m = ['wobo', w0*.8*wv, (.05 + .16*k)*hv];                                                                             // bicara gugup: bibir bergetar
    else m = ['open', Math.max(.14, Math.min(.36, w0*.85))*wv, (.06 + .2*k)*hv, vz === 'i' && k > .4];
    const b = X.b || [0, -.05], up = st >= 3 ? .05*(st - 2) : 0;   // suku kata yang keras ikut mengangkat alis sedikit
    FX[key] = {...X, m, b:[b[0] + up, b[1] + up*.8], ...(X.bR ? {bR:[X.bR[0] + up, X.bR[1] + up*.8]} : {})};
  }
  return key;
}
// gestur bicara: angguk kecil pada tekanan suku kata, badan sedikit condong, tangan ikut menjelaskan saat berdiri bebas
function bicaraLayer(p, J, t, S, ps, M, dt){
  const ud = p.userData, on = !!(ud.bicara || (simOn(ud) && ud.sim?.talk)), id = ud.def.id;
  const T = ud.tk || (ud.tk = {g:0, as:0, hg:0, x:0, vx:0, y:0, vy:0, z:0, vz:0, tOn:-9, n:0, hand:hsh(id) % 3});
  if (!(dt > 0) || dt > .2){ T.x = T.vx = T.y = T.vy = T.z = T.vz = 0; T.g = on ? 1 : 0; T.as = 0; T.tOn = t; }
  T.g += ((on ? 1 : 0) - T.g)*Math.min(1, dt*(on ? 3 : 1.6));
  const a = on ? mulutNow(ud, t)[0] : 0, en = Math.min(1.3, S.en ?? 1);
  T.as += (a - T.as)*Math.min(1, dt*3.5);
  if (on && a - T.as > .2 && t - T.tOn > .3){ T.tOn = t; T.n++; const r = Math.sin(T.n*91.7 + (ud.phase || 0)*13)*.5;
    T.vx += (1.0 + a)*en; T.vy += r*1.5*en; T.vz += Math.sin(T.n*37.1 + 1)*.5*en; }
  for (let i = 0, h = dt/3; i < 3; i++) for (const c of ['x','y','z']){ const w = 11, z = .42; T['v'+c] += (-T[c]*w*w - 2*z*w*T['v'+c])*h; T[c] += T['v'+c]*h; }   // pegas kurang teredam: angguk sedikit memantul
  const hf = M?.hf ? .3 : 1;
  J.head.rotation.x += T.x*.08*hf; J.head.rotation.y += T.y*.07*hf; J.head.rotation.z += T.z*.045*hf;
  J.spine.rotation.x += T.g*(.012 + T.as*.02) + T.x*.02;
  const free = window.__gestur !== false && !M && ps !== 'duduk' && ps !== 'jalan' && !(ud.lmbFilm && (ud.lmbFilm.shR || ud.lmbFilm.shL));
  T.hg += ((free && on ? 1 : 0) - T.hg)*Math.min(1, dt*(free && on ? 2.2 : 1.4));
  if (T.hg > .003){ const g = T.hg*(T.hg*(3 - 2*T.hg))*Math.min(1.15, .7 + .3*en), bt = T.x*.22, sw = nzH(t*.9, hsh(id) % 50)*.12;
    const arm = (sd, s, k) => { J['sh' + sd].rotation.x += (-.32 - bt*.5 + sw*k)*g; J['sh' + sd].rotation.z += s*.16*g; J['el' + sd].rotation.x += (-1.0 - bt + sw*.5*k)*g; J['wr' + sd].rotation.z += s*.25*g; };
    if (T.hand !== 1) arm('R', -1, 1); if (T.hand !== 0) arm('L', 1, T.hand === 2 ? -.7 : 1); }
}
// follow-through: kepala & punggung mengejar pose sasaran dengan pegas (sedikit telat lalu menyusul), tidak kaku seperti robot
function ikutLambat(p, J, t){
  if (window.__ikut === false) return;
  const ud = p.userData, dt = t - (ud.ilT ?? t); ud.ilT = t; const L = ud.il || (ud.il = {});
  for (const n of ['spine', 'head']){ const r = J[n].rotation, s = L[n];
    if (!s || dt < 0 || dt > .15){ L[n] = {x:r.x, y:r.y, z:r.z, vx:0, vy:0, vz:0}; continue; }
    const w = n === 'head' ? 15 : 19, z = .6;
    for (const c of ['x','y','z']){ if (dt > 0) for (let i = 0, hh = dt/3; i < 3; i++){ s['v'+c] += ((r[c] - s[c])*w*w - 2*z*w*s['v'+c])*hh; s[c] += s['v'+c]*hh; } r[c] = s[c]; } }
}
""" + h[_m.end():]

# ---------- 3. lapisan hidup v2 ----------
_a = h.index("  { // lapisan hidup: napas, geser berat badan, kepala mengikuti lirikan"); _b = h.index("  if (ud.nextBlink === undefined)", _a)
h = h[:_a] + """  { // lapisan hidup: napas dengan ritme berubah-ubah, berat badan berpindah, kepala tidak pernah benar-benar diam (gerak acak halus, bukan ayunan berulang)
    const hf = M?.hf ? .25 : 1, still = !M?.gait && ps !== 'jalan', sd = (hsh(def.id) % 97)*.37 + (ud0.phase || 0)*3;
    const br = Math.sin(k*(1.9 + (hsh(def.id) % 5)*.1) + nzH(k*.21, sd)*1.3);
    J.spine.rotation.x += br*.013; J.head.rotation.x -= br*.008*hf; J.shL.rotation.z += br*.01; J.shR.rotation.z -= br*.01;
    J.head.rotation.y += (ud.gzH[0]*.45 + nzH(k*.42, sd)*.045)*hf;
    J.head.rotation.x -= (ud.gzH[1]*.35 + nzH(k*.31, sd + 5)*.018)*hf; J.head.rotation.z += nzH(k*.27, sd + 9)*.028*hf;
    if (still && !(M?.props || []).includes('kursi')){ const w = nzH(k*.3, sd + 2); J.hips.rotation.z += w*.018; J.spine.rotation.z -= w*.024; J.hipL.rotation.z -= w*.018; J.hipR.rotation.z -= w*.018; }
    if (!M || (!M.hf && !M.props && M.id !== 'tepuk')){ J.shL.rotation.x += nzH(k*.7, sd + 3)*.022; J.shR.rotation.x += nzH(k*.66, sd + 7)*.022; J.elL.rotation.x -= (.5 + .5*nzH(k*.5, sd + 11))*.035; J.elR.rotation.x -= (.5 + .5*nzH(k*.47, sd + 13))*.035; }
  }
  bicaraLayer(p, J, t, S, ps, M, dt);
  dengarLayer(p, J, t, S, ps, M, dt);
""" + h[_b:]
_R("  blendPose(p, J, t);\n}", "  blendPose(p, J, t);\n  ikutLambat(p, J, t);\n}")

# ---------- 4. sikap berdiri & duduk, pendengar, jari ----------
_a = h.index("  else if (ps === 'diam'){\n    const b = Math.sin(k*1.6);"); _b = h.index("  } else if (ps === 'jalan'){", _a)
h = h[:_a] + "  else if (ps === 'diam'){ sikapBerdiri(p, J, t, k, S, out);\n" + h[_b:]
_R("  if (ps === 'duduk') dudukLayer(p, J, t, k, S);", "  if (ps === 'duduk'){ dudukLayer(p, J, t, k, S); sikapDuduk(p, J, t, S); }")
_R("    let gL = wav(.18,.08,0), gR = wav(.18,.08,1);", """    let gL = jariAlami(p, t, k, 'L', M), gR = jariAlami(p, t, k, 'R', M);""")
_m = h.index("function talkEx(ex, t, ud){")
h = h[:_m] + r"""// ===== sikap: berpindah tumpuan kaki, ganti posisi tangan, gerak kecil sesekali =====
const smH = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x), rndH = x => { const q = Math.sin(x)*43758.5453; return q - Math.floor(q); };
const SIKAP_ALT = {santai:[null,'saku','belakang','harap'], harap:['harap','belakang',null], silang:['silang','pinggang',null], pinggang:['pinggang','belakang',null],
  belakang:['belakang','harap',null], gelisah:['harap',null], ceria:[null,'pinggang','belakang'], kalem:['harap','belakang',null]};
const SIKAP_FID = ['garuk','dagu','kerah','seka','usap','saku'];
function sikapBerdiri(p, J, t, k, S, out){
  const ud = p.userData, h = hsh(ud.def.id), P = 7 + (h % 6)*1.1, u = (t + (h % 113)*.71)/P, n = Math.floor(u), f = (u - n)*P;
  const st = i => { const v = rndH((n + i)*311.7 + h); return v < .38 ? -1 : v < .76 ? 1 : 0; };
  const tr = smH(f/1.3), w = st(-1)*(1 - tr) + st(0)*tr, aw = Math.abs(w), lo = w > 0 ? 'L' : 'R';   // tumpuan pindah perlahan
  J.hips.rotation.z += w*.045; J.spine.rotation.z -= w*.065; J.head.rotation.z += w*.022; J.hips.position.y -= .06*aw*V;
  J['knee' + lo].rotation.x += .24*aw; J['hip' + lo].rotation.x -= .1*aw;   // kaki yang tidak menumpu ditekuk santai
  J.hips.position.y += Math.sin(k*1.9 + nzH(k*.2, h)*1.2)*.04*V;
  J.shL.rotation.z = out; J.shR.rotation.z = -out;
  const T = ud.tk, free = 1 - Math.min(1, (T?.hg || 0)*1.2), base = (IDLE_ARM[S.idle] || [null])[0], L = SIKAP_ALT[S.idle] || SIKAP_ALT.santai;
  const pick = i => { const v = rndH((n + i)*71.3 + h*.7); return v < .55 ? base : L[Math.floor(v*997) % L.length]; };
  const armB = (nm, e) => { if (!nm || e <= .002) return; const two = nm === 'silang' ? ['silang','silang2'] : nm === 'gelisah' ? ['remas0','remas0'] : [nm, nm]; armTo(J, 'R', two[0], e); armTo(J, 'L', two[1], e); };
  const a0 = pick(-1), a1 = pick(0), ta = smH((f - .2)/1.4);
  if (a0 === a1) armB(a1, free); else { armB(a0, (1 - ta)*free); armB(a1, ta*free); }
  const fp = 4.5 + (h % 5)*.8, u2 = (t + (h % 53)*.29)/fp, n2 = Math.floor(u2), a = (u2 - n2)*fp, v2 = rndH(n2*91.7 + h), D = 2.2;
  if (v2 < .42 && a < D && !ud.bicara && !(ud.dg?.w > .5)){ const fd = SIKAP_FID[Math.floor(v2*997) % SIKAP_FID.length], e = smH(a/.45)*smH((D - a)/.5)*free, sd = v2 < .21 ? 'R' : 'L';
    armTo(J, sd, fd, e); if (fd === 'garuk') J.head.rotation.z += (sd === 'R' ? .08 : -.08)*e; if (fd === 'dagu') J.head.rotation.x += .05*e; }
  if (S.idle === 'ceria'){ J.hips.position.y += Math.abs(Math.sin(k*2.6))*.16*V; J.spine.rotation.z += nzH(k*1.2, h)*.05; J.head.rotation.z += nzH(k*1.3, h + 3)*.06; }
  if (S.idle === 'gelisah'){ J.head.rotation.y += nzH(k*2.1, h)*.14; J.hips.rotation.y = nzH(k*1.7, h + 1)*.05; const m = .5 + .5*Math.sin(k*5); armTo(J, 'R', 'remas0', .75*free, 'remas1', m); armTo(J, 'L', 'remas1', .75*free, 'remas0', m); }
}
function sikapDuduk(p, J, t, S){
  const ud = p.userData, h = hsh(ud.def.id), P = 9 + (h % 5)*1.3, u = (t + (h % 89)*.53)/P, n = Math.floor(u), f = (u - n)*P;
  const st = i => { const v = rndH((n + i)*157.3 + h); return v < .3 ? [.07, 0, -.04] : v < .5 ? [-.05, .03, .03] : v < .7 ? [.02, -.035, 0] : [0, 0, 0]; };   // condong, bersandar, miring, tegak
  const A = st(-1), B = st(0), tr = smH(f/1.6), m = A.map((x, i) => x*(1 - tr) + B[i]*tr), en = Math.min(1.2, S.en ?? 1);
  J.spine.rotation.x += m[0]*en; J.spine.rotation.z += m[1]; J.head.rotation.x += m[2] - m[0]*.4; J.head.rotation.z -= m[1]*.5;
  J.hipL.rotation.z += nzH(t*.2, h)*.04; J.hipR.rotation.z -= nzH(t*.2, h)*.04;
}
// ===== pendengar: menatap pembicara, mengangguk pada tekanan kata, badan ikut bereaksi pada nada kalimat =====
const _vh1 = new THREE.Vector3(), _vh2 = new THREE.Vector3();
const KAT_EX = Object.assign(Object.fromEntries(EXPR.map(e => [e[0], e[3]])), {marah:'mr', senang:'sn', sedih:'sd', takut:'tk', kaget:'tk', malu:'cg', netral:''});
function lihatKe(p, J, q){ q.userData.J.head.getWorldPosition(_vh1); J.head.getWorldPosition(_vh2); _vh1.sub(_vh2);
  let y = Math.atan2(_vh1.x, _vh1.z) - p.rotation.y; y = Math.atan2(Math.sin(y), Math.cos(y)); return [y, Math.atan2(_vh1.y, Math.hypot(_vh1.x, _vh1.z))]; }
function dengarLayer(p, J, t, S, ps, M, dt){
  if (window.__dengar === false) return;
  const ud = p.userData, h = hsh(ud.def.id), D = ud.dengar, G = ud.dg || (ud.dg = {w:0, y:0, pt:0, n:-1, nodAt:-1, lw:0, ly:0, lpt:0});
  if (!(dt > 0) || dt > .2){ G.w = D ? 1 : 0; G.lw = ud.lawan ? 1 : 0; }
  const ctl = ud.gzFilm || ud.kepFilm || ud.kepDiam, cl = (x, a) => Math.max(-a, Math.min(a, x));
  // pembicara: sesekali menatap lawan bicara (kontak mata)
  const lw = ud.bicara && ud.lawan && ud.lawan.visible && !ctl;
  G.lw += ((lw ? 1 : 0) - G.lw)*Math.min(1, dt*2.5);
  if (lw){ const [y, pt] = lihatKe(p, J, ud.lawan); G.ly = cl(y, 1.1); G.lpt = cl(pt, .5); }
  if (G.lw > .003){ J.head.getWorldPosition(_vh2); const cd = typeof camera !== 'undefined' ? camera.position.distanceTo(_vh2) : 9, w = G.lw*.8*Math.min(1, Math.max(.25, (cd - 1.5)/2.5)), y = cl(G.ly, .75); J.spine.rotation.y += y*.08*w; J.head.rotation.y += y*.2*w; J.head.rotation.x -= G.lpt*.25*w; ud.gz = [cl(G.ly*.3*w, .32), cl(G.lpt*.3*w, .24)]; }   // pembicara: lebih banyak lewat mata, kepala sedikit saja
  const on = !!(D && D.q && D.q.visible && !ud.bicara);
  G.w += ((on ? 1 : 0) - G.w)*Math.min(1, dt*(on ? 2.2 : 1.4));
  if (G.w < .003) return;
  if (on){ const [y, pt] = lihatKe(p, J, D.q); G.y = cl(y, 1.15); G.pt = cl(pt, .5); }
  const w = G.w, sit = ps === 'duduk', en = Math.min(1.3, S.en ?? 1);
  if (!ctl){ J.head.getWorldPosition(_vh2); const cd = typeof camera !== 'undefined' ? camera.position.distanceTo(_vh2) : 9, yw = G.y*w*Math.min(1, Math.max(.35, (cd - 1.5)/2.5)); J.spine.rotation.y += yw*.2; J.head.rotation.y += yw*.42; J.head.rotation.x -= G.pt*.4*w; ud.gz = [cl(yw*.25, .32), cl(G.pt*.3*w, .24)]; }
  J.spine.rotation.x += (sit ? .04 : .025)*w;   // condong sedikit ke arah pembicara
  // angguk kecil menyusul tekanan kata pembicara (tidak setiap kata, tiap tokoh beda kebiasaan)
  const qt = D?.q?.userData.tk; if (on && qt && qt.n !== G.n){ G.n = qt.n; if (rndH(qt.n*17.3 + h) < .28 + (h % 4)*.06) G.nodAt = t + .18 + (h % 5)*.07; }
  if (G.nodAt > 0 && t >= G.nodAt){ G.nodAt = -1; if (ud.tk) ud.tk.vx += 1.5*en; }
  // reaksi badan pada nada kalimat, sedikit telat (tiap tokoh beda kecepatan bereaksi)
  if (on && D.kat){ const a = t - D.t0 - (.3 + (h % 7)*.08), e = a > 0 && a < 1.6 ? smH(a/.35)*smH((1.6 - a)/.6)*w*en : 0;
    if (e > 0) switch (D.kat){
      case 'mr': J.spine.rotation.x -= .1*e; J.head.rotation.x -= .06*e; J.shL.rotation.z += .1*e; J.shR.rotation.z -= .1*e; break;            // kaget dimarahi: mundur, bahu naik
      case 'jl': case 'sn': J.head.rotation.z += (h % 2 ? .07 : -.07)*e; J.hips.position.y += Math.abs(Math.sin(a*12))*.1*V*e; break;           // ikut geli
      case 'sd': case 'pd': J.head.rotation.x += .1*e; J.head.rotation.z += (h % 2 ? .08 : -.08)*e; J.spine.rotation.x += .04*e; break;        // ikut prihatin
      case 'tk': J.shL.rotation.z -= .1*e; J.shR.rotation.z += .1*e; J.spine.rotation.x += .06*e; break;                                       // ikut tegang
      case 'bg': case 'cg': J.head.rotation.z += (h % 2 ? .13 : -.13)*e; break;                                                                    // ikut bingung, kepala miring
      case 'sk': J.spine.rotation.x -= .05*e; J.head.rotation.x -= .05*e; J.head.rotation.y += (h % 2 ? .12 : -.12)*e; break;                 // sok: dibalas melengos
    } }
}
// ===== jari: lentur alami tiap jari sendiri-sendiri, sesekali mengetuk/menggosok, terbuka saat menjelaskan =====
function jariAlami(p, t, k, sd, M){
  const ud = p.userData, h = hsh(ud.def.id) % 89 + (sd === 'R' ? 7 : 0), base = [.24, .16, .24, .32, .4];
  const g = base.map((b, i) => b + nzH(k*(.3 + i*.06), h + i*2.3)*.07);
  const fp = 5 + (h % 4), ft = (t + h*.37) % fp, side = Math.floor((t + h*.37)/fp) % 2 ? 'L' : 'R';
  if (!M && ft < 1.2 && side === sd){ const e = Math.sin(ft/1.2*Math.PI);
    if (h % 3 === 0) for (let i = 1; i < 5; i++) g[i] += Math.max(0, Math.sin(ft*13 - i*1.1))*.38*e;     // mengetuk jari berurutan
    else if (h % 3 === 1){ g[0] += .4*e*(.5 + .5*Math.sin(ft*11)); g[1] += .3*e; }                         // ibu jari menggosok telunjuk
    else for (let i = 0; i < 5; i++) g[i] += .25*e; }                                                         // mengepal pelan lalu lepas
  const T = ud.tk; if (T && T.hg > .01){ const bt = Math.max(0, T.x)*.3; [.06, .03, .06, .12, .18].forEach((o, i) => { g[i] += (o + (i ? bt : 0) - g[i])*T.hg; }); }
  if (ud.dg?.w > .2 && !ud.bicara) g.forEach((x, i) => g[i] = x + .06*ud.dg.w);
  return g.map(x => Math.max(0, Math.min(1, x)));
}
""" + h[_m:]

# ---------- 5. gaya jalan per watak, peralihan duduk/berdiri, berbalik dengan melangkah, memungut ----------
_R("ud0.oldProps = MOT[ud0.lastPs]?.props || [];", "ud0.oldProps = MOT[ud0.lastPs]?.props || []; ud0.prevPs = ud0.lastPs;")
_R("  ['membungkuk','Membungkuk hormat','gd',", """  ['memungut','Memungut benda dari lantai lalu melihatnya','gd',{ex:'penasaran', exk:[[0,'penasaran'],[.62,'heran']], dur:3.2, uEnd:.99, gz:[0,-.25], gripK:{R:[[0,[.25,.2,.25,.3,.35]],[.36,[.75,.85,.85,.88,.9]]]}, keys:[
    [0,   {}],
    [.12, {sp:[.25,0,0], hd:[.3,0,0], aR:[-.3,0,-.1,-.4,0]}],
    [.3,  {yl:-.9, hR:[-1.3,0,.1], hL:[-1.3,0,-.1], kR:[1.9,0,0], kL:[1.9,0,0], sp:[.55,0,0], hd:[.3,0,0], aR:[-.85,0,-.1,-.15,0], aL:[-.3,0,.12,-1.0,0]}],
    [.42, {yl:-.9, hR:[-1.3,0,.1], hL:[-1.3,0,-.1], kR:[1.9,0,0], kL:[1.9,0,0], sp:[.6,0,0], hd:[.3,0,0], aR:[-.9,0,-.1,-.2,0], aL:[-.3,0,.12,-1.0,0]}],
    [.62, {yl:-.3, hR:[-.6,0,.04], hL:[-.6,0,-.04], kR:[.75,0,0], kL:[.75,0,0], sp:[.25,0,0], hd:[.25,0,0], aR:[-.75,0,-.2,-1.25,0]}],
    [.8,  {sp:[.05,0,0], hd:[.3,0,.06], aR:[-.62,0,-.22,-1.6,0]}],
    [1,   {hd:[.28,0,.08], aR:[-.62,0,-.22,-1.65,0]}]]}],
  ['membungkuk','Membungkuk hormat','gd',""")
_R("  ikutLambat(p, J, t);\n}", "  peralihanLayer(p, J, t, ps, M);\n  ikutLambat(p, J, t);\n}")
_R("  bicaraLayer(p, J, t, S, ps, M, dt);\n", "  if (M?.gait) gayaJalan(p, J, S);\n  bicaraLayer(p, J, t, S, ps, M, dt);\n")
_m = h.index("function talkEx(ex, t, ud){")
h = h[:_m] + r"""// ===== gaya jalan sesuai watak (dilapis di atas gerakan jalan bawaan) =====
const WATAK_JALAN = {arief:'canggung', ariefrumah:'santai', ariefkuliah:'biasa', rendy:'percaya', dhimas:'santai', malik:'santai', malikhantu:'santai', rahmat:'berat', bombom:'berat', bombomsma:'berat',
  elsa:'cuek', umi:'rapi', mela:'rapi', melati:'rapi', melda:'rapi', bela:'centil', budi:'tegap', surya:'tegap', kepsek:'tegap', rama:'tegap', bambang:'tegap', tono:'pelan', mariyadi:'lesu', sigit:'lesu', lidya:'lesu', herman:'lesu'};
function gayaJalan(p, J, S){
  const g = WATAK_JALAN[p.userData.def.id] || 'biasa'; if (g === 'biasa') return;
  const ph = (J.hipR.rotation.x - J.hipL.rotation.x)*.8, up = Math.abs(ph);   // fase langkah: + kaki kanan di belakang, - kaki kiri di belakang
  const arm = k => { J.shR.rotation.x *= k; J.shL.rotation.x *= k; }, leg = k => { for (const j of ['hipR','hipL','kneeR','kneeL']) J[j].rotation.x *= k; };
  switch (g){
    case 'santai': J.hips.rotation.z += ph*.07; J.spine.rotation.y += ph*.12; J.head.rotation.z -= ph*.05; arm(1.25); J.hips.position.y += up*.12*V; J.spine.rotation.x -= .03; break;
    case 'percaya': J.spine.rotation.x -= .05; J.head.rotation.x -= .05; J.spine.rotation.y += ph*.08; arm(1.15); break;
    case 'canggung': J.spine.rotation.x += .05; J.head.rotation.x += .06; arm(.75); J.shL.rotation.z += .05; J.shR.rotation.z -= .05; break;
    case 'berat': J.hips.rotation.z += ph*.11; J.spine.rotation.z -= ph*.06; J.hipL.rotation.z -= .07; J.hipR.rotation.z += .07; J.shL.rotation.z += .14; J.shR.rotation.z -= .14; J.spine.rotation.x += .05; leg(.85); J.hips.position.y -= .1*V; break;
    case 'rapi': leg(.78); arm(.55); J.spine.rotation.x -= .02; J.head.rotation.x += .02; break;
    case 'cuek': arm(.45); J.spine.rotation.x -= .04; J.head.rotation.x -= .06; J.head.rotation.z += .05; J.spine.rotation.y += ph*.06; break;
    case 'centil': J.hips.rotation.z += ph*.13; J.hips.rotation.y += ph*.08; J.head.rotation.z += ph*.05 + .04; arm(.8); J.elR.rotation.x -= .3; break;
    case 'tegap': J.spine.rotation.x -= .07; J.head.rotation.x -= .06; arm(1.3); J.elR.rotation.x *= .5; J.elL.rotation.x *= .5; break;
    case 'pelan': leg(.8); arm(.6); J.spine.rotation.x += .03; break;
    case 'lesu': J.spine.rotation.x += .1; J.head.rotation.x += .12; arm(.55); leg(.85); J.hips.position.y -= .06*V; break;
  }
}
// ===== peralihan: duduk/berdiri dengan antisipasi (condong dulu, tangan bertumpu di paha), berbalik dengan kepala mendahului & kaki melangkah =====
function peralihanLayer(p, J, t, ps, M){
  const ud = p.userData;
  if (ud.from && ud.blendT0 !== undefined && ud.prevPs !== undefined){
    const keDuduk = ps === 'duduk' && ud.prevPs !== 'duduk', keBerdiri = ud.prevPs === 'duduk' && ps !== 'duduk';
    if (keDuduk || keBerdiri){ if (ud.blendDur !== undefined && ud.blendDur < .95) ud.blendDur = .95;
      const w = Math.max(0, Math.min(1, (t - ud.blendT0)/(ud.blendDur || .95))), b = Math.sin(Math.PI*w), e = b*b;
      J.spine.rotation.x += (keBerdiri ? .42 : .3)*b; J.head.rotation.x -= .18*b;   // condong ke depan untuk memindahkan berat badan
      armTo(J, 'R', 'pahaMaju', .7*e); armTo(J, 'L', 'pahaMaju', .7*e);              // tangan menekan paha
      if (keBerdiri) J.hips.position.y -= .25*V*b*(1 - w); } }
  const ry = ud.baseRy ?? 0, dt = t - (ud.brT ?? t); ud.brT = t;
  if (dt > 0 && dt < .15 && ud.brY !== undefined){ let d = ry - ud.brY; d = Math.atan2(Math.sin(d), Math.cos(d)); ud.brW = (ud.brW || 0) + (d/dt - (ud.brW || 0))*Math.min(1, dt*10); }
  else if (!(dt > 0)) ud.brW = ud.brW || 0; else ud.brW = 0;
  ud.brY = ry;
  const w = Math.max(-4, Math.min(4, ud.brW || 0)), aw = Math.abs(w);
  if (aw > .15){ J.head.rotation.y += w*.09; J.spine.rotation.y += w*.035;   // kepala mendahului arah putar
    if (!M?.gait && ps !== 'duduk' && aw > .6){ const s = Math.sin(t*11), k = Math.min(1, (aw - .6)/1.2);   // melangkah kecil sambil berputar
      J.hipR.rotation.x -= Math.max(0, s)*.35*k; J.kneeR.rotation.x += Math.max(0, s)*.6*k; J.hipL.rotation.x -= Math.max(0, -s)*.35*k; J.kneeL.rotation.x += Math.max(0, -s)*.6*k; J.hips.position.y += Math.abs(s)*.12*V*k; } }
}
""" + h[_m:]
_m = re.search(r"const SEKALI = new Set\(\[", h); assert _m; h = h[:_m.end()] + "'memungut', " + h[_m.end():]
