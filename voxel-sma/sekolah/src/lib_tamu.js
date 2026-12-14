var TAMU=(function(){var rug={scale:{set:function(){}},visible:true,position:{set:function(){},z:0}};
// tekstur kain
var nc=document.createElement('canvas');nc.width=nc.height=128;var nx=nc.getContext('2d'),i,s=7;
nx.fillStyle='#808080';nx.fillRect(0,0,128,128);
function rnd(){s=(s*16807)%2147483647;return s/2147483647;}
for(i=0;i<7000;i++){var v=Math.floor(105+rnd()*50);nx.fillStyle='rgb('+v+','+v+','+v+')';nx.fillRect(Math.floor(rnd()*128),Math.floor(rnd()*128),1,1);}
var bump=new THREE.CanvasTexture(nc);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(6,6);bump.anisotropy=4;
function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.93,metalness:0,bumpMap:bump,bumpScale:.18});}
// kotak membulat
function rb(w,h,d,r,bv){
  var X=w/2-bv,Y=h/2-bv,sh=new THREE.Shape();r=Math.min(r,X,Y);
  sh.moveTo(-X+r,-Y);sh.lineTo(X-r,-Y);sh.quadraticCurveTo(X,-Y,X,-Y+r);sh.lineTo(X,Y-r);sh.quadraticCurveTo(X,Y,X-r,Y);
  sh.lineTo(-X+r,Y);sh.quadraticCurveTo(-X,Y,-X,Y-r);sh.lineTo(-X,-Y+r);sh.quadraticCurveTo(-X,-Y,-X+r,-Y);
  var g=new THREE.ExtrudeGeometry(sh,{depth:d-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:4,curveSegments:8});g.center();return g;
}
var ACC={'#7d8794':'#e0b25a','#d8c8ae':'#6f8f7a','#5d7f68':'#e8d9b8','#b8664a':'#efe3cf','#4a6a8f':'#e6c27a'};
var legGeo=new THREE.CylinderGeometry(.05,.035,.17,12),wood=new THREE.MeshStandardMaterial({color:'#7a5232',roughness:.6});
var grp=null;
function build(n,color){
  var g=new THREE.Group(),fab=mat(color),dk=mat(new THREE.Color(color).multiplyScalar(.86)),ac=mat(ACC[color]||'#e0b25a');
  var sw=n===1?.85:1.05,aw=.3,D=1.1,Wd=n*sw+2*aw,k;
  function add(geo,m,x,y,z,rx,rz){var o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o);return o;}
  add(rb(Wd-.12,.3,D-.1,.05,.03),dk,0,.32,0);
  add(rb(Wd-.02,.72,.32,.1,.06),fab,0,.66,-D/2+.18);
  [-1,1].forEach(function(sd){add(rb(aw,.66,D-.04,.12,.07),fab,sd*(Wd/2-aw/2),.5,0);});
  for(k=0;k<n;k++){var x=-Wd/2+aw+sw*(k+.5);
    add(rb(sw-.04,.22,D-.34,.08,.06),fab,x,.565,.13);
    add(rb(sw-.12,.55,.22,.1,.07),fab,x,.95,-.14,-.2);}
  add(rb(.42,.42,.16,.12,.07),ac,n===1?0:-Wd/2+aw+.32,.9,.08,-.3,.22);
  if(n>1)add(rb(.42,.42,.16,.12,.07),ac,Wd/2-aw-.32,.9,.08,-.3,-.22);
  var lx=Wd/2-.14,lz=D/2-.14,pts=[[-lx,-lz],[lx,-lz],[-lx,lz],[lx,lz]];
  if(n>2)pts.push([0,-lz],[0,lz]);
  pts.forEach(function(p){add(legGeo,wood,p[0],.085,p[1]);});
  rug.scale.set(Wd*.78,1,Wd*.62);
  return g;
}
function ow(c){return new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:0});}
function buildOther(t){
  var g=new THREE.Group(),oak=ow('#caa175'),oak2=ow('#b88b5c'),leg=ow('#7a5232'),dkm=ow('#1b1d21'),mt=ow('#2a2a2a');
  function add(geo,m,x,y,z,rx,rz){var o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o);return o;}
  function lg(x,z,top,w){var h=top+.02,o=add(legGeo,leg,x,h/2,z);o.scale.set(w||1,h/.17,w||1);}
  var k;
  function chair(){
    var c=new THREE.Group();
    function p(geo,x,y,z){var o=new THREE.Mesh(geo,oak2);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;c.add(o);}
    [-.22,.22].forEach(function(x){p(rb(.07,.48,.07,.01,.008),x,.24,.22);p(rb(.07,1.08,.07,.01,.008),x,.54,-.22);p(rb(.04,.04,.42,.008,.006),x,.18,0);});
    p(rb(.56,.07,.55,.04,.02),0,.5,0);
    [.76,.98].forEach(function(y){p(rb(.46,.12,.045,.03,.012),0,y,-.22);});
    return c;
  }
  if(t==='tv'){
    [[-1.1,-.25],[1.1,-.25],[-1.1,.25],[1.1,.25]].forEach(function(p){lg(p[0],p[1],.165);});
    add(rb(2.5,.4,.62,.04,.03),oak,0,.365,0);
    add(rb(2.62,.07,.72,.04,.03),oak2,0,.6,0);
    [-.85,0,.85].forEach(function(x){add(rb(.8,.3,.03,.02,.015),oak2,x,.365,.31);add(new THREE.CylinderGeometry(.02,.02,.03,10),mt,x,.365,.34,Math.PI/2);});
    add(rb(.5,.03,.25,.03,.012),dkm,0,.65,.02);
    add(new THREE.BoxGeometry(.08,.14,.04),dkm,0,.72,-.02);
    add(rb(1.9,1.07,.06,.03,.02),dkm,0,1.27,-.02);
    var c=document.createElement('canvas');c.width=256;c.height=144;var x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,144);
    gr.addColorStop(0,'#21386b');gr.addColorStop(.6,'#e58f6a');gr.addColorStop(1,'#f6d28a');x.fillStyle=gr;x.fillRect(0,0,256,144);
    x.fillStyle='#fff3c4';x.beginPath();x.arc(170,76,22,0,6.3);x.fill();
    x.fillStyle='#3b4f7a';x.beginPath();x.moveTo(0,144);x.lineTo(0,100);x.lineTo(60,70);x.lineTo(120,108);x.lineTo(190,64);x.lineTo(256,104);x.lineTo(256,144);x.fill();
    x.fillStyle='#1f2f4f';x.beginPath();x.moveTo(0,144);x.lineTo(0,122);x.lineTo(80,100);x.lineTo(160,126);x.lineTo(256,108);x.lineTo(256,144);x.fill();
    var tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;
    var sc2=new THREE.Mesh(new THREE.PlaneGeometry(1.82,.99),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));sc2.position.set(0,1.27,.012);g.add(sc2);
    // sepasang salon, satu paket dengan TV
    var kerucut=ow('#3a3f46'),perak=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.6,roughness:.3});
    [-1.7,1.7].forEach(function(sx){
      add(rb(.56,1.36,.46,.04,.025),leg,sx,.72,0);
      add(rb(.48,1.26,.02,.03,.008),dkm,sx,.72,.235);
      [[.45,.18],[.88,.18],[1.2,.08]].forEach(function(q){
        add(new THREE.TorusGeometry(q[1],q[1]*.13,10,40),perak,sx,q[0],.25);
        add(new THREE.CylinderGeometry(q[1]*.92,q[1]*.92,.012,36),kerucut,sx,q[0],.246,Math.PI/2);
        add(new THREE.SphereGeometry(q[1]*.32,20,14),mt,sx,q[0],.252).scale.z=.5;});
      [-.2,.2].forEach(function(dx){add(new THREE.CylinderGeometry(.035,.045,.05,12),dkm,sx+dx,.025,.14);add(new THREE.CylinderGeometry(.035,.045,.05,12),dkm,sx+dx,.025,-.14);});
    });
    rug.scale.set(3,1,1.4);
  }else if(t==='meja'){
    [[-.62,-.3],[.62,-.3],[-.62,.3],[.62,.3]].forEach(function(p){lg(p[0],p[1],.355);});
    add(rb(1.6,.07,.9,.06,.03),oak,0,.39,0);
    add(rb(1.3,.04,.6,.03,.02),oak2,0,.15,0);
    add(rb(.38,.05,.26,.01,.01),ow('#5d7f68'),-.3,.452,.05).rotation.y=.2;
    add(rb(.34,.04,.24,.01,.01),ow('#b8664a'),-.3,.495,.05).rotation.y=-.1;
    add(new THREE.CylinderGeometry(.05,.07,.22,16),ow('#efe6d6'),.45,.535,-.1);
    add(new THREE.SphereGeometry(.14,12,10),ow('#4f8f55'),.45,.74,-.1);
    rug.scale.set(1.5,1,1.1);
  }else if(t==='lemari'){
    [[-.7,-.2],[.7,-.2],[-.7,.2],[.7,.2]].forEach(function(p){lg(p[0],p[1],.11);});
    add(rb(1.6,1.98,.65,.04,.03),oak,0,1.1,0);
    add(rb(1.66,.06,.7,.03,.02),oak2,0,2.1,0);
    [-1,1].forEach(function(s){
      add(rb(.77,.34,.03,.02,.015),oak2,s*.4,.36,.325);add(new THREE.CylinderGeometry(.01,.01,.2,8),mt,s*.4,.36,.36,0,Math.PI/2);
      add(rb(.77,1.4,.03,.02,.015),oak2,s*.4,1.28,.325);add(rb(.6,1.2,.012,.01,.006),oak,s*.4,1.28,.342);
      add(new THREE.CylinderGeometry(.012,.012,.3,8),mt,-s*.06,1.28,.37);
    });
    rug.scale.set(1.5,1,1.1);
  }else if(t==='sepatu'){
    [[-.575,-.11],[.575,-.11],[-.575,.11],[.575,.11]].forEach(function(p){lg(p[0],p[1],.1,.6);});
    [-1,1].forEach(function(s){add(rb(.05,.78,.34,.015,.01),oak2,s*.58,.45,0);});
    var cols=['#c0392b','#2d3e50','#e8dcc4','#3a7a5a','#d9a441','#6b4a8f','#7d8794','#b8664a','#4a6a8f'],q=0;
    [.13,.36,.59].forEach(function(y){add(rb(1.16,.04,.34,.01,.015),oak,0,y,0);
      for(var j=0;j<3;j++){var c=ow(cols[q++%9]);
        [-.06,.06].forEach(function(dx){var x=-.36+.36*j+dx;
          add(rb(.1,.04,.28,.02,.015),dkm,x,y+.04,0);
          add(rb(.095,.09,.17,.035,.02),c,x,y+.105,-.045);
          add(rb(.09,.05,.12,.02,.015),c,x,y+.085,.07);});}});
    add(rb(1.28,.05,.38,.02,.02),oak2,0,.84,0);
    rug.scale.set(1.3,1,.9);
  }else if(t==='kasur'){
    [[-.78,-.95],[.78,-.95],[-.78,.95],[.78,.95]].forEach(function(p){lg(p[0],p[1],.125,1.3);});
    add(rb(1.7,.25,2.1,.04,.03),oak2,0,.25,0);
    add(rb(1.76,1.0,.1,.06,.04),oak,0,.6,-1.07);
    add(rb(1.6,.22,2.0,.08,.06),mat('#f1ece2'),0,.475,.02);
    var bg=new THREE.PlaneGeometry(2.34,1.36,64,40),bp,bu,ii,bm=mat('#8da3b8'),bo;bm.side=THREE.DoubleSide;bg.rotateX(-Math.PI/2);bp=bg.attributes.position;bu=bg.attributes.uv;
    for(ii=0;ii<bp.count;ii++){
      var x=bp.getX(ii),z=bp.getZ(ii)+.62,ax=Math.abs(x),sx=Math.max(0,ax-.83),sz=Math.max(0,z-.99),cx=(x<0?-1:1)*Math.min(ax,.83),cz=Math.min(z,.99),
        sl=Math.hypot(sx,sz),y=.612+.012*Math.sin(x*8+z*3)*Math.cos(z*5)+.03*Math.exp(-Math.pow((z+.02)/.09,2)),px=cx,pz=cz;
      if(sl>0){var a=Math.min(sl/.055,1.5708),ex=Math.max(0,sl-.0864),o=.055*Math.sin(a)+.014*(1+Math.sin(ex*9+x*4))*Math.min(1,ex*20);
        px=cx+(x<0?-sx:sx)/sl*o;pz=cz+sz/sl*o;y=.612-.055*(1-Math.cos(a))-ex+.012*Math.sin(x*9+z*5);}
      bp.setXYZ(ii,px,y,pz);bu.setXY(ii,x,z);}
    bg.computeVertexNormals();bo=new THREE.Mesh(bg,bm);bo.castShadow=bo.receiveShadow=true;g.add(bo);
    [-1,1].forEach(function(s){add(rb(.65,.14,.4,.06,.05),mat('#f6f1e8'),s*.4,.66,-.76,-.25);});
    add(rb(.4,.4,.12,.1,.05),mat('#e0b25a'),.0,.72,-.55,-.5,.1);
    rug.scale.set(2.4,1,1.9);
  }else if(t==='kulkas'){
    var wh=ow('#dfe4e8');
    [[-.42,-.28],[.42,-.28],[-.42,.28],[.42,.28]].forEach(function(p){lg(p[0],p[1],.08);});
    add(rb(1.05,2.0,.76,.07,.04),wh,0,1.07,0);
    add(rb(1.01,.66,.06,.05,.025),wh,0,1.72,.4);
    add(rb(1.01,1.24,.06,.05,.025),wh,0,.72,.4);
    add(rb(.05,.36,.05,.02,.012),mt,-.38,1.65,.47);
    add(rb(.05,.55,.05,.02,.012),mt,-.38,.98,.47);
    add(rb(.2,.28,.012,.02,.005),dkm,.18,1.72,.437);
    add(rb(.12,.12,.02,.02,.008),ow('#d9a441'),.2,1.12,.44);
    rug.scale.set(1.1,1,.9);
  }else if(t==='makan'){
    [[-.78,-.38],[.78,-.38],[-.78,.38],[.78,.38]].forEach(function(p){lg(p[0],p[1],.74,1.5);});
    add(rb(1.85,.08,1.05,.03,.02),oak,0,.78,0);
    [[-.45,.86,0],[.45,.86,0],[-.45,-.86,Math.PI],[.45,-.86,Math.PI]].forEach(function(c){
      var k4=chair();k4.position.set(c[0],0,c[1]*.9);k4.rotation.y=c[2]+Math.PI;g.add(k4);
      var z=c[1]>0?.27:-.27;
      add(new THREE.CylinderGeometry(.18,.14,.025,28),ow('#f4f1ea'),c[0],.833,z);
    });
    add(new THREE.CylinderGeometry(.2,.11,.12,24),ow('#4a6a8f'),0,.88,0);
    [[-.07,0,'#d9a441'],[.07,.03,'#c0392b'],[0,-.06,'#4f8f55']].forEach(function(f){add(new THREE.SphereGeometry(.07,14,10),ow(f[2]),f[0],.97,f[1]);});
    rug.scale.set(1.8,1,1.7);
  }else if(t==='rakpiring'){
    function bar(w,h,d,x,y,z){return add(new THREE.BoxGeometry(w,h,d),oak2,x,y,z);}
    [-.76,.76].forEach(function(x){[-.23,.23].forEach(function(z){add(rb(.07,1.75,.07,.012,.008),oak2,x,.875,z);});
      [.16,.62,1.18,1.7].forEach(function(y){bar(.045,.045,.46,x,y,0);});});
    // dua tingkat piring: alas jeruji + sekat penopang
    [.62,1.18].forEach(function(y){
      [-.17,.04,.19].forEach(function(z){bar(1.5,.035,.035,0,y,z);});
      bar(1.5,.03,.03,0,y+.17,-.23);bar(1.5,.03,.03,0,y+.1,.23);
      for(var j=0;j<=10;j++){var x=-.7+j*.14;
        [-.17,.04].forEach(function(z){add(new THREE.CylinderGeometry(.01,.01,.17,8),oak,x,y+.1,z);});}
      for(j=0;j<10;j++)if(j!==3&&j!==8)add(new THREE.CylinderGeometry(.17,.17,.022,28),ow(j%3?'#f4f1ea':'#6f93b5'),-.63+j*.14,y+.19,-.04,0,Math.PI/2);
    });
    // tempat gelas: sekat kotak, gelas telungkup
    [-.2,0,.2].forEach(function(z){bar(1.5,.03,.025,0,.17,z);});
    for(k=0;k<=6;k++){var gx=-.72+k*.24;bar(.025,.03,.43,gx,.17,0);bar(.02,.09,.02,gx,.225,0);}
    for(k=0;k<6;k++)[-.1,.1].forEach(function(z){
      var c=ow(['#b8664a','#efe6d6','#5d7f68','#e0b25a','#6f93b5','#d8c8ae'][k]),x=-.6+k*.24;
      add(new THREE.CylinderGeometry(.055,.075,.15,20),c,x,.26,z);
      add(new THREE.TorusGeometry(.037,.01,8,20),c,x,.26,z+(z>0?.07:-.07)).rotation.y=Math.PI/2;
    });
    bar(1.6,.045,.52,0,1.76,0);
    rug.scale.set(1.3,1,.8);
  }else if(t==='kursi'){
    var c1=chair();c1.scale.set(1.3,1.3,1.3);g.add(c1);
    rug.scale.set(.9,1,.9);
  }else if(t==='kipas'){
    rug.visible=false;
    var body=ow('#e8ecef'),blue=ow('#3f6fa8'),chrome=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.6,roughness:.3}),CY=1.5;
    function rod(a,b,r,m){var v=new THREE.Vector3().subVectors(b,a),o=add(new THREE.CylinderGeometry(r,r,v.length(),6),m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
    function V(r,a,z){return new THREE.Vector3(Math.cos(a)*r,CY+Math.sin(a)*r,z);}
    // dudukan, sekrup, lengan, engsel
    add(rb(.3,.6,.08,.07,.025),body,0,CY-.2,-.5);
    [.04,-.44].forEach(function(y){add(new THREE.CylinderGeometry(.022,.022,.02,12),chrome,0,CY+y,-.455,Math.PI/2);});
    add(rb(.13,.13,.24,.03,.02),body,0,CY-.12,-.38);
    add(new THREE.CylinderGeometry(.065,.065,.22,18),blue,0,CY-.1,-.27,0,Math.PI/2);
    // rumah motor + ventilasi
    add(new THREE.CylinderGeometry(.17,.15,.3,32),body,0,CY,-.14,Math.PI/2);
    var cap=add(new THREE.SphereGeometry(.15,28,14,0,Math.PI*2,0,Math.PI/2),body,0,CY,-.29,-Math.PI/2);cap.scale.y=.55;
    [-.2,-.15,-.1].forEach(function(z){add(new THREE.TorusGeometry(.167,.006,6,40),mt,0,CY,z);});
    add(new THREE.CylinderGeometry(.022,.022,.14,12),chrome,0,CY,.05,Math.PI/2);
    // baling-baling melengkung
    var rot=new THREE.Group();rot.position.set(0,CY,.11);g.add(rot);
    var sh=new THREE.Shape();sh.moveTo(-.04,.07);sh.bezierCurveTo(-.17,.17,-.22,.43,-.03,.47);sh.bezierCurveTo(.16,.5,.22,.27,.05,.07);
    var bm2=new THREE.MeshStandardMaterial({color:'#5b9bd5',side:THREE.DoubleSide,roughness:.3,transparent:true,opacity:.85});
    for(k=0;k<3;k++){var hold=new THREE.Group();hold.rotation.z=k*Math.PI*2/3;var bl=new THREE.Mesh(new THREE.ShapeGeometry(sh,20),bm2);bl.rotation.y=.28;bl.castShadow=true;hold.add(bl);rot.add(hold);}
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.09,28),blue);hub.rotation.x=Math.PI/2;rot.add(hub);
    // jaring: ring dan jeruji depan belakang
    add(new THREE.TorusGeometry(.56,.022,10,72),chrome,0,CY,.1);
    [[.45,.2],[.31,.235],[.17,.25]].forEach(function(q){add(new THREE.TorusGeometry(q[0],.006,6,64),chrome,0,CY,q[1]);});
    [[.45,.01],[.3,-.015]].forEach(function(q){add(new THREE.TorusGeometry(q[0],.006,6,64),chrome,0,CY,q[1]);});
    for(k=0;k<36;k++){var a=k*Math.PI/18;
      rod(V(.11,a,.255),V(.45,a,.2),.004,chrome);rod(V(.45,a,.2),V(.56,a,.1),.004,chrome);
      rod(V(.17,a,-.02),V(.45,a,.01),.004,chrome);rod(V(.45,a,.01),V(.56,a,.1),.004,chrome);}
    add(new THREE.CylinderGeometry(.115,.115,.03,32),blue,0,CY,.265,Math.PI/2);
    add(new THREE.CylinderGeometry(.05,.05,.012,24),body,0,CY,.286,Math.PI/2);
    // dua tali tarik
    [[-.08,.6,'#3f6fa8'],[.08,.75,'#b8664a']].forEach(function(q){var top=CY-.5;
      rod(new THREE.Vector3(q[0],top,-.46),new THREE.Vector3(q[0],top-q[1]+.25,-.46),.006,mt);
      add(new THREE.CylinderGeometry(.018,.03,.08,14),ow(q[2]),q[0],top-q[1]+.22,-.46);});
    g.userData.spin=rot;
  }else if(t==='gantungan'){
    function cyl(r1,r2,h,m,x,y,z,rx,rz){return add(new THREE.CylinderGeometry(r1,r2,h,16),m,x,y,z,rx,rz);}
    cyl(.045,.055,1.9,leg,0,.99,0);add(new THREE.SphereGeometry(.07,16,12),leg,0,1.98,0);
    for(k=0;k<4;k++){var f=new THREE.Group();f.rotation.y=k*Math.PI/2;g.add(f);
      var a1=new THREE.Mesh(rb(.5,.06,.07,.012,.01),leg);a1.position.set(.23,.07,0);a1.rotation.z=-.16;a1.castShadow=true;f.add(a1);
      var h1=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.34,10),oak);h1.position.set(.14,1.84,0);h1.rotation.z=-.95;h1.castShadow=true;f.add(h1);
      var h2=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),oak);h2.position.set(.28,1.94,0);f.add(h2);}
    // jaket menggantung: cincin di kait, tali, hanger, jaket
    var jk=mat('#4a6a8f'),jk2=mat('#3f5b7c');
    add(new THREE.TorusGeometry(.045,.009,8,24),mt,0,1.915,.27);
    cyl(.009,.009,.13,mt,0,1.81,.27);
    [-1,1].forEach(function(q){cyl(.016,.016,.23,oak,q*.1,1.715,.27,0,q*1.2);});
    add(rb(.38,.66,.12,.1,.04),jk,0,1.37,.27);
    [-1,1].forEach(function(q){add(rb(.11,.58,.1,.05,.03),jk2,q*.21,1.37,.27,0,q*.13);add(rb(.12,.05,.03,.01,.008),jk2,q*.06,1.66,.34,0,q*.7);});
    for(k=0;k<4;k++)add(new THREE.SphereGeometry(.018,10,8),mt,0,1.56-k*.13,.335);
    cyl(.17,.17,.02,ow('#b8664a'),-.3,1.94,0,0,.3);cyl(.09,.11,.11,ow('#b8664a'),-.32,2,0,0,.3);
    rug.scale.set(.9,1,.9);
  }else if(t==='gtembok'){
    rug.visible=false;
    add(rb(1.9,.2,.07,.03,.015),oak2,0,1.75,0);
    [-.84,.84].forEach(function(x){add(new THREE.CylinderGeometry(.025,.025,.02,14),mt,x,1.75,.04,Math.PI/2);});
    [-.65,-.325,0,.325,.65].forEach(function(x){
      add(new THREE.CylinderGeometry(.025,.03,.17,14),leg,x,1.72,.11,Math.PI/2-.3);
      add(new THREE.SphereGeometry(.04,14,12),leg,x,1.745,.19);});
    function cord(x1,y1,x2,y2,m){var o=add(new THREE.CylinderGeometry(.012,.012,Math.hypot(x2-x1,y2-y1),8),m,(x1+x2)/2,(y1+y2)/2,.16);o.rotation.z=Math.atan2(x1-x2,y2-y1);}
    // tas
    var tas=ow('#b8664a');cord(-.65,1.74,-.8,1.18,tas);cord(-.65,1.74,-.5,1.18,tas);
    add(rb(.4,.36,.14,.08,.035),tas,-.65,1.03,.16);add(rb(.4,.14,.03,.03,.012),ow('#9c5038'),-.65,1.13,.24);
    // kemeja pada hanger
    var km=mat('#5d7f68');cord(0,1.74,0,1.6,mt);cord(-.22,1.52,0,1.6,leg);cord(0,1.6,.22,1.52,leg);
    add(rb(.38,.64,.1,.07,.03),km,0,1.22,.16);
    [-1,1].forEach(function(q){add(rb(.11,.52,.08,.04,.025),km,q*.215,1.24,.16,0,q*.14);});
    // topi
    var tp=ow('#4a6a8f');add(new THREE.SphereGeometry(.15,28,14,0,Math.PI*2,0,Math.PI/2),tp,.65,1.66,.19);
    add(new THREE.CylinderGeometry(.11,.11,.022,28),tp,.65,1.66,.31).scale.z=.8;
  }else if(t==='jam'){
    rug.visible=false;
    var CY=1.4;
    add(new THREE.CylinderGeometry(.62,.62,.1,64),leg,0,CY,0,Math.PI/2);
    add(new THREE.TorusGeometry(.6,.045,14,72),oak2,0,CY,.055);
    var jc=document.createElement('canvas');jc.width=jc.height=512;var j=jc.getContext('2d');
    j.fillStyle='#faf6ec';j.fillRect(0,0,512,512);j.fillStyle=j.strokeStyle='#2a2622';
    j.font='bold 46px sans-serif';j.textAlign='center';j.textBaseline='middle';
    for(k=1;k<=12;k++)j.fillText(k,256+Math.sin(k*Math.PI/6)*190,256-Math.cos(k*Math.PI/6)*190);
    for(k=0;k<60;k++){var a=k*Math.PI/30,r=k%5?236:228;j.lineWidth=k%5?2:6;j.beginPath();j.moveTo(256+Math.sin(a)*r,256-Math.cos(a)*r);j.lineTo(256+Math.sin(a)*246,256-Math.cos(a)*246);j.stroke();}
    var jt=new THREE.CanvasTexture(jc);jt.encoding=THREE.sRGBEncoding;
    add(new THREE.CircleGeometry(.575,64),new THREE.MeshBasicMaterial({map:jt,toneMapped:false}),0,CY,.052);
    function hand(len,w,c,z){var h=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(w,len,.01),ow(c));m.position.y=len/2-.06;h.add(m);h.position.set(0,CY,z);g.add(h);return h;}
    g.userData.jam=[hand(.34,.035,'#2a2622',.07),hand(.5,.022,'#2a2622',.085),hand(.54,.008,'#c0392b',.1)];
    add(new THREE.SphereGeometry(.03,14,10),mt,0,CY,.105);
  }else if(t==='lukisan'){
    rug.visible=false;
    var lc=document.createElement('canvas');lc.width=512;lc.height=340;var q=lc.getContext('2d'),gl=q.createLinearGradient(0,0,0,220);
    gl.addColorStop(0,'#6fa8d6');gl.addColorStop(1,'#f8dca8');q.fillStyle=gl;q.fillRect(0,0,512,340);
    q.fillStyle='#fff1c1';q.beginPath();q.arc(256,150,34,0,6.3);q.fill();
    function poly(c,pts){q.fillStyle=c;q.beginPath();q.moveTo(pts[0],pts[1]);for(var n=2;n<pts.length;n+=2)q.lineTo(pts[n],pts[n+1]);q.fill();}
    poly('#5a7396',[0,220,110,70,250,220]);poly('#46608a',[230,220,390,60,512,200,512,220]);
    poly('#8fb45a',[0,200,512,200,512,340,0,340]);
    poly('#d9c06a',[0,235,200,215,150,340,0,340]);poly('#c9ab55',[320,215,512,235,512,340,370,340]);
    poly('#8d8a82',[248,205,264,205,360,340,160,340]);
    q.strokeStyle='#f6f1e4';q.lineWidth=3;q.setLineDash([14,12]);q.beginPath();q.moveTo(256,208);q.lineTo(258,340);q.stroke();
    [[60,230],[100,215],[430,228],[470,245]].forEach(function(t2){q.fillStyle='#5b3d24';q.fillRect(t2[0]-4,t2[1],8,34);q.fillStyle='#2f6b3f';q.beginPath();q.arc(t2[0],t2[1]-8,24,0,6.3);q.fill();});
    var lt=new THREE.CanvasTexture(lc);lt.encoding=THREE.sRGBEncoding;
    add(new THREE.BoxGeometry(2,1.36,.05),leg,0,1.4,0);
    add(new THREE.PlaneGeometry(1.8,1.18),new THREE.MeshBasicMaterial({map:lt,toneMapped:false}),0,1.4,.028);
    [-1,1].forEach(function(d){add(rb(2.14,.12,.1,.02,.015),oak2,0,1.4+d*.65,.03);add(rb(.12,1.2,.1,.02,.015),oak2,d*1.01,1.4,.03);});
  }else if(['cuci','kompor','bajukotor','emberbulat','emberpanjang','emberkecil','sampahrumah','sampahdepan','kardus','galon','dingklik','lemariplastik'].indexOf(t)>=0){
    var W1=ow('#eef1f3'),BL=ow('#3f7fc0'),RD=ow('#c0483a'),GR=ow('#3f8a55'),CB=ow('#c49a66'),TP=ow('#d9c49a');
    var st=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.6,roughness:.35});
    var V=function(x,y,z){return new THREE.Vector3(x,y,z);};
    var cy=function(rt,rb2,h,m,x,y,z,rx,rz){return add(new THREE.CylinderGeometry(rt,rb2,h,32),m,x,y,z,rx,rz);};
    var bx=function(w,h,d,m,x,y,z,rx,rz){return add(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,rz);};
    var ring=function(r,tb,m,x,y,z){return add(new THREE.TorusGeometry(r,tb,8,48),m,x,y,z,Math.PI/2);};
    var tube=function(pts,r,m){return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,r,10,false),m,0,0,0);};
    // wadah terbuka: dinding luar, dasar, bibir
    var pail=function(rt,rb2,h,c,x,sx){
      var m=new THREE.MeshStandardMaterial({color:c,roughness:.45,side:THREE.DoubleSide});
      var w=add(new THREE.CylinderGeometry(rt,rb2,h,40,1,true),m,x,h/2+.03,0),b=cy(rb2,rb2,.03,m,x,.045,0),r=ring(rt,.025,m,x,h+.03,0);
      w.scale.x=b.scale.x=r.scale.x=sx||1;
    };
    var handle=function(r,y,x){add(new THREE.TorusGeometry(r,.012,8,40,Math.PI),st,x,y,0,-.35);};
    rug.scale.set(1.1,1,1);
    if(t==='cuci'){
      add(rb(1.05,1.2,.85,.08,.04),W1,0,.66,0);
      add(rb(1.05,.22,.2,.05,.03),W1,0,1.36,-.32);
      add(new THREE.TorusGeometry(.33,.05,14,56),st,0,.58,.435);
      add(new THREE.CircleGeometry(.3,48),new THREE.MeshStandardMaterial({color:'#2c4a63',roughness:.15,metalness:.4}),0,.58,.432);
      bx(.05,.18,.05,mt,.31,.58,.48);
      bx(.3,.1,.02,st,-.3,1.12,.43);
      cy(.065,.065,.06,st,.12,1.12,.45,Math.PI/2);
      add(new THREE.BoxGeometry(.18,.08,.015),new THREE.MeshBasicMaterial({color:'#5fd0e0'}),.34,1.12,.432);
      [-.4,.4].forEach(function(x){[-.3,.3].forEach(function(z){cy(.04,.05,.08,mt,x,.04,z);});});
      tube([V(.5,.35,-.3),V(.68,.25,-.3),V(.72,.05,-.1),V(.75,.04,.3)],.035,mt);
    }else if(t==='kompor'){
      // meja panjang
      bx(1.9,.07,.75,oak,-.25,.72,0);
      [[-1.14,-.3],[.64,-.3],[-1.14,.3],[.64,.3]].forEach(function(q){bx(.08,.7,.08,oak2,q[0],.35,q[1]);});
      add(rb(1.6,.18,.58,.04,.025),st,-.25,.85,0);
      [-.7,.2].forEach(function(x){
        cy(.17,.19,.04,mt,x,.955,0);cy(.09,.1,.05,dkm,x,.99,0);ring(.2,.018,mt,x,1.04,0);
        for(k=0;k<4;k++){var a=k*Math.PI/2;bx(.18,.025,.025,mt,x+Math.cos(a)*.17,1.04,Math.sin(a)*.17).rotation.y=-a;bx(.025,.09,.025,mt,x+Math.cos(a)*.22,.99,Math.sin(a)*.22);}
        cy(.055,.055,.07,dkm,x,.85,.32,Math.PI/2);});
      // tabung gas, regulator, selang
      var G=1.15;
      cy(.27,.27,.46,GR,G,.31,0);
      add(new THREE.SphereGeometry(.27,32,14,0,Math.PI*2,0,Math.PI/2),GR,G,.54,0).scale.y=.45;
      ring(.2,.025,GR,G,.06,0);
      ring(.14,.022,GR,G,.74,0);
      [-.12,.12].forEach(function(dx){bx(.04,.14,.05,GR,G+dx,.68,0);});
      cy(.045,.045,.1,st,G,.69,0);
      cy(.085,.085,.07,RD,G,.77,0);
      cy(.025,.025,.1,st,G-.09,.77,0,0,Math.PI/2);
      tube([V(G-.13,.77,0),V(.9,.78,-.12),V(.82,.98,-.2),V(.68,.9,-.15),V(.53,.85,-.12)],.028,ow('#e08a2a'));
      cy(.035,.035,.06,st,.57,.85,-.12,0,Math.PI/2);
      rug.scale.set(2,1,1);
    }else if(t==='bajukotor'){
      var an=ow('#b07d4a'),an2=ow('#d3a873'),tua=ow('#8a5c33');
      var R=function(y){return .34+.08*(y-.06)/.84;};
      var P=function(a,r,y){return V(Math.sin(a)*r,y,Math.cos(a)*r);};
      // lapisan dalam, dasar, tiang rangka
      add(new THREE.CylinderGeometry(R(.88)-.025,R(.08)-.025,.82,48,1,true),new THREE.MeshStandardMaterial({color:'#6e4a2a',roughness:1,side:THREE.DoubleSide}),0,.48,0);
      cy(.33,.33,.04,tua,0,.07,0);
      for(k=0;k<24;k++){var a=k*Math.PI/12;tube([P(a,R(.06),.06),P(a,R(.9),.9)],.012,tua);}
      // anyaman selang-seling
      for(var row=0;row<11;row++){var y=.12+row*.072;
        for(k=0;k<24;k++){var a0=k*Math.PI/12,o=(k+row)%2?.022:-.01;
          tube([P(a0,R(y),y),P(a0+Math.PI/24,R(y)+o,y),P(a0+Math.PI/12,R(y),y)],.027,row%4<2?an:an2);}}
      ring(R(.07),.035,tua,0,.07,0);
      ring(R(.9),.045,an,0,.91,0);
      for(k=0;k<48;k++){var b0=k*Math.PI/24;add(new THREE.SphereGeometry(.026,8,6),tua,Math.sin(b0)*(R(.9)+.035),.91+(k%2?.025:-.02),Math.cos(b0)*(R(.9)+.035));}
      // pegangan kiri kanan, menempel di bibir
      [-1,1].forEach(function(d){tube([V(d*.41,.9,-.15),V(d*.5,1.01,-.09),V(d*.52,1.04,0),V(d*.5,1.01,.09),V(d*.41,.9,.15)],.028,tua);});
      // tumpukan pakaian kusut
      function kusut(c,x,y,z,sx,sy,sz){var ge=new THREE.SphereGeometry(1,40,28),q=ge.attributes.position,n;
        for(n=0;n<q.count;n++){var vx=q.getX(n),vy=q.getY(n),vz=q.getZ(n),f=1+.14*Math.sin(vx*9+vz*5)*Math.sin(vy*7+vx*4)+.07*Math.sin(vz*13+vy*6);q.setXYZ(n,vx*f,vy*f,vz*f);}
        ge.computeVertexNormals();add(ge,mat(c),x,y,z).scale.set(sx,sy,sz);}
      kusut('#d8c8ae',0,.78,0,.33,.14,.33);
      kusut('#4a6a8f',-.12,.9,-.05,.21,.11,.18);
      kusut('#b8664a',.15,.92,-.09,.18,.12,.17);
      kusut('#f1ece2',.03,.96,.1,.17,.09,.15);
      kusut('#5d7f68',.01,1.02,-.04,.15,.09,.13);
      // kain menjuntai melewati bibir
      function juntai(c,ang,lebar,bawah){
        var path=new THREE.CatmullRomCurve3([V(0,.9,.2),V(0,.98,.34),V(0,.975,.45),V(0,.88,.485),V(0,bawah,.47)]);
        var ge=new THREE.PlaneGeometry(1,1,16,30),q=ge.attributes.position,u=ge.attributes.uv,n;
        for(n=0;n<q.count;n++){var tt=1-u.getY(n),side=u.getX(n)-.5,pt=path.getPoint(tt),rr=pt.z+.012*Math.sin(side*22)*tt,aa=ang+side*lebar/.45;
          q.setXYZ(n,Math.sin(aa)*rr,pt.y+(tt>.97?.025*Math.sin(side*14):0),Math.cos(aa)*rr);}
        ge.computeVertexNormals();var m=mat(c);m.side=THREE.DoubleSide;add(ge,m,0,0,0);
      }
      juntai('#4a6a8f',-.55,.24,.5);
      juntai('#c0483a',1.9,.14,.62);
      // label
      add(rb(.24,.13,.02,.02,.008),W1,0,.5,R(.5)+.045);
      bx(.15,.018,.008,tua,0,.52,R(.5)+.058);bx(.1,.018,.008,tua,0,.48,R(.5)+.058);
      rug.scale.set(.9,1,.9);
    }else if(t==='emberbulat'){
      pail(.7,.55,.55,'#3f7fc0',0);
      // pegangan: kedua ujungnya masuk ke dinding ember
      var rw=function(y){return .55+.15*(y-.03)/.55;};
      [-1,1].forEach(function(d){
        [-.13,.13].forEach(function(z){
          var x=function(y,off){return d*(Math.sqrt(rw(y)*rw(y)-z*z)+off);};
          add(new THREE.SphereGeometry(.045,14,10),BL,x(.49,0),.49,z);
        });
        var xe=d*(Math.sqrt(rw(.49)*rw(.49)-.13*.13)-.012);
        tube([V(xe,.49,-.13),V(d*.76,.48,-.12),V(d*.81,.47,0),V(d*.76,.48,.12),V(xe,.49,.13)],.03,BL);
      });
      rug.scale.set(1.2,1,1.2);
    }else if(t==='emberpanjang'){
      pail(.42,.34,.42,'#c0483a',0,2);
      [-1,1].forEach(function(d){add(rb(.1,.07,.34,.02,.015),RD,d*.88,.43,0);});
      rug.scale.set(1.4,1,.9);
    }else if(t==='emberkecil'){
      pail(.32,.25,.45,'#3f8a55',0);handle(.32,.44,0);
      cy(.035,.035,.16,W1,0,.755,-.11,0,Math.PI/2);
      rug.scale.set(.7,1,.7);
    }else if(t==='sampahrumah'){
      cy(.34,.28,.78,W1,0,.42,0);
      cy(.36,.36,.08,GR,0,.85,0);
      add(new THREE.SphereGeometry(.35,32,12,0,Math.PI*2,0,Math.PI/2),GR,0,.89,0).scale.y=.35;
      bx(.16,.04,.06,dkm,0,1.02,0);
      bx(.2,.05,.16,mt,0,.06,.36);
      rug.scale.set(.7,1,.7);
    }else if(t==='sampahdepan'){
      [[-.55,'#3f8a55'],[.55,'#d9a441']].forEach(function(q){
        var m=ow(q[1]),x=q[0];
        cy(.42,.34,.9,m,x,.62,0);
        cy(.45,.45,.09,m,x,1.11,0);bx(.24,.06,.08,dkm,x,1.18,0);
        [.45,.8].forEach(function(y){ring(.37+(y-.45)*.09,.014,dkm,x,y,0);});
        bx(.28,.2,.02,W1,x,.64,.4);
        [-.3,.3].forEach(function(dx){bx(.05,.9,.05,mt,x+dx*1.5,.45,-.1);});
      });
      bx(2.1,.06,.06,mt,0,.14,-.1);
      rug.scale.set(1.6,1,.9);
    }else if(t==='kardus'){
      var kotak=function(w,h,d,x,y,z,ry){
        var q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);
        function b(a,c,e,m,px,py,pz){var o=new THREE.Mesh(new THREE.BoxGeometry(a,c,e),m);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;q.add(o);}
        b(w,h,d,CB,0,h/2,0);b(w+.004,.012,.12,TP,0,h+.004,0);
        [-1,1].forEach(function(s2){b(.012,h*.3,.124,TP,s2*(w/2+.002),h*.85,0);});
        b(w*.3,h*.18,.008,W1,w*.2,h*.45,d/2+.004);
      };
      kotak(.9,.6,.7,-.25,.03,0,.1);kotak(.6,.45,.55,.65,.03,.15,-.25);kotak(.55,.4,.5,-.3,.63,0,-.15);
      rug.scale.set(1.4,1,1.1);
    }else if(t==='galon'){
      var air=new THREE.MeshStandardMaterial({color:'#6fb6e8',transparent:true,opacity:.75,roughness:.12});
      var pr=[[0,0],[.31,0],[.34,.05],[.34,.72],[.29,.82],[.1,.92],[.09,1.02],[0,1.02]].map(function(q){return new THREE.Vector2(q[0],q[1]);});
      add(new THREE.LatheGeometry(pr,40),air,0,.03,0);
      [.2,.36,.52].forEach(function(y){ring(.345,.012,air,0,y,0);});
      cy(.1,.1,.09,BL,0,1.09,0);
      rug.scale.set(.7,1,.7);
    }else if(t==='dingklik'){
      add(rb(.7,.1,.5,.05,.03),RD,0,.43,0);
      [[-.24,-.15],[.24,-.15],[-.24,.15],[.24,.15]].forEach(function(q){cy(.045,.055,.4,RD,q[0]*1.08,.22,q[1]*1.08,q[1]>0?-.12:.12,q[0]>0?.12:-.12);});
      bx(.5,.04,.04,RD,0,.17,.17);bx(.5,.04,.04,RD,0,.17,-.17);
      bx(.18,.01,.05,dkm,0,.482,0);
      rug.scale.set(.7,1,.6);
    }else{
      add(rb(.82,1.24,.55,.04,.025),W1,0,.7,0);
      add(rb(.88,.06,.6,.02,.015),BL,0,1.35,0);
      [.27,.65,1.03].forEach(function(y){
        add(rb(.72,.33,.04,.03,.015),new THREE.MeshStandardMaterial({color:'#8cc4e8',roughness:.2,transparent:true,opacity:.85}),0,y,.285);
        add(rb(.28,.05,.05,.02,.012),W1,0,y+.08,.32);});
      [-.34,.34].forEach(function(x){[-.2,.2].forEach(function(z){add(new THREE.SphereGeometry(.05,14,10),dkm,x,.06,z);});});
      rug.scale.set(.8,1,.7);
    }
  }else if(['kalender','bufet','rakbuku','sapu','pel','kbuah','kbaju','rakdinding'].indexOf(t)>=0){
    var W2=ow('#eef1f3'),an=ow('#b07d4a'),an2=ow('#d3a873'),tua=ow('#8a5c33'),al=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.6,roughness:.35});
    var V2=function(x,y,z){return new THREE.Vector3(x,y,z);};
    var cyl=function(a,b,h,m,x,y,z,rx,rz){return add(new THREE.CylinderGeometry(a,b,h,28),m,x,y,z,rx,rz);};
    var box=function(w,h,d,m,x,y,z,rx,rz){return add(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,rz);};
    var pipa=function(pts,r,m){return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,r,8,false),m,0,0,0);};
    var buku=function(x0,x1,y,z){var wr=['#b8664a','#5d7f68','#4a6a8f','#e0b25a','#8a4a6a','#e8dcc4','#2d3e50'],x=x0,n=0;
      while(x<x1-.07){var w=.055+(n*7%4)*.012,h=.28+(n*5%4)*.025;add(rb(w,h,.24,.008,.006),ow(wr[(n*3+Math.round(y*7))%7]),x+w/2,y+h/2,z);box(w*.7,.022,.006,W2,x+w/2,y+h*.75,z+.122);x+=w+.006;n++;}};
    var pot=function(x,y,z){cyl(.09,.065,.13,ow('#b8664a'),x,y+.065,z);for(var n=0;n<7;n++){var o=add(new THREE.SphereGeometry(.07,12,8),ow('#4f8f55'),x+Math.sin(n*2.4)*.07,y+.18+(n%3)*.035,z+Math.cos(n*2.4)*.05);o.scale.y=.7;}};
    var keranjang=function(r0,r1,h,sx){
      var q=new THREE.Group();g.add(q);var awal=g;
      var R=function(y){return r0+(r1-r0)*y/h;},P=function(a,r,y){return V2(Math.sin(a)*r*sx,y+.05,Math.cos(a)*r);};
      function tb(pts,r,m){var o=pipa(pts,r,m);q.add(o);}
      var d=cyl(r0,r0,.03,tua,0,.055,0);d.scale.x=sx;q.add(d);
      var n,k2,N=28,rows=Math.round(h/.065);
      for(n=0;n<N;n++){var a=n*Math.PI*2/N;tb([P(a,R(0),0),P(a,R(h),h)],.011,tua);}
      for(k2=0;k2<rows;k2++){var y=(k2+.5)*h/rows;
        for(n=0;n<N;n++){var a0=n*Math.PI*2/N,st2=Math.PI*2/N,o=(n+k2)%2?.02:-.008;tb([P(a0,R(y),y),P(a0+st2/2,R(y)+o,y),P(a0+st2,R(y),y)],.025,k2%3?an2:an);}}
      var rim=[];for(n=0;n<=48;n++)rim.push(P(n*Math.PI/24,R(h),h));tb(rim,.04,an);
    };
    rug.scale.set(1.1,1,1);
    if(t==='kalender'){
      rug.visible=false;
      var now=new Date(),th=now.getFullYear(),bl=now.getMonth();
      var kc=document.createElement('canvas');kc.width=512;kc.height=640;var c=kc.getContext('2d');
      c.fillStyle='#fdfaf2';c.fillRect(0,0,512,640);c.fillStyle='#b8392f';c.fillRect(0,0,512,150);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='bold 58px sans-serif';
      c.fillText(['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][bl],256,60);c.font='bold 36px sans-serif';c.fillText(String(th),256,115);
      c.font='bold 26px sans-serif';
      ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].forEach(function(h,n){c.fillStyle=n?'#2a2622':'#b8392f';c.fillText(h,46+n*70,195);});
      var mulai=new Date(th,bl,1).getDay(),jml=new Date(th,bl+1,0).getDate(),n;
      c.font='bold 32px sans-serif';
      for(n=1;n<=jml;n++){var pos=mulai+n-1,x=46+(pos%7)*70,y=260+Math.floor(pos/7)*68;
        if(n===now.getDate()){c.fillStyle='#e0b25a';c.beginPath();c.arc(x,y,29,0,6.3);c.fill();}
        c.fillStyle=pos%7?'#2a2622':'#b8392f';c.fillText(n,x,y);}
      var kt=new THREE.CanvasTexture(kc);kt.encoding=THREE.sRGBEncoding;
      box(1.14,1.42,.03,W2,0,1.37,-.01);
      add(new THREE.PlaneGeometry(1.1,1.375),new THREE.MeshBasicMaterial({map:kt,toneMapped:false}),0,1.36,.008);
      for(n=0;n<11;n++)add(new THREE.TorusGeometry(.035,.007,8,20),al,-.45+n*.09,2.08,0).rotation.y=Math.PI/2;
      pipa([V2(-.4,2.1,0),V2(0,2.32,0),V2(.4,2.1,0)],.007,mt);
      add(new THREE.SphereGeometry(.03,12,10),al,0,2.31,0);
    }else if(t==='bufet'){
      [[-1.25,-.2],[0,-.2],[1.25,-.2],[-1.25,.2],[0,.2],[1.25,.2]].forEach(function(q){lg(q[0],q[1],.15);});
      add(rb(2.8,.68,.6,.03,.02),oak,0,.49,0);
      add(rb(2.9,.06,.66,.02,.015),oak2,0,.855,0);
      [-1.04,-.35,.35,1.04].forEach(function(x,n){
        add(rb(.66,.58,.03,.015,.012),oak2,x,.49,.305);add(rb(.52,.44,.012,.008,.005),oak,x,.49,.323);
        cyl(.012,.012,.18,mt,x+(n%2?-.24:.24),.49,.35);});
      pot(-1.1,.885,0);buku(.55,1.1,.885,0);
      add(rb(.46,.36,.05,.015,.012),leg,0,1.07,-.1,-.1);box(.36,.26,.01,ow('#6fa8d6'),0,1.07,-.07,-.1);
      rug.scale.set(2.1,1,1);
    }else if(t==='rakbuku'){
      [-.72,.72].forEach(function(x){add(rb(.07,2.1,.42,.012,.008),oak2,x,1.05,0);});
      box(1.42,2.02,.03,oak,0,1.06,-.19);
      [.1,.6,1.1,1.6,2.08].forEach(function(y){box(1.4,.05,.4,oak2,0,y,0);});
      buku(-.67,.67,.125,.02);buku(-.67,.25,.625,.02);buku(-.2,.67,1.125,.02);buku(-.67,.67,1.625,.02);
      pot(.47,.625,.02);pot(-.46,1.125,.02);
      rug.scale.set(1.3,1,.8);
    }else if(t==='sapu'){
      cyl(.028,.028,1.55,leg,0,1.18,0);add(new THREE.SphereGeometry(.04,12,10),RDm(),0,1.97,0);
      add(new THREE.TorusGeometry(.045,.01,8,20),mt,0,2.04,0);
      cyl(.06,.1,.14,ow('#c0483a'),0,.42,0);
      add(rb(.62,.12,.14,.04,.025),ow('#c0483a'),0,.34,0);
      for(var n=0;n<110;n++){var u=(n%37)/36-.5,z=(Math.floor(n/37)-1)*.045;
        pipa([V2(u*.56,.3,z),V2(u*.68,.17,z*1.2),V2(u*.82,.04,z*1.5)],.008,ow(n%4?'#c9a24a':'#a8822f'));}
    }else if(t==='pel'){
      cyl(.027,.027,1.7,al,0,1.1,0);cyl(.036,.036,.3,ow('#3f7fc0'),0,1.8,0);
      add(new THREE.TorusGeometry(.045,.01,8,20),mt,0,2,0);
      cyl(.055,.09,.14,ow('#3f7fc0'),0,.28,0);cyl(.17,.17,.06,ow('#3f7fc0'),0,.2,0);
      for(var n=0;n<46;n++){var a=n*2.4,r=.07+(n%5)*.022,ex=.34+(n%4)*.035;
        pipa([V2(Math.sin(a)*r,.2,Math.cos(a)*r),V2(Math.sin(a)*(r+.12),.09,Math.cos(a)*(r+.12)),V2(Math.sin(a+.15)*ex,.048,Math.cos(a+.15)*ex)],.016,mat(n%3?'#e8e2d4':'#8cc4e8'));}
    }else if(t==='kbuah'){
      keranjang(.38,.58,.32,1);
      var bola=function(c,x,y,z,r){var o=add(new THREE.SphereGeometry(r,24,18),ow(c),x,y,z);cyl(.008,.008,.06,tua,x,y+r,z);return o;};
      cyl(.45,.38,.18,an,0,.16,0);
      [['#d93a2f',-.25,.36,.14],['#f08c1e',.07,.35,.27],['#8fb83a',.29,.36,.05],['#d93a2f',.15,.37,-.24],['#f08c1e',-.18,.36,-.2],['#f08c1e',-.04,.49,.03]].forEach(function(f){bola(f[0],f[1],f[2],f[3],.14);});
      for(var n=0;n<14;n++)add(new THREE.SphereGeometry(.055,14,10),ow('#6a3f8a'),.2+(n%4)*.05-(n>9?.05:0),.55-Math.floor(n/4)*.045,.12+(n%3)*.045);
      [0,1,2].forEach(function(n){pipa([V2(-.4,.4+n*.03,.1-n*.09),V2(-.15,.56+n*.05,.02-n*.09),V2(.14,.5+n*.04,-.12-n*.07)],.048,ow('#f2c531'));});
    }else if(t==='kbaju'){
      keranjang(.34,.42,.46,1.6);
      [-1,1].forEach(function(d){pipa([V2(d*.66,.5,-.13),V2(d*.76,.6,-.07),V2(d*.76,.6,.07),V2(d*.66,.5,.13)],.028,tua);});
      add(rb(1.0,.3,.56,.1,.06),mat('#d8c8ae'),0,.3,0);
      [['#4a6a8f',-.28,.5],['#b8664a',.28,.5]].forEach(function(q){
        for(var n=0;n<3;n++){add(rb(.46,.075,.48,.025,.02),mat(n%2?'#f1ece2':q[0]),q[1],q[2]+n*.078,0).rotation.y=(n-1)*.05;}});
      rug.scale.set(1.2,1,.9);
    }else{
      rug.visible=false;
      [[-.25,1.85,1.3],[.3,1.35,1.3],[-.2,.85,1.5]].forEach(function(q){
        var x=q[0],y=q[1],w=q[2];
        add(rb(w,.06,.34,.012,.01),oak,x,y,0);
        [-1,1].forEach(function(d){var bxp=x+d*(w/2-.15);
          box(.04,.2,.025,mt,bxp,y-.12,-.155);box(.04,.025,.27,mt,bxp,y-.042,-.03);
          pipa([V2(bxp,y-.2,-.155),V2(bxp,y-.05,.08)],.012,mt);});
      });
      buku(-.8,-.2,1.88,0);pot(.2,1.88,0);
      pot(-.15,1.38,0);buku(.25,.85,1.38,0);
      buku(-.55,-.05,.88,0);add(rb(.3,.24,.04,.012,.01),leg,.3,1.0,-.02,-.12);
    }
    function RDm(){return ow('#c0483a');}
  }else if(['lampu','saklar','colokan','kipasatap','kipasberdiri'].indexOf(t)>=0){
    rug.visible=t==='kipasberdiri';
    var P1=ow('#f4f5f2'),BR=ow('#3f6fa8'),CR=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.6,roughness:.3});
    var V3=function(x,y,z){return new THREE.Vector3(x,y,z);};
    var cl=function(a,b,h,m,x,y,z,rx,rz){return add(new THREE.CylinderGeometry(a,b,h,36),m,x,y,z,rx,rz);};
    var tbg=function(pts,r,m){return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,r,8,false),m,0,0,0);};
    if(t==='lampu'){
      cl(.24,.24,.07,leg,0,2.35,0);cl(.014,.014,.5,mt,0,2.07,0);cl(.09,.11,.12,CR,0,1.8,0);
      add(new THREE.CylinderGeometry(.13,.62,.4,48,1,true),new THREE.MeshStandardMaterial({color:'#e0b25a',side:THREE.DoubleSide,emissive:'#6a4a10',roughness:.6}),0,1.55,0);
      add(new THREE.TorusGeometry(.62,.018,10,64),leg,0,1.35,0,Math.PI/2);
      var bh=new THREE.Mesh(new THREE.SphereGeometry(.15,28,20),new THREE.MeshBasicMaterial({color:'#fff6cf'}));bh.position.set(0,1.45,0);g.add(bh);
      cl(.065,.08,.12,CR,0,1.62,0);
      var pl=new THREE.PointLight(0xffd98a,1.1,6);pl.position.set(0,1.25,0);g.add(pl);
    }else if(t==='saklar'){
      add(rb(.8,1.0,.09,.08,.03),P1,0,1.4,0);
      add(rb(.62,.82,.03,.05,.012),ow('#e4e7e4'),0,1.4,.05);
      [-.145,.145].forEach(function(x,n){
        add(rb(.25,.56,.07,.04,.02),P1,x,1.4,.08,n?.09:-.09);
        add(new THREE.SphereGeometry(.018,10,8),new THREE.MeshBasicMaterial({color:n?'#8a9096':'#4fe07a'}),x,1.4+(n?-.18:.18),.135);});
      [.9,1.9].forEach(function(y){add(new THREE.SphereGeometry(.025,12,10),CR,0,y-.0,.045);});
    }else if(t==='colokan'){
      add(rb(1.3,.8,.09,.08,.03),P1,0,1.4,0);
      [-.31,.31].forEach(function(x){
        add(new THREE.TorusGeometry(.23,.025,10,48),ow('#d5d9d6'),x,1.4,.055);
        cl(.22,.22,.02,ow('#e4e7e4'),x,1.4,.045,Math.PI/2);
        [-.09,.09].forEach(function(dx){cl(.038,.038,.02,dkm,x+dx,1.4,.058,Math.PI/2);});
        [-.17,.17].forEach(function(dy){add(new THREE.BoxGeometry(.07,.04,.03),CR,x,1.4+dy,.062);});});
      // steker tertancap di lubang kanan
      cl(.19,.17,.14,dkm,.31,1.4,.125,Math.PI/2);
      tbg([V3(.31,1.4,.18),V3(.31,1.34,.3),V3(.34,1.0,.28),V3(.5,.6,.15),V3(.9,.5,.1)],.04,dkm);
    }else if(t==='kipasatap'){
      cl(.24,.2,.09,P1,0,2.2,0);cl(.035,.035,.45,CR,0,1.95,0);
      var r2=new THREE.Group();r2.position.set(0,1.66,0);g.add(r2);
      var pm=function(ge,m,x,y,z){var o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=true;r2.add(o);return o;};
      pm(new THREE.CylinderGeometry(.27,.27,.16,48),P1,0,0,0);
      pm(new THREE.TorusGeometry(.27,.022,10,48),CR,0,0,0).rotation.x=Math.PI/2;
      for(k=0;k<4;k++){var a=new THREE.Group();a.rotation.y=k*Math.PI/2;r2.add(a);
        var arm=new THREE.Mesh(new THREE.BoxGeometry(.26,.025,.1),CR);arm.position.set(.36,-.02,0);a.add(arm);
        var bd=new THREE.Mesh(rb(.95,.27,.025,.12,.01),oak2);bd.rotation.x=Math.PI/2+.17;bd.position.set(.93,-.02,0);bd.castShadow=true;a.add(bd);}
      pm(new THREE.SphereGeometry(.18,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshStandardMaterial({color:'#fff3cf',emissive:'#ffd98a',emissiveIntensity:.5}),0,-.08,0);
      g.userData.spinY=r2;
    }else{
      var CY=1.65;
      cl(.46,.5,.09,P1,0,.08,0);add(new THREE.TorusGeometry(.46,.014,8,64),BR,0,.125,0,Math.PI/2);
      ['#c0392b','#e4e7e4','#e4e7e4','#e4e7e4'].forEach(function(c,n){cl(.035,.035,.035,ow(c),-.15+n*.1,.135,.33);});
      cl(.06,.075,.75,P1,0,.5,0);cl(.085,.085,.1,BR,0,.88,0);cl(.035,.035,.62,CR,0,1.2,0);
      add(rb(.13,.2,.16,.04,.025),P1,0,1.47,-.1);
      cl(.15,.17,.34,P1,0,CY,-.13,Math.PI/2);cl(.03,.03,.1,BR,0,CY+.2,-.19);
      cl(.022,.022,.16,CR,0,CY,.08,Math.PI/2);
      var rt=new THREE.Group();rt.position.set(0,CY,.12);g.add(rt);
      var sh=new THREE.Shape();sh.moveTo(-.035,.07);sh.bezierCurveTo(-.15,.15,-.2,.38,-.03,.41);sh.bezierCurveTo(.14,.44,.2,.24,.045,.07);
      var dm=new THREE.MeshStandardMaterial({color:'#5b9bd5',side:THREE.DoubleSide,transparent:true,opacity:.85,roughness:.3});
      for(k=0;k<3;k++){var h=new THREE.Group();h.rotation.z=k*Math.PI*2/3;var m=new THREE.Mesh(new THREE.ShapeGeometry(sh,20),dm);m.rotation.y=.28;h.add(m);rt.add(h);}
      var hb=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.09,28),BR);hb.rotation.x=Math.PI/2;rt.add(hb);
      add(new THREE.TorusGeometry(.5,.02,10,72),CR,0,CY,.12);
      [[.4,.22],[.27,.255],[.15,.27],[.4,.03],[.27,.005]].forEach(function(q){add(new THREE.TorusGeometry(q[0],.005,6,64),CR,0,CY,q[1]);});
      for(k=0;k<32;k++){var an3=k*Math.PI/16,Q=function(r,z){return V3(Math.cos(an3)*r,CY+Math.sin(an3)*r,z);};
        tbg([Q(.1,.275),Q(.27,.255),Q(.4,.22),Q(.5,.12)],.0038,CR);tbg([Q(.15,0),Q(.27,.005),Q(.4,.03),Q(.5,.12)],.0038,CR);}
      cl(.1,.1,.025,BR,0,CY,.285,Math.PI/2);
      g.userData.spin=rt;
      rug.scale.set(.9,1,.9);
    }
  }else if(t==='bohlam'){
    rug.visible=false;
    var al=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.7,roughness:.3});
    add(new THREE.CylinderGeometry(.34,.34,.09,40),ow('#f4f5f2'),0,2.05,0);
    add(new THREE.CylinderGeometry(.19,.21,.24,36),ow('#f4f5f2'),0,1.89,0);
    add(new THREE.CylinderGeometry(.14,.14,.22,32),al,0,1.68,0);
    for(k=0;k<4;k++)add(new THREE.TorusGeometry(.14,.012,8,40),al,0,1.6+k*.05,0,Math.PI/2);
    var pr=[[0,0],[.15,.02],[.27,.12],[.31,.27],[.27,.43],[.17,.56],[.135,.68]].map(function(v){return new THREE.Vector2(v[0],v[1]);});
    var kaca=new THREE.Mesh(new THREE.LatheGeometry(pr,48),new THREE.MeshBasicMaterial({color:'#fff4c2',toneMapped:false}));kaca.position.y=.9;g.add(kaca);
    var cahaya=new THREE.Mesh(new THREE.SphereGeometry(.48,32,20),new THREE.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:.16,depthWrite:false}));cahaya.position.y=1.17;g.add(cahaya);
    var pl=new THREE.PointLight(0xffd98a,1,5);pl.position.set(0,.75,.3);g.add(pl);
  }else if(t==='cermin'){
    rug.visible=false;
    var cc=document.createElement('canvas');cc.width=256;cc.height=384;var x=cc.getContext('2d'),gr=x.createLinearGradient(0,0,256,384);
    gr.addColorStop(0,'#eef6f9');gr.addColorStop(.5,'#a9c3cf');gr.addColorStop(1,'#d5e6ec');x.fillStyle=gr;x.fillRect(0,0,256,384);
    x.strokeStyle='rgba(255,255,255,.75)';x.lineCap='round';
    [[30,150,120,40,16],[60,185,170,50,6],[140,340,225,235,10]].forEach(function(v){x.lineWidth=v[4];x.beginPath();x.moveTo(v[0],v[1]);x.lineTo(v[2],v[3]);x.stroke();});
    var ct=new THREE.CanvasTexture(cc);ct.encoding=THREE.sRGBEncoding;
    var bg=add(new THREE.CylinderGeometry(.66,.66,.07,64),leg,0,1.35,-.02,Math.PI/2);bg.scale.z=1.5;
    var kc2=new THREE.Mesh(new THREE.CircleGeometry(.61,64),new THREE.MeshBasicMaterial({map:ct,toneMapped:false}));kc2.position.set(0,1.35,.022);kc2.scale.y=1.52;g.add(kc2);
    add(new THREE.TorusGeometry(.63,.05,14,80),oak2,0,1.35,.025).scale.y=1.5;
    add(rb(.9,.07,.22,.02,.012),oak2,0,.3,.06);
    add(rb(.06,.1,.08,.01,.008),oak2,0,.37,0);
  }else if(/^(pintu|jendela|gerbang|garasi|pagar)/.test(t)){
    rug.visible=false;
    var kaca=new THREE.MeshStandardMaterial({color:'#bfe6f5',transparent:true,opacity:.24,roughness:.05,metalness:.1,side:THREE.DoubleSide,depthWrite:false});
    var al=new THREE.MeshStandardMaterial({color:'#b9c0c6',metalness:.7,roughness:.3}),putih=ow('#f1efe8'),hitam=ow('#2f3338');
    var kotak=function(par,w,h,d,m,x,y,z){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z||0);if(m!==kaca)o.castShadow=o.receiveShadow=true;par.add(o);return o;};
    var kusen=function(w,h,y0,m){[-1,1].forEach(function(d){kotak(g,.1,h+.1,.16,m,d*w/2,y0+h/2);});kotak(g,w+.1,.1,.16,m,0,y0+h);kotak(g,w+.1,.1,.16,m,0,y0);};
    // daun berbingkai, isi kaca
    var daunKaca=function(par,w,h,x,y,z,m,kolom,baris){
      var f=.08,n;[-1,1].forEach(function(d){kotak(par,f,h,.07,m,x+d*(w-f)/2,y,z);kotak(par,w-2*f,f,.07,m,x,y+d*(h-f)/2,z);});
      for(n=1;n<kolom;n++)kotak(par,.03,h-2*f,.045,m,x-w/2+n*w/kolom,y,z);
      for(n=1;n<baris;n++)kotak(par,w-2*f,.03,.045,m,x,y-h/2+n*h/baris,z);
      kotak(par,w-2*f,h-2*f,.012,kaca,x,y,z);
    };
    var engsel=function(x,y,z,ry){var q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);return q;};
    var gagang=function(par,x,y,z){var o=new THREE.Mesh(new THREE.SphereGeometry(.05,18,12),al);o.position.set(x,y,z+.06);par.add(o);kotak(par,.06,.18,.012,al,x,y-.02,z+.04);};
    var panel=function(par,w,h,x,y,m,m2){kotak(par,w,h,.07,m,x,y,0);
      [[.28,.62],[-.2,.82]].forEach(function(q){[-1,1].forEach(function(d){kotak(par,w*.32,h*q[1]*.42,.025,m2,x+d*w*.2,y+h*q[0],.042);});});};
    // serat kayu
    var wc=document.createElement('canvas');wc.width=wc.height=256;var w=wc.getContext('2d'),n;
    w.fillStyle='#fff';w.fillRect(0,0,256,256);
    for(n=0;n<80;n++){var xx=(n*47)%256;w.strokeStyle='rgba(90,50,20,'+(.1+(n%5)*.05)+')';w.lineWidth=1+n%3;w.beginPath();w.moveTo(xx,0);w.bezierCurveTo(xx+(n%9)-4,90,xx-(n%7)+3,170,xx,256);w.stroke();}
    var wt=new THREE.CanvasTexture(wc);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.encoding=THREE.sRGBEncoding;
    var kayu=function(c){return new THREE.MeshStandardMaterial({color:c,map:wt,roughness:.55});};
    var jati=kayu('#a5693a'),jati2=kayu('#7e4a26'),jati3=kayu('#bd8250');
    var emas=new THREE.MeshStandardMaterial({color:'#d9ac4e',metalness:.65,roughness:.3});
    var bulat=function(par,r,m,x,y,z){var o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);par.add(o);return o;};
    var timbul=function(par,x,y,wi,h){
      kotak(par,wi,h,.02,jati2,x,y,.043);
      [-1,1].forEach(function(d){kotak(par,wi+.04,.03,.04,jati3,x,y+d*h/2,.052);kotak(par,.03,h,.04,jati3,x+d*wi/2,y,.052);});
      var o=new THREE.Mesh(rb(wi*.72,h-wi*.28,.045,.02,.018),jati);o.position.set(x,y,.062);o.castShadow=true;par.add(o);
    };
    var tuas=function(par,x,y,arah){
      kotak(par,.09,.34,.018,emas,x,y-.04,.05);
      var a=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.08,14),emas);a.position.set(x,y,.095);a.rotation.x=Math.PI/2;par.add(a);
      kotak(par,.18,.036,.036,emas,x+arah*.07,y,.135);bulat(par,.022,hitam,x,y-.14,.062);
    };
    if(t==='pintupanel'){
      kusen(1.14,2.22,.05,jati2);[-1,1].forEach(function(d){kotak(g,.05,2.34,.06,jati3,d*.65,1.2,.09);});
      kotak(g,1.42,.11,.12,jati3,0,2.38,.04);kotak(g,1.28,.05,.1,jati2,0,2.46,.04);kotak(g,1.3,.05,.34,jati2,0,.035,.05);
      kotak(g,1.02,2.12,.07,jati,0,1.17);
      [-.23,.23].forEach(function(x){timbul(g,x,1.86,.34,.46);timbul(g,x,1.16,.34,.68);timbul(g,x,.45,.34,.46);});
      tuas(g,.43,1.1,-1);bulat(g,.028,emas,0,1.65,.045);
      [.4,1.17,1.94].forEach(function(y){kotak(g,.045,.17,.1,emas,-.52,y);});
    }else if(t==='pintuganda'){
      kusen(1.96,2.3,.05,jati2);[-1,1].forEach(function(d){kotak(g,.07,2.42,.08,jati3,d*1.08,1.24,.08);kotak(g,.13,.2,.13,jati2,d*1.08,.13,.08);});
      // ventilasi di atas pintu
      kusen(1.96,.42,2.35,jati2);for(n=0;n<13;n++)kotak(g,.035,.38,.05,jati3,-.84+n*.14,2.56);
      kotak(g,1.9,.035,.07,jati2,0,2.56);kotak(g,2.3,.1,.16,jati3,0,2.85,.03);kotak(g,2.08,.05,.34,jati2,0,.035,.05);
      [-1,1].forEach(function(d){var q=engsel(d*.93,0,0,d*.2),cx=-d*.46;
        kotak(q,.91,2.2,.07,jati,cx,1.2,0);
        timbul(q,cx,1.8,.58,.72);timbul(q,cx,.52,.58,.5);timbul(q,cx,1.13,.58,.4);
        var belah=kotak(q,.15,.15,.035,jati3,cx,1.8,.095);belah.rotation.z=Math.PI/4;bulat(q,.045,emas,cx,1.8,.115);
        tuas(q,-d*.82,1.13,d);
        [.45,1.2,1.95].forEach(function(y){kotak(q,.05,.18,.1,emas,-d*.015,y,0);});});
    }else if(t==='pintukayu'){
      kusen(1.2,2.22,.05,jati2);
      for(n=0;n<6;n++)kotak(g,.175,2.12,.07,n%2?jati:jati3,-.45+n*.18,1.17);
      [.4,1.17,1.94].forEach(function(y){kotak(g,1.07,.16,.04,jati2,0,y,.052);for(var m=0;m<7;m++)bulat(g,.022,hitam,-.45+m*.15,y,.078);});
      [.785,1.555].forEach(function(y){kotak(g,1.17,.11,.035,jati2,0,y,.05).rotation.z=Math.atan2(.6,1.02);});
      add(new THREE.TorusGeometry(.085,.016,10,32),hitam,.34,1.17,.105);bulat(g,.035,hitam,.34,1.255,.09);
    }else if(t==='gerbang'){
      var besi=ow('#26292e'),batu=ow('#d8d2c4');
      [-1,1].forEach(function(d){kotak(g,.34,2.2,.34,batu,d*1.72,1.1);kotak(g,.46,.1,.46,hitam,d*1.72,2.25);bulat(g,.13,new THREE.MeshBasicMaterial({color:'#ffe9a8'}),d*1.72,2.43,0);
        var lebar=1.5;
        for(n=0;n<10;n++){var u=.1+n*(lebar-.16)/9,x=d*(1.52-u),h=1.45+.45*Math.sin(u/lebar*Math.PI/2);
          kotak(g,.045,h-.12,.045,besi,x,(h+.12)/2);var tj=new THREE.Mesh(new THREE.ConeGeometry(.045,.13,10),emas);tj.position.set(x,h+.065,0);g.add(tj);}
        [.18,.75,1.32].forEach(function(y){kotak(g,1.52,.07,.07,besi,d*.78,y);});
        for(n=0;n<4;n++)add(new THREE.TorusGeometry(.12,.016,8,28),emas,d*(.25+n*.34),1.035,0);
        [.35,1.2].forEach(function(y){kotak(g,.1,.12,.1,hitam,d*1.53,y);});});
      kotak(g,.1,.22,.12,emas,0,.9,.03);
    }else if(t==='garasi'){
      var dinding=ow('#d8d2c4'),daun=ow('#6f7f91'),muda=ow('#8798aa'),alur=ow('#3d4753'),genteng=ow('#a8483a');
      // dinding belakang daun pintu: menutup penuh dari lantai sampai balok atas
      kotak(g,2.74,2.1,.08,alur,0,1.05,-.02);
      for(n=0;n<5;n++){var y=.05+n*.41+.205;
        kotak(g,2.68,.4,.07,daun,0,y,.025);
        kotak(g,2.68,.025,.03,muda,0,y+.185,.065);
        for(k=0;k<4;k++){var x=-.99+k*.66;
          if(n===3){
            kotak(g,.56,.28,.02,hitam,x,y,.062);
            kotak(g,.5,.22,.012,new THREE.MeshStandardMaterial({color:'#9fd0ea',roughness:.08,metalness:.35}),x,y,.074);
            kotak(g,.018,.22,.016,al,x,y,.082);kotak(g,.5,.018,.016,al,x,y,.082);
          }else{
            kotak(g,.57,.29,.018,alur,x,y,.062);
            var o=add(rb(.5,.22,.045,.02,.015),muda,x,y,.075);
          }}
        // engsel di sambungan panel
        if(n<4)[-1.3,-.66,0,.66,1.3].forEach(function(x){kotak(g,.05,.11,.016,al,x,.05+(n+1)*.41,.088);
          [-.032,.032].forEach(function(d){bulat(g,.009,hitam,x,.05+(n+1)*.41+d,.098);});});
      }
      // pegangan dan kunci
      [-.45,.45].forEach(function(x){kotak(g,.26,.035,.035,hitam,x,.67,.14);[-.11,.11].forEach(function(d){kotak(g,.03,.03,.06,hitam,x+d,.67,.11);});});
      bulat(g,.045,al,0,.67,.095);kotak(g,.012,.045,.012,hitam,0,.67,.14);
      kotak(g,2.72,.06,.12,hitam,0,.03,.03);
      // tiang bata, rel, lampu
      [-1,1].forEach(function(d){
        kotak(g,.3,2.12,.3,dinding,d*1.49,1.06);
        for(n=0;n<12;n++){kotak(g,.31,.014,.31,alur,d*1.49,.17*(n+1));kotak(g,.014,.17,.012,alur,d*(1.49+(n%2?.06:-.06)),.17*n+.085,.152);}
        kotak(g,.05,2.1,.07,al,d*1.335,1.05,.09);
        kotak(g,.1,.04,.12,hitam,d*1.49,1.82,.2);kotak(g,.1,.16,.1,new THREE.MeshBasicMaterial({color:'#ffe6a0'}),d*1.49,1.72,.22);kotak(g,.13,.03,.13,hitam,d*1.49,1.62,.22);
      });
      // balok atas dan atap genteng
      kotak(g,3.28,.34,.34,dinding,0,2.27);
      kotak(g,3.34,.05,.4,hitam,0,2.11,0);
      var atap=new THREE.Group();atap.position.set(0,2.55,.14);atap.rotation.x=.45;g.add(atap);
      kotak(atap,3.46,.06,.66,genteng,0,0,0);
      for(n=0;n<22;n++){var gt=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.68,12),genteng);gt.rotation.x=Math.PI/2;gt.position.set(-1.65+n*.157,.03,0);gt.castShadow=true;atap.add(gt);}
      kotak(g,3.4,.16,.2,dinding,0,2.47,-.06);
      // lantai landai
      kotak(g,2.7,.025,.55,ow('#8d8f91'),0,.013,.34);
    }else if(t==='pagar'){
      var cat=ow('#f1efe8');
      [-1.75,-.62,.62,1.75].forEach(function(x){kotak(g,.15,1.3,.15,jati2,x,.65);var tp=new THREE.Mesh(new THREE.ConeGeometry(.13,.14,4),jati2);tp.position.set(x,1.37,0);tp.rotation.y=Math.PI/4;g.add(tp);});
      var bilah=function(par,x,h){kotak(par,.11,h,.04,cat,x,h/2+.08,.06);var tp=new THREE.Mesh(new THREE.ConeGeometry(.078,.11,4),cat);tp.position.set(x,h+.135,.06);tp.rotation.y=Math.PI/4;tp.scale.z=.35;par.add(tp);};
      [-1,1].forEach(function(d){for(n=0;n<6;n++)bilah(g,d*(.76+n*.17),.9);[.3,.78].forEach(function(y){kotak(g,1.05,.08,.05,cat,d*1.185,y,.02);});});
      var q=engsel(-.54,0,0,-.5);
      for(n=0;n<6;n++)bilah(q,.07+n*.188,.98+.14*Math.sin(n/5*Math.PI));
      [.3,.82].forEach(function(y){kotak(q,1.08,.08,.05,cat,.535,y,.02);kotak(q,.16,.05,.03,hitam,.06,y,.09);});
      kotak(q,1.1,.07,.035,cat,.535,.56,.02).rotation.z=Math.atan2(.52,.98);bulat(q,.045,hitam,.96,.66,.11);
    }else if(t==='jendelaatas'){
      kusen(1.4,1.2,.8,jati2);
      var q2=new THREE.Group();q2.position.set(0,1.95,.04);q2.rotation.x=-.65;g.add(q2);
      daunKaca(q2,1.29,1.09,0,-.545,0,jati,2,1);
      kotak(q2,.22,.045,.06,emas,0,-1.045,.06);
      [-.67,.67].forEach(function(x){
        var A=new THREE.Vector3(x,1.15,.06),B=new THREE.Vector3(x,1.95-.8*Math.cos(.65),.04+.8*Math.sin(.65)),v=B.clone().sub(A);
        var o=add(new THREE.CylinderGeometry(.014,.014,v.length(),10),al,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());});
      kotak(g,1.6,.08,.28,jati3,0,.74,.05);
    }else if(t==='jendelaindo'){
      var hijau=kayu('#3f8a66'),krem=kayu('#efe3c0');
      kusen(1.7,1.5,.6,krem);kusen(1.7,.42,2.1,krem);
      // lubang angin
      for(n=0;n<11;n++)kotak(g,.04,.38,.06,hijau,-.7+n*.14,2.31);
      kotak(g,1.66,.035,.08,krem,0,2.31);
      kotak(g,.07,1.5,.1,krem,0,1.35);
      // kaca di belakang teralis
      [-.42,.42].forEach(function(x){kotak(g,.76,1.4,.012,kaca,x,1.35,-.03);for(n=0;n<3;n++)kotak(g,.022,1.4,.022,hitam,x-.19+n*.19,1.35,.02);});
      // daun krepyak terbuka
      [-1,1].forEach(function(d){var q=engsel(d*.82,0,.09,d*2.2),cx=-d*.4;
        [-1,1].forEach(function(e){kotak(q,.09,1.4,.07,hijau,cx+e*.355,1.35,0);});
        [.69,1.35,2.01].forEach(function(y){kotak(q,.8,.1,.07,hijau,cx,y,0);});
        for(n=0;n<14;n++){var y=.8+n*.083+(n>6?.075:0);kotak(q,.63,.075,.018,hijau,cx,y,0).rotation.x=.6;}
        bulat(q,.035,emas,-d*.73,1.35,.06);});
      kotak(g,1.96,.09,.34,krem,0,.54,.06);
      [-.7,.7].forEach(function(x){kotak(g,.1,.16,.2,krem,x,.43,.05);});
    }else if(t==='pintukaca'){
      kusen(1.1,2.2,.05,hitam);daunKaca(g,1,2.1,0,1.15,0,hitam,2,4);
      kotak(g,.045,.5,.04,al,.37,1.15,.1);kotak(g,.04,.04,.1,al,.37,1.35,.05);kotak(g,.04,.04,.1,al,.37,.95,.05);
    }else if(t==='pintugeser'){
      kusen(2.4,2.2,.05,al);daunKaca(g,1.25,2.1,-.56,1.15,-.045,al,1,1);daunKaca(g,1.25,2.1,.2,1.15,.045,al,1,1);
      kotak(g,.04,.4,.05,hitam,-.33,1.15,.1);
    }else if(t==='pintulipat'){
      kusen(2.2,2.2,.05,leg);
      var lw=.55,sd=.5,x0=-1.05;
      for(k=0;k<4;k++){var an=(k%2?-sd:sd),q=engsel(x0,0,k%2?-lw*Math.sin(sd):0,an);daunKaca(q,lw,2.1,lw/2,1.15,0,oak2,1,3);x0+=lw*Math.cos(sd);}
      kotak(g,2.2,.05,.07,al,0,2.18,0);
    }else if(t==='jendelatunggal'){
      kusen(1.1,1.4,.7,leg);daunKaca(g,1,1.3,0,1.4,0,oak,2,2);gagang(g,.4,1.4,0);
    }else if(t==='jendelaganda'){
      kusen(1.7,1.4,.7,putih);
      [-1,1].forEach(function(d){var q=engsel(d*.8,0,.03,d*.7);daunKaca(q,.79,1.3,-d*.395,1.4,0,putih,1,2);gagang(q,-d*.71,1.4,0);});
      kotak(g,1.95,.09,.34,putih,0,.65,.05);
    }else if(t==='jendelageser'){
      kusen(2.2,1.3,.75,al);daunKaca(g,1.14,1.2,-.5,1.4,-.04,al,1,1);daunKaca(g,1.14,1.2,.33,1.4,.04,al,1,1);
      kotak(g,.035,.24,.04,hitam,-.18,1.4,.095);
    }else if(t==='jendelabulat'){
      add(new THREE.TorusGeometry(.7,.08,18,80),leg,0,1.4,0);
      add(new THREE.CircleGeometry(.68,64),kaca,0,1.4,0).castShadow=false;
      kotak(g,1.36,.045,.07,leg,0,1.4);kotak(g,.045,1.36,.07,leg,0,1.4);
    }else if(t==='jendelalengkung'){
      [-1,1].forEach(function(d){kotak(g,.09,1.2,.14,putih,d*.6,1.2);});kotak(g,1.35,.11,.24,putih,0,.6);kotak(g,1.2,.06,.1,putih,0,1.8);
      add(new THREE.TorusGeometry(.6,.05,14,64,Math.PI),putih,0,1.8,0);
      add(new THREE.CircleGeometry(.6,48,0,Math.PI),kaca,0,1.8,0).castShadow=false;
      kotak(g,1.14,1.2,.012,kaca,0,1.2);
      kotak(g,.04,1.8,.06,putih,0,1.5);kotak(g,1.2,.04,.06,putih,0,1.2);
      [-1,1].forEach(function(d){kotak(g,.035,.6,.05,putih,d*.212,2.012).rotation.z=-d*Math.PI/4;});
    }else{
      kusen(1.3,1.4,.7,leg);kotak(g,.06,1.4,.12,leg,0,1.4);
      [-.325,.325].forEach(function(x){for(k=0;k<7;k++){
        var bl=new THREE.Group();bl.position.set(x,.85+k*.185,0);bl.rotation.x=.6;g.add(bl);
        kotak(bl,.56,.2,.012,kaca,0,0);kotak(bl,.045,.21,.025,al,-.28,0);kotak(bl,.045,.21,.025,al,.28,0);}});
    }
  }else if(t==='vas'){
    var prof=[[0,0],[.18,0],[.3,.15],[.32,.32],[.22,.52],[.11,.66],[.11,.76],[.16,.82]].map(function(q){return new THREE.Vector2(q[0],q[1]);});
    var vm=new THREE.MeshStandardMaterial({color:'#4a6a8f',roughness:.2,side:THREE.DoubleSide});
    add(new THREE.LatheGeometry(prof,40),vm,0,.03,0);
    add(new THREE.TorusGeometry(.29,.012,8,48),ow('#e6c27a'),0,.38,0,Math.PI/2);
    var fc=['#d9455f','#f2b134','#f4f1ea','#e77fa8','#d9455f','#f2b134','#e77fa8'];
    for(k=0;k<7;k++){var an=k*2.4,r=k?.17+.04*(k%3):0,fx=Math.cos(an)*r,fz=Math.sin(an)*r,fy=1.28+(k*37%5)*.07,dy=fy-.65;
      var st=add(new THREE.CylinderGeometry(.01,.01,Math.hypot(fx,dy,fz),8),ow('#4f8f55'),fx/2,.65+dy/2,fz/2);
      st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(fx,dy,fz).normalize());
      for(var j=0;j<6;j++){var pa=j*Math.PI/3,pt=add(new THREE.SphereGeometry(.055,12,8),ow(fc[k]),fx+Math.cos(pa)*.06,fy,fz+Math.sin(pa)*.06);pt.scale.y=.45;}
      add(new THREE.SphereGeometry(.04,12,8),ow('#8a5a20'),fx,fy+.015,fz);
      var lf=add(new THREE.SphereGeometry(.08,10,8),ow('#4f8f55'),fx*.7,.65+dy*.65,fz*.7);lf.scale.set(1,.25,.5);lf.rotation.y=-an;}
    rug.scale.set(.7,1,.7);
  }else if(t==='belajar'){
    [[-.78,-.34],[-.78,.34]].forEach(function(q){lg(q[0],q[1],.74,1.2);});
    add(rb(1.75,.07,.84,.02,.015),oak,0,.775,0);
    add(new THREE.BoxGeometry(.54,.745,.76),oak2,.55,.3725,0);
    add(new THREE.BoxGeometry(.95,.1,.03),oak2,-.22,.695,-.32);
    [.18,.4,.62].forEach(function(y){add(rb(.49,.2,.025,.01,.006),oak,.55,y,.385);add(rb(.14,.025,.03,.008,.005),mt,.55,y,.405);});
    add(rb(.46,.025,.32,.01,.008),mt,-.15,.825,.06);
    add(rb(.46,.3,.025,.01,.008),mt,-.15,.98,-.12,-.2);
    add(new THREE.PlaneGeometry(.41,.25),new THREE.MeshBasicMaterial({color:'#6fa8dc'}),-.15,.982,-.103,-.2);
    ['#b8664a','#5d7f68','#4a6a8f','#e0b25a'].forEach(function(c,j){add(rb(.07,.28-j%2*.04,.2,.008,.006),ow(c),.45+j*.085,.95-j%2*.02,-.25);});
    add(new THREE.CylinderGeometry(.11,.12,.03,20),mt,-.65,.825,-.2);
    function link(a,b,r){var v=new THREE.Vector3().subVectors(b,a),o=add(new THREE.CylinderGeometry(r,r,v.length(),10),mt,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());}
    var P0=new THREE.Vector3(-.65,.83,-.2),P1=new THREE.Vector3(-.65,1.22,-.2),P2=new THREE.Vector3(-.5,1.34,-.1);
    link(P0,P1,.016);link(P1,P2,.016);
    add(new THREE.SphereGeometry(.028,12,10),mt,P1.x,P1.y,P1.z);
    add(new THREE.SphereGeometry(.035,12,10),mt,P2.x,P2.y,P2.z);
    var ax=new THREE.Vector3(-.25,1,-.2).normalize(),C=P2.clone().addScaledVector(ax,-.08);
    add(new THREE.CylinderGeometry(.04,.14,.17,28,1,true),new THREE.MeshStandardMaterial({color:'#e0b25a',side:THREE.DoubleSide}),C.x,C.y,C.z).quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ax);
    var B=P2.clone().addScaledVector(ax,-.12);add(new THREE.SphereGeometry(.05,14,10),new THREE.MeshBasicMaterial({color:'#fff3c4'}),B.x,B.y,B.z);
    var ch=chair();ch.position.set(-.18,0,.72);ch.rotation.y=Math.PI;g.add(ch);
    rug.scale.set(1.7,1,1.4);
  }else if(t==='ac'){
    rug.visible=false;
    var wm=ow('#f2f4f5');
    add(rb(1.8,.56,.4,.12,.07),wm,0,1.5,0);
    add(rb(1.68,.3,.03,.03,.012),ow('#e4e9ec'),0,1.57,.2);
    add(rb(1.5,.09,.02,.02,.008),dkm,0,1.32,.2);
    add(rb(1.48,.025,.14,.008,.006),wm,0,1.29,.25,.5);
    for(k=0;k<9;k++)add(new THREE.BoxGeometry(.012,.07,.03),mt,-.64+k*.16,1.32,.21);
    for(k=0;k<5;k++)add(new THREE.BoxGeometry(1.5,.008,.02),mt,0,1.78,-.12+k*.06);
    add(new THREE.BoxGeometry(.16,.07,.012),new THREE.MeshBasicMaterial({color:'#123c4a'}),.58,1.55,.222);
    add(new THREE.SphereGeometry(.014,10,8),new THREE.MeshBasicMaterial({color:'#4fe07a'}),.72,1.55,.222);
    // remote
    add(rb(.2,.44,.06,.05,.02),wm,.6,.8,.1);
    add(new THREE.BoxGeometry(.13,.12,.01),new THREE.MeshBasicMaterial({color:'#9fc7b5'}),.6,.91,.135);
    for(k=0;k<6;k++)add(new THREE.SphereGeometry(.022,10,8),k?mt:ow('#c0392b'),.565+(k%2)*.07,.78-Math.floor(k/2)*.07,.13);
  }else if(t==='setkayu'){
    var wc=document.createElement('canvas');wc.width=wc.height=256;var w=wc.getContext('2d');w.fillStyle='#d9b27c';w.fillRect(0,0,256,256);
    for(k=0;k<90;k++){var yy=(k*53)%256;w.strokeStyle='rgba(120,78,38,'+(.12+(k%5)*.05)+')';w.lineWidth=1+k%3;w.beginPath();w.moveTo(0,yy);w.bezierCurveTo(80,yy+(k%7)-3,170,yy-(k%9)+4,256,yy);w.stroke();}
    var wt=new THREE.CanvasTexture(wc);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.encoding=THREE.sRGBEncoding;
    var wd=new THREE.MeshStandardMaterial({map:wt,roughness:.75});
    function seat(len){
      var q=new THREE.Group();
      function b(wi,h,d,x,y,z){var o=new THREE.Mesh(new THREE.BoxGeometry(wi,h,d),wd);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;q.add(o);}
      [-1,1].forEach(function(sd){var x=sd*(len/2-.05);b(.1,.62,.1,x,.31,.3);b(.1,1.05,.1,x,.525,-.3);b(.14,.06,.74,x,.65,0);b(.06,.08,.52,x,.2,0);});
      [-.22,-.07,.08,.23].forEach(function(z){b(len-.2,.05,.13,0,.43,z);});
      b(len-.2,.1,.05,0,.37,.3);
      [.68,.84,1.0].forEach(function(y){b(len-.2,.11,.045,0,y,-.3);});
      g.add(q);return q;
    }
    seat(2.1).position.set(0,0,-.85);
    var s1=seat(.85);s1.position.set(-1.6,0,.4);s1.rotation.y=Math.PI/2;
    var s2=seat(.85);s2.position.set(1.6,0,.4);s2.rotation.y=-Math.PI/2;
    add(new THREE.BoxGeometry(1.4,.08,.75),wd,0,.46,.35);
    add(new THREE.BoxGeometry(1.2,.04,.55),wd,0,.18,.35);
    [[-.62,.06],[.62,.06],[-.62,.64],[.62,.64]].forEach(function(q){add(new THREE.BoxGeometry(.09,.43,.09),wd,q[0],.215,q[1]);});
    rug.scale.set(2.7,1,2);
  }else{
    [[-.16,-.11],[.16,-.11],[-.16,.11],[.16,.11]].forEach(function(p){lg(p[0],p[1],.34,1.1);});
    add(rb(.46,.26,.38,.02,.012),oak,0,.47,0);
    add(rb(.4,.16,.025,.02,.012),oak2,0,.47,.19);
    add(new THREE.SphereGeometry(.02,10,8),mt,0,.47,.215);
    add(rb(.52,.05,.42,.02,.015),oak2,0,.595,0);
    add(new THREE.CylinderGeometry(.06,.07,.04,16),ow('#efe6d6'),-.1,.64,-.05);
    add(new THREE.CylinderGeometry(.015,.015,.2,8),mt,-.1,.74,-.05);
    add(new THREE.CylinderGeometry(.09,.14,.17,20,1,true),new THREE.MeshStandardMaterial({color:'#f6ecd2',emissive:'#ffd98a',emissiveIntensity:.35,side:THREE.DoubleSide,roughness:.9}),-.1,.88,-.05);
    add(rb(.2,.03,.14,.01,.01),ow('#5d7f68'),.13,.64,.05).rotation.y=.3;
    rug.scale.set(.9,1,.8);
  }
  return g;
}
var colors=[['Abu','#7d8794'],['Krem','#d8c8ae'],['Hijau','#5d7f68'],['Terakota','#b8664a'],['Biru','#4a6a8f']];
var models=[['Set sofa tamu',0,11.5,.5,'paket'],['TV & salon',0,10,.9,'tv'],['Lemari baju',0,9,1.05,'lemari'],['Rak sepatu',0,6.2,.5,'sepatu'],['Kasur',0,11,.6,'kasur'],['Meja kamar',0,4.2,.4,'nakas'],['Kulkas',0,8.5,1.05,'kulkas'],['Meja makan',0,8,.55,'makan'],['Rak piring',0,7.2,.8,'rakpiring'],['Kursi kayu',0,5,.65,'kursi'],['Kipas tembok',0,4.8,1.3,'kipas'],['Gantungan baju',0,7.5,1.05,'gantungan'],['Vas bunga',0,5,.75,'vas'],['Meja belajar',0,6.8,.7,'belajar'],['AC',0,5.8,1.3,'ac'],['Set kursi kayu',0,10.5,.45,'setkayu'],['Gantungan tembok',0,5.8,1.4,'gtembok'],['Jam dinding',0,4.6,1.4,'jam'],['Lukisan',0,6.5,1.4,'lukisan'],['Mesin cuci',0,6.2,.7,'cuci'],['Kompor & gas',0,7.8,.6,'kompor'],['Tempat baju kotor',0,5.2,.55,'bajukotor'],['Ember bulat besar',0,5.8,.35,'emberbulat'],['Ember panjang',0,6,.25,'emberpanjang'],['Ember kecil',0,4,.4,'emberkecil'],['Sampah dalam rumah',0,4.8,.55,'sampahrumah'],['Sampah depan rumah',0,7.2,.65,'sampahdepan'],['Kardus',0,6.4,.5,'kardus'],['Galon',0,5,.6,'galon'],['Dingklik',0,3.8,.3,'dingklik'],['Lemari plastik kecil',0,6,.7,'lemariplastik'],['Kalender',0,5.8,1.5,'kalender'],['Lemari panjang',0,8.8,.65,'bufet'],['Rak buku',0,7.8,1.05,'rakbuku'],['Sapu',0,7,1.0,'sapu'],['Pel lantai',0,7,1.0,'pel'],['Keranjang buah',0,4.4,.35,'kbuah'],['Keranjang pakaian',0,5.4,.4,'kbaju'],['Rak tembok',0,6.8,1.4,'rakdinding'],['Lampu gantung',0,5.2,1.75,'lampu'],['Saklar',0,4,1.4,'saklar'],['Colokan',0,4.6,1.2,'colokan'],['Kipas atap',0,7,1.8,'kipasatap'],['Kipas berdiri',0,7,1.05,'kipasberdiri'],['Lampu bohlam',0,5,1.4,'bohlam'],['Cermin dinding',0,6.5,1.3,'cermin'],['Pintu panel',0,7,1.25,'pintupanel'],['Pintu ganda',0,8.4,1.45,'pintuganda'],['Pintu kaca',0,6.8,1.15,'pintukaca'],['Pintu geser',0,8,1.15,'pintugeser'],['Pintu lipat',0,7.8,1.15,'pintulipat'],['Jendela kayu',0,5.4,1.4,'jendelatunggal'],['Jendela ganda',0,6.6,1.4,'jendelaganda'],['Jendela geser',0,7.2,1.4,'jendelageser'],['Jendela bulat',0,5.2,1.4,'jendelabulat'],['Jendela lengkung',0,6.4,1.5,'jendelalengkung'],['Jendela nako',0,5.6,1.4,'jendelanako'],['Pintu kayu',0,6.8,1.15,'pintukayu'],['Pintu gerbang',0,9.8,1.2,'gerbang'],['Pintu garasi',0,9.4,1.35,'garasi'],['Pintu pagar',0,9,0.75,'pagar'],['Jendela buka atas',0,5.8,1.4,'jendelaatas'],['Jendela khas Indonesia',0,7.8,1.5,'jendelaindo']];
return {build:build,buildOther:buildOther,models:models};})();
