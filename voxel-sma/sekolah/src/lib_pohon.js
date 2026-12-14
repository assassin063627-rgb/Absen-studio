var POHON=(function(){
var W=innerWidth,H=innerHeight,V3=THREE.Vector3,Y=new V3(0,1,0),Q0=new THREE.Quaternion();
var renderer={capabilities:{},shadowMap:{}};
var TR='#if NUM_DIR_LIGHTS>0\nfloat trn=pow(clamp(-dot(normalize(vViewPosition),directionalLights[0].direction),0.,1.),3.);gl_FragColor.rgb+=diffuseColor.rgb*vec3(.5,.85,.2)*trn*.9;\n#endif\n';
function addTR(m){var ob=m.onBeforeCompile;m.onBeforeCompile=function(sh){if(ob)ob(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',TR+'#include <dithering_fragment>');};}
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(40,W/H,0.1,300);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0xcfeaff,0x8fa870,0.5));
var sun=new THREE.DirectionalLight(0xffe2a8,1.2);sun.position.set(12,20,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
var sc2=sun.shadow.camera;sc2.left=sc2.bottom=-26;sc2.right=sc2.top=26;sc2.near=1;sc2.far=80;sun.shadow.bias=-.0008;sun.shadow.normalBias=.06;scene.add(sun);
var grad=new THREE.DataTexture(new Uint8Array([84,92,168,255,122,134,196,255,166,178,214,255,212,214,210,255,246,240,220,255,255,252,236,255]),6,1,THREE.RGBAFormat);
grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
var RIM=['vec3 nn=normalize(normal);','float fv=1.0-saturate(dot(nn,normalize(vViewPosition)));',
'gl_FragColor.rgb+=smoothstep(.6,1.,fv)*vec3(1.,.9,.6)*.16*(.3+gl_FragColor.rgb);',
'#if NUM_DIR_LIGHTS>0','gl_FragColor.rgb+=smoothstep(.75,.97,dot(nn,directionalLights[0].direction))*vec3(1.,.85,.45)*.1;','#endif',''].join('\n');
function toon(c,o){o=o||{};o.color=c;o.gradientMap=grad;var m=new THREE.MeshToonMaterial(o);
  m.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',RIM+'#include <dithering_fragment>');};return m;}
function outl(c){return new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(0.4),side:THREE.BackSide});}

var seed=7;function rs(s){seed=s;}
function R(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
var dm=new THREE.Object3D(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),col=new THREE.Color(),c2t=new THREE.Color();
function perp(d){var a=Math.abs(d.y)<0.9?Y:new V3(1,0,0);return new V3().crossVectors(d,a).normalize();}
function childDir(d,ang,roll,up){
  var p=perp(d).applyAxisAngle(d,roll);
  var c=d.clone().multiplyScalar(Math.cos(ang)).add(p.multiplyScalar(Math.sin(ang)));
  c.y+=up;return c.normalize();
}
function inst(parent,geo,mat,n){var m=new THREE.InstancedMesh(geo,mat,Math.max(1,n));m.frustumCulled=false;parent.add(m);return m;}
function qTo(d){return new THREE.Quaternion().setFromUnitVectors(Y,d);}
function IB(geo,mat){this.geo=geo;this.mat=mat;this.it=[];}
IB.prototype.add=function(p,q,s,c){this.it.push([p.clone(),q,s.isVector3?s.clone():new V3(s,s,s),c]);};
IB.prototype.build=function(parent){
  if(!this.it.length)return;
  var m=inst(parent,this.geo,this.mat,this.it.length);
  this.it.forEach(function(a,i){dm.position.copy(a[0]);dm.quaternion.copy(a[1]);dm.scale.copy(a[2]);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,col.set(a[3]));});
  m.instanceColor.needsUpdate=true;
};

// ===== Bahan bersama =====
var barkMat=toon('#ffffff'),outMat=new THREE.MeshBasicMaterial({color:'#2e1c12',side:THREE.BackSide});
var petMat=toon('#ffffff',{side:THREE.DoubleSide});
var sphGeo=new THREE.SphereGeometry(1,8,6);
var cv=document.createElement('canvas');cv.width=192;cv.height=288;
var cx=cv.getContext('2d');
function leafPath(){cx.beginPath();cx.moveTo(96,282);cx.bezierCurveTo(12,210,9,90,96,6);cx.bezierCurveTo(183,90,180,210,96,282);}
leafPath();var lgr=cx.createLinearGradient(0,288,0,0);lgr.addColorStop(0,'#5e8f86');lgr.addColorStop(.45,'#d2e6d2');lgr.addColorStop(1,'#fffbe2');
cx.fillStyle=lgr;cx.fill();
cx.save();leafPath();cx.clip();
cx.fillStyle='rgba(40,90,130,.17)';cx.fillRect(0,0,96,288);
cx.fillStyle='rgba(255,246,160,.22)';cx.beginPath();cx.moveTo(100,14);cx.bezierCurveTo(168,90,166,200,104,272);cx.lineTo(128,262);cx.bezierCurveTo(182,190,178,90,100,14);cx.fill();
cx.fillStyle='rgba(30,70,70,.14)';cx.fillRect(0,214,192,74);
cx.restore();
cx.lineCap='round';cx.strokeStyle='rgba(255,255,230,.85)';cx.lineWidth=3.5;cx.beginPath();cx.moveTo(96,280);cx.lineTo(96,22);
[[240,40],[196,46],[150,44],[108,38],[70,30]].forEach(function(v){cx.moveTo(96,v[0]);cx.quadraticCurveTo(96-v[1]*.9,v[0]-v[1]*.5,96-v[1]*1.5,v[0]-v[1]*1.15);cx.moveTo(96,v[0]);cx.quadraticCurveTo(96+v[1]*.9,v[0]-v[1]*.5,96+v[1]*1.5,v[0]-v[1]*1.15);});
cx.stroke();
leafPath();cx.lineWidth=7;cx.strokeStyle='#52807a';cx.stroke();
var leafMat=toon('#ffffff',{map:new THREE.CanvasTexture(cv),alphaTest:0.45,side:THREE.DoubleSide});
var lg=new THREE.PlaneGeometry(1,1.5,2,5);lg.translate(0,0.75,0);
var lp=lg.attributes.position;
for(var i=0;i<lp.count;i++){var y=lp.getY(i),x=lp.getX(i);lp.setZ(i,0.22*y*y+0.18*x*x);}
lg.computeVertexNormals();

var seasons={
  'Hijau':['#14604a','#2b8a55','#6dba58','#c4e67a']
};
var pal=seasons['Hijau'];

// ===== Pohon berdahan (tanpa akar) =====
var O,segs,joints,tips;
function grow(p,dir,len,r,depth,n,leafy){
  var cur=p.clone(),d=dir.clone(),nodes=[],K=O.K;
  joints.push({p:cur.clone(),r:r});
  for(var i=1;i<=n;i++){
    d.add(new V3((R()-.5)*0.12,(R()-.5)*0.06+(depth>0?O.grav:0.02),(R()-.5)*0.12)).normalize();
    var nx=cur.clone().addScaledVector(d,len/n);
    segs.push({a:cur.clone(),b:nx.clone(),r:r});
    r*=K;cur=nx;joints.push({p:cur.clone(),r:r});
    nodes.push({p:cur.clone(),d:d.clone(),r:r});
  }
  var c=O.C[depth];
  if(depth<3&&c){
    var roll=R()*6.28,m=nodes.length-c.from;
    for(var k=0;k<c.count;k++){
      var j=k%m,fr=j/Math.max(1,m-1),nd=nodes[c.from+j];
      grow(nd.p,childDir(nd.d,c.ang+0.3-0.5*fr+R()*0.1,roll+k*2.4,c.up),c.len*(1.25-0.6*fr)*(0.94+R()*0.12),nd.r*0.7,depth+1,c.n,leafy);
    }
  }
  if(leafy&&depth>=1)tips.push({p:cur.clone(),d:d.clone(),big:depth===3?1:0.8});
  return nodes;
}
function makeTree(o){
  O=o;segs=[];joints=[];tips=[];rs(o.seed);
  o.starts.forEach(function(s){
    var nd=grow(s.p,s.dir,s.len,s.r,s.depth||0,s.n,true);
    if(s.top)tips.push({p:nd[nd.length-1].p.clone(),d:Y.clone(),big:1.4});
  });
  var g=new THREE.Group(),segGeo=new THREE.CylinderGeometry(o.K,1,1,8);
  var bs=inst(g,segGeo,barkMat,segs.length),bo=inst(g,segGeo,outMat,segs.length);
  var js=inst(g,sphGeo,barkMat,joints.length),jo=inst(g,sphGeo,outMat,joints.length);
  var cLo=new THREE.Color('#6e4630'),cHi=new THREE.Color('#b98a58');
  function bc(r,i,joint){
    if(o.birch)return col.set(joint?'#3d342c':(i%2?'#f0eadd':'#ddd5c4'));
    var vv=.5+.5*Math.sin(i*12.9898);return col.copy(cLo).lerp(cHi,1-Math.min(1,r/0.6)).lerp(c2t.set(vv>.62?'#6f8a4a':'#5a3a36'),.1+.12*vv);
  }
  segs.forEach(function(s,i){
    var dir=new V3().subVectors(s.b,s.a),len=dir.length();dir.normalize();
    dm.position.copy(s.a).add(s.b).multiplyScalar(0.5);dm.quaternion.setFromUnitVectors(Y,dir);
    dm.scale.set(s.r,len,s.r);dm.updateMatrix();bs.setMatrixAt(i,dm.matrix);bs.setColorAt(i,bc(s.r,i,false));
    dm.scale.set(s.r*1.14+0.01,len*1.02,s.r*1.14+0.01);dm.updateMatrix();bo.setMatrixAt(i,dm.matrix);
  });
  joints.forEach(function(j,i){
    dm.position.copy(j.p);dm.quaternion.identity();
    dm.scale.setScalar(j.r);dm.updateMatrix();js.setMatrixAt(i,dm.matrix);js.setColorAt(i,bc(j.r,i,true));
    dm.scale.setScalar(j.r*1.14+0.01);dm.updateMatrix();jo.setMatrixAt(i,dm.matrix);
  });
  var LD=[];
  tips.forEach(function(t){
    var n=Math.round((22*t.big+6)*(o.dens||1)*1.3),rad=(0.38+0.3*t.big)*(o.rad||1),ctr=t.p.clone().addScaledVector(t.d,0.3);
    ctr.y-=(o.hang||0)*0.5;
    for(var j=0;j<n;j++){
      var yy=1-2*(j+0.5)/n,rr=Math.sqrt(1-yy*yy),th=j*2.39996;
      var u=new V3(Math.cos(th)*rr,yy*0.85,Math.sin(th)*rr).normalize();
      var ld=u.clone().addScaledVector(t.d,0.25);ld.y-=(o.hang||0);ld.normalize();
      var off=new V3(u.x,u.y*(o.sy||1),u.z);
      LD.push({p:ctr.clone().addScaledVector(off,rad*(0.55+0.45*(j%2))),d:ld,roll:j*1.7,s:(0.44+0.06*(j%3))*(o.ls||1),r:(j*0.37)%1});
    }
  });
  var ymin=1e9,ymax=-1e9,dmax=0;
  LD.forEach(function(l){ymin=Math.min(ymin,l.p.y);ymax=Math.max(ymax,l.p.y);dmax=Math.max(dmax,Math.hypot(l.p.x,l.p.z));});
  LD.forEach(function(l){l.l=0.55*(l.p.y-ymin)/Math.max(0.01,ymax-ymin)+0.45*Math.hypot(l.p.x,l.p.z)/Math.max(0.01,dmax);});
  var lm=inst(g,lg,leafMat,LD.length);
  LD.forEach(function(l,i){
    dm.position.copy(l.p);qa.setFromUnitVectors(Y,l.d);qb.setFromAxisAngle(l.d,l.roll);dm.quaternion.copy(qb.multiply(qa));
    dm.scale.set(l.s*0.85,l.s,l.s);dm.updateMatrix();lm.setMatrixAt(i,dm.matrix);
  });
  g.userData.recolor=function(){
    LD.forEach(function(l,i){
      var tt=Math.max(0,Math.min(.999,l.l+(l.r-.5)*0.42))*3,i0=Math.floor(tt);
      var PP=o.pal||pal;lm.setColorAt(i,col.set(PP[i0]).lerp(c2t.set(PP[i0+1]),tt-i0));
    });
    lm.instanceColor.needsUpdate=true;
  };
  if(o.berries){
    var bi=new IB(sphGeo,toon('#ffffff')),fe=o.fe||9;
    LD.forEach(function(l,i){if(i%fe===4)bi.add(l.p.clone().addScaledVector(l.d,0.3),Q0,o.fs||0.075,o.fc||'#e0475b');});
    bi.build(g);
  }
  return g;
}
var P0=new V3(0,-0.2,0);
var TREES={
  rimbun:{seed:7,K:.86,grav:.02,starts:[{p:P0,dir:Y,len:4.4,r:.62,n:6,top:1}],
    C:[{from:2,count:12,len:2.7,n:5,ang:.65,up:.22},{from:1,count:3,len:1.6,n:3,ang:.7,up:.12},{from:1,count:2,len:.95,n:2,ang:.8,up:.05}]},
  akasia:{seed:11,K:.87,grav:.03,sy:.42,rad:1.35,dens:1.1,starts:[{p:P0,dir:new V3(.12,1,.04).normalize(),len:3.8,r:.52,n:5,top:1}],
    C:[{from:3,count:7,len:3.3,n:4,ang:1.0,up:.1},{from:1,count:3,len:1.9,n:3,ang:.7,up:.08},{from:1,count:2,len:1.1,n:2,ang:.8,up:.04}]},
  juntai:{seed:23,K:.86,grav:-.08,hang:.9,sy:1.7,rad:.8,starts:[{p:P0,dir:Y,len:3.8,r:.6,n:5,top:1}],
    C:[{from:3,count:8,len:2.4,n:4,ang:.55,up:.45},{from:1,count:3,len:2.0,n:3,ang:.6,up:-.05},{from:1,count:2,len:1.5,n:3,ang:.5,up:-.2}]},
  ramping:{seed:31,K:.9,grav:.03,birch:1,ls:.85,rad:.85,dens:.9,starts:[{p:P0,dir:Y,len:6.8,r:.38,n:8,top:1}],
    C:[{from:3,count:10,len:1.9,n:3,ang:.5,up:.3},{from:1,count:2,len:1.1,n:2,ang:.6,up:.15},{from:1,count:2,len:.8,n:2,ang:.7,up:.05}]},
  bibit:{seed:17,K:.8,grav:.02,ls:.62,rad:.6,dens:.75,starts:[{p:P0,dir:new V3(.06,1,.03).normalize(),len:1.7,r:.1,n:4,top:1}],
    C:[{from:2,count:5,len:.85,n:3,ang:.7,up:.3},{from:1,count:2,len:.5,n:2,ang:.7,up:.15},{from:1,count:1,len:.3,n:2,ang:.8,up:.05}]},
  tunas:{seed:19,K:.8,grav:.02,ls:.55,rad:.5,dens:.5,starts:[{p:P0,dir:new V3(.05,1,.03).normalize(),len:1.1,r:.06,n:3,top:1}],
    C:[{from:1,count:3,len:.45,n:2,ang:.8,up:.3}]},
  bibitRamping:{seed:29,K:.82,grav:.04,ls:.55,rad:.5,dens:.55,starts:[{p:P0,dir:new V3(.04,1,.02).normalize(),len:2.6,r:.075,n:5,top:1}],
    C:[{from:2,count:6,len:.7,n:2,ang:.45,up:.5},{from:1,count:2,len:.35,n:2,ang:.5,up:.3}]},
  bibitSebar:{seed:37,K:.82,grav:.01,sy:.5,ls:.6,rad:1.05,dens:.7,starts:[{p:P0,dir:Y,len:1.3,r:.11,n:4,top:1}],
    C:[{from:1,count:6,len:1.3,n:3,ang:1.15,up:.08},{from:1,count:2,len:.55,n:2,ang:.8,up:.04}]},
  bibitJuntai:{seed:43,K:.82,grav:-.08,hang:.5,sy:1.5,ls:.58,rad:.6,dens:.7,starts:[{p:P0,dir:Y,len:1.8,r:.09,n:4,top:1}],
    C:[{from:2,count:6,len:1.0,n:3,ang:.6,up:.35},{from:1,count:2,len:.7,n:2,ang:.55,up:-.1}]},
  bibitCabang:{seed:53,K:.82,grav:.03,ls:.6,rad:.55,dens:.6,starts:[{p:P0,dir:new V3(.4,1,.05).normalize(),len:1.6,r:.085,n:4,top:1},{p:P0,dir:new V3(-.38,1,.12).normalize(),len:1.4,r:.075,n:4,top:1}],
    C:[{from:2,count:4,len:.7,n:2,ang:.7,up:.3}]}
};
function makeShrubOf(o){
  var st=[];
  o.bushes.forEach(function(b,bi){
    for(var k=0;k<5;k++){var a=k*1.257+bi;
      st.push({p:new V3(b[0]+Math.cos(a)*0.12,-0.05,b[1]+Math.sin(a)*0.12),dir:new V3(Math.cos(a)*o.hz,1,Math.sin(a)*o.hz).normalize(),len:b[2],r:.09,n:3,depth:2});}
  });
  var t={pal:o.pal,seed:o.seed,K:.84,grav:o.grav,ls:o.ls,rad:o.rad,sy:o.sy||1,starts:st,C:[null,null,{from:1,count:2,len:.9,n:2,ang:.8,up:.08}]};
  if(o.fs){t.berries=1;t.fs=o.fs;t.fc=o.fc;t.fe=o.fe;}
  return makeTree(t);
}
var SH={
  beri:{seed:5,hz:.6,grav:.04,ls:.9,rad:.9,bushes:[[-2.3,.2,1.6],[.3,1.1,1.15],[2.4,-.7,.85]],fs:.075,fc:'#e0475b',fe:9},
  hort:{seed:9,hz:.7,grav:.03,ls:1,rad:1,bushes:[[-2.2,0,1.5],[1.4,1.2,1.3],[1.6,-1.6,.9]],fs:.15,fc:'#b98cf5',fe:4},
  rendah:{seed:13,hz:2.4,grav:0,ls:.9,rad:1,sy:.55,bushes:[[-1.8,.3,1.7],[1.5,.4,1.5],[0,-1.9,1.3]],fs:.09,fc:'#f6d14a',fe:8}
};
function makeTopiary(){
  var g=new THREE.Group(),lf=new IB(lg,leafMat),lc=['#176046','#2a8a52','#5cb460','#a2da72'];rs(2);
  var potG=new THREE.LatheGeometry([[.01,0],[.5,0],[.62,.06],[.7,.6],[.78,.72],[.72,.8],[.01,.8]].map(function(q){return new THREE.Vector2(q[0],q[1]);}),18);
  var core=toon('#1b5a44'),tm=toon('#b8643c'),trk=toon('#7a4e32');
  function put(pos,nm){var yv=nm.clone().multiplyScalar(.8).add(new V3(0,.45,0)).normalize();var tq=(pos.y-1)/3.2*.45+nm.y*.3+.3+(R()-.5)*.45;lf.add(pos,qBN(yv,nm),new V3(.2,.22,.2),lc[Math.max(0,Math.min(3,Math.floor(tq*4)))]);}
  function pot(x){var m=new THREE.Mesh(potG,tm);m.position.set(x,0,0);g.add(m);var o=new THREE.Mesh(potG,outl('#b8643c'));o.position.copy(m.position);o.scale.setScalar(1.04);g.add(o);
    var sl=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.04,16),toon('#4a3526'));sl.position.set(x,.78,0);g.add(sl);}
  function trunk(x,y0,y1){var t=new THREE.Mesh(new THREE.CylinderGeometry(.08,.11,y1-y0,8),trk);t.position.set(x,(y0+y1)/2,0);g.add(t);}
  function ell(cx,cy,cz,rx,ry,rz){
    var c=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),core);c.position.set(cx,cy,cz);c.scale.set(rx*.9,ry*.9,rz*.9);g.add(c);
    var n=Math.round(650*rx*rz);
    for(var j=0;j<n;j++){var yy=1-2*(j+.5)/n,rr=Math.sqrt(1-yy*yy),th=j*2.39996,u=new V3(Math.cos(th)*rr,yy,Math.sin(th)*rr);
      put(new V3(cx+u.x*rx,cy+u.y*ry,cz+u.z*rz),new V3(u.x/rx,u.y/ry,u.z/rz).normalize());}
  }
  pot(-2.5);trunk(-2.5,.8,1.5);
  var cm=new THREE.Mesh(new THREE.ConeGeometry(.88,2.6,16),core);cm.position.set(-2.5,2.8,0);g.add(cm);
  for(var j=0;j<750;j++){var u=1-Math.sqrt(1-(j+.5)/750),a=j*2.39996,rr=.95*(1-u)*(1+.1*Math.sin(a-u*13));
    put(new V3(-2.5+Math.cos(a)*rr,1.5+u*2.6,Math.sin(a)*rr),new V3(Math.cos(a)*2.6,.95,Math.sin(a)*2.6).normalize());}
  pot(.1);trunk(.1,.8,2.2);ell(.1,2.2,0,.85,.8,.85);ell(.1,3.1,0,.6,.55,.6);ell(.1,3.78,0,.38,.34,.38);
  pot(2.7);trunk(2.7,.8,3.2);ell(2.7,1.9,0,1.05,.4,1.05);ell(2.7,2.6,0,.8,.38,.8);ell(2.7,3.25,0,.55,.34,.55);
  lf.build(g);return g;
}

// ===== Pinus =====
function vgrad(g,lo,hi){var p=g.attributes.position,a=1e9,b=-1e9,i;for(i=0;i<p.count;i++){a=Math.min(a,p.getY(i));b=Math.max(b,p.getY(i));}
  var c=new Float32Array(p.count*3);for(i=0;i<p.count;i++){var t=(p.getY(i)-a)/Math.max(1e-3,b-a),v=lo+(hi-lo)*t;c[i*3]=v*(.9+.1*t);c[i*3+1]=v;c[i*3+2]=v*(1.1-.1*t);}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));}
function scallop(geo,h,k){
  var p=geo.attributes.position;
  for(var i=0;i<p.count;i++){if(p.getY(i)<-h/2+1e-3){var x=p.getX(i),z=p.getZ(i),f=1+k*Math.cos(Math.atan2(z,x)*12);p.setX(i,x*f);p.setZ(i,z*f);}}
  geo.computeVertexNormals();
}
function makePine(){
  var g=new THREE.Group();
  var tg=new THREE.CylinderGeometry(0.26,0.5,6.5,8);
  var tr=new THREE.Mesh(tg,toon('#7a4e32'));tr.position.y=3.1;g.add(tr);
  var to=new THREE.Mesh(tg,outMat);to.position.y=3.1;to.scale.set(1.12,1.01,1.12);g.add(to);
  var gs=['#134f43','#1a6148','#237650','#2f8d58','#43a561','#62bd6d','#8dd77c'];
  for(var i=0;i<7;i++){
    var r=2.15-i*0.28,h=2.0,cg=new THREE.ConeGeometry(r,h,24,1);scallop(cg,h,0.13);vgrad(cg,.62,1.18);
    var m=new THREE.Mesh(cg,toon(gs[i],{vertexColors:true}));m.position.y=1.3+i*0.95+h/2;m.rotation.y=i*0.5;g.add(m);
    var o=new THREE.Mesh(cg,outl(gs[i]));o.position.copy(m.position);o.rotation.y=m.rotation.y;o.scale.set(1.05,1.03,1.05);g.add(o);
  }
  return g;
}

// ===== Bunga =====
var pc=document.createElement('canvas');pc.width=64;pc.height=128;
var px=pc.getContext('2d'),pgr=px.createLinearGradient(0,128,0,0);
pgr.addColorStop(0,'#9a9a9a');pgr.addColorStop(.35,'#e6e6e6');pgr.addColorStop(1,'#ffffff');
px.fillStyle=pgr;px.beginPath();px.moveTo(32,126);px.bezierCurveTo(2,90,2,30,24,4);px.lineTo(32,14);px.lineTo(40,4);px.bezierCurveTo(62,30,62,90,32,126);px.fill();
px.strokeStyle='#cfcfcf';px.lineWidth=2;
for(var vi=-2;vi<=2;vi++){px.beginPath();px.moveTo(32,120);px.lineTo(32+vi*9,20);px.stroke();}
var petMat2=toon('#ffffff',{map:new THREE.CanvasTexture(pc),alphaTest:.4,side:THREE.DoubleSide});
function dk(c){return new THREE.Color(c).multiplyScalar(.78).getHex();}
function makeFlowers(){
  var g=new THREE.Group();rs(3);
  var petG=new THREE.PlaneGeometry(1,1,2,3);petG.translate(0,.5,0);
  var pp=petG.attributes.position;for(var i=0;i<pp.count;i++)pp.setZ(i,.32*pp.getY(i)*pp.getY(i));petG.computeVertexNormals();
  var st=new IB(cylG,barkMat),pt=new IB(petG,petMat2),bl=new IB(sphGeo,barkMat),bd=new IB(blade(.9,.09,.4,.3,6,false,'#3f8f4a','#7fcf6a','#3f8f4a'),bladeMat);
  var tc=['#e8465a','#f58aa5','#f6a93b','#b04ad8'],lc=['#8f6bd6','#a785ec','#6e4bbf'];
  for(var f=0;f<40;f++){
    var a=f*2.4,rr=.5+3.5*Math.sqrt(f/40),x=Math.cos(a)*rr,z=Math.sin(a)*rr,type=f%4,h=.9+R()*.5,base=new V3(x,0,z);
    var sd=new V3(R()-.5,0,R()-.5).normalize(),p1=base.clone().add(new V3(0,h*.5,0)).addScaledVector(sd,h*.12),top=p1.clone().add(new V3(0,h*.5,0)).addScaledVector(sd,h*.18);
    var d1=new V3().subVectors(p1,base),l1=d1.length(),d2=new V3().subVectors(top,p1),l2=d2.length();d1.normalize();d2.normalize();
    st.add(base,qTo(d1),new V3(.028,l1,.028),'#4c9e57');st.add(p1,qTo(d2),new V3(.024,l2,.024),'#4c9e57');
    var n=d2,k,rad;
    for(k=0;k<3;k++){var an=a+k*2.1+R(),dd=new V3(Math.cos(an)*.6,1,Math.sin(an)*.6).normalize();bd.add(new V3(x,.02,z),qBasis(dd),new V3(1,.6+.5*R(),1),'#ffffff');}
    if(type===0){
      for(k=0;k<13;k++){rad=perp(n).applyAxisAngle(n,k*.483);pt.add(top,qTo(rad.addScaledVector(n,.1).normalize()),new V3(.13,.38,.38),'#ffffff');}
      for(k=0;k<9;k++){rad=perp(n).applyAxisAngle(n,k*.698+.3);pt.add(top.clone().addScaledVector(n,.02),qTo(rad.addScaledVector(n,.45).normalize()),new V3(.12,.27,.27),'#fff1f5');}
      bl.add(top.clone().addScaledVector(n,.03),Q0,new V3(.1,.07,.1),'#d99a05');
      for(k=0;k<10;k++){rad=perp(n).applyAxisAngle(n,k*.628);bl.add(top.clone().addScaledVector(n,.08).addScaledVector(rad,.055),Q0,.018,'#f2c20c');}
    }else if(type===1){
      var tcol=tc[f%4];
      for(k=0;k<3;k++){rad=perp(n).applyAxisAngle(n,k*2.094);pt.add(top,qTo(rad.multiplyScalar(.5).addScaledVector(n,1).normalize()),new V3(.2,.58,.58),tcol);}
      for(k=0;k<3;k++){rad=perp(n).applyAxisAngle(n,k*2.094+1.047);pt.add(top,qTo(rad.multiplyScalar(.32).addScaledVector(n,1).normalize()),new V3(.18,.52,.52),dk(tcol));}
    }else if(type===2){
      for(k=0;k<18;k++){var t=k/17;rad=perp(n).applyAxisAngle(n,k*2.1);var pos=base.clone().add(p1.clone().sub(base).multiplyScalar(0)).addScaledVector(d2,0);
        pos=top.clone().addScaledVector(n,-.55+.55*t).addScaledVector(rad,.06*(1-t*.5));
        bl.add(pos,Q0,.045+.03*(1-t),lc[k%3]);pt.add(pos,qTo(rad.clone().addScaledVector(n,.6).normalize()),new V3(.06,.11,.11),'#cbb4f5');}
    }else{
      for(k=0;k<4;k++){rad=perp(n).applyAxisAngle(n,k*1.571);pt.add(top,qTo(rad.multiplyScalar(.9).addScaledVector(n,.6).normalize()),new V3(.34,.4,.4),k%2?'#e5322d':'#f04a3a');}
      bl.add(top.clone().addScaledVector(n,.03),Q0,new V3(.06,.05,.06),'#2a1a1a');
      for(k=0;k<14;k++){rad=perp(n).applyAxisAngle(n,k*.449);st.add(top.clone().addScaledVector(n,.03),qTo(rad.addScaledVector(n,1.2).normalize()),new V3(.006,.08,.006),'#222222');}
    }
  }
  st.build(g);bd.build(g);pt.build(g);bl.build(g);
  return g;
}

// ===== Batu =====
var rockMat=toon('#ffffff',{vertexColors:true});
function rockGeo(sd){
  var g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,v=new V3();
  for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var f=1+0.26*Math.sin(v.x*2.7+sd)*Math.cos(v.y*3.1+sd*1.3)*Math.sin(v.z*2.3+sd*.7);p.setXYZ(i,v.x*f,Math.max(v.y*f,-0.55),v.z*f);}
  g.computeVertexNormals();
  var cs=new Float32Array(p.count*3),a=new V3(),b=new V3(),c=new V3(),n=new V3(),cc=new THREE.Color(),hi=new THREE.Color('#c9d2ce');
  for(var f2=0;f2<p.count;f2+=3){
    a.fromBufferAttribute(p,f2);b.fromBufferAttribute(p,f2+1);c.fromBufferAttribute(p,f2+2);
    n.crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();
    var h=(a.y+b.y+c.y)/3;
    if(n.y>0.6)cc.set('#6fb35a');else cc.set('#8d9a96').lerp(hi,Math.min(1,Math.max(0,(h+0.6)/1.6)));
    for(var k=0;k<3;k++){cs[(f2+k)*3]=cc.r;cs[(f2+k)*3+1]=cc.g;cs[(f2+k)*3+2]=cc.b;}
  }
  g.setAttribute('color',new THREE.BufferAttribute(cs,3));return g;
}
function makeRocks(){
  var g=new THREE.Group(),rk=new THREE.MeshBasicMaterial({color:'#2f3a38',side:THREE.BackSide});
  [[-1.4,0.2,1.5,1.1,1.3,1],[1.7,0.9,1.0,0.8,1.1,2],[0.2,-2.1,0.6,0.45,0.6,3],[-2.9,-1.7,1.2,0.35,0.9,4],[2.7,-1.7,0.26,0.2,0.28,5],[3.1,-1.2,0.2,0.16,0.22,6],[-0.6,2.6,0.34,0.26,0.32,7],[-3.0,1.8,0.5,0.4,0.55,8]].forEach(function(r,i){
    var geo=rockGeo(r[5]*2.1),m=new THREE.Mesh(geo,rockMat);
    m.position.set(r[0],r[3]*0.5,r[1]);m.scale.set(r[2],r[3],r[4]);m.rotation.y=i*1.3;
    var o=new THREE.Mesh(geo,rk);o.scale.setScalar(1.05);m.add(o);g.add(m);
  });
  return g;
}

// ===== Pembantu & pohon apel =====
function qBasis(y){var x=new V3().crossVectors(Y,y);if(x.lengthSq()<1e-4)x.set(1,0,0);x.normalize();var z=new V3().crossVectors(x,y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
function qR(d,roll){return new THREE.Quaternion().setFromAxisAngle(d,roll).multiply(qTo(d));}
TREES.apel={seed:41,K:.86,grav:.02,rad:1.1,sy:.85,berries:1,fs:.17,fc:'#e63946',fe:31,starts:[{p:P0,dir:Y,len:3.0,r:.55,n:5,top:1}],
  C:[{from:2,count:9,len:2.3,n:4,ang:.8,up:.15},{from:1,count:3,len:1.5,n:3,ang:.7,up:.1},{from:1,count:2,len:.9,n:2,ang:.8,up:.05}]};

// ===== Pembantu detail =====
function qBN(y,n){var x=new V3().crossVectors(y,n).normalize();if(x.lengthSq()<1e-4)x.set(1,0,0);var z=new V3().crossVectors(x,y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
function blade(len,wd,bend,fold,N,teeth,c1,c2,c3){
  var pos=[],col=[],idx=[],a=new THREE.Color(c1),b=new THREE.Color(c2),e=new THREE.Color(c3),cc=new THREE.Color();
  for(var i=0;i<=N;i++){
    var t=i/N,w=wd*Math.pow(Math.sin(Math.PI*(0.12+0.88*t)),0.7)*(teeth&&i%2?0.8:1),zc=bend*t*t*len;
    pos.push(-w,t*len,zc+fold*w,0,t*len,zc,w,t*len,zc+fold*w);
    cc.copy(a).lerp(b,t);
    col.push(cc.r*.85+e.r*.15,cc.g*.85+e.g*.15,cc.b*.85+e.b*.15,cc.r,cc.g,cc.b,cc.r*.85+e.r*.15,cc.g*.85+e.g*.15,cc.b*.85+e.b*.15);
    if(i<N){var o=i*3;idx.push(o,o+1,o+3,o+1,o+4,o+3,o+1,o+2,o+4,o+2,o+5,o+4);}
  }
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
var bladeMat=toon('#ffffff',{vertexColors:true,side:THREE.DoubleSide});
var bladeG=blade(.55,.045,.5,0,4,false,'#3e8f4a','#9be07f','#3e8f4a');
var flatDisc=new THREE.CircleGeometry(1,10);flatDisc.rotateX(-Math.PI/2);
var cylG=new THREE.CylinderGeometry(.8,1,1,6);cylG.translate(0,.5,0);

// ===== Tumbang, bambu, pohon agung =====
TREES.fallen={seed:57,K:.9,grav:0,dens:.4,rad:.7,ls:.9,starts:[{p:new V3(-2.6,.3,0),dir:new V3(1,.03,.08).normalize(),len:6.4,r:.55,n:9}],
  C:[{from:2,count:7,len:2.2,n:4,ang:1.05,up:.85},{from:1,count:3,len:1.4,n:3,ang:.8,up:.2},{from:1,count:2,len:.9,n:2,ang:.8,up:.05}]};
TREES.agung={seed:63,K:.9,grav:.03,rad:1.8,dens:1.15,ls:1.5,sy:.7,pal:['#1b3f7a','#2a9aa8','#6ee6c0','#fff2a8'],
  starts:[{p:new V3(-.45,-.2,0),dir:new V3(.16,1,.1).normalize(),len:9.5,r:1.05,n:9,top:1},{p:new V3(.45,-.2,0),dir:new V3(-.16,1,-.1).normalize(),len:9,r:1.05,n:9,top:1}],
  C:[{from:3,count:6,len:6,n:5,ang:.9,up:.25},{from:1,count:3,len:3.2,n:3,ang:.7,up:.12},{from:1,count:2,len:1.8,n:2,ang:.8,up:.05}]};
function makeFallen(){
  var g=makeTree(TREES.fallen),st=new THREE.Mesh(new THREE.CylinderGeometry(.62,.78,1.3,9),toon('#7a5236')),so=new THREE.Mesh(st.geometry,outMat);
  st.position.set(-3.3,.45,0);g.add(st);so.position.copy(st.position);so.scale.set(1.1,1.02,1.1);g.add(so);
  for(var i=0;i<6;i++){var a=i*1.05,h=.7+.5*((i*7)%3)/3,sp=new THREE.Mesh(new THREE.ConeGeometry(.13,h,4),toon('#d2b27c'));
    sp.position.set(-3.3+Math.cos(a)*.38,1.0+h/2,Math.sin(a)*.38);sp.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);g.add(sp);}
  return g;
}
function makeBamboo(){
  var g=new THREE.Group(),ca=new THREE.Color(),cb=new THREE.Color(),cu=new IB(cylG,barkMat),co=new IB(cylG,outMat),nd=new IB(sphGeo,barkMat),
    lf=new IB(blade(1.1,.09,.4,0,4,false,'#3f8a3f','#a6d95c','#3f8a3f'),bladeMat),c,i,k;rs(77);
  for(c=0;c<48;c++){
    var a=c*2.4,rr=.15+2.7*Math.sqrt(c/48)+R()*.3,p=new V3(Math.cos(a)*rr,-.1,Math.sin(a)*rr),H=6+R()*5.5,N=Math.round(H/.8),r=.1+R()*.06,ln=H/N,
      lx=(R()-.5)*.16+Math.cos(a)*.05,lz=(R()-.5)*.16+Math.sin(a)*.05,d=new V3(lx,1,lz).normalize(),lo=['#5f8f3a','#6a9a3c','#7aa843'][c%3];
    for(i=0;i<N;i++){
      d.x+=lx*.4;d.z+=lz*.4;d.normalize();
      var q=qTo(d),nx=p.clone().addScaledVector(d,ln),cc=ca.set(lo).lerp(cb.set('#b7d663'),i/N*.8).getHex();
      cu.add(p,q,new V3(r,ln,r),cc);co.add(p,q,new V3(r*1.22+.01,ln*1.02,r*1.22+.01),'#ffffff');
      nd.add(nx,Q0,new V3(r*1.4,.05,r*1.4),'#d6e68a');
      if(i>=N*.55)for(k=0;k<5;k++){var b=R()*6.28,ld=new V3(Math.cos(b)*.8,.3+R()*.5,Math.sin(b)*.8).normalize();lf.add(nx,qBasis(ld),new V3(1,.7+R()*.6,1),['#ffffff','#e8f6c4','#d4ecaa'][k%3]);}
      p=nx;
    }
  }
  cu.build(g);co.build(g);nd.build(g);lf.build(g);return g;
}
function makeGiant(){
  var g=makeTree(TREES.agung),tp=tips.slice(),rt=new IB(cylG,barkMat),ro=new IB(cylG,outMat),orb=new IB(sphGeo,new THREE.MeshBasicMaterial({color:'#ffffff'})),hp=[],fl=[],i,k;
  for(i=0;i<8;i++){
    var a=i*.785+.3,ca=Math.cos(a),sa=Math.sin(a),pts=[[1,2.6],[2.2,1.4],[3.5,.45],[4.9,-.15]],pr=[.6,.45,.3,.16];
    for(k=0;k<3;k++){var A=new V3(ca*pts[k][0],pts[k][1],sa*pts[k][0]),B=new V3(ca*pts[k+1][0],pts[k+1][1],sa*pts[k+1][0]),d=B.clone().sub(A),ln=d.length(),q;d.normalize();q=qTo(d);
      rt.add(A,q,new V3(pr[k],ln,pr[k]),'#7a5236');ro.add(A,q,new V3(pr[k]*1.16+.02,ln*1.02,pr[k]*1.16+.02),'#ffffff');}
  }
  rt.build(g);ro.build(g);
  tp.forEach(function(t,j){if(j%3===0){var p=t.p.clone();p.y-=.7+.5*((j*7)%3);orb.add(p,Q0,.13+.05*((j*5)%3),j%2?'#bff7ff':'#ffe8a0');hp.push(p.x,p.y,p.z);}});
  orb.build(g);
  var hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));
  g.add(new THREE.Points(hg,new THREE.PointsMaterial({size:1.1,map:motes.material.map,color:'#a8f4ff',transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending})));
  var cm=toon('#9af2ff',{emissive:'#1a8fb0'}),rm=toon('#8d98a0'),rg=new THREE.OctahedronGeometry(.5),ig=new THREE.IcosahedronGeometry(1,0);
  for(i=0;i<9;i++){var m=new THREE.Mesh(i%2?rg:ig,i%2?cm:rm),sc=.55+.3*(i%3);
    if(i%2)m.scale.set(sc,sc*2.2,sc);else m.scale.set(sc*1.1,sc*.6,sc*1.1);
    g.add(m);fl.push({m:m,a:i*2.4,r:7+(i%3)*1.4,y:6+((i*5)%7)*1.2});}
  var gm=new THREE.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}),
    r1=new THREE.Mesh(new THREE.TorusGeometry(8.5,.06,6,90),gm),r2=new THREE.Mesh(new THREE.TorusGeometry(10.5,.04,6,90),gm);
  r1.rotation.x=1.35;r2.rotation.x=1.9;r2.rotation.y=.5;r1.position.y=r2.position.y=9;g.add(r1);g.add(r2);
  g.userData.tick=function(s){fl.forEach(function(f,i){var an=f.a+s*.12;f.m.position.set(Math.cos(an)*f.r,f.y+Math.sin(s*1.2+i)*.3,Math.sin(an)*f.r);f.m.rotation.y=s*.6;});r1.rotation.z=s*.1;r2.rotation.z=-s*.07;};
  return g;
}

// ===== Dahan patah & pohon agung v2 =====
var woodTx=ctex(256,256,function(c,w,h){
  c.fillStyle='#dfc08a';c.fillRect(0,0,w,h);var i,s=5;function rnd(){s=(s*16807)%2147483647;return s/2147483647;}
  for(i=0;i<20;i++){c.strokeStyle=i%2?'#c39a62':'#d3ad74';c.lineWidth=3+rnd()*2;c.beginPath();c.arc(w/2+(rnd()-.5)*10,h/2+(rnd()-.5)*10,124-i*6,0,6.3);c.stroke();}
  c.fillStyle='#8a5a35';c.beginPath();c.arc(w/2,h/2,7,0,6.3);c.fill();
  c.strokeStyle='#6a4428';c.lineWidth=2;for(i=0;i<9;i++){var a=rnd()*6.3,l=30+rnd()*80;c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2+Math.cos(a)*l,h/2+Math.sin(a)*l);c.stroke();}
  c.lineWidth=14;c.strokeStyle='#7a5233';c.beginPath();c.arc(w/2,h/2,125,0,6.3);c.stroke();
});
function bq(x,y){var z=new V3().crossVectors(x,y).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x.clone().normalize(),y.clone(),z));}
TREES.agung2={seed:71,K:.93,grav:.03,rad:2.2,dens:1.5,ls:1.05,sy:.7,pal:['#1b3f7a','#2a9aa8','#6ee6c0','#fff2a8'],
  starts:[{p:new V3(0,-.2,0),dir:Y,len:15,r:2.5,n:10,top:1}],
  C:[{from:4,count:10,len:9.5,n:5,ang:.95,up:.3},{from:1,count:4,len:5.2,n:3,ang:.75,up:.12},{from:1,count:2,len:2.8,n:2,ang:.8,up:.05}]};
function makeFallen2(){
  var g=new THREE.Group(),cu=new IB(cylG,barkMat),co=new IB(cylG,outMat),bg=new THREE.BoxGeometry(1,1,1);bg.translate(0,.5,0);
  var rd=new IB(bg,barkMat),wd=new IB(bg,barkMat),ms=new IB(sphGeo,barkMat),ca=new THREE.Color(),cb=new THREE.Color(),wc=['#e3c791','#d4b27a','#c9a266','#ead5a4'];rs(88);
  function brk(p,fd,r){
    var n=16,i;
    for(i=0;i<n;i++){
      var a=i/n*6.283+R()*.25,rad=perp(fd).applyAxisAngle(fd,a),L=.2+R()*R()*1.2,w=r*(.3+.35*R()),t=.05+.06*R(),
        dd=fd.clone().addScaledVector(rad,(R()-.45)*.55).normalize(),tg=new V3().crossVectors(rad,fd).normalize(),
        q=new THREE.Quaternion().setFromAxisAngle(rad,(R()-.5)*.5).multiply(bq(tg,dd)),pos=p.clone().addScaledVector(rad,r*(.62+.3*R()));
      wd.add(pos,q,new V3(w,L,t),wc[i%4]);
      rd.add(pos.clone().addScaledVector(rad,t*.9+.02),q,new V3(w*1.04,L*.92,.05),'#5b3d2b');
    }
    for(i=0;i<12;i++){var a2=R()*6.28,rad2=perp(fd).applyAxisAngle(fd,a2),f2=fd.clone().addScaledVector(rad2,(R()-.5)*.7).normalize();
      wd.add(p.clone().addScaledVector(rad2,r*.5*R()),bq(perp(f2),f2),new V3(.03+.03*R(),.2+.5*R(),.025),wc[(i+1)%4]);}
    var cap=new THREE.Mesh(new THREE.CircleGeometry(r*.78,28),toon('#ffffff',{map:woodTx}));
    cap.position.copy(p);cap.quaternion.setFromUnitVectors(new V3(0,0,1),fd);g.add(cap);
    for(i=0;i<9;i++){var an=R()*6.28;wd.add(new V3(p.x+fd.x*.6+Math.cos(an)*1.1*(1+R()),.02,p.z+Math.sin(an)*1.2*(1+R())),new THREE.Quaternion().setFromAxisAngle(Y,R()*6),new V3(.1+.12*R(),.03,.07),wc[i%4]);}
  }
  function limb(p0,dir,len,r0,r1,N,bend,bs,be){
    var d=dir.clone().normalize(),p=p0.clone(),i,ln=len/N,pts=[],rr0=[];
    for(i=0;i<=N;i++){var r=(r0+(r1-r0)*i/N)*(1+.08*Math.sin(i*2.3)+.05*(R()-.5));pts.push(p.clone());rr0.push(r);p=p.clone().addScaledVector(d,ln);d.applyAxisAngle(Y,bend/N+(R()-.5)*.05);}
    pts.forEach(function(P,j){P.y=rr0[j]*.92;});
    for(i=0;i<N;i++){
      var A=pts[i],B=pts[i+1],dd=B.clone().sub(A),sl=dd.length(),q,rr=rr0[i],k;dd.normalize();q=qTo(dd);
      ca.set('#6a4530').lerp(cb.set('#94693f'),R());cu.add(A,q,new V3(rr,sl,rr),ca.getHex());co.add(A,q,new V3(rr*1.14+.01,sl*1.02,rr*1.14+.01),'#ffffff');
      for(k=0;k<4;k++){var rad=perp(dd).applyAxisAngle(dd,k*1.57+R()*.8);rd.add(A.clone().addScaledVector(rad,rr*.97),q,new V3(rr*.2,sl*1.04,rr*.12),'#4a2f22');}
      if(R()<.5)ms.add(A.clone().add(new V3(R()*.4,rr*.95,0)),Q0,new V3(.25+.3*R(),.07,.2+.2*R()),R()<.5?'#5fa84e':'#7fbf5a');
      if(i%4===2)ms.add(A.clone().add(new V3(0,rr*.1,rr*1.02)),Q0,new V3(.18,.05,.14),'#ece2c8');
    }
    if(bs)brk(pts[0],dir.clone().normalize().negate(),rr0[0]);
    if(be)brk(pts[N],d.clone(),rr0[N]);
    return pts;
  }
  var main=limb(new V3(-3.4,0,0),new V3(1,0,.04),7.5,.62,.26,12,.35,1,0);
  limb(main[4].clone(),new V3(.7,0,-.7),3.4,.3,.14,6,-.3,0,1);
  [cu,co,rd,wd,ms].forEach(function(b){b.build(g);});
  return g;
}
function makeIsland(g){
  var tx=ctex(1024,1024,function(c,w,h){
    var r=c.createRadialGradient(w/2,h/2,40,w/2,h/2,w/2);r.addColorStop(0,'#8fd873');r.addColorStop(.7,'#6cbb68');r.addColorStop(1,'#3f8f58');c.fillStyle=r;c.fillRect(0,0,w,h);
    var s=11,i,cs=['#a4e07c','#55a85e','#c4ee92','#3f8f58','#7fcf6e'];function rnd(){s=(s*16807)%2147483647;return s/2147483647;}
    for(i=0;i<900;i++){c.globalAlpha=.14+.16*rnd();c.fillStyle=cs[i%5];c.beginPath();c.ellipse(rnd()*w,rnd()*h,14+rnd()*50,8+rnd()*24,rnd()*3,0,6.3);c.fill();}
    c.globalAlpha=1;for(i=0;i<260;i++){var x=rnd()*w,y=rnd()*h;c.strokeStyle=cs[i%5];c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.5)*10,y-6-rnd()*9);c.stroke();}
    for(i=0;i<90;i++){c.fillStyle=i%3?'#fff4c8':(i%2?'#ffd9e6':'#bfefff');c.beginPath();c.arc(rnd()*w,rnd()*h,2+rnd()*2.4,0,6.3);c.fill();}
  });
  var top=new THREE.Mesh(new THREE.CylinderGeometry(16,16.4,.8,72),[toon('#5f9f55'),toon('#ffffff',{map:tx}),toon('#5f9f55')]);top.position.y=-.4;g.add(top);
  var rg=new THREE.CylinderGeometry(16.4,3,13,28,5,true),p=rg.attributes.position,v=new V3(),i;
  for(i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var f=1+.16*Math.sin(v.x*.7+v.y)*Math.cos(v.z*.6)+.07*Math.sin(v.y*2.1+v.x);p.setXYZ(i,v.x*f,v.y+.8*Math.sin(v.x*.9)*Math.cos(v.z*.8),v.z*f);}
  rg.computeVertexNormals();vgrad(rg,.55,1.05);
  var rock=new THREE.Mesh(rg,toon('#8a7c70',{vertexColors:true,side:THREE.DoubleSide})),rko=new THREE.Mesh(rg,outMat);rock.position.y=-7.3;rko.position.copy(rock.position);rko.scale.set(1.012,1.005,1.012);g.add(rock);g.add(rko);
  var hr=new IB(cylG,barkMat),cr=new IB(new THREE.OctahedronGeometry(.5),toon('#ffffff',{emissive:'#0f6f90'}));
  for(i=0;i<26;i++){var an=i*2.4,t=.35+.6*((i*7)%10)/10,rr=(3+13.4*t)*.97,L=2.5+((i*5)%6),d=new V3(Math.cos(an)*.2,-1,Math.sin(an)*.2).normalize();
    hr.add(new V3(Math.cos(an)*rr,-13.8+t*13,Math.sin(an)*rr),qTo(d),new V3(.16,L,.16),'#6a4a32');}
  for(i=0;i<14;i++){var a3=i*.449+.2,r3=12.5+((i*5)%4),x3=Math.cos(a3)*r3,z3=Math.sin(a3)*r3;
    for(var k=0;k<3;k++){var s3=.6+.7*((i+k*3)%4)/4;cr.add(new V3(x3+k*.5-.5,.4+s3*.9,z3+(k%2)*.5),qTo(new V3((k-1)*.3,1,(i%3-1)*.25).normalize()),new V3(s3*.7,s3*2.6,s3*.7),['#8ff0ff','#6fd8ff','#b9f6ff'][k]);}}
  hr.build(g);cr.build(g);
}
function makeGiant2(){
  var g=makeTree(TREES.agung2),tp=tips.slice(),rt=new IB(cylG,barkMat),ro=new IB(cylG,outMat),gv=new IB(cylG,new THREE.MeshBasicMaterial({color:'#ffffff'})),
    orb=new IB(sphGeo,new THREE.MeshBasicMaterial({color:'#ffffff'})),ms=new IB(cylG,barkMat),mc=new IB(sphGeo,new THREE.MeshBasicMaterial({color:'#ffffff'})),hp=[],fl=[],i,k,Dn=new V3(0,-1,0);
  makeIsland(g);
  var pts=[[1.5,4.5],[3,2.8],[5,1.3],[7.2,.4],[9.4,-.1]],pr=[1.1,.85,.58,.34,.16];
  for(i=0;i<12;i++){
    var a=i*.5236+Math.sin(i*2.1)*.12,sf=.8+.35*((i*7)%5)/5,ca=Math.cos(a),sa=Math.sin(a),hy=.8+.2*sf;
    for(k=0;k<4;k++){
      var A=new V3(ca*pts[k][0]*sf,pts[k][1]*hy,sa*pts[k][0]*sf),B=new V3(ca*pts[k+1][0]*sf,pts[k+1][1]*hy,sa*pts[k+1][0]*sf),d=B.clone().sub(A),ln=d.length(),q;d.normalize();q=qTo(d);
      rt.add(A,q,new V3(pr[k],ln,pr[k]),'#7a5236');ro.add(A,q,new V3(pr[k]*1.14+.02,ln*1.02,pr[k]*1.14+.02),'#ffffff');
      if(i%2===0)gv.add(A.clone().add(new V3(0,pr[k]*.92,0)),q,new V3(.06,ln,.06),'#7ff3ff');
    }
  }
  tp.forEach(function(t,j){
    if(j%2===0){var L=2+((j*7)%5)*.9,e=t.p.clone();rt.add(t.p,qTo(Dn),new V3(.035,L,.035),'#3d6b4a');e.y-=L;orb.add(e,Q0,.12+.05*((j*3)%3),j%4?'#bff7ff':'#ffe8a0');hp.push(e.x,e.y,e.z);}
  });
  for(i=0;i<26;i++){var an=i*2.4,rr=3.5+((i*13)%9)*.9,x=Math.cos(an)*rr,z=Math.sin(an)*rr,h=.25+.3*((i*5)%4)/4,w=.2*(1+(i%3)*.3);
    ms.add(new V3(x,0,z),Q0,new V3(.05,h,.05),'#e8e0cc');mc.add(new V3(x,h,z),Q0,new V3(w,.12,w),['#7ff3ff','#ff9be0','#ffe08a'][i%3]);}
  [rt,ro,gv,orb,ms,mc].forEach(function(b){b.build(g);});
  var hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));
  g.add(new THREE.Points(hg,new THREE.PointsMaterial({size:2.4,map:motes.material.map,color:'#a8f4ff',transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending})));
  var cm=toon('#9af2ff',{emissive:'#1a8fb0'}),rkm=toon('#8d98a0'),grm=toon('#6cbb68'),og=new THREE.OctahedronGeometry(.5),cg2=new THREE.ConeGeometry(1.6,2.6,7),tg2=new THREE.CylinderGeometry(1.6,1.6,.35,10);
  for(i=0;i<10;i++){var m=new THREE.Group();
    if(i%2){var c1=new THREE.Mesh(og,cm);c1.scale.set(1.1,3.2,1.1);m.add(c1);}
    else{var t1=new THREE.Mesh(tg2,grm),t2=new THREE.Mesh(cg2,rkm),t3=new THREE.Mesh(og,cm);t2.rotation.x=Math.PI;t2.position.y=-1.5;t3.scale.set(.5,1.6,.5);t3.position.y=.9;m.add(t1);m.add(t2);m.add(t3);}
    m.scale.setScalar(.8+.25*(i%3));g.add(m);fl.push({m:m,a:i*2.4,r:21+(i%4)*2.5,y:8+((i*5)%9)*1.8});}
  var gm=new THREE.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}),
    r1=new THREE.Mesh(new THREE.TorusGeometry(19,.08,6,120),gm),r2=new THREE.Mesh(new THREE.TorusGeometry(24,.06,6,120),gm);
  r1.rotation.x=1.35;r2.rotation.x=1.9;r2.rotation.y=.5;r1.position.y=r2.position.y=13;g.add(r1);g.add(r2);
  g.userData.tick=function(s){fl.forEach(function(f,j){var an=f.a+s*.1;f.m.position.set(Math.cos(an)*f.r,f.y+Math.sin(s*1.2+j)*.4,Math.sin(an)*f.r);f.m.rotation.y=s*.5;});r1.rotation.z=s*.08;r2.rotation.z=-s*.06;};
  return g;
}

// ===== Koleksi tambahan dari referensi =====
function halo(g,hp,col,sz){if(!hp.length)return;var h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));g.add(new THREE.Points(h,new THREE.PointsMaterial({size:sz,map:motes.material.map,color:col,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending})));}
function mk(seed,pal,lean,o){var t={seed:seed,K:.87,grav:.03,rad:1.15,dens:1.2,pal:pal,starts:[{p:P0,dir:new V3(lean,1,.05).normalize(),len:4.4,r:.5,n:6,top:1}],C:[{from:2,count:10,len:2.7,n:4,ang:.8,up:.25},{from:1,count:3,len:1.6,n:3,ang:.7,up:.1},{from:1,count:2,len:.95,n:2,ang:.8,up:.05}]};for(var k in o)t[k]=o[k];return t;}
TREES.ginkgo=mk(81,['#1d6a44','#3a9a4e','#80c85c','#cdeb84'],.08);
TREES.sakura=mk(83,['#14604a','#2b8a55','#6dba58','#c4e67a'],.35);
TREES.maple=mk(85,['#12563f','#277f4e','#5fae52','#b5df72'],.1);
TREES.kristal=mk(87,['#14604a','#2b8a55','#6dba58','#c4e67a'],.3);
TREES.wisteria=mk(89,['#1d6a44','#3a9a4e','#80c85c','#cdeb84'],.28,{grav:-.08,hang:.9,sy:1.7,rad:.8,C:[{from:3,count:8,len:2.6,n:4,ang:.6,up:.45},{from:1,count:3,len:2,n:3,ang:.6,up:-.05},{from:1,count:2,len:1.5,n:3,ang:.5,up:-.2}]});
TREES.agung3={seed:93,K:.9,grav:.02,rad:2.1,dens:1.4,ls:1.05,sy:.5,pal:['#5a2fa0','#8a55d0','#c08ff0','#f5dcff'],
  starts:[{p:new V3(-.7,-.2,0),dir:new V3(.2,1,.15).normalize(),len:7.5,r:1.5,n:7,top:1},{p:new V3(.7,-.2,0),dir:new V3(-.2,1,-.1).normalize(),len:7,r:1.4,n:7,top:1}],
  C:[{from:3,count:6,len:7.5,n:5,ang:1.1,up:.12},{from:1,count:3,len:4,n:3,ang:.8,up:.08},{from:1,count:2,len:2.2,n:2,ang:.8,up:.04}]};
function makeTreeX(k,f){var g=makeTree(TREES[k]);if(f)f(g,tips.slice());return g;}
function cry(g,x,z,n,sc,pc){var cr=new IB(new THREE.OctahedronGeometry(.5),toon('#ffffff',{emissive:'#1b78b8'})),i,cc=pc||['#8fd8ff','#6fb8ff','#c4ecff'];
  for(i=0;i<n;i++){var s=sc*(.5+.5*((i*7)%5)/5),a=i*2.4;cr.add(new V3(x+Math.cos(a)*.25*sc,1.1*s,z+Math.sin(a)*.25*sc),qTo(new V3(Math.cos(a)*.45,1,Math.sin(a)*.45).normalize()),new V3(s*.55,s*2.2,s*.55),cc[i%3]);}cr.build(g);}
function decKristal(g,tp){var pe=new IB(new THREE.OctahedronGeometry(.5),toon('#ffffff',{emissive:'#1b78b8'})),cd=new IB(cylG,barkMat);
}
function decWist(g,tp){var sp=new IB(sphGeo,toon('#ffffff'));
  tp.forEach(function(t,j){if(j%2===0){var n=6+j%4;for(var i=0;i<n;i++){var s=.1*(1-i/(n+2));sp.add(new V3(t.p.x+Math.sin(i+j)*.04,t.p.y-.2-i*.17,t.p.z),Q0,new V3(s,.09,s),i%2?'#c9a2f6':'#e8d0ff');}}});sp.build(g);}
function makeMushTree(){
  var g=new THREE.Group(),st=new IB(cylG,barkMat),so=new IB(cylG,outMat),cp=new IB(sphGeo,toon('#ffffff',{emissive:'#1450c8'})),sp=new IB(sphGeo,new THREE.MeshBasicMaterial({color:'#fff'})),hp=[],i;rs(91);
  [[0,0,.75,6.4,.12,.05,2.9],[-1.3,.3,.45,3.8,-.3,.1,1.7],[1.4,-.3,.45,4.6,.28,-.08,2.2],[-.4,1.5,.3,2.4,-.1,.25,1.2]].forEach(function(T){
    var p=new V3(T[0],-.1,T[1]),d=new V3(T[4],1,T[5]).normalize(),N=6,ln=T[3]/N,r=T[2],i;
    for(i=0;i<N;i++){var nx=p.clone().addScaledVector(d,ln),q=qTo(d);st.add(p,q,new V3(r,ln,r),i%2?'#5f6f93':'#76839f');so.add(p,q,new V3(r*1.14+.01,ln*1.02,r*1.14+.01),'#ffffff');p=nx;r*=.93;d.x+=T[4]*.18;d.z+=T[5]*.18;d.normalize();}
    var c=T[6];cp.add(p.clone().add(new V3(0,c*.08,0)),Q0,new V3(c,c*.32,c),'#3f8cff');
    for(i=0;i<16;i++){var a=i*2.4,rr=c*(.15+.7*((i*7)%10)/10),yy=p.y+c*.08+c*.32*Math.sqrt(Math.max(0,1-rr*rr/(c*c)))+.02;sp.add(new V3(p.x+Math.cos(a)*rr,yy,p.z+Math.sin(a)*rr),Q0,.05+.03*(i%3),'#b8f2ff');}
    hp.push(p.x,p.y+c*.3,p.z);
  });
  for(i=0;i<9;i++){var a=i*2.4,rr=1.6+((i*7)%5)*.5,x=Math.cos(a)*rr,z=Math.sin(a)*rr,h=.3+.15*(i%3);st.add(new V3(x,0,z),Q0,new V3(.04,h,.04),'#9fb0d8');cp.add(new V3(x,h,z),Q0,new V3(.17,.07,.17),'#5aa8ff');hp.push(x,h+.1,z);}
  [st,so,cp,sp].forEach(function(b){b.build(g);});halo(g,hp,'#6fb4ff',3.2);tufts(g,[[-2.5,1.6],[2.4,1.8],[.4,-2.2],[-1.8,-1.6]]);return g;
}
function blk(g,geo,x,y,z,sx,sy,sz,rz,ry){var m=new THREE.Mesh(geo,rockMat2),o=new THREE.Mesh(geo,rkOut);o.scale.setScalar(1.05);m.add(o);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(0,ry||0,rz||0);g.add(m);return m;}
function ringRocks(g,a0,a1,n,Rr,cy,th,o){for(var i=0;i<=n;i++){var a=a0+(a1-a0)*i/n;blk(g,rock(i*2.3+5,o),Math.cos(a)*Rr,cy+Math.sin(a)*Rr,0,Rr*(a1-a0)/n*.62,th,th*1.2*(.9+.2*((i*5)%3)),a+1.5708,0);}}
function makeArch(kind){
  var g=new THREE.Group(),o={c1:'#6f7280',c2:'#b9bcc8',rough:.1,band:9,smooth:.4,sub:2,moss:.8},i,cy=kind?1.55:0,Rr=kind?1.45:1.6,lf=new IB(lg,leafMat);
  if(kind)ringRocks(g,.6,5.6,12,1.45,1.55,.36,o);else ringRocks(g,0,Math.PI,9,1.6,0,.42,o);
  for(i=0;i<34;i++){var a=(kind?.6:0)+(kind?5:3.14)*i/33;lf.add(new V3(Math.cos(a)*(Rr+.3),cy+Math.sin(a)*(Rr+.3),.2*Math.sin(i)),qBasis(new V3(Math.cos(a),Math.sin(a)*.6+.4,.3).normalize()),new V3(.2,.2,.2),['#4fb064','#6ac26e','#8fd57a'][i%3]);}
  lf.build(g);tufts(g,[[-2,.8],[2,.9],[0,1.6],[.2,-1.4]]);blk(g,rock(4,o),1.9,.1,.8,.35,.28,.3,0,1);blk(g,rock(8,o),-1.9,.1,.7,.28,.22,.26,0,2);return g;
}
function makeRockCrystal(){var g=new THREE.Group(),o={c1:'#6d7685',c2:'#b4bdcb',rough:.12,band:9,smooth:.5,moss:.3};
  blk(g,rock(2,o),-.5,.8,0,1.5,1.2,1.2,0,.5);blk(g,rock(6,o),1.1,.6,.2,1,.9,.9,0,1.2);cry(g,.3,.5,9,1.1);cry(g,1.9,-.2,4,.6);tufts(g,[[-2,.9],[2.3,.8],[0,1.6]]);return g;}
function makeRune(){var g=new THREE.Group(),o={c1:'#69727f',c2:'#b2bbc9',rough:.04,band:8,smooth:.5,moss:.7,sub:3},gl=new IB(sphGeo,new THREE.MeshBasicMaterial({color:'#fff'})),i;
  blk(g,rock(7,o),0,.9,0,1.5,1.7,1.3,0,0);
  for(i=0;i<48;i++){var t=i/47,rr=.62-.42*t,u=rr*Math.cos(t*9),w=.1+rr*Math.sin(t*9),zz=Math.sqrt(Math.max(0,1-u*u-w*w));gl.add(new V3(u*1.5,.9+w*1.7,zz*1.3*1.06),Q0,.06,'#7fe9ff');}
  gl.build(g);halo(g,[0,1.1,1.4],'#7fe9ff',2.4);blk(g,rock(12,o),1.9,.3,.6,.55,.4,.5,0,1);tufts(g,[[-2,1],[2.3,1.4],[0,1.9]]);return g;}
function makeColumns(){var g=new THREE.Group(),i,tp=toon('#6cae52');
  for(i=0;i<9;i++){var a=i*2.4,rr=.2+1.5*Math.sqrt(i/9),h=.9+((i*7)%6)*.38,r=.42+.12*((i*5)%3),geo=new THREE.CylinderGeometry(r*.96,r,h,6);vgrad(geo,.7,1.15);
    var m=new THREE.Mesh(geo,toon('#8d93a3',{vertexColors:true})),o=new THREE.Mesh(geo,rkOut);o.scale.set(1.07,1.02,1.07);m.add(o);m.position.set(Math.cos(a)*rr,h/2-.05,Math.sin(a)*rr);m.rotation.y=i;g.add(m);
    if(i%2===0){var c=new THREE.Mesh(new THREE.CylinderGeometry(r*.9,r*.95,.08,6),tp);c.position.set(m.position.x,h-.02,m.position.z);c.rotation.y=i;g.add(c);}}
  tufts(g,[[-2,1.5],[1.8,1.6],[0,-2.2],[2.4,-.8]]);return g;}
function makeOrange(){var g=new THREE.Group(),a={c1:'#767c8c',c2:'#c0c5d2',rough:.1,band:8,smooth:.4,moss:.4},b={c1:'#b25a22',c2:'#f2a95c',rough:.08,band:14,smooth:.3};
  blk(g,rock(3,a),0,.8,0,1.8,1.3,1.5,0,.4);blk(g,rock(9,b),1.4,.35,.7,.95,.55,.8,0,.2);blk(g,rock(14,b),-.3,.3,1.4,.7,.45,.6,0,1);blk(g,rock(5,a),-1.8,.25,.6,.5,.35,.5,0,2);tufts(g,[[-2,1.4],[2.4,1.6],[1,-1.6]]);return g;}
var G4=['#14604a','#2b8a55','#6dba58','#c4e67a'];
function shc(seed,pal,fc,fs,fe){return {seed:seed,hz:.6,grav:.04,ls:.9,rad:.9,pal:pal,bushes:[[-2.3,.2,1.5],[.4,1.1,1.15],[2.4,-.7,.85]],fs:fc?fs:0,fc:fc,fe:fe};}
var SH2=[shc(101,G4,'#ffffff',.08,6),shc(103,G4,'#ff6fa8',.14,8),shc(105,G4,'#ffd23a',.11,5),shc(107,G4,'#8fc8ff',.1,6),shc(109,G4,'#d6203a',.13,8),shc(111,G4,'#f6f2b8',.16,5),shc(113,G4,'#a58af0',.16,5),
  shc(115,['#0f4f3a','#1f7a48','#4fa84e','#a8dc6c']),shc(117,['#3a5a14','#5f8a22','#93bf3c','#d2ec7a']),shc(119,['#17604f','#2a8a64','#5cb888','#b4e8c0']),shc(121,['#1d6a2c','#38a040','#78d060','#c8f090'])];
var SHN=['Bunga putih','Hibiscus','Bunga kuning','Bunga biru','Mawar','Hortensia krem','Hortensia ungu','Semak hijau tua','Semak zaitun','Semak hijau tosca','Semak hijau segar'];
function makeLav(){var g=new THREE.Group(),st=new IB(cylG,barkMat),fl=new IB(sphGeo,barkMat),lv=new IB(blade(.9,.07,.4,0,5,false,'#2f8a4a','#8fd36a','#2f8a4a'),bladeMat),i,j;rs(131);
  for(i=0;i<16;i++){var a=i*2.4,rr=.2+1.4*Math.sqrt(i/16),x=Math.cos(a)*rr,z=Math.sin(a)*rr,h=.9+((i*5)%4)*.28,lx=Math.cos(a)*.1,lz=Math.sin(a)*.1;
    st.add(new V3(x,0,z),qTo(new V3(lx,1,lz).normalize()),new V3(.025,h,.025),'#5aa04a');
    for(j=0;j<9;j++){var t=j/8,s=.09*(1-.5*t);fl.add(new V3(x+lx*(h+t*.6),h+t*.6,z+lz*(h+t*.6)),Q0,new V3(s,.08,s),j%2?'#9d7be6':'#b79af0');}
    for(j=0;j<5;j++){var b=i*1.3+j*1.26;lv.add(new V3(x*.9,0,z*.9),qBasis(new V3(Math.cos(b)*.9,.5,Math.sin(b)*.9).normalize()),new V3(1,.5+.5*R(),1),'#ffffff');}}
  [st,fl,lv].forEach(function(b){b.build(g);});return g;}
function glowPlant(kind){
  var g=new THREE.Group(),lv=new IB(blade(1.8,.2,.5,.3,8,false,'#1d4f9a','#4fb0e8','#1d4f9a'),bladeMat),st=new IB(cylG,barkMat),gl=new IB(sphGeo,new THREE.MeshBasicMaterial({color:'#fff'})),hp=[],i,k;
  for(i=0;i<14;i++){var a=i*2.4+.5;lv.add(new V3(Math.cos(a)*.1,0,Math.sin(a)*.1),qBasis(new V3(Math.cos(a)*(.7+.5*((i*3)%3)/3),.75,Math.sin(a)*.9).normalize()),new V3(1,.6+.5*((i*7)%4)/4,1),'#ffffff');}
  if(kind==='flower')[[-.3,.2,2.2],[.5,-.3,1.7]].forEach(function(f){var c=new V3(f[0],f[2],f[1]),b0=new V3(f[0]*.3,0,f[1]*.3);st.add(b0,qTo(c.clone().sub(b0).normalize()),new V3(.04,c.distanceTo(b0),.04),'#2f7a8a');
    for(k=0;k<7;k++){var an=k*.897;gl.add(c.clone().add(new V3(Math.cos(an)*.2,.12,Math.sin(an)*.2)),qTo(new V3(Math.cos(an)*.5,1,Math.sin(an)*.5).normalize()),new V3(.13,.34,.09),['#8fe3ff','#57c3ff'][k%2]);}hp.push(c.x,c.y+.2,c.z);});
  else{var p=new V3(0,0,0),d=new V3(.2,1,0).normalize();
    for(i=0;i<7;i++){var np=p.clone().addScaledVector(d,.4);st.add(p,qTo(d),new V3(.035,.4,.035),'#3f9a6a');p=np;d.x+=.18;d.normalize();if(i>=3){var bp=p.clone();bp.y-=.15;gl.add(bp,Q0,new V3(.1,.16,.1),'#9be8ff');hp.push(bp.x,bp.y,bp.z);}}}
  [lv,st,gl].forEach(function(b){b.build(g);});halo(g,hp,'#9fe8ff',1.5);return g;}
function makeBroad(){var g=new THREE.Group(),lv=new IB(blade(2.2,.6,.6,.5,8,false,'#2e8a3e','#9be05a','#2e8a3e'),bladeMat),i;
  for(i=0;i<9;i++){var a=i*2.4,k=i%3,h=.5+.7*k/3;lv.add(new V3(Math.cos(a)*.15,0,Math.sin(a)*.15),qBasis(new V3(Math.cos(a)*h,.9-.2*k,Math.sin(a)*h).normalize()),new V3(1,.7+.4*k/3,1),['#ffffff','#e8f6c0','#d6ee9a'][k]);}
  lv.build(g);tufts(g,[[-1.5,1.4],[1.6,1.2],[0,-1.7]]);return g;}
function makeFern(){var g=new THREE.Group(),lf=new IB(blade(.95,.13,.35,.25,4,false,'#2f8a3a','#a6e060','#2f8a3a'),bladeMat),i,j,fr=[['#ffffff','#e8f6c0'],['#d6ee9a','#ffffff']];
  for(i=0;i<9;i++){var a=i*2.399+.3,o=new V3(Math.cos(a),0,Math.sin(a)),sd=new V3(-o.z,0,o.x),L=2.3+.9*((i*5)%4)/3,H=2.2+.7*((i*3)%3)/2;
    for(j=0;j<13;j++){var t=.08+j/13*.92,p=o.clone().multiplyScalar(L*t).add(new V3(0,H*t-1.5*t*t*H*.75,0)),tg=o.clone().multiplyScalar(L).add(new V3(0,H-3*t*H*.75,0)).normalize(),sc=1.15*(1-t*.78)+.15;
      for(var k=-1;k<=1;k+=2){var d=tg.clone().multiplyScalar(.55).add(sd.clone().multiplyScalar(k)).add(new V3(0,.28,0)).normalize();
        lf.add(p,qBasis(d),new V3(sc,sc,sc),fr[i%2][j%2]);}}
  }
  lf.build(g);
  var fh=new IB(sphGeo,barkMat),r;for(j=0;j<14;j++){r=.5-j*.028;var an=j*.55;fh.add(new V3(-.9+Math.cos(an)*r*.8,1.4+Math.sin(an)*r*.8,.9),new THREE.Quaternion(),.06+.012*(14-j)/14*3,'#9bd85a');}
  fh.build(g);tufts(g,[[-1.7,1.5],[1.8,1.3],[0,-1.9]]);return g;}
function makeShroom(){var g=new THREE.Group(),st=new IB(cylG,barkMat),cp=new IB(sphGeo,toon('#ffffff',{emissive:'#a03aa8'})),lv=new IB(blade(1.5,.16,.5,.3,7,false,'#2f8a4a','#8fd36a','#2f8a4a'),bladeMat),hp=[],i;
  [[0,0,1.6,.9],[-.9,.4,.8,.5],[.9,.3,.9,.55],[.3,-.7,.5,.3]].forEach(function(m,j){st.add(new V3(m[0],0,m[1]),Q0,new V3(.2*m[3],m[2],.2*m[3]),'#e8d0f0');cp.add(new V3(m[0],m[2],m[1]),Q0,new V3(m[3],m[3]*.5,m[3]),['#f0a8ff','#e48cf5'][j%2]);hp.push(m[0],m[2]+.1,m[1]);});
  for(i=0;i<10;i++){var a=i*2.4;lv.add(new V3(Math.cos(a)*.3,0,Math.sin(a)*.3),qBasis(new V3(Math.cos(a)*.9,.55,Math.sin(a)*.9).normalize()),new V3(1,.6+.4*(i%3)/3,1),'#ffffff');}
  [st,cp,lv].forEach(function(b){b.build(g);});halo(g,hp,'#ff9bf0',2);tufts(g,[[-1.6,1.3],[1.7,1.2]]);return g;}
function rootsOf(g,n,sc,vein){var rt=new IB(cylG,barkMat),ro=new IB(cylG,outMat),gv=new IB(cylG,new THREE.MeshBasicMaterial({color:'#fff'})),pts=[[1.5,3.2],[3,1.9],[4.8,.9],[6.6,.3],[8.4,-.1]],pr=[.95,.72,.5,.3,.14],i,k;
  for(i=0;i<n;i++){var a=i*6.283/n+Math.sin(i*2.1)*.15,sf=(.8+.35*((i*7)%5)/5)*sc,ca=Math.cos(a),sa=Math.sin(a);
    for(k=0;k<4;k++){var A=new V3(ca*pts[k][0]*sf,pts[k][1],sa*pts[k][0]*sf),B=new V3(ca*pts[k+1][0]*sf,pts[k+1][1],sa*pts[k+1][0]*sf),d=B.clone().sub(A),ln=d.length(),q;d.normalize();q=qTo(d);
      rt.add(A,q,new V3(pr[k],ln,pr[k]),'#7a5236');ro.add(A,q,new V3(pr[k]*1.14+.02,ln*1.02,pr[k]*1.14+.02),'#ffffff');
      if(vein&&i%2===0)gv.add(A.clone().add(new V3(0,pr[k]*.9,0)),q,new V3(.05,ln,.05),'#7ff3ff');}}
  rt.build(g);ro.build(g);gv.build(g);}
function makeGiant3(){
  var g=makeTree(TREES.agung3),tp=tips.slice(),i,o={c1:'#8a8b99',c2:'#c9cad6',rough:.08,band:10,smooth:.3,sub:2,moss:.9},pc=['#c9b6ff','#a58cf5','#e6dcff'],hp=[];
  decWist(g,tp);rootsOf(g,9,1.15,1);
  var rope=new THREE.Mesh(new THREE.TorusGeometry(2.7,.17,8,48),toon('#e8d6a0')),th=1.45;rope.rotation.x=th;rope.position.y=3.4;g.add(rope);
  for(i=0;i<4;i++){var a=i*1.4+.5,tc=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,6),toon('#f3e9c8'));tc.rotation.x=Math.PI;tc.position.set(Math.cos(a)*2.7,2.7*Math.sin(a)*Math.cos(th)+3.1,2.7*Math.sin(a)*Math.sin(th));g.add(tc);}
  var bt=ctex(64,112,function(c,w,h){c.fillStyle='#6a3fb5';c.fillRect(0,0,w,h);c.strokeStyle='#e8c86a';c.lineWidth=4;c.strokeRect(3,3,w-6,h-6);c.fillStyle='#f3e9c8';c.beginPath();c.arc(w/2,h/2,12,0,6.3);c.fill();c.fillStyle='#6a3fb5';c.beginPath();c.arc(w/2,h/2,6,0,6.3);c.fill();});
  tp.filter(function(t){return t.p.y>3&&t.p.y<8;}).slice(0,6).forEach(function(t,j){var p=t.p;
    if(j%2===0){var lt=new THREE.Mesh(new THREE.BoxGeometry(.28,.4,.28),toon('#ffe2a0',{emissive:'#d98a1a'})),rf=new THREE.Mesh(new THREE.ConeGeometry(.26,.2,4),toon('#8a6a2a')),cd=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.5),toon('#5a4020'));
      lt.position.set(p.x,p.y-.9,p.z);rf.position.set(p.x,p.y-.6,p.z);rf.rotation.y=.78;cd.position.set(p.x,p.y-.35,p.z);g.add(lt);g.add(rf);g.add(cd);hp.push(p.x,p.y-.9,p.z);}
    else{var bn=new THREE.Mesh(new THREE.PlaneGeometry(.7,1.2),toon('#ffffff',{map:bt,side:THREE.DoubleSide}));bn.position.set(p.x,p.y-1,p.z);g.add(bn);}});
  halo(g,hp,'#ffd98a',1.6);
  function pil(x,z,h){var m=new THREE.Mesh(new THREE.BoxGeometry(.8,h,.8),toon('#9d9eab')),c=new THREE.Mesh(new THREE.BoxGeometry(1,.22,1),toon('#b3b4c0')),ol=new THREE.Mesh(m.geometry,rkOut);ol.scale.set(1.06,1.02,1.06);m.add(ol);m.position.set(x,h/2-.05,z);c.position.set(x,h+.05,z);g.add(m);g.add(c);}
  [[-7.5,-1.5,2.4],[-7.2,-3.6,1.6],[7.6,.8,1.8],[8,3,1.2]].forEach(function(p){pil(p[0],p[1],p[2]);});
  [[-5.5,2.6,.6,1.2],[6,-3,-2.2,1.1]].forEach(function(a){var ar=new THREE.Group();ringRocks(ar,0,Math.PI,9,1.6,0,.42,o);ar.position.set(a[0],0,a[1]);ar.rotation.y=a[2];ar.scale.setScalar(a[3]);g.add(ar);});
  for(i=0;i<4;i++){var sb=new THREE.Mesh(new THREE.BoxGeometry(3.2-.3*i,.24,1),toon('#a9a9b6')),so=new THREE.Mesh(sb.geometry,rkOut);so.scale.set(1.04,1.1,1.06);sb.add(so);sb.position.set(1,.12+.24*i,5.6-.9*i);g.add(sb);}
  [[-3.2,3.8,1],[3.6,4.2,.8],[-4.2,-3.6,.9],[4.4,-4.6,1.1],[-1.2,6.2,.6]].forEach(function(r,j){blk(g,rock(j*3+2,o),r[0],.5*r[2],r[1],r[2]*1.1,r[2]*.7,r[2],0,j);});
  tufts(g,[[-4,1],[4,1.5],[0,4.8],[-2,-4],[3,-2.6],[-6,0],[6,-1],[2.4,4.6]]);
  var ff=[];for(i=0;i<16;i++)ff.push(Math.cos(i*2.4)*(3+(i%5)*1.2),.6+((i*7)%6)*.6,Math.sin(i*2.4)*(3+(i%5)*1.2));halo(g,ff,'#8fe9ff',.6);
  return g;
}

// ===== Pohon kelapa (5 jenis) =====
var PALMS={
  tegak:{n:9,len:.75,lean:.03,r:.34,F:15,L:2.8,ll:1,nuts:6},
  miring:{n:9,len:.72,lean:.3,r:.3,F:14,L:2.7,ll:1,nuts:5},
  pendek:{n:5,len:.55,lean:.04,r:.5,F:17,L:3.0,ll:1.1,nuts:9},
  rumpun:{n:7,len:.7,lean:.1,r:.26,F:12,L:2.3,ll:.9,nuts:4,multi:1},
  royal:{n:11,len:.8,lean:0,r:.36,F:13,L:3.1,ll:1.05,nuts:0,grey:1,bulge:1,shaft:1},
  vee:{n:9,len:.75,lean:.03,r:.32,F:14,L:2.7,ll:1,nuts:5,vee:1}
};
function palmInto(B,o,ox,oz,lx,lz,hs,sd){
  rs(sd);var p=new V3(ox,-.1,oz),d=new V3(lx,1,lz).normalize(),r=o.r*hs,len=o.len*hs,i,k;
  for(i=0;i<o.n;i++){
    d.x+=lx*.05;d.z+=lz*.05;d.normalize();
    var nx=p.clone().addScaledVector(d,len),q=qTo(d),rb=o.bulge&&i>1&&i<5?1.12:1;
    var cc=o.grey?(i%2?'#b9b2a2':'#a8a190'):(i%2?'#a07a55':'#8a6644');
    B.tr.add(p,q,new V3(r*rb,len,r*rb),cc);B.to.add(p,q,new V3(r*rb*1.14+.01,len*1.02,r*rb*1.14+.01),'#ffffff');
    B.jt.add(nx,Q0,r*.86*rb,o.grey?'#8f897a':'#6e4f35');B.jo.add(nx,Q0,r*.86*rb*1.14+.01,'#ffffff');
    p=nx;r*=.95;
  }
  if(o.shaft){var sn=p.clone().addScaledVector(d,.8);B.tr.add(p,qTo(d),new V3(.27,.8,.27),'#78b24f');B.to.add(p,qTo(d),new V3(.31,.82,.31),'#ffffff');p=sn;}
  var crown=p.clone(),gcol=['#1c6a48','#2e9150','#63bb5a','#b0e06a'];
  for(var f=0;f<o.F;f++){
    var tier=f/o.F,a=f*2.399+sd,rad=new V3(Math.cos(a),0,Math.sin(a)),L=o.L*hs*(1-.15*tier),rise=.35+.9*Math.pow(tier,1.3),dr=.95-.55*tier,hz=.95-.45*tier,pts=[];
    for(k=0;k<=9;k++){var s2=k/9;pts.push(crown.clone().addScaledVector(rad,L*s2*hz).addScaledVector(Y,L*(rise*s2-dr*s2*s2)+.15));}
    for(k=0;k<9;k++){var dd=new V3().subVectors(pts[k+1],pts[k]),ln=dd.length();dd.normalize();B.mid.add(pts[k],qTo(dd),new V3(.05*(1-k/11),ln,.05*(1-k/11)),'#5f9440');}
    for(var t=.35;t<8.8;t+=.33){
      var k0=Math.floor(t),pos=pts[k0].clone().lerp(pts[k0+1],t-k0),tg=new V3().subVectors(pts[k0+1],pts[k0]).normalize();
      for(var sd2=-1;sd2<=1;sd2+=2){
        var sv=new V3().crossVectors(tg,Y).normalize().multiplyScalar(sd2),dir=sv.addScaledVector(tg,.55).addScaledVector(Y,-.3-.3*(1-tier)).normalize(),ll=(1.0-.6*t/9)*o.ll*hs;
        B.lf.add(pos,qBasis(dir),new V3(.2*hs,ll/1.5,.15),gcol[Math.min(3,Math.floor(t/2.4))]);
      }
    }
  }
  for(k=0;k<o.nuts;k++){var an=k*1.1+sd;B.nut.add(crown.clone().add(new V3(Math.cos(an)*.28,-.3-(k%2)*.12,Math.sin(an)*.28)),Q0,.19*hs,'#6a4a2a');}
}
function makePalm(kind){
  var o=PALMS[kind],B={tr:new IB(cylG,barkMat),to:new IB(cylG,outMat),jt:new IB(sphGeo,barkMat),jo:new IB(sphGeo,outMat),mid:new IB(cylG,barkMat),lf:new IB(lg,leafMat),nut:new IB(sphGeo,barkMat)},g=new THREE.Group();
  if(o.multi){[[-.9,.3,.18,0,.9],[.6,-.5,-.12,.1,1],[.2,.9,0,-.2,.8]].forEach(function(t,i){palmInto(B,o,t[0],t[1],t[2],t[3],t[4],17+i*5);});}
  else if(o.vee){[[-.12,0,-.4,0,1,17],[.12,0,.4,.05,.93,23]].forEach(function(t){palmInto(B,o,t[0],t[1],t[2],t[3],t[4],t[5]);});}
  else palmInto(B,o,0,0,o.lean,.04,1,17);
  for(var k in B)B[k].build(g);
  return g;
}

// ===== Pohon pisang =====
var bananaTex=(function(){
  var W=256,H=512,c=document.createElement('canvas'),x,i,y,g;c.width=W;c.height=H;x=c.getContext('2d');
  g=x.createLinearGradient(0,H,0,0);g.addColorStop(0,'#3f8a38');g.addColorStop(.55,'#55a042');g.addColorStop(1,'#7cbd4e');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.lineCap='round';
  for(y=H-6;y>14;y-=7){
    var dy=34+10*Math.sin(y*.05);
    x.strokeStyle='rgba(176,224,120,.42)';x.lineWidth=1.3;
    x.beginPath();x.moveTo(W/2,y);x.quadraticCurveTo(W/2-60,y-dy*.15,W/2-124,y-dy);x.stroke();
    x.beginPath();x.moveTo(W/2,y);x.quadraticCurveTo(W/2+60,y-dy*.15,W/2+124,y-dy);x.stroke();
    x.strokeStyle='rgba(20,70,25,.16)';x.lineWidth=1;
    x.beginPath();x.moveTo(W/2,y-3);x.quadraticCurveTo(W/2-60,y-dy*.15-3,W/2-124,y-dy-3);x.stroke();
    x.beginPath();x.moveTo(W/2,y-3);x.quadraticCurveTo(W/2+60,y-dy*.15-3,W/2+124,y-dy-3);x.stroke();
  }
  var mg=x.createLinearGradient(0,H,0,0);mg.addColorStop(0,'#e4ec9a');mg.addColorStop(1,'#b9dc7c');
  x.strokeStyle=mg;x.lineWidth=9;x.beginPath();x.moveTo(W/2,H);x.lineTo(W/2,10);x.stroke();
  x.strokeStyle='rgba(255,255,220,.55)';x.lineWidth=3;x.beginPath();x.moveTo(W/2-1,H);x.lineTo(W/2-1,16);x.stroke();
  var t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;
})();
var bananaMat=toon('#ffffff',{map:bananaTex,vertexColors:true,side:THREE.DoubleSide});bananaMat.userData.cv=7;addTR(bananaMat);
var stemMat=toon('#ffffff',{side:THREE.DoubleSide});
var fruitMat=toon('#ffffff',{vertexColors:true});
function bananaLeaf(sd,tear,droop,bend){
  var pos=[],col=[],uv=[],id2=[],N=14,b=[-1,-.78,-.58,-.4,-.24,-.1,-.03,.03,.1,.24,.4,.58,.78,1],wd=.21,m,i,c,base=0;
  rs(sd);
  function wf(t){return Math.pow(Math.max(0,Math.sin(Math.PI*(.03+.95*t))),.6)*Math.min(1,.15+t*5);}
  for(m=0;m<b.length-1;m++){
    var u0=b[m],u1=b[m+1],um=Math.abs((u0+u1)/2),rib=um<.05,
        te=rib?1:1-tear*(.25*um*um+.12*R()*(um>.3?1:0)),sh=rib?1:.96+.07*R();
    for(i=0;i<=N;i++){
      var t=i/N*te;
      for(c=0;c<2;c++){
        var u=c?u1:u0,w=wf(t);
        pos.push(u*wd*w,t,bend*t*t+droop*Math.pow(Math.abs(u),1.4)*w*.5+tear*.2*Math.abs(u)*t*t-(rib?.012:0));
        col.push(sh,sh,sh);uv.push((u+1)/2,t);
      }
      if(i<N){var a0=base+i*2;id2.push(a0,a0+1,a0+2,a0+1,a0+3,a0+2);}
    }
    base+=(N+1)*2;
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(id2);g.computeVertexNormals();return g;
}
var bananaLeaves=[bananaLeaf(3,0,.15,.35),bananaLeaf(7,.1,.35,.6),bananaLeaf(13,.22,.55,.8)];
var petG=new THREE.CylinderGeometry(.93,1,1,6);petG.translate(0,.5,0);
function bTube(B,pts,r0,c1,c2){
  var r=r0,i,d,len,ca=new THREE.Color(c1),cb=new THREE.Color(c2||c1),n=pts.length-1,cc;
  for(i=0;i<n;i++){
    d=new V3().subVectors(pts[i+1],pts[i]);len=d.length();d.normalize();
    cc=ca.clone().lerp(cb,i/Math.max(1,n-1));
    B.pt.add(pts[i],qTo(d),new V3(r,len*1.02,r),cc);
    r*=.93;B.pj.add(pts[i+1],Q0,new V3(r*1.04,r*1.04,r*1.04),cc);
  }
}
function bananaFruit(){
  var S=8,A=5,pos=[],col=[],idx=[],i,j,px=0,py=0,cc=new THREE.Color(),len=.36;
  for(i=0;i<=S;i++){
    var s=i/S,ph=-.35+2.1*s,T=[Math.cos(ph),Math.sin(ph)],Nn=[-Math.sin(ph),Math.cos(ph)];
    if(i>0){var ph0=-.35+2.1*(i-.5)/S;px+=Math.cos(ph0)*len/S;py+=Math.sin(ph0)*len/S;}
    var r=.05*Math.pow(Math.max(0,Math.sin(Math.PI*(.1+.82*s))),.6)+.006;
    if(i===S)r=.012;
    for(j=0;j<A;j++){
      var al=j/A*6.2832,rr=r*(1+.1*Math.cos(al*A)),n1=Math.cos(al)*rr,b1=Math.sin(al)*rr;
      pos.push(px+Nn[0]*n1,py+Nn[1]*n1,b1);
      if(s<.1)cc.set('#9db04a');else if(s>.97)cc.set('#4a3a22');else cc.set('#ffffff');
      col.push(cc.r,cc.g,cc.b);
    }
  }
  for(i=0;i<S;i++)for(j=0;j<A;j++){var a=i*A+j,b2=i*A+(j+1)%A,c2=(i+1)*A+j,d2=(i+1)*A+(j+1)%A;idx.push(a,c2,b2,b2,c2,d2);}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
var fruitG=bananaFruit();
var sheathG=new THREE.CylinderGeometry(.96,1,1,4,2,true,0,1.5);sheathG.translate(0,.5,0);
var BANANAS={
  tunggal:{seed:11,h:3.2,r:.3,leaves:11,L:3.4,t0:.2,t1:1.35,bunch:1,hands:6,sl:1.3,ba:.6,ripe:1,bud:1},
  rumpun:{seed:21,h:3.6,r:.26,leaves:11,L:3.4,t0:.2,t1:1.3,bunch:1,hands:6,sl:1.3,ba:2.2,ripe:1,bud:1,
    multi:[{x:0,z:0},{x:.55,z:.3,h:3.0,r:.24,leaves:9,L:3.1,lx:.05,bunch:0},{x:-.5,z:.35,h:2.5,r:.22,leaves:8,L:2.9,lx:-.05,bunch:0},{x:.15,z:-.5,h:1.7,r:.18,leaves:6,L:2.4,bunch:0},{x:-.6,z:-.3,h:.9,r:.13,leaves:3,L:1.7,bunch:0,spear:1}]},
  dua:{seed:31,h:3.6,r:.3,leaves:10,L:3.6,t0:.25,t1:1.4,bunch:1,hands:5,sl:1.2,ba:3.3,ripe:0,
    multi:[{x:-.32,z:0,lx:-.06},{x:.38,z:.05,h:3.1,r:.27,lx:.07,bunch:0,leaves:9}]},
  pendek:{seed:41,h:1.9,r:.4,leaves:9,L:2.7,t0:.35,t1:1.4,bunch:1,hands:7,sl:1.0,ba:1.0,ripe:1,bud:1},
  muda:{seed:51,h:1.1,r:.18,leaves:5,L:2.0,t0:.3,t1:1.2,bunch:0,spear:1}
};
function bananaInto(B,x,z,o,sd){
  rs(sd);
  var p=new V3(x,-.05,z),d=new V3(o.lx||0,1,o.lz||0).normalize(),n=7,ln=o.h/n,i,k,h,j,top,dd,q,nx,rr,ax=[p.clone()];
  for(i=0;i<n;i++){
    dd=d.clone();dd.x+=(R()-.5)*.03;dd.normalize();
    q=qTo(dd);nx=p.clone().addScaledVector(dd,ln);
    rr=o.r*(1-.32*i/n)*(i===0?1.1:1);
    B.st.add(p,q,new V3(rr*.96,ln*1.02,rr*.96),i<2?'#8a6b3e':(i<4?'#a99a62':'#a6b56a'));
    var pc=i<2?['#6b4d2e','#80603a','#97754a','#5c4126','#a8885a']:(i<4?['#a89560','#b9a76f','#9a8a55','#8f7a48']:['#9fb264','#aec36f','#92a85a','#b6c978']);
    for(j=0;j<9;j++){
      var ang=j*.698+i*.5+R()*.25,q2=q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y,ang)),rj=1.04+.05*R();
      B.sh.add(p.clone().addScaledVector(dd,-ln*(.1+.15*R())),q2,new V3(rr*rj,ln*(1.3+.4*R()),rr*rj),pc[(j+i)%pc.length]);
    }
    p=nx;ax.push(p.clone());d.x+=(o.lx||0)*.25;d.z+=(o.lz||0)*.25;d.normalize();
  }
  top=p.clone();
  function axAt(y){var f=(y+.05)/ln,ii=Math.max(0,Math.min(n-1,Math.floor(f))),fr=Math.min(1,Math.max(0,f-ii));return ax[ii].clone().lerp(ax[ii+1],fr);}
  var rtop=o.r*.72;
  B.pj.add(top.clone().add(new V3(0,-.04,0)),Q0,new V3(rtop*1.08,rtop*.85,rtop*1.08),'#a6b56a');
  for(k=0;k<o.leaves;k++){
    var u=k/Math.max(1,o.leaves-1),t=o.t0+(o.t1-o.t0)*u,a=k*2.4+R()*.4,ts=.06+.1*u,L=o.L*(.78+.28*u)*(.9+.2*R()),
        drop=.1+u*o.h*.42,y0=Math.max(.15,top.y-drop),fS=Math.min(1,(top.y-y0)/o.h),Rs=o.r*(.68+.32*fS),
        pl=L*(.3+.22*u)+(top.y-y0)*.7,r0=Math.max(.05,o.r*.26),np=11,sl=pl/np,seg,tj,dj,ez,
        pp=axAt(y0).add(new V3(Math.cos(a)*Rs*.62,0,Math.sin(a)*Rs*.62)),pts=[pp.clone()];
    for(seg=0;seg<np;seg++){
      ez=(seg+.5)/np;ez=ez*ez*(3-2*ez);
      tj=ts+(t-ts)*Math.pow(ez,1.2);dj=new V3(Math.sin(tj)*Math.cos(a),Math.cos(tj),Math.sin(tj)*Math.sin(a)).normalize();
      pp=pp.clone().addScaledVector(dj,sl);pts.push(pp.clone());
    }
    bTube(B,pts,r0,'#a9bc66','#6f9f46');
    var dB=new V3(Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)).normalize(),vi=u<.35?0:(u<.7?1:2);
    B.lf[vi].add(pp.clone().addScaledVector(dB,-L*.02),qBasis(dB),new V3(L,L,L),['#ffffff','#f3fbe9','#e8f4da'][k%3]);
  }
  if(o.spear){
    var sdv=new V3(.08,1,.03).normalize();
    B.st.add(top.clone().addScaledVector(Y,-.05),qTo(sdv),new V3(.075,o.L*.75,.075),'#a3d65e');
    B.st.add(top.clone().addScaledVector(Y,-.05),qTo(new V3(-.06,1,.04).normalize()),new V3(.05,o.L*.5,.05),'#8cc552');
  }
  if(o.bunch){
    var bx=Math.cos(o.ba),bz=Math.sin(o.ba),s2=top.clone().add(new V3(bx*.7,-o.sl+.1,bz*.7)),cp=top.clone().add(new V3(bx*.9,.5,bz*.9)),
        sp=[],ripeC=o.ripe?['#f3d44a','#e8c53a','#f6dc55']:['#7fb046','#8cbd4e','#74a63f'];
    function bez(tt){var m1=1-tt;return new V3(m1*m1*top.x+2*tt*m1*cp.x+tt*tt*s2.x,m1*m1*top.y+2*tt*m1*cp.y+tt*tt*s2.y,m1*m1*top.z+2*tt*m1*cp.z+tt*tt*s2.z);}
    for(j=0;j<=8;j++)sp.push(bez(j/8));
    bTube(B,sp,.055,'#7f9a4c','#6a8442');
    B.pj.add(top,Q0,new V3(.085,.07,.085),'#8a9a55');
    for(h=0;h<o.hands;h++){
      var tt=(h+.5)/o.hands,cn=bez(.4+.58*tt),ah=h*2.4+.5;
      for(k=0;k<10;k++){
        var row=k%2,idn=Math.floor(k/2),an=ah+(idn-2)*.33+row*.1,
            qf2=new THREE.Quaternion().setFromAxisAngle(Y,-an),
            bp=cn.clone().add(new V3(Math.cos(an)*.055,-.05*row-.02,Math.sin(an)*.055));
        B.fr.add(bp,qf2,new V3(1,1,1),ripeC[(k+h)%3]);
      }
    }
    if(o.bud){
      B.fr.add(s2.clone().add(new V3(0,-.2,0)),Q0,new V3(.14,.3,.14),'#7a2f63');
      B.fr.add(s2.clone().add(new V3(.03,-.17,.02)),new THREE.Quaternion().setFromAxisAngle(new V3(0,0,1),.25),new V3(.11,.27,.11),'#93407a');
      B.fr.add(s2.clone().add(new V3(0,-.46,0)),Q0,new V3(.05,.09,.05),'#4a1a3d');
    }
  }
}
function makeBanana(kind){
  var o=BANANAS[kind],B={st:new IB(cylG,stemMat),sh:new IB(sheathG,stemMat),pt:new IB(petG,stemMat),pj:new IB(sphGeo,stemMat),
    lf:[new IB(bananaLeaves[0],bananaMat),new IB(bananaLeaves[1],bananaMat),new IB(bananaLeaves[2],bananaMat)],fr:new IB(fruitG,fruitMat)},g=new THREE.Group();
  (o.multi||[{}]).forEach(function(s,i){bananaInto(B,s.x||0,s.z||0,Object.assign({},o,s),o.seed+i*7);});
  B.st.build(g);B.sh.build(g);B.pt.build(g);B.pj.build(g);B.lf.forEach(function(l){l.build(g);});B.fr.build(g);
  return g;
}

// ===== Agave berduri =====
function makeAgave(){
  var g=new THREE.Group(),ag=new IB(blade(1.7,.27,.5,.55,14,true,'#c9dcae','#3a9a4a','#7a4a3a'),bladeMat),st=new IB(cylG,barkMat),fl=new IB(sphGeo,toon('#ffffff'));
  [[-2.2,.2,1.5],[.6,1.3,1],[2.4,-.8,.7],[1.3,-2.1,.35],[-.8,-1.8,.3]].forEach(function(b,bi){
    var s=b[2];
    [[13,1.3],[11,.95],[9,.6],[7,.3],[5,.08]].forEach(function(ly,li){
      for(var k=0;k<ly[0];k++){
        var a=k*6.283/ly[0]+li*.45+bi,dr=new V3(Math.sin(ly[1])*Math.cos(a),Math.cos(ly[1]),Math.sin(ly[1])*Math.sin(a)).normalize();
        ag.add(new V3(b[0],.04+li*.05*s,b[1]),qBasis(dr),new V3(s*(1-li*.05),s*(1-li*.1),s),['#ffffff','#eefaf0','#dff1e6'][k%3]);
      }
    });
  });
  var bx=-2.2,bz=.2;st.add(new V3(bx,1.2,bz),Q0,new V3(.07,4.6,.07),'#8a7a4a');
  for(var k=0;k<9;k++){
    var a=k*2.4,h=3.2+k*.2,dr=new V3(Math.cos(a)*.8,.7,Math.sin(a)*.8).normalize();
    st.add(new V3(bx,h,bz),qTo(dr),new V3(.03,.7,.03),'#8a7a4a');
    for(var j=0;j<7;j++){var pp=new V3(bx,h,bz).addScaledVector(dr,.2+j*.08);fl.add(pp,Q0,.07-.004*j,j%2?'#f0c53a':'#e0a820');}
  }
  st.build(g);fl.build(g);ag.build(g);
  rs(5);var pb=new IB(sphGeo,toon('#ffffff'));for(var i=0;i<14;i++){var an=i*2.4,rr=.8+R()*3.3;pb.add(new V3(Math.cos(an)*rr,.05,Math.sin(an)*rr),Q0,new V3(.1+R()*.12,.06,.1+R()*.12),['#a9a18f','#8f8a7c','#c4b99f'][i%3]);}
  pb.build(g);
  return g;
}

// ===== 5 jenis batu =====
function nrm(g,mix){
  g.computeVertexNormals();var p=g.attributes.position,n=g.attributes.normal,acc={},i,key;
  function k(i){return Math.round(p.getX(i)*500)+','+Math.round(p.getY(i)*500)+','+Math.round(p.getZ(i)*500);}
  for(i=0;i<p.count;i++){key=k(i);var a=acc[key]||(acc[key]=new V3());a.x+=n.getX(i);a.y+=n.getY(i);a.z+=n.getZ(i);}
  var v=new V3();
  for(i=0;i<p.count;i++){var sm=acc[k(i)].clone().normalize();v.set(n.getX(i),n.getY(i),n.getZ(i));v.multiplyScalar(1-mix).addScaledVector(sm,mix).normalize();n.setXYZ(i,v.x,v.y,v.z);}
}
function fbm(x,y,z,s){return .5*Math.sin(x*1.7+s)*Math.sin(y*2.1+s*.7)*Math.sin(z*1.9+s*1.3)+.25*Math.sin(x*3.9+z*3.1+s)*Math.sin(y*4.3+s*2)+.12*Math.sin(x*8.1+y*7.3+z*9.7+s);}
var rockMat2=toon('#ffffff',{vertexColors:true});
function rock(sd,o){
  var g=new THREE.IcosahedronGeometry(1,o.sub||4),p=g.attributes.position,v=new V3(),pl=[],i;
  for(i=0;i<(o.cut||0);i++)pl.push([new V3(Math.sin(sd*3+i*2.1),Math.sin(sd+i*1.3)*.8,Math.cos(sd*2+i*1.7)).normalize(),.7+.15*Math.sin(i*5+sd)]);
  (o.flatPl||[]).forEach(function(q){pl.push(q);});
  for(i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).normalize();
    var cr=Math.pow(1-Math.abs(Math.sin(v.x*2.3+v.y*3.4+v.z*1.9+sd)),14),r=1+(o.rough||.15)*fbm(v.x,v.y,v.z,sd)*2-cr*.06;
    v.multiplyScalar(r);
    pl.forEach(function(q){var t=v.dot(q[0]);if(t>q[1])v.multiplyScalar(q[1]/t);});
    v.y=Math.max(v.y,-.5);p.setXYZ(i,v.x,v.y,v.z);
  }
  nrm(g,o.smooth||.5);
  var nr=g.attributes.normal,cs=new Float32Array(p.count*3),c1=new THREE.Color(o.c1),c2=new THREE.Color(o.c2),cc=new THREE.Color(),mo=new THREE.Color();
  for(i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    var f=fbm(v.x*1.3,v.y*1.3,v.z*1.3,sd+5),st=.5+.5*Math.sin(v.y*(o.band||9)+f*3);
    cc.copy(c1).lerp(c2,Math.min(1,Math.max(0,st*.6+.25+f*.4)));
    cc.multiplyScalar(1-Math.pow(1-Math.abs(Math.sin(v.x*2.3+v.y*3.4+v.z*1.9+sd)),14)*.5);
    if(o.moss){var mv=nr.getY(i)-.35+f*.5;if(mv>.15){mo.set(f>0?'#5fa84e':'#7fbf5a');cc.lerp(mo,Math.min(1,(mv-.15)*4)*o.moss);}}
    cs[i*3]=cc.r;cs[i*3+1]=cc.g;cs[i*3+2]=cc.b;
  }
  g.setAttribute('color',new THREE.BufferAttribute(cs,3));return g;
}
function addRock2(g,geo,x,z,sx,sy,sz,yb,i){
  var m=new THREE.Mesh(geo,rockMat2);m.position.set(x,(yb||0)+.5*sy-.02,z);m.scale.set(sx,sy,sz);m.rotation.y=i*1.3;
  var o=new THREE.Mesh(geo,rkOut);o.scale.setScalar(1.04);m.add(o);g.add(m);return m;
}
function tufts(g,list){
  var bl=new IB(bladeG,bladeMat);
  list.forEach(function(t,i){for(var k=0;k<7;k++){var a=k*2.4+i,d=new V3(Math.cos(a)*.35,1,Math.sin(a)*.35).normalize();
    bl.add(new V3(t[0]+Math.cos(a)*.05,0,t[1]+Math.sin(a)*.05),qR(d,k),new V3(1,.5+.4*((k*7+i)%5)/5,1),['#4aa85a','#6cc766','#8fdc78'][k%3]);}});
  bl.build(g);
}
var rkOut=new THREE.MeshBasicMaterial({color:'#2f3a38',side:THREE.BackSide});
function makeRockSet(kind){
  var g=new THREE.Group(),L=[],o,i;rs(51);
  if(kind==='lumut'){o={c1:'#6f7a74',c2:'#aab4ae',moss:.9,rough:.2,band:7,smooth:.6};L=[[-1.4,.3,1.6,1.25,1.45],[1.7,.8,1.05,.85,1.1],[.1,-2.1,.65,.5,.65],[-2.9,-1.4,.45,.35,.45],[2.9,-1.6,.3,.25,.3],[-.5,2.6,.4,.3,.4]];}
  else if(kind==='sudut'){o={c1:'#5f6b7a',c2:'#b2bdc8',cut:9,rough:.07,band:14,smooth:.15};L=[[-1.5,.3,1.5,1.2,1.4],[1.7,.8,1,.9,1],[.1,-2.1,.6,.5,.6],[-2.9,-1.4,.4,.35,.4],[2.9,-1.6,.3,.25,.3],[-.4,2.6,.35,.3,.35]];}
  else if(kind==='berlapis'){o={c1:'#b4824f',c2:'#e3bf8e',rough:.06,band:22,smooth:.2,flatPl:[[new V3(0,1,0),.5],[new V3(0,-1,0),.45]]};
    L=[[0,0,1.9,.75,1.6,0],[.15,.05,1.5,.65,1.25,.7],[-.1,0,1.1,.55,.95,1.32],[.1,-.05,.7,.45,.6,1.85],[2.4,.9,.8,.45,.7,0],[-2.3,1.2,.7,.4,.6,0],[1.6,-2,.55,.3,.5,0]];}
  else if(kind==='sungai'){
    o={c1:'#9aa39f',c2:'#d6cdb8',rough:.05,band:5,smooth:1,sub:3};
    var sd=new THREE.Mesh(new THREE.CylinderGeometry(3.9,3.9,.06,40),toon('#d9c9a0'));sd.position.y=.02;g.add(sd);
    for(i=0;i<18;i++){var s=1*Math.pow(.88,i)+.13,a=i*2.4,rr=.3+3.2*Math.sqrt(i/18);addRock2(g,rock(i*1.9+3,o),Math.cos(a)*rr,Math.sin(a)*rr,s,s*.5,s*1.1,0,i);}
  }else{
    o={c1:'#80908c',c2:'#c5cec9',rough:.08,band:6,smooth:.6};var by=0;
    [1.3,1,.75,.52,.34].forEach(function(w,j){var sy=w*.42;addRock2(g,rock(j*3+1,o),(R()-.5)*.12,(R()-.5)*.12,w,sy,w*.9,by,j);by+=.95*sy;});
    L=[[1.8,.6,.5,.3,.45],[-1.6,1.1,.4,.25,.35],[1.2,-1.5,.3,.2,.3]];
  }
  if(kind!=='sungai')L.forEach(function(r,j){addRock2(g,rock(j*2.3+1+(kind==='sudut'?4:0),o),r[0],r[1],r[2],r[3],r[4],r[5]||0,j);});
  var po={sub:2,rough:.2,c1:'#7d8985',c2:'#b9c3be'},tl=[];
  for(i=0;i<12;i++){var an=i*2.4+1,rd=1.6+R()*2.6,sz=.08+R()*.12;addRock2(g,rock(i+30,po),Math.cos(an)*rd,Math.sin(an)*rd,sz*1.3,sz,sz,0,i);}
  for(i=0;i<8;i++)tl.push([Math.cos(i*.8+.3)*(1.8+R()*1.8),Math.sin(i*.8+.3)*(1.8+R()*1.8)]);
  tufts(g,tl);
  return g;
}

// ===== Rumput halus =====
function makeGrass(){
  var g=new THREE.Group();rs(21);
  var bg=new THREE.PlaneGeometry(0.09,1,1,4);bg.translate(0,0.5,0);
  var bp=bg.attributes.position;for(var i=0;i<bp.count;i++){var y=bp.getY(i);bp.setX(i,bp.getX(i)*(1-0.85*y));bp.setZ(i,0.45*y*y);}
  vgrad(bg,.5,1.3);var bl=new IB(bg,toon('#ffffff',{side:THREE.DoubleSide,vertexColors:true})),gc=['#3e9f4f','#52b45a','#6cc766','#8fdc78','#a8e68a'];
  for(var c=0;c<520;c++){
    var a=R()*6.283,rr=4.7*Math.sqrt(R()),gx=Math.cos(a)*rr,gz=Math.sin(a)*rr,h=0.35+R()*0.6;
    for(var k=0;k<5;k++){
      var aa=R()*6.283,lean=0.12+R()*0.35,d=new V3(Math.cos(aa)*lean,1,Math.sin(aa)*lean).normalize();
      bl.add(new V3(gx+Math.cos(aa)*0.04,0.02,gz+Math.sin(aa)*0.04),qR(d,R()*6.28),new V3(1,h*(0.7+R()*0.5),1),gc[Math.floor(R()*5)]);
    }
  }
  bl.build(g);return g;
}

// ===== Tanaman kecil =====
function makeSmall(){
  var g=new THREE.Group();rs(33);
  var stemL=new THREE.LatheGeometry([[.17,0],[.12,.06],[.085,.25],[.08,.7],[.095,1]].map(function(q){return new THREE.Vector2(q[0],q[1]);}),10);
  var capL=new THREE.LatheGeometry([[.01,.3],[.2,.27],[.33,.18],[.41,.07],[.43,0]].map(function(q){return new THREE.Vector2(q[0],q[1]);}),14);
  var gill=new THREE.CircleGeometry(.42,12);gill.rotateX(Math.PI/2);
  var st=new IB(cylG,barkMat),bl=new IB(sphGeo,barkMat),lf=new IB(lg,leafMat),ms=new IB(stemL,petMat),mc=new IB(capL,petMat),mg=new IB(gill,petMat),
      sc=new IB(blade(.55,.24,.5,.6,8,false,'#a9d6b8','#d78aa3','#7fb89a'),bladeMat),dc=new IB(flatDisc,barkMat),sd2=new IB(blade(.4,.07,.3,.2,5,false,'#4f9f55','#9be07f','#4f9f55'),bladeMat);
  // pakis: tulang daun + anak daun berpasangan
  [[-2.4,.6,1],[.8,-2.2,.8],[2.2,1.6,.9]].forEach(function(f,fi){
    for(var k=0;k<13;k++){
      var a=k*2.399+fi,rad=new V3(Math.cos(a),0,Math.sin(a)),L=1.5*f[2],rise=.55+.35*(k%3),pts=[],c0=new V3(f[0],.03,f[1]);
      for(var q=0;q<=8;q++){var s2=q/8;pts.push(c0.clone().addScaledVector(rad,L*s2*.85).addScaledVector(Y,L*(rise*s2-.7*s2*s2)));}
      for(q=0;q<8;q++){var dd=new V3().subVectors(pts[q+1],pts[q]),ln=dd.length();dd.normalize();st.add(pts[q],qTo(dd),new V3(.014,ln,.014),'#5a9440');}
      for(var t=.4;t<8;t+=.5){
        var k0=Math.floor(t),pos=pts[k0].clone().lerp(pts[k0+1],t-k0),tg=new V3().subVectors(pts[k0+1],pts[k0]).normalize();
        for(var sg=-1;sg<=1;sg+=2){var dir=new V3().crossVectors(tg,Y).normalize().multiplyScalar(sg).addScaledVector(tg,.5).addScaledVector(Y,-.15).normalize();
          lf.add(pos,qBasis(dir),new V3(.07*f[2],.34*(1-.75*t/8)*f[2]/1.5*1.5,.1),['#3f9a4e','#58b45d','#78cc6a'][Math.floor(t)%3]);}
      }
    }
  });
  // jamur
  [[-1.6,-1.8,1,0],[-1.2,-2.2,.7,1],[-2,-2.3,.55,0],[-1,-1.5,.45,2],[-1.9,-1.4,.6,1],[2.8,-1.2,.9,0],[3.2,-.8,.55,2],[2.5,-.6,.5,1]].forEach(function(m,i){
    var s=m[2],hh=.55*s,col2=['#d94f4f','#b5793f','#e6b54a'][m[3]],pos=new V3(m[0],0,m[1]);
    ms.add(pos,Q0,new V3(s,hh,s),'#f1e6cf');
    mc.add(new V3(m[0],hh-.02,m[1]),Q0,new V3(s*.9,s*.9,s*.9),col2);
    mg.add(new V3(m[0],hh-.02,m[1]),Q0,s*.9,'#e8d7b8');
    bl.add(new V3(m[0],hh*.62,m[1]),Q0,new V3(.12*s,.02*s,.12*s),'#efe3cb');
    if(m[3]===0)for(var k=0;k<7;k++){var an=k*.9+i,rr=.1+.2*((k*3)%7)/7;bl.add(new V3(m[0]+Math.cos(an)*rr*s*.9,hh-.02+(.3-1.3*rr*rr)*s*.9+.012,m[1]+Math.sin(an)*rr*s*.9),Q0,new V3(.045*s,.012*s,.045*s),'#ffffff');}
  });
  // sukulen
  [[-.4,-.6,1],[1.5,-.5,.8],[-2.6,2.4,.9],[.2,2.6,.6]].forEach(function(m,bi){
    [[7,1.25,1],[8,.85,.9],[7,.5,.78],[5,.15,.6]].forEach(function(ly,li){
      for(var k=0;k<ly[0];k++){var a=k*6.283/ly[0]+li*.5+bi,d=new V3(Math.sin(ly[1])*Math.cos(a),Math.cos(ly[1]),Math.sin(ly[1])*Math.sin(a)).normalize();
        sc.add(new V3(m[0],.03+li*.05,m[1]),qBasis(d),new V3(m[2]*ly[2],m[2]*ly[2],m[2]),'#ffffff');}
    });
  });
  // semanggi
  for(var c=0;c<30;c++){
    var a2=c*2.4,rr=1.2+3*Math.sqrt(c/30),cx2=Math.cos(a2)*rr,cz2=Math.sin(a2)*rr;
    for(var k=0;k<3;k++){var ak=k*2.09+c;dc.add(new V3(cx2+Math.cos(ak)*.09,.04+.01*k,cz2+Math.sin(ak)*.09),new THREE.Quaternion().setFromAxisAngle(Y,ak),new V3(.11,1,.1),['#4fb064','#3f9a55','#63c274'][k]);}
    if(c%5===0){st.add(new V3(cx2,0,cz2),Q0,new V3(.012,.2,.012),'#6aae5a');bl.add(new V3(cx2,.21,cz2),Q0,.045,'#ffffff');}
  }
  // bibit
  [[0,1.4],[-.8,1.9],[.6,2.2],[-3,-.6],[3.1,-.3],[1.6,3]].forEach(function(m,i){
    var h=.28+.06*(i%3);st.add(new V3(m[0],0,m[1]),Q0,new V3(.02,h,.02),'#7bc35a');
    for(var sg=0;sg<2;sg++){var a=i+sg*3.14,d=new V3(Math.cos(a)*.9,.25,Math.sin(a)*.9).normalize();dc.add(new V3(m[0]+Math.cos(a)*.1,h,m[1]+Math.sin(a)*.1),new THREE.Quaternion().setFromAxisAngle(Y,a),new V3(.09,1,.06),'#9be86a');
      sd2.add(new V3(m[0],h+.02,m[1]),qBasis(new V3(Math.cos(a+1.57)*.8,.6,Math.sin(a+1.57)*.8).normalize()),new V3(1,1,1),'#ffffff');}
  });
  // daun gugur, ranting, kerikil
  for(var i=0;i<16;i++){var an=i*2.4,rd=.8+R()*3.6,d=new V3(Math.cos(i*1.9),.05,Math.sin(i*1.9)).normalize();lf.add(new V3(Math.cos(an)*rd,.03,Math.sin(an)*rd),qBasis(d),new V3(.28,.28,.28),['#b8863b','#a05a2c','#d2a64a'][i%3]);}
  for(i=0;i<5;i++){var an2=i*1.3+.5,rd2=1.5+R()*2.5,dd2=new V3(Math.cos(i*2.7),.05,Math.sin(i*2.7)).normalize();st.add(new V3(Math.cos(an2)*rd2,.02,Math.sin(an2)*rd2),qTo(dd2),new V3(.02,.6,.02),'#6b4a35');}
  for(i=0;i<10;i++){var an3=i*2.1,rd3=1+R()*3.4;bl.add(new V3(Math.cos(an3)*rd3,.03,Math.sin(an3)*rd3),Q0,new V3(.07+R()*.05,.04,.07+R()*.05),['#a9a18f','#8f8a7c','#c4b99f'][i%3]);}
  [st,bl,lf,ms,mc,mg,sc,dc,sd2].forEach(function(b){b.build(g);});
  return g;
}

// ===== Tanah, rumput =====
function ctex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
var gt=ctex(512,512,function(g,w,h){
  var r=g.createRadialGradient(w*.45,h*.4,20,w/2,h/2,w*.5);r.addColorStop(0,'#a9e07a');r.addColorStop(.6,'#7ac66c');r.addColorStop(1,'#4f9f5c');g.fillStyle=r;g.fillRect(0,0,w,h);
  var s=3;function rnd(){s=(s*16807)%2147483647;return s/2147483647;}
  var cs=['#97d874','#5fb264','#b9e88a','#4a9a5a','#d2ee9a'],i;
  for(i=0;i<260;i++){g.globalAlpha=.16+.14*rnd();g.fillStyle=cs[i%5];g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*34,5+rnd()*16,rnd()*3,0,6.3);g.fill();}
  g.globalAlpha=1;
  for(i=0;i<90;i++){var x=rnd()*w,y=rnd()*h;g.strokeStyle=cs[i%5];g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*8,y-5-rnd()*7);g.stroke();}
  for(i=0;i<34;i++){g.fillStyle=i%3?'#fff4c8':'#ffd9e6';g.beginPath();g.arc(rnd()*w,rnd()*h,1.6+rnd()*1.6,0,6.3);g.fill();}
});
var sx=ctex(512,128,function(g,w,h){
  var r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#86593b');r.addColorStop(.5,'#64412f');r.addColorStop(1,'#3d2a25');g.fillStyle=r;g.fillRect(0,0,w,h);
  var s=9,i;function rnd(){s=(s*16807)%2147483647;return s/2147483647;}
  for(i=0;i<7;i++){g.strokeStyle=i%2?'rgba(255,220,170,.10)':'rgba(20,10,10,.18)';g.lineWidth=3+rnd()*5;g.beginPath();var y=10+i*17;g.moveTo(0,y);for(var x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x*.05+i)*5+rnd()*3);g.stroke();}
  for(i=0;i<120;i++){g.fillStyle=['#a58a68','#7b6a58','#c2a67f','#4a382e'][i%4];g.globalAlpha=.5+.4*rnd();g.beginPath();g.ellipse(rnd()*w,rnd()*h,2+rnd()*6,1.5+rnd()*4,rnd()*3,0,6.3);g.fill();}
  g.globalAlpha=1;
});
return {makeTree:makeTree,TREES:TREES,makeShrubOf:makeShrubOf,SH:SH,SH2:SH2,SHN:SHN,makeFlowers:makeFlowers,makePalm:makePalm,makeBanana:makeBanana,makeBamboo:makeBamboo,makeLav:makeLav,makeFern:makeFern,makeGrass:makeGrass,makeSmall:makeSmall,makeRockSet:makeRockSet,makeTreeX:typeof makeTreeX!=='undefined'?makeTreeX:null,makeAgave:makeAgave,toon:toon,outl:outl,grad:grad};})();
