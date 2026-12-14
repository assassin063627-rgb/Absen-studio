var PERABOT=(function(){var g;
// kotak membulat
function rb(w,h,d,r,bv){
  var X=w/2-bv,Y=h/2-bv,sh=new THREE.Shape();r=Math.min(r,X,Y);
  sh.moveTo(-X+r,-Y);sh.lineTo(X-r,-Y);sh.quadraticCurveTo(X,-Y,X,-Y+r);sh.lineTo(X,Y-r);sh.quadraticCurveTo(X,Y,X-r,Y);
  sh.lineTo(-X+r,Y);sh.quadraticCurveTo(-X,Y,-X,Y-r);sh.lineTo(-X,-Y+r);sh.quadraticCurveTo(-X,-Y,-X+r,-Y);
  var g=new THREE.ExtrudeGeometry(sh,{depth:d-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:4,curveSegments:8});g.center();return g;
}

function std(c,r,mt){return new THREE.MeshStandardMaterial({color:c,roughness:r===undefined?.6:r,metalness:mt||0});}
var wc=document.createElement('canvas');wc.width=wc.height=256;var w=wc.getContext('2d'),n;
w.fillStyle='#fff';w.fillRect(0,0,256,256);
for(n=0;n<80;n++){var yy=(n*47)%256;w.strokeStyle='rgba(110,65,25,'+(.08+(n%5)*.045)+')';w.lineWidth=1+n%3;w.beginPath();w.moveTo(0,yy);w.bezierCurveTo(90,yy+(n%9)-4,170,yy-(n%7)+3,256,yy);w.stroke();}
var wt=new THREE.CanvasTexture(wc);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.encoding=THREE.sRGBEncoding;
function kayu(c){return new THREE.MeshStandardMaterial({color:c,map:wt,roughness:.55});}
var muda=kayu('#d4a56a'),sedang=kayu('#a86f3e'),tua=kayu('#74482a'),besi=std('#33383f',.4,.5),al=std('#b9c0c6',.3,.7),putih=std('#f4f3ee'),hitam=std('#22252a'),
    kaca=new THREE.MeshStandardMaterial({color:'#bfe6f5',transparent:true,opacity:.22,roughness:.05,depthWrite:false});
var g;
function box(wi,h,d,m,x,y,z,par){var o=new THREE.Mesh(new THREE.BoxGeometry(wi,h,d),m);o.position.set(x,y,z);if(m!==kaca)o.castShadow=o.receiveShadow=true;(par||g).add(o);return o;}
function mesh(geo,m,x,y,z,par){var o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||g).add(o);return o;}
function cyl(a,b,h,m,x,y,z,par){return mesh(new THREE.CylinderGeometry(a,b,h,24),m,x,y,z,par);}
function bola(r,m,x,y,z,par){return mesh(new THREE.SphereGeometry(r,18,12),m,x,y,z,par);}
function teks(isi,wi,h,x,y,z,bg,fg,par){var c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/wi);var q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,c.width,c.height);q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';q.font='bold '+Math.round(c.height*.62)+'px sans-serif';q.fillText(isi,256,c.height/2);var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return mesh(new THREE.PlaneGeometry(wi,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),x,y,z,par);}
var warna=['#b8433a','#3f6fa8','#3f8a55','#e0a830','#7a4a8f','#e8dcc4','#2d3e50','#c9703a'];
function deretBuku(x0,x1,y,z,seed){var x=x0,i=seed;while(x<x1-.07){var wi=.045+(i*7%4)*.012,h=.26+(i*5%4)*.022;box(wi,h,.24,std(warna[(i*3+seed)%8]),x+wi/2,y+h/2,z);box(wi*.7,.02,.004,putih,x+wi/2,y+h*.76,z+.122);x+=wi+.005;i++;}}
function kursi(x,z,m){var k=new THREE.Group();k.position.set(x,0,z);g.add(k);
  [-.22,.22].forEach(function(a){box(.05,.46,.05,besi,a,.23,-.2,k);box(.05,.98,.05,besi,a,.49,.22,k);box(.035,.035,.42,besi,a,.16,.01,k);});
  box(.54,.06,.52,m,0,.49,0,k);box(.54,.2,.04,m,0,.87,.25,k);box(.54,.08,.04,m,0,.68,.25,k);return k;}
function dua(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r===undefined?.35:r,side:THREE.DoubleSide});}
function tex(isi,bg,fg){var c=document.createElement('canvas');c.width=512;c.height=192;var q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,192);q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';q.font='bold 66px sans-serif';q.fillText(isi,256,100);var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function tri(w,h){var s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);return new THREE.ShapeGeometry(s);}
// garis nat ubin di atas lantai (garis z sedikit lebih tinggi agar tidak sebidang)
function ubin(w,d,y,cx,cz,n){var c=std('#aeb6ba',.6),i;for(i=1;i<n;i++){box(w,.002,.014,c,cx,y+.001,cz-d/2+i*d/n);box(.014,.0045,d,c,cx-w/2+i*w/n,y+.00225,cz);}}
function berdiri(judul,mat){
  [-1,1].forEach(function(d){box(.1,.06,.55,tua,d*.95,.03,0);box(.08,2.14,.08,tua,d*.95,1.13,0);bola(.06,tua,d*.95,2.26,0);});
  box(2.0,1.3,.07,sedang,0,1.3,0);box(1.86,1.16,.02,mat,0,1.3,.04);
  box(1.7,.24,.06,tua,0,2.08,0);teks(judul,1.4,.16,0,2.08,.032,'#74482a','#fff');
  [-1,1].forEach(function(d){[-1,1].forEach(function(e){bola(.028,al,d*.9,1.3+e*.55,.056);});});
}
function piala(x,y,z,m,s){box(.13*s,.035*s,.13*s,hitam,x,y+.0175*s,z);cyl(.012*s,.02*s,.1*s,m,x,y+.085*s,z);cyl(.07*s,.03*s,.11*s,m,x,y+.19*s,z);
  [-1,1].forEach(function(d){mesh(new THREE.TorusGeometry(.04*s,.008*s,6,12),m,x+d*.08*s,y+.2*s,z);});bola(.022*s,m,x,y+.265*s,z);}
var B={
 siswa:function(){
  // meja ganda dengan laci terbuka
  // tinggi meja 0,73 m dan kolong laci 0,61 m: pas untuk karakter duduk di bangku 0,34 m (paha tidak menabrak laci)
  box(1.5,.06,.66,muda,0,.70,0);box(1.52,.025,.68,tua,0,.6575,0);box(1.38,.02,.52,sedang,0,.62,-.03);
  box(1.38,.1,.025,sedang,0,.6,-.29);[-.69,0,.69].forEach(function(x){box(.025,.04,.52,sedang,x,.645,-.03);});
  [-.7,.7].forEach(function(x){[-.28,.28].forEach(function(z){box(.06,.66,.06,besi,x,.33,z);cyl(.04,.045,.025,hitam,x,.012,z);});box(.04,.04,.56,besi,x,.14,0);});
  box(1.4,.04,.04,besi,0,.14,-.1);
  box(.42,.025,.3,std('#3f6fa8'),-.36,.745,.03).rotation.y=.12;box(.4,.012,.28,putih,-.36,.764,.03).rotation.y=.12;
  var p=cyl(.012,.012,.28,std('#e0a830'),.28,.742,.05);p.rotation.z=Math.PI/2;p.rotation.y=.5;
  box(.2,.07,.09,std('#b8433a'),.45,.765,-.14);
  // bangku panjang bersandaran
  box(1.4,.06,.38,muda,0,.46,.68);box(1.4,.18,.045,muda,0,.85,.87);
  [-.62,.62].forEach(function(x){box(.06,.44,.06,besi,x,.22,.54);box(.06,.94,.05,besi,x,.47,.84);box(.045,.045,.34,besi,x,.16,.69);});
  box(1.24,.04,.04,besi,0,.16,.69);
  return [1.3,1.1,.6,6,.7];},
 papan:function(){
  var c=document.createElement('canvas');c.width=1024;c.height=512;var q=c.getContext('2d');q.fillStyle='#f8faf9';q.fillRect(0,0,1024,512);
  q.fillStyle='#1f3f8a';q.font='bold 54px sans-serif';q.fillText('Hari, tanggal:',60,90);q.fillText('Pelajaran: Matematika',60,170);
  q.fillStyle='#22252a';q.font='48px sans-serif';q.fillText('12 + 8 = 20',90,280);q.fillText('7 × 6 = 42',90,360);
  q.strokeStyle='#b8433a';q.lineWidth=6;q.beginPath();q.moveTo(680,390);q.lineTo(920,390);q.lineTo(800,210);q.closePath();q.stroke();
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  box(2.66,1.38,.05,putih,0,1.4,-.03);mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),0,1.4,.001);
  [-1,1].forEach(function(d){box(2.76,.07,.09,al,0,1.4+d*.685,0);box(.07,1.44,.09,al,d*1.345,1.4,0);
    [-1,1].forEach(function(e){box(.11,.11,.11,besi,d*1.345,1.4+e*.685,0);});});
  box(2.2,.04,.17,al,0,.66,.1);box(2.2,.05,.02,al,0,.695,.18);
  ['#22252a','#1f3f8a','#b8433a'].forEach(function(col,i){var s=cyl(.025,.025,.22,std(col),-.6+i*.28,.705,.1);s.rotation.z=Math.PI/2;});
  box(.24,.08,.1,std('#3f6fa8'),.55,.72,.1);box(.24,.02,.1,hitam,.55,.69,.1);
  return [0,0,1.35,6.8,0];},
 sepatu:function(){
  // tidak ada bidang yang berimpit: papan rak masuk ke dalam tiang samping
  [-1.05,0,1.05].forEach(function(x){box(.06,1.14,.42,tua,x,.57,0);});
  [.1,.45,.8].forEach(function(y){[-.525,.525].forEach(function(x){box(1.01,.045,.38,muda,x,y,.005);});});
  box(2.22,.06,.46,muda,0,1.165,0);
  box(2.1,1.04,.025,sedang,0,.62,-.198);
  [.1225,.4725,.8225].forEach(function(y,r){for(var k=0;k<4;k++){var cx=-.78+k*.52,m=std(k===1&&r===0?'#3f6fa8':'#22252a');
    [-.09,.09].forEach(function(dx){box(.14,.035,.3,putih,cx+dx,y+.0185,.01);
      mesh(rb(.132,.1,.18,.04,.02),m,cx+dx,y+.082,-.045);
      mesh(rb(.128,.06,.13,.025,.018),m,cx+dx,y+.063,.085);
      for(var j=0;j<3;j++)box(.07,.008,.012,putih,cx+dx,y+.098,.06+j*.03);});}});
  box(.94,.18,.04,tua,0,1.285,.1);
  teks('RAK SEPATU',.9,.15,0,1.285,.128,'#74482a','#fff');
  return [1.6,.8,.65,6.4,0];},
 guru:function(){
  box(1.8,.07,.9,sedang,0,.8,0);box(1.84,.025,.94,tua,0,.755,0);
  [-.58,.58].forEach(function(x){box(.52,.745,.78,sedang,x,.373,0);
    [.17,.39,.61].forEach(function(y){box(.44,.18,.025,muda,x,y,-.402);box(.16,.028,.035,al,x,y,-.425);});});
  box(.68,.52,.035,muda,0,.47,.34);
  box(.34,.02,.24,std('#b8433a'),-.55,.848,.05);
  for(var i=0;i<4;i++)box(.34,.045,.25,std(warna[i+1]),.55,.86+i*.046,.05).rotation.y=(i-1.5)*.06;
  var gl=bola(.14,std('#3f7fc0',.35),.05,1.05,.14);bola(.075,std('#4f9a55'),.12,1.1,.22).scale.z=.7;cyl(.015,.015,.12,al,.05,.88,.14);cyl(.09,.1,.025,tua,.05,.848,.14);
  cyl(.06,.05,.14,std('#3f8a55'),-.15,.905,-.15);['#e0a830','#1f3f8a','#b8433a'].forEach(function(c,i){cyl(.008,.008,.2,std(c),-.17+i*.025,1.02,-.15).rotation.z=(i-1)*.2;});
  teks('MEJA GURU',.5,.1,0,.6,.362,'#74482a','#fff');
  var k=kursi(0,-.72,tua);k.rotation.y=Math.PI;
  return [1.7,1.4,.6,6.6,0];},
 lemari:function(){
  box(1.7,2.1,.04,tua,0,1.1,-.27);[-.85,.85].forEach(function(x){box(.06,2.1,.58,sedang,x,1.1,0);});
  [.1,.82,1.12,1.62,2.15].forEach(function(y){box(1.7,.05,.56,sedang,0,y,0);});
  box(1.82,.08,.64,tua,0,2.21,0);box(1.76,.1,.6,tua,0,.05,0);
  // bawah: pintu kayu
  [-.42,.42].forEach(function(x){box(.8,.66,.035,sedang,x,.46,.29);box(.62,.48,.025,muda,x,.46,.315);bola(.028,al,x>0?.08:-.08,.5,.34);});
  // atas: pintu kaca, isi map arsip
  [.845,1.145,1.645].forEach(function(y,r){for(var i=0;i<11;i++){var h=r===0?.22:.38;box(.11,h,.3,std(warna[(i+r*3)%8]),-.7+i*.14,y+h/2,-.04);box(.07,.07,.004,putih,-.7+i*.14,y+h*.65,.113);}});
  [-.42,.42].forEach(function(x){[-.38,.38].forEach(function(d){box(.055,1.3,.04,sedang,x+d,1.48,.29);});
    [.855,1.48,2.105].forEach(function(y){box(.8,.055,.04,sedang,x,y,.29);});box(.72,1.2,.01,kaca,x,1.48,.29);box(.025,.2,.045,al,x>0?.08:-.08,1.45,.33);});
  return [1.5,.9,1.15,8.4,0];},
 perpus:function(){
  [-1.35,0,1.35].forEach(function(x){box(.07,2.25,.48,tua,x,1.125,0);});
  box(2.7,2.2,.035,sedang,0,1.12,-.22);
  var lab=['FIKSI','SAINS','SEJARAH','BAHASA','KAMUS'];
  [.1,.52,.94,1.36,1.78,2.22].forEach(function(y,r){box(2.76,.055,.5,muda,0,y,0);
    if(r<5){deretBuku(-1.3,-.05,y+.028,.03,r*2+1);deretBuku(.05,r%2?.95:1.3,y+.028,.03,r*3+2);
      if(r%2){var b=box(.07,.28,.24,std(warna[r]),1.07,y+.165,.03);b.rotation.z=.3;}
      teks(lab[r],.32,.055,-.65,y,.253,'#f4f3ee','#22252a');}});
  teks('PERPUSTAKAAN',1.5,.2,0,2.4,.245,'#2d3e50','#ffffff');box(1.58,.24,.05,tua,0,2.4,.215);
  box(2.86,.05,.56,tua,0,2.265,0);
  return [2.1,.9,1.25,9.6,0];},
 gerbang:function(){
  var tembok=std('#e8e2d2',.9),merah=std('#a8483a'),emas=std('#d9ac4e',.3,.6),biru=std('#2f4f7f',.4,.4);
  [-1,1].forEach(function(d){
    // pilar, tembok samping, lampu
    box(.46,2.3,.46,tembok,d*1.75,1.15,0);box(.52,.28,.52,merah,d*1.75,.14,0);box(.58,.1,.58,merah,d*1.75,2.35,0);
    cyl(.05,.07,.12,hitam,d*1.75,2.46,0);bola(.13,new THREE.MeshBasicMaterial({color:'#ffe9a8'}),d*1.75,2.62,0);
    box(.9,1.1,.2,tembok,d*2.43,.55,0);box(.96,.08,.28,merah,d*2.43,1.14,0);
    // daun gerbang besi (terbuka ke dalam, berengsel di pilar)
    var hx=d*1.52,dn=new THREE.Group();dn.position.set(hx,0,0);dn.rotation.y=-d*Math.PI/2*.92;g.add(dn);
    for(var i=0;i<9;i++){var x=d*(.08+i*.175)-hx,h=1.7-i*.025;box(.045,h-.1,.045,biru,x,(h+.1)/2,0,dn);mesh(new THREE.ConeGeometry(.045,.13,10),emas,x,h+.065,0,dn);}
    [.18,.8,1.35].forEach(function(y){box(1.5,.07,.07,biru,d*.775-hx,y,0,dn);});
    box(.08,1.6,.08,biru,d*.06-hx,.85,0,dn);box(.07,1.5,.08,biru,d*1.5-hx,.8,0,dn);
    [.35,1.25].forEach(function(y){box(.1,.12,.12,hitam,d*1.52,y,0);});
  });
  // lengkung papan nama, menumpu di kedua pilar
  [-1,1].forEach(function(d){box(.14,.55,.14,tembok,d*1.75,2.67,-.18);});
  box(3.7,.5,.12,biru,0,3.02,-.18);box(3.8,.07,.18,emas,0,3.3,-.18);box(3.8,.07,.18,emas,0,2.74,-.18);
  teks((window.NAMA_SEKOLAH||'SEKOLAH MENENGAH ATAS'),3.3,.36,0,3.02,-.115,'#2f4f7f','#ffffff');
  return [3.2,1,1.55,12,0];},
 kantin:function(){
  var daun=std('#3f8a55');
  box(1.8,.07,.8,muda,0,.76,0);box(1.82,.03,.82,tua,0,.715,0);
  [-.76,.76].forEach(function(x){[-.3,.3].forEach(function(z){box(.07,.71,.07,besi,x,.355,z);});box(.05,.05,.6,besi,x,.2,0);});
  box(1.52,.05,.05,besi,0,.2,0);
  // empat kursi, sandaran di sisi luar
  [-.45,.45].forEach(function(x){kursi(x,.74,muda);var k=kursi(x,-.74,muda);k.rotation.y=Math.PI;});
  [[-.45,.2],[.45,-.2]].forEach(function(q){cyl(.17,.12,.07,putih,q[0],.83,q[1]);bola(.09,std('#e0a830'),q[0],.87,q[1]).scale.y=.5;
    cyl(.05,.04,.15,std('#c9703a'),q[0]+.27,.87,q[1]);cyl(.007,.007,.2,std('#b8433a'),q[0]+.28,.98,q[1]).rotation.z=-.25;});
  cyl(.05,.06,.2,std('#b8433a'),-.05,.895,0);cyl(.05,.06,.2,daun,.09,.895,0);cyl(.02,.03,.05,putih,-.05,1.02,0);cyl(.02,.03,.05,putih,.09,1.02,0);
  return [1.6,1.4,.55,7,0];},
 gazebo:function(){
  var atap=std('#a8483a',.7),R=1.5,i;
  cyl(R,R+.06,.3,std('#b7b2a6',.9),0,.15,0).geometry.dispose();
  g.children[g.children.length-1].geometry=new THREE.CylinderGeometry(R,R+.06,.3,6);
  mesh(new THREE.CylinderGeometry(R-.06,R-.06,.06,6),muda,0,.33,0);
  var P=function(i,r){var a=i*Math.PI/3;return [Math.sin(a)*r,Math.cos(a)*r];};
  for(i=0;i<6;i++){var q=P(i,1.3);cyl(.06,.07,1.8,tua,q[0],1.26,q[1]);
    // balok atas, pagar dan bangku (sisi depan terbuka)
    var a=(i+.5)*Math.PI/3,m=1.3*Math.cos(Math.PI/6),sisi=new THREE.Group();sisi.rotation.y=a;g.add(sisi);
    box(1.36,.14,.1,sedang,0,2.09,m,sisi);
    if(i!==0&&i!==5){box(1.3,.07,.06,sedang,0,.95,m,sisi);for(var k=0;k<7;k++)box(.04,.58,.035,muda,-.54+k*.18,.65,m,sisi);
      box(1.0,.06,.3,muda,0,.64,m-.18,sisi);[-.4,.4].forEach(function(x){box(.06,.26,.24,tua,x,.49,m-.17,sisi);});}}
  var c=mesh(new THREE.ConeGeometry(1.75,.8,6),atap,0,2.55,0);
  for(i=0;i<6;i++){var e=P(i,1.75),A=new THREE.Vector3(e[0],2.17,e[1]),T=new THREE.Vector3(0,2.97,0),v=T.clone().sub(A);
    var o=cyl(.035,.035,v.length(),tua,(A.x+T.x)/2,(A.y+T.y)/2,(A.z+T.z)/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());}
  cyl(.1,.2,.14,tua,0,2.98,0);bola(.1,std('#d9ac4e',.3,.6),0,3.13,0);
  // meja bundar di tengah
  cyl(.07,.1,.4,tua,0,.56,0);cyl(.45,.45,.06,sedang,0,.78,0);
  box(.5,.1,.36,std('#b7b2a6'),0,.05,R+.12);
  return [2.2,2.2,1.4,10.5,0];},
 etalase:function(){
  var emas=std('#d9ac4e',.3,.7),tray=std('#dfe6ea',.2),led=new THREE.MeshBasicMaterial({color:'#fff4cf'});
  // badan konter
  box(2.0,.1,.6,hitam,0,.05,0);box(2.2,.8,.7,sedang,0,.5,0);box(2.3,.06,.8,tua,0,.93,0);
  box(2.0,.7,.02,muda,0,.5,.36);
  [-.5,.5].forEach(function(x){box(.84,.42,.012,sedang,x,.4,.376);cyl(.012,.012,.16,al,x*.32,.4,.396);});
  box(1.7,.12,.012,tua,0,.73,.376);teks('JAJANAN SEKOLAH',1.6,.09,0,.73,.384,'#74482a','#ffffff');
  box(1.9,.015,.012,emas,0,.84,.376);box(1.9,.015,.012,emas,0,.165,.376);
  var rl=cyl(.022,.022,2.0,al,0,.22,.44);rl.rotation.z=Math.PI/2;[-.9,.9].forEach(function(x){box(.03,.03,.12,al,x,.22,.42);});
  // rangka etalase kaca
  [-.9,.9].forEach(function(x){[-.25,.15].forEach(function(z){box(.04,.75,.04,al,x,1.335,z);});});
  box(1.84,.04,.5,al,0,1.73,-.05);
  box(1.8,.7,.01,kaca,0,1.335,-.25);[-.9,.9].forEach(function(x){box(.01,.7,.4,kaca,x,1.335,-.05);});
  box(1.8,.02,.04,al,0,.97,.15);box(1.8,.02,.04,al,0,1.69,.15);
  box(.92,.66,.006,kaca,-.44,1.335,.1535);box(.92,.66,.006,kaca,.44,1.335,.1455);
  box(.012,.16,.014,al,-.03,1.335,.1635);box(.012,.16,.014,al,.03,1.335,.1355);
  // rak, lampu LED, label harga
  box(1.76,.02,.38,tray,0,1.2,-.05);box(1.76,.02,.38,tray,0,1.45,-.05);
  box(1.7,.012,.02,led,0,1.704,.12);box(1.7,.01,.02,led,0,1.185,.12);box(1.7,.01,.02,led,0,1.435,.12);
  [1.225,1.475].forEach(function(y){box(1.76,.03,.012,al,0,y,.134);for(var k=0;k<6;k++)box(.1,.025,.004,putih,-.7+k*.28,y,.142);});
  // isi baris bawah: kue dan donat
  for(var k=0;k<4;k++){var x=-.7+k*.45;cyl(.12,.12,.02,putih,x,.97,-.05);
    if(k%2===0){var c=bola(.08,std(warna[(k*3)%8]),x,.99,-.05);c.scale.y=.6;bola(.02,std('#b8433a'),x,1.04,-.05);}
    else{for(var j=0;j<3;j++){var d=mesh(new THREE.TorusGeometry(.05,.02,8,16),std(warna[(j+k)%8],.6),x-.04+j*.04,1.0+j*.03,-.05+(j%2?.03:-.03));d.rotation.x=Math.PI/2;}}}
  // baris tengah: snack
  for(var k=0;k<8;k++){box(.14,.2,.06,std(warna[k%8]),-.75+k*.21,1.31,-.05);box(.1,.05,.004,putih,-.75+k*.21,1.33,-.018);}
  // baris atas: botol dan toples kerupuk
  for(var k=0;k<6;k++){var bx=-.7+k*.22;cyl(.035,.035,.2,std(warna[(k+2)%8],.3),bx,1.56,-.05);cyl(.015,.015,.04,putih,bx,1.68,-.05);}
  mesh(new THREE.CylinderGeometry(.09,.09,.24,24,1,true),dua('#bfe6f5',.1),.75,1.58,-.05);cyl(.07,.07,.2,std('#e8c36a'),.75,1.57,-.05);cyl(.095,.095,.02,hitam,.75,1.71,-.05);
  // papan nama di atas etalase
  box(1.3,.18,.04,tua,0,1.84,-.05);teks('KANTIN SEHAT',1.1,.1,0,1.84,-.028,'#74482a','#ffffff');
  // sisi kiri: gelas, sedotan, bakul gorengan
  cyl(.045,.035,.12,putih,-1.02,1.02,-.1);cyl(.045,.035,.12,putih,-1.02,1.1,-.1);
  mesh(new THREE.CylinderGeometry(.05,.05,.14,20,1,true),dua('#bfe6f5',.2),-1.0,1.03,.1);
  for(var k=0;k<5;k++)cyl(.004,.004,.16,std(warna[k]),-1.0+(k-2)*.012,1.12,.1);
  cyl(.12,.1,.08,std('#c9955a',.9),-1.0,1.0,.28);for(var k=0;k<5;k++)bola(.035,std('#c98a3a',.8),-1.0+Math.cos(k*1.26)*.05,1.05,.28+Math.sin(k*1.26)*.05);
  // sisi kanan: kasir
  box(.22,.1,.2,hitam,1.03,1.01,0);var sc=box(.16,.1,.02,std('#7fc4e0',.2),1.03,1.1,-.05);sc.rotation.x=-.4;box(.2,.012,.1,putih,1.03,1.066,.14);
  return [2.4,1.2,1.1,7.6,0];},
 pengumuman:function(){
  var cc=document.createElement('canvas');cc.width=cc.height=256;var q=cc.getContext('2d');q.fillStyle='#c9955a';q.fillRect(0,0,256,256);
  for(var i=0;i<1400;i++){q.fillStyle=['#b27f48','#d8a96c','#9c6a3a'][i%3];q.fillRect((i*53)%256,(i*97)%256,2+i%3,2);}
  var ct=new THREE.CanvasTexture(cc);ct.encoding=THREE.sRGBEncoding;
  berdiri('PENGUMUMAN',new THREE.MeshStandardMaterial({map:ct,roughness:1}));
  [[-.62,1.56,.52,.38,'#ffffff',.05,'UPACARA'],[0,1.55,.44,.46,'#ffe9a8',-.04,'JADWAL'],[.62,1.56,.5,.38,'#cfe6f5',-.05,'LOMBA'],
   [-.58,1.0,.44,.4,'#f6c9c9',-.06,'LIBUR'],[.02,1.0,.5,.38,'#d6f0d0',.03,'PIKET'],[.62,1.0,.4,.42,'#ffffff',.05,'DESEMBER']].forEach(function(p,i){
    var w=p[2],h=p[3],s=new THREE.Group();s.position.set(p[0],p[1],.056);s.rotation.z=p[5];g.add(s);
    box(w,h,.006,std(p[4],.8),0,0,0,s);
    teks(p[6],w*.78,.055,0,h/2-.075,.0045,i===5?'#b8433a':'#1f3f8a','#ffffff',s);
    if(i===5){for(var r=0;r<4;r++)for(var c=0;c<5;c++)box(.055,.045,.002,std((r+c)%6===0?'#b8433a':'#e9ecef',.8),-.12+c*.06,h/2-.15-r*.055,.0045,s);}
    else for(var k=0;k<4;k++)box(w*(k===3?.45:.78),.012,.002,std('#6a6f78'),k===3?-w*.16:0,h/2-.15-k*.055,.0045,s);
    bola(.02,std(warna[i%4]),0,h/2-.014,.012,s);
  });
  box(1.9,.04,.12,tua,0,.63,.09);box(1.9,.03,.01,tua,0,.665,.15);
  [['#22252a',-.7],['#1f3f8a',-.64],['#b8433a',-.58]].forEach(function(m){var s=cyl(.014,.014,.2,std(m[0]),m[1],.673,.1);s.rotation.z=Math.PI/2;});
  box(.2,.07,.08,std('#3f6fa8'),.6,.685,.1);box(.1,.012,.04,al,.75,.656,.1);cyl(.05,.05,.04,std('#3f8a55'),.9,.67,.1);
  return [1.6,.9,1.3,7.4,0];},
 keset:function(){
  var c=document.createElement('canvas');c.width=512;c.height=320;var q=c.getContext('2d');
  q.fillStyle='#6b4a2f';q.fillRect(0,0,512,320);
  for(var i=0;i<1400;i++){q.fillStyle=['#8a6a45','#4f3420','#a07f55'][i%3];q.fillRect((i*73)%512,(i*131)%320,3,8);}
  q.strokeStyle='#d9ac4e';q.lineWidth=10;q.strokeRect(18,18,476,284);
  q.fillStyle='#f1e8da';q.font='bold 56px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('SELAMAT',256,120);q.fillText('DATANG',256,200);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  var k1=std('#3a2a1c',1),rb1=std('#241810',1);
  // keset sabut berbingkai karet
  box(1.26,.04,.78,k1,-.6,.02,0);
  [-1,1].forEach(function(d){box(1.34,.05,.04,rb1,-.6,.025,d*.41);box(.04,.05,.78,rb1,-.6+d*.65,.025,0);});
  var m=mesh(new THREE.PlaneGeometry(1.24,.76),new THREE.MeshStandardMaterial({map:t,roughness:1}),-.6,.043,0);m.rotation.x=-Math.PI/2;
  [-.75,-.5].forEach(function(x){box(.12,.03,.28,putih,x,.065,.0);box(.11,.05,.18,hitam,x,.105,-.045);box(.1,.02,.06,std('#3f6fa8'),x,.14,.05);});
  // keset karet berlubang
  box(.7,.03,.46,std('#2d6a5a',.9),.95,.015,0);
  [-1,1].forEach(function(d){box(.74,.04,.03,std('#1f4a3e',.9),.95,.02,d*.245);box(.03,.04,.46,std('#1f4a3e',.9),.95+d*.355,.02,0);});
  for(var a=0;a<5;a++)for(var b=0;b<3;b++)cyl(.04,.04,.004,hitam,.95-.26+a*.13,.032,-.14+b*.14);
  // keset bulat bertingkat
  cyl(.42,.42,.03,std('#a8483a',.95),.15,.015,.95);cyl(.33,.33,.034,std('#e8dcc4',.95),.15,.017,.95);
  cyl(.2,.2,.038,std('#a8483a',.95),.15,.019,.95);cyl(.08,.08,.042,std('#e8dcc4',.95),.15,.021,.95);
  return [0,0,.1,5.4,0];},
 wcjongkok:function(){
  var krem=std('#d8dde0',.5),biru=std('#4a8fb5',.35),air=std('#6fc3e8',.1),gm=std('#e0a830'),muda2=std('#bfe0ef',.4),gr=std('#7b8a92',.5);
  box(1.62,.08,1.9,krem,0,.04,.1);ubin(1.62,1.9,.08,0,.1,5);
  box(1.68,1.7,.06,krem,0,.93,-.88);box(1.68,.12,.01,biru,0,.9,-.845);box(.06,1.1,1.9,krem,-.78,.63,.1);
  // kloset jongkok: bak oval, cincin, lubang, injakan bergerigi
  var pan=cyl(.27,.27,.1,putih,0,.13,.3);pan.scale.z=1.7;
  var rm=mesh(new THREE.TorusGeometry(.17,.012,8,24),putih,0,.185,.3);rm.rotation.x=Math.PI/2;rm.scale.y=1.7;
  var lub=cyl(.15,.15,.01,hitam,0,.185,.3);lub.scale.z=1.7;
  [-1,1].forEach(function(d){box(.24,.09,.4,putih,d*.34,.125,.55);for(var k=0;k<4;k++)box(.2,.008,.025,krem,d*.34,.1715,.4+k*.09);});
  // bak mandi berubin, bibir, garis ubin, air, gayung
  box(.9,.1,.5,biru,0,.13,-.6);
  [-1,1].forEach(function(d){box(.06,.6,.5,biru,d*.42,.48,-.6);box(.78,.6,.06,biru,0,.48,-.6+d*.22);});
  box(.9,.02,.08,muda2,0,.79,-.81);box(.9,.02,.08,muda2,0,.79,-.39);[-1,1].forEach(function(d){box(.08,.02,.34,muda2,d*.41,.79,-.6);});
  box(.78,.02,.38,air,0,.7,-.6);
  [-.3,-.15,0,.15,.3].forEach(function(x){box(.008,.5,.004,gr,x,.48,-.348);});[.3,.45,.6].forEach(function(y){box(.78,.008,.004,gr,0,y,-.349);});
  cyl(.07,.055,.1,gm,.1,.74,-.6);var hd=box(.22,.02,.025,gm,.24,.78,-.6);hd.rotation.z=.35;
  // keran
  var p=cyl(.02,.02,.24,al,-.25,1.0,-.76);p.rotation.x=Math.PI/2;cyl(.02,.02,.1,al,-.25,.95,-.65);cyl(.03,.03,.02,al,-.25,1.1,-.8);box(.1,.015,.015,al,-.25,1.12,-.8);
  // gantungan dan kantong, ember
  var hk=cyl(.015,.015,.06,al,.5,1.3,-.82);hk.rotation.x=Math.PI/2;box(.18,.3,.03,std('#3f6fa8'),.5,1.12,-.82);
  cyl(.13,.1,.28,std('#3f6fa8',.5),.6,.22,-.2);var hb=mesh(new THREE.TorusGeometry(.12,.008,6,18,Math.PI),al,.6,.36,-.2);
  return [0,0,.6,7.8,0];},
 wcduduk:function(){
  var krem=std('#d8dde0',.5),pb=dua('#f4f3ee',.3),air=std('#9fd4e6',.1),biru=std('#4a8fb5',.35);
  box(1.62,.08,1.42,krem,0,.04,.24);ubin(1.62,1.42,.08,0,.24,4);
  box(1.68,1.7,.06,krem,0,.93,-.5);box(1.68,.12,.01,biru,0,.9,-.465);box(.06,1.1,1.42,krem,-.78,.63,.24);
  // badan kloset
  cyl(.15,.19,.3,putih,0,.23,.1);box(.36,.56,.26,putih,0,.355,-.3);
  var bowl=mesh(new THREE.CylinderGeometry(.24,.16,.26,28,1,true),pb,0,.5,.12);bowl.scale.z=1.3;
  var w=cyl(.15,.15,.01,air,0,.44,.12);w.scale.z=1.3;
  var seat=mesh(new THREE.TorusGeometry(.22,.04,12,32),putih,0,.655,.12);seat.rotation.x=-Math.PI/2;seat.scale.y=1.3;
  [-1,1].forEach(function(d){box(.06,.03,.05,al,d*.1,.69,-.16);});
  // tutup dudukan terbuka
  var lg=new THREE.Group();lg.position.set(0,.69,-.17);lg.rotation.x=-1.25;g.add(lg);
  var ld=mesh(new THREE.CylinderGeometry(.22,.22,.025,28),putih,0,0,.29,lg);ld.scale.z=1.3;
  // tangki, tombol flush ganda, gulungan tisu cadangan
  box(.55,.42,.2,putih,0,.84,-.37);box(.6,.04,.24,putih,0,1.07,-.37);
  [-.07,.07].forEach(function(x){cyl(.03,.03,.02,al,x,1.1,-.37);});
  cyl(.05,.05,.1,putih,.2,1.14,-.37);cyl(.02,.02,.002,hitam,.2,1.191,-.37);
  // tisu dinding, semprotan, sikat, tong sampah
  box(.15,.03,.03,al,.55,.85,-.44);var rl=cyl(.05,.05,.12,putih,.55,.85,-.4);rl.rotation.z=Math.PI/2;
  box(.04,.1,.03,al,-.45,.8,-.45);cyl(.025,.02,.12,al,-.45,.9,-.44);cyl(.01,.01,.4,hitam,-.45,.55,-.44);
  cyl(.07,.06,.3,putih,.55,.23,-.3);cyl(.01,.01,.5,hitam,.55,.55,-.3);bola(.045,std('#3f6fa8'),.55,.32,-.3);
  cyl(.1,.09,.3,std('#b7b2a6',.5),-.55,.23,-.3);cyl(.105,.105,.02,std('#8a8f94',.5),-.55,.4,-.3);box(.08,.02,.06,hitam,-.55,.1,-.17);
  return [0,0,.65,7.2,0];},
 wastafel:function(){
  var cv=document.createElement('canvas');cv.width=cv.height=256;var q=cv.getContext('2d');
  var gr=q.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#e3f1f7');gr.addColorStop(1,'#b3cfdc');q.fillStyle=gr;q.fillRect(0,0,256,256);
  q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.moveTo(40,256);q.lineTo(110,0);q.lineTo(150,0);q.lineTo(80,256);q.fill();q.beginPath();q.moveTo(170,256);q.lineTo(210,100);q.lineTo(230,100);q.lineTo(190,256);q.fill();
  var mt=new THREE.CanvasTexture(cv);mt.encoding=THREE.sRGBEncoding;var cermin=new THREE.MeshBasicMaterial({map:mt,toneMapped:false});
  var led=new THREE.MeshBasicMaterial({color:'#fff6d8'}),mar=std('#cfd6d8',.3),dk=std('#b9c4ca',.5);
  box(2.8,2.5,.08,std('#dfe9ee',.35),0,1.25,-.35);
  for(var y=.3;y<2.45;y+=.3)box(2.8,.008,.006,dk,0,y,-.307);for(var x=-1.2;x<1.3;x+=.4)box(.008,2.5,.004,dk,x,1.25,-.3085);
  // meja, backsplash, lemari bawah
  box(2.0,.08,.6,mar,0,.9,-.02);box(2.0,.15,.03,mar,0,1.015,-.295);
  box(1.9,.08,.5,hitam,0,.04,-.04);box(1.96,.78,.56,sedang,0,.47,-.02);
  [-.48,.48].forEach(function(x){box(.94,.7,.02,muda,x,.47,.27);box(.74,.5,.012,sedang,x,.47,.286);cyl(.012,.012,.18,al,x*.21,.47,.31);});
  // dua wastafel vessel, keran, cermin berbingkai dan lampu
  [-.5,.5].forEach(function(x){
    mesh(new THREE.CylinderGeometry(.24,.17,.15,32,1,true),dua('#f4f3ee',.3),x,1.015,0);
    cyl(.17,.17,.01,putih,x,.945,0);cyl(.03,.03,.012,al,x,.952,0);
    var rim=mesh(new THREE.TorusGeometry(.24,.015,8,32),putih,x,1.09,0);rim.rotation.x=Math.PI/2;
    cyl(.025,.025,.3,al,x,1.09,-.27);var sp=cyl(.02,.02,.2,al,x,1.24,-.17);sp.rotation.x=Math.PI/2;box(.1,.015,.015,al,x,1.28,-.27);
    box(.95,1.05,.03,tua,x,1.875,-.295);mesh(new THREE.PlaneGeometry(.85,.95),cermin,x,1.875,-.2785);box(.7,.03,.04,led,x,2.43,-.29);
  });
  // sabun, sikat gigi, tempat sabun
  cyl(.045,.045,.14,std('#3f8a55'),0,1.01,-.15);cyl(.012,.012,.06,putih,0,1.11,-.15);box(.05,.012,.012,putih,.02,1.145,-.15);
  cyl(.04,.035,.1,putih,.88,.99,-.1);[['#3f6fa8',-.015],['#b8433a',0],['#3f8a55',.015]].forEach(function(b){var s=cyl(.007,.007,.2,std(b[0]),.88+b[1],1.07,-.1);s.rotation.z=b[1]*8;});
  box(.12,.02,.08,putih,-.88,.95,-.1);box(.07,.03,.05,std('#e8708a'),-.88,.975,-.1);
  // handuk dan dispenser tisu di dinding
  var bar=cyl(.012,.012,.5,al,1.2,1.3,-.27);bar.rotation.z=Math.PI/2;[-1,1].forEach(function(d){box(.025,.025,.06,al,1.2+d*.24,1.3,-.28);});
  box(.4,.7,.03,std('#3f8a8a',.9),1.2,.95,-.25);box(.4,.03,.003,putih,1.2,.75,-.2335);box(.4,.03,.003,putih,1.2,.68,-.2335);
  box(.3,.4,.15,putih,-1.2,1.45,-.235);box(.2,.04,.004,hitam,-1.2,1.28,-.158);box(.16,.1,.006,putih,-1.2,1.22,-.157);
  return [0,0,1.2,8.6,0];},
 rakbuku:function(){
  [-.66,-.22,.22,.66].forEach(function(x){box(.04,1.18,.34,sedang,x,.6,0);});
  box(1.32,1.25,.02,tua,0,.64,-.155);
  [.02,.41,.8,1.19].forEach(function(y){box(1.4,.04,.36,muda,0,y,0);});
  [.02,.41,.8].forEach(function(y,r){for(var c=0;c<3;c++){var cx=-.44+c*.44;
    box(.1,.03,.004,putih,cx,y,.182);teks('ABC'.charAt(c)+(r+1),.09,.025,cx,y,.187,'#ffffff','#22252a');
    if((r+c)%3===0){for(var j=0;j<4;j++)box(.34,.05,.24,std(warna[(r*3+c+j)%8]),cx,y+.045+j*.05,.02).rotation.y=(j-1.5)*.05;}
    else{deretBuku(cx-.18,cx+.18,y+.02,0,r*3+c+1);if(c===1)box(.02,.2,.1,al,cx+.17,y+.12,.05);}}});
  // rehal dengan buku terbuka dan globe di atas rak
  var s=new THREE.Group();s.position.set(-.35,1.33,.02);s.rotation.x=-.6;g.add(s);
  box(.42,.02,.3,tua,0,0,0,s);box(.19,.02,.26,putih,-.1,.02,0,s);box(.19,.02,.26,putih,.1,.02,0,s);box(.02,.025,.27,std('#b8433a'),0,.018,0,s);box(.42,.03,.03,tua,0,.005,.16,s);
  box(.4,.12,.05,tua,-.35,1.27,-.1);
  cyl(.08,.08,.02,tua,.4,1.22,0);cyl(.012,.012,.12,al,.4,1.29,0);bola(.11,std('#3f6fa8',.5),.4,1.43,0);
  var eq=mesh(new THREE.TorusGeometry(.113,.005,6,28),al,.4,1.43,0);eq.rotation.x=Math.PI/2;bola(.04,std('#3f8a55'),.44,1.45,.09);bola(.035,std('#3f8a55'),.34,1.4,.09);
  return [1.6,.9,.75,6.2,0];},
 piagam:function(){
  var emas=std('#d9ac4e',.25,.8),perak=std('#c8ced3',.25,.8),perun=std('#b0713a',.3,.7),merah=std('#b8433a'),led=new THREE.MeshBasicMaterial({color:'#fff4cf'});
  [-.92,.92].forEach(function(x){box(.06,2.18,.55,tua,x,1.21,0);});
  box(1.78,2.3,.03,sedang,0,1.15,-.26);box(1.66,2.1,.004,std('#7a1f2b',1),0,1.2,-.2435);
  box(2.04,.1,.65,tua,0,2.35,0);box(1.98,.12,.58,tua,0,.06,0);
  [.75,1.2,1.65].forEach(function(y){box(1.8,.04,.5,muda,0,y,0);});
  box(1.7,.012,.03,led,0,2.294,.2);
  teks('PRESTASI',.8,.08,0,2.35,.327,'#74482a','#d9ac4e');
  [-.45,.45].forEach(function(x){box(.88,.58,.03,sedang,x,.45,.29);box(.7,.42,.02,muda,x,.45,.31);bola(.025,al,x>0?.08:-.08,.5,.34);
    [-.4,.4].forEach(function(d){box(.05,1.4,.03,tua,x+d,1.53,.29);});
    box(.8,.05,.04,tua,x,.835,.295);box(.8,.05,.04,tua,x,2.255,.295);
    box(.8,1.45,.01,kaca,x,1.54,.29);box(.025,.2,.04,al,x>0?.11:-.11,1.5,.325);
    [1.0,2.05].forEach(function(y){box(.03,.06,.04,al,x+(x>0?.42:-.42),y,.29);});});
  box(.04,1.4,.04,tua,0,1.53,.29);
  [[-.35,1.0],[.35,1.0],[-.35,1.5],[.35,1.5],[-.35,2.0],[.35,2.0]].forEach(function(p,i){
    box(.3,.22,.012,i%2?emas:tua,p[0],p[1],-.239);box(.26,.18,.004,putih,p[0],p[1],-.2315);
    box(.18,.012,.002,hitam,p[0],p[1]+.05,-.2285);box(.2,.01,.002,std('#6a6f78'),p[0],p[1]+.02,-.2285);box(.14,.01,.002,std('#6a6f78'),p[0]-.03,p[1]-.01,-.2285);bola(.016,merah,p[0]+.08,p[1]-.05,-.226);});
  // baris 1: piala
  [-.7,0,.7].forEach(function(x,i){piala(x,.77,0,[emas,perak,emas][i],1.3);});
  [-.35,.35].forEach(function(x,i){piala(x,.77,.12,[perun,perak][i],.85);});
  // baris 2: plakat, medali, piala bola
  [-.7,.7].forEach(function(x){box(.24,.03,.1,tua,x,1.235,.02);box(.22,.28,.02,tua,x,1.39,0);box(.18,.2,.006,emas,x,1.4,.014);box(.1,.012,.002,hitam,x,1.43,.019);box(.12,.01,.002,hitam,x,1.39,.019);box(.08,.01,.002,hitam,x,1.355,.019);});
  [-.14,0,.14].forEach(function(x,i){cyl(.05,.05,.01,[emas,perak,perun][i],x,1.225,.1);cyl(.03,.03,.004,[perun,emas,perak][i],x,1.232,.1);box(.035,.004,.12,std(['#b8433a','#3f6fa8','#3f8a55'][i]),x,1.2235,.19);});
  [-.35,.35].forEach(function(x,i){cyl(.06,.07,.03,hitam,x,1.235,.12);cyl(.012,.012,.08,[emas,perak][i],x,1.29,.12);bola(.06,i?putih:std('#22252a',.4),x,1.385,.12);});
  // baris 3: piala besar
  [-.7,0,.7].forEach(function(x,i){piala(x,1.67,0,[perak,emas,perun][i],1.7);});
  return [2.4,1.1,1.2,8.6,0];},
 lobby:function(){
  var biru=std('#2f4f7f',.45),emas=std('#d9ac4e',.25,.8),hijau=std('#3f8a55');
  // dinding belakang berlis kayu dan papan logo
  box(3.2,2.6,.08,std('#e8e2d2',.9),0,1.3,-1.25);
  for(var k=0;k<11;k++)box(.14,2.2,.02,k%2?sedang:tua,-1.3+k*.26,1.2,-1.2);
  box(1.2,.5,.04,biru,0,1.7,-1.17);teks('SMA',1.0,.12,0,1.78,-1.148,'#2f4f7f','#ffffff');teks('BERPRESTASI',.8,.08,0,1.62,-1.148,'#2f4f7f','#d9ac4e');
  // meja resepsionis
  box(2.6,1.05,.7,sedang,0,.525,0);box(2.72,.07,.86,tua,0,1.085,.04);
  box(2.4,.78,.02,biru,0,.5,.36);box(2.5,.05,.03,emas,0,.12,.365);box(2.5,.05,.03,emas,0,.88,.365);
  teks('SELAMAT DATANG',1.6,.14,0,.5,.372,'#2f4f7f','#ffffff');
  // di atas meja: monitor, keyboard, telepon, bel, buku tamu, bunga, plakat, tempat pena, sanitizer
  box(.5,.32,.03,hitam,-.7,1.42,-.1);box(.44,.26,.004,std('#7fc4e0',.2),-.7,1.42,-.0825);cyl(.03,.05,.2,hitam,-.7,1.24,-.1);box(.3,.02,.2,hitam,-.7,1.13,-.1);
  box(.4,.015,.14,putih,-.7,1.1275,.1);box(.2,.05,.16,hitam,.1,1.145,-.1);box(.16,.02,.05,hitam,.1,1.18,-.08);
  cyl(.07,.07,.02,al,.55,1.13,.1);mesh(new THREE.SphereGeometry(.06,16,10,0,Math.PI*2,0,Math.PI/2),emas,.55,1.14,.1);cyl(.012,.012,.03,al,.55,1.205,.1);
  box(.34,.03,.24,std('#b8433a'),0,1.135,.2);box(.32,.012,.22,putih,0,1.156,.2);
  cyl(.05,.04,.16,std('#3f6fa8'),1.0,1.2,-.1);for(var i=0;i<5;i++){var a=i*1.26;cyl(.006,.006,.2,hijau,1.0+Math.cos(a)*.03,1.38,-.1+Math.sin(a)*.03);bola(.035,std(warna[i%4]),1.0+Math.cos(a)*.05,1.47,-.1+Math.sin(a)*.05);}
  box(.64,.08,.05,tua,.95,1.16,.25);teks('LAPOR DI SINI',.5,.05,.95,1.16,.276,'#74482a','#ffffff');
  cyl(.04,.035,.09,std('#2d3e50'),.3,1.165,.12);for(var i=0;i<3;i++)cyl(.005,.005,.14,std(warna[i]),.3+(i-1)*.014,1.25,.12);
  cyl(.035,.035,.12,putih,-.4,1.18,.2);cyl(.01,.01,.04,putih,-.4,1.26,.2);
  kursi(-.5,1.3,muda);kursi(.5,1.3,muda);var k2=kursi(0,-.85,tua);k2.rotation.y=Math.PI;
  // tiang bendera merah putih dan tanaman pot
  cyl(.14,.16,.04,hitam,-1.45,.02,-.9);cyl(.015,.015,1.9,al,-1.45,.99,-.9);bola(.03,emas,-1.45,1.96,-.9);
  box(.5,.16,.004,std('#c8362f',.8),-1.185,1.78,-.9);box(.5,.16,.004,putih,-1.185,1.62,-.9);
  cyl(.15,.11,.26,std('#b8433a'),1.7,.13,.1);for(var i=0;i<6;i++){bola(.11,hijau,1.7+Math.cos(i*1.05)*.1,.45+(i%3)*.12,.1+Math.sin(i*1.05)*.1);}
  return [3.4,2.0,.85,9.8,0];},
 sampah:function(){
  [['ORGANIK','#3f8a55'],['ANORGANIK','#e0a830'],['KERTAS','#3f6fa8']].forEach(function(d,i){
   var x=(i-1)*.85,m=std(d[1],.5),md=dua(d[1],.5);
   cyl(.25,.25,.1,hitam,x,.07,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){cyl(.03,.03,.02,al,x+p[0]*.17,.01,p[1]*.17);});
   mesh(new THREE.CylinderGeometry(.3,.24,.8,32,1,true),md,x,.52,0);
   cyl(.235,.235,.03,std('#1d1f22'),x,.135,0);
   var rim=mesh(new THREE.TorusGeometry(.3,.02,8,32),m,x,.92,0);rim.rotation.x=Math.PI/2;
   [-1,1].forEach(function(s){var h=mesh(new THREE.TorusGeometry(.05,.008,6,14),al,x+s*.315,.8,0);h.rotation.y=Math.PI/2;});
   mesh(new THREE.CylinderGeometry(.2823,.2718,.14,16,1,true,-.62,1.24),new THREE.MeshBasicMaterial({map:tex(d[0],'#f4f3ee',d[1]),toneMapped:false}),x,.56,0);
   if(i===0){box(.12,.02,.06,std('#e8d36a'),x-.06,.9,.05).rotation.z=.3;bola(.05,std('#b8433a'),x+.08,.92,-.04);box(.1,.01,.06,std('#6fbf5a'),x+.02,.94,.0);bola(.04,std('#c9955a'),x-.1,.9,-.08);}
   if(i===1){[-1,1].forEach(function(s){cyl(.03,.03,.22,std('#7fc4e0'),x+s*.06,.98,.02).rotation.z=s*.4;});cyl(.035,.035,.1,al,x,.95,.1);cyl(.03,.03,.08,std('#b8433a'),x-.1,.93,-.06);}
   if(i===2){bola(.07,putih,x-.07,.95,.03);bola(.06,std('#f1e8da'),x+.08,.93,-.05);box(.2,.01,.14,putih,x,.94,.1).rotation.z=.2;bola(.05,std('#dfe6ea'),x,.96,-.1);}
  });
  [-1,1].forEach(function(s){box(.06,1.8,.06,tua,s*1.3,.9,-.45);});
  box(2.7,.34,.05,std('#2f6f3f',.7),0,1.55,-.45);teks('JAGA KEBERSIHAN',2.1,.2,0,1.55,-.423,'#2f6f3f','#ffffff');
  return [2.8,1.2,.75,7.6,0];},
 kreasi:function(){
  berdiri('PAPAN KREASI',std('#9fd0e8',.9));
  function pl(s,geo,c,x,y,z){var o=mesh(geo,std(c,.8),x,y,z,s);o.castShadow=false;return o;}
  function bk(x,y,c,fn){var s=new THREE.Group();s.position.set(x,y,.056);g.add(s);box(.5,.4,.006,std(c,.8),0,0,0,s);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p,i){bola(.014,std(warna[i%4]),p[0]*.22,p[1]*.17,.012,s);});fn(s);}
  bk(-.62,1.56,'#bfe3f5',function(s){pl(s,new THREE.CircleGeometry(.1,24),'#f2c230',0,.03,.008);
    for(var i=0;i<8;i++){var a=i*Math.PI/4;pl(s,new THREE.PlaneGeometry(.05,.012),'#f2a230',Math.cos(a)*.14,.03+Math.sin(a)*.14,.008).rotation.z=a;}
    pl(s,new THREE.PlaneGeometry(.5,.05),'#6fbf5a',0,-.175,.008);});
  bk(0,1.56,'#f9e4c8',function(s){pl(s,new THREE.PlaneGeometry(.22,.15),'#b8433a',0,-.04,.008);pl(s,tri(.28,.1),'#74482a',0,.035,.008);
    pl(s,new THREE.PlaneGeometry(.04,.07),'#3f6fa8',0,-.075,.01);pl(s,new THREE.PlaneGeometry(.045,.045),'#fff2a8',.07,-.03,.01);pl(s,new THREE.PlaneGeometry(.5,.07),'#6fbf5a',0,-.165,.006);
    pl(s,new THREE.PlaneGeometry(.025,.06),'#8a8f94',.07,.075,.008);});
  bk(.62,1.56,'#d6ecf7',function(s){pl(s,new THREE.PlaneGeometry(.06,.14),'#74482a',0,-.1,.008);pl(s,new THREE.CircleGeometry(.11,24),'#3f8a55',0,.03,.01);
    [[-.05,.06],[.06,0],[-.03,-.03]].forEach(function(p){pl(s,new THREE.CircleGeometry(.025,12),'#b8433a',p[0],p[1],.012);});});
  bk(-.62,1.08,'#e6f3fb',function(s){[[.16,'#d9473a'],[.13,'#f2c230'],[.1,'#3f8a55']].forEach(function(r){mesh(new THREE.TorusGeometry(r[0],.014,6,24,Math.PI),std(r[1],.8),0,-.1,.01,s).castShadow=false;});
    pl(s,new THREE.CircleGeometry(.05,16),'#ffffff',-.17,-.11,.008);pl(s,new THREE.CircleGeometry(.05,16),'#ffffff',.17,-.11,.008);});
  bk(0,1.08,'#7fc4e0',function(s){var f=pl(s,new THREE.CircleGeometry(.1,20),'#f08a30',-.05,0,.008);f.scale.x=1.5;
    pl(s,tri(.14,.12),'#f08a30',.22,0,.008).rotation.z=Math.PI/2;pl(s,new THREE.CircleGeometry(.02,12),'#ffffff',-.12,.03,.01);pl(s,new THREE.CircleGeometry(.01,10),'#22252a',-.125,.03,.012);
    pl(s,new THREE.CircleGeometry(.015,10),'#ffffff',.1,.12,.008);pl(s,new THREE.CircleGeometry(.012,10),'#ffffff',.13,.16,.008);});
  bk(.62,1.08,'#f9d6e0',function(s){pl(s,new THREE.PlaneGeometry(.012,.15),'#3f8a55',0,-.09,.0075);
    for(var i=0;i<5;i++){var a=i*Math.PI*2/5;pl(s,new THREE.CircleGeometry(.045,14),'#e8708a',Math.cos(a)*.06,.05+Math.sin(a)*.06,.008+i*.003);}
    pl(s,new THREE.CircleGeometry(.04,14),'#f2c230',0,.05,.024);});
  box(2.0,.04,.2,tua,0,.62,.1);
  [[-.75,'#b8433a'],[-.55,'#3f6fa8']].forEach(function(p,i){cyl(.06,.045,.09,std(p[1],.8),p[0],.685,.1);if(i)for(var k=0;k<3;k++){cyl(.006,.006,.12,std('#3f8a55'),p[0]+(k-1)*.02,.78,.1);bola(.02,std(warna[k]),p[0]+(k-1)*.03,.85,.1);}});
  box(.08,.08,.08,std('#3f8a55'),.8,.685,.1);box(.08,.08,.08,std('#e0a830'),.8,.765,.1).rotation.y=.4;
  bola(.05,std('#c9703a',.8),.3,.69,.1);bola(.03,std('#c9703a',.8),.3,.755,.1);bola(.012,hitam,.3,.77,.125);
  cyl(.04,.04,.1,std('#2d3e50'),.5,.69,.1);for(var k=0;k<4;k++)cyl(.006,.006,.14,std(warna[k]),.5+(k-1.5)*.014,.77,.1);
  var ob=mesh(new THREE.ConeGeometry(.05,.08,4),putih,.0,.7,.1);
  return [1.6,.9,1.3,7.4,0];},
 pojok:function(){
  // karpet bertingkat (puncak tiap lapisan berbeda tinggi)
  cyl(1.4,1.4,.03,std('#3f8a8a',1),0,.015,0);cyl(1.05,1.05,.036,std('#f1e8da',1),0,.018,0);cyl(.7,.7,.04,std('#e8c36a',1),0,.02,0);cyl(.35,.35,.044,std('#c9703a',1),0,.022,0);
  // rak sampul menghadap depan, tiap bagian bertemu tanpa bidang yang sama
  box(1.7,.06,.34,tua,0,.03,-1.05);
  [-.825,.825].forEach(function(x){box(.05,1.05,.3,sedang,x,.585,-1.05);});
  box(1.6,1.05,.02,tua,0,.585,-1.185);
  [.04,.36,.68].forEach(function(t){box(1.62,.04,.28,muda,0,t-.02,-1.05);box(1.6,.03,.02,tua,0,t+.015,-.935);});
  box(1.8,.05,.36,tua,0,1.135,-1.05);
  [.1,.42,.74].forEach(function(top,lv){for(var k=0;k<7;k++){var s=new THREE.Group();s.position.set(-.66+k*.22,top,-1.1);s.rotation.x=-.2;g.add(s);
    box(.18,.26,.015,std(warna[(k+lv*3)%8]),0,.13,0,s);box(.12,.03,.002,putih,0,.19,.0085,s);box(.1,.1,.002,std(warna[(k+lv+3)%8]),0,.1,.0085,s);}});
  [.04,.36,.68].forEach(function(t){});
  // papan nama di atas rak
  [-.7,.7].forEach(function(x){box(.04,.45,.04,tua,x,1.385,-1.05);});
  box(1.5,.26,.03,tua,0,1.5,-1.05);teks('POJOK BACA',1.3,.18,0,1.5,-1.0335,'#74482a','#ffffff');
  // tanaman dan boneka di atas rak
  cyl(.07,.055,.1,std('#b8433a'),.6,1.21,-1.05);for(var i=0;i<5;i++)bola(.06,std('#3f8a55'),.6+Math.cos(i*1.26)*.04,1.32+(i%2)*.04,-1.05+Math.sin(i*1.26)*.04);
  // bean bag, bantal lantai
  [[-.55,.35,'#b8433a'],[.15,.6,'#3f6fa8'],[-.35,-.35,'#e0a830']].forEach(function(b,i){var s=mesh(new THREE.SphereGeometry(.34,24,16),std(b[2],.9),b[0],.24,b[1]);s.scale.set(1,.68,1);var t=bola(.12,std(b[2],.9),b[0]+.1,.43,b[1]-.1);t.scale.set(1,.5,1);});
  [[.55,-.15,'#e8708a'],[.2,-.55,'#6fbf5a']].forEach(function(b){cyl(.2,.2,.07,std(b[2],.9),b[0],.071,b[1]);bola(.025,std('#f1e8da'),b[0],.108,b[1]);});
  // meja baca bundar, buku terbuka, gelas
  cyl(.28,.28,.04,muda,.95,.4,.45);cyl(.04,.05,.38,tua,.95,.19,.45);
  box(.24,.012,.18,std('#b8433a'),.9,.426,.45).rotation.y=.3;box(.21,.012,.15,putih,.9,.438,.45).rotation.y=.3;cyl(.035,.03,.07,putih,1.05,.455,.38);
  // lampu berdiri
  cyl(.12,.12,.03,hitam,-1.05,.035,-.5);cyl(.012,.012,1.3,hitam,-1.05,.68,-.5);
  mesh(new THREE.CylinderGeometry(.14,.2,.22,24,1,true),new THREE.MeshStandardMaterial({color:'#f4e3b0',emissive:'#f4d37a',emissiveIntensity:.5,side:THREE.DoubleSide}),-1.05,1.4,-.5);
  return [0,0,.75,8.2,0];},
 bangkukelas:function(){
  var cat=std('#2f4f7f',.5);
  [-.95,0,.95].forEach(function(x){box(.05,.46,.05,besi,x,.23,.19);box(.05,1.22,.05,besi,x,.61,-.22);box(.045,.045,.46,besi,x,.12,-.01);});
  for(var k=0;k<5;k++)box(2.0,.04,.075,muda,0,.46,-.17+k*.085);
  [0,1,2].forEach(function(k){box(2.0,.12,.03,muda,0,.68+k*.17,-.2);});
  [-1,1].forEach(function(d){box(.06,.04,.46,tua,d*1.02,.66,0);box(.04,.2,.04,besi,d*1.02,.56,.19);box(.04,.2,.04,besi,d*1.02,.56,-.19);});
  box(.6,.12,.03,tua,0,1.18,-.2);teks('KELAS',.56,.09,0,1.18,-.1845,'#74482a','#ffffff');
  mesh(rb(.34,.3,.2,.06,.03),cat,-.6,.63,-.05);box(.2,.05,.02,al,-.6,.66,.06);
  box(.24,.03,.17,std('#b8433a'),.55,.5,.05).rotation.y=.3;box(.22,.02,.15,putih,.55,.525,.05).rotation.y=.3;
  cyl(.04,.04,.2,std('#3f8a55',.4),.2,.58,.1);cyl(.02,.02,.03,putih,.2,.695,.1);
  return [1.6,.9,.65,6,0];},
 bangkutaman:function(){
  var iron=std('#1f3a2d',.45,.5),kt=kayu('#8a5a32');
  cyl(1.6,1.6,.04,std('#78a85c',1),0,.02,0);
  [-1,1].forEach(function(d){var x=d*.85;
    box(.05,.42,.05,iron,x,.25,.2);box(.04,.2,.04,iron,x,.54,.2);
    var bk=new THREE.Group();bk.position.set(x,.04,-.2);bk.rotation.x=-.2;g.add(bk);box(.05,.95,.05,iron,0,.48,0,bk);
    box(.05,.04,.48,iron,x,.64,0);box(.045,.045,.5,iron,x,.09,0);
    var t=mesh(new THREE.TorusGeometry(.09,.014,8,18),iron,x,.3,0);t.rotation.y=Math.PI/2;});
  for(var k=0;k<6;k++)box(1.76,.035,.06,kt,0,.47,-.15+k*.06);
  var bg=new THREE.Group();bg.position.set(0,.04,-.22);bg.rotation.x=-.2;g.add(bg);
  [0,1,2,3].forEach(function(k){box(1.76,.08,.03,kt,0,.55+k*.12,.02,bg);});
  box(1.7,.04,.05,iron,0,.36,.1);
  bola(.22,std('#3f8a55',.9),1.15,.22,-.3).scale.y=.8;bola(.15,std('#4f9a55',.9),1.3,.16,-.1);
  return [0,0,.6,6.2,0];},
 pintukelas:function(){
  var wall=std('#e8e2d2',.9),biru=std('#2f4f7f',.45);
  box(.9,2.7,.16,wall,-.95,1.35,0);box(.9,2.7,.16,wall,.95,1.35,0);box(1.0,.5,.16,wall,0,2.45,0);
  [-.95,.95].forEach(function(x){box(.9,.12,.18,biru,x,.06,0);});
  [-1,1].forEach(function(d){box(.08,2.2,.2,tua,d*.46,1.1,0);});box(1.0,.08,.2,tua,0,2.24,0);
  [-1,1].forEach(function(d){box(.08,2.1,.045,sedang,d*.37,1.11,0);});
  box(.66,.12,.045,sedang,0,2.1,0);box(.66,.1,.045,sedang,0,1.12,0);box(.66,.14,.045,sedang,0,.13,0);
  box(.66,.86,.03,muda,0,.64,0);box(.66,.9,.01,kaca,0,1.6,0);
  box(.05,.2,.012,al,.37,1.1,.03);box(.12,.025,.03,al,.31,1.1,.05);box(.66,.12,.01,al,0,.12,.027);
  [.4,1.1,1.8].forEach(function(y){box(.025,.1,.05,al,-.415,y,.01);});
  box(.84,.03,.3,al,0,.015,.04);
  box(.56,.2,.03,biru,0,2.5,.09);teks('KELAS',.5,.13,0,2.5,.1055,'#2f4f7f','#ffffff');
  return [0,0,1.35,6.4,0];},
 pintulobby:function(){
  var biru=std('#2f4f7f',.45),frost=std('#eef6f9',.5);
  [-1.05,0,1.05].forEach(function(x){box(.1,2.75,.12,al,x,1.375,0);});
  box(2.2,.1,.14,al,0,2.7,0);box(2.1,.08,.12,al,0,2.22,0);box(2.0,.4,.012,kaca,0,2.46,0);
  [-1,1].forEach(function(d){var cx=d*.525;
    box(.95,2.1,.012,kaca,cx,1.11,0);
    [-1,1].forEach(function(e){box(.06,2.1,.05,al,cx+e*.445,1.11,0);});
    box(.95,.2,.05,al,cx,.17,0);box(.95,.07,.05,al,cx,2.14,0);box(.83,.1,.018,frost,cx,1.35,0);
    cyl(.018,.018,.65,al,d*.08,1.1,.09);box(.02,.02,.06,al,d*.08,.85,.06);box(.02,.02,.06,al,d*.08,1.35,.06);});
  box(1.5,.22,.04,biru,0,2.97,0);teks('LOBBY SEKOLAH',1.3,.14,0,2.97,.025,'#2f4f7f','#ffffff');
  [-.6,.6].forEach(function(x){box(.06,.12,.06,al,x,2.8,0);});
  box(2.0,.03,.3,al,0,.015,.12);box(1.8,.04,.6,biru,0,.02,.62);
  var m=teks('SELAMAT DATANG',1.4,.18,0,.045,.62,'#2f4f7f','#d9ac4e');m.rotation.x=-Math.PI/2;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-4;m.material.polygonOffsetUnits=-4;
  return [0,0,1.5,7.4,0];},
 jendela:function(){
  var wall=std('#e8e2d2',.9),i;
  box(1.0,2.4,.16,wall,-1.3,1.2,0);box(1.0,2.4,.16,wall,1.3,1.2,0);box(1.6,.9,.16,wall,0,.45,0);box(1.6,.4,.16,wall,0,2.2,0);
  [-1,1].forEach(function(d){box(.07,1.1,.2,tua,d*.765,1.45,0);});
  box(1.6,.07,.2,tua,0,1.965,0);box(1.6,.07,.2,tua,0,.935,0);box(1.8,.05,.3,tua,0,.905,.05);box(1.46,.05,.08,tua,0,1.55,0);
  for(i=0;i<5;i++){box(1.46,.085,.012,kaca,0,1.6+i*.07,0).rotation.x=.5;}
  [-.365,.365].forEach(function(cx){
    [-1,1].forEach(function(e){box(.045,.54,.05,tua,cx+e*.33,1.25,0);});
    box(.7,.045,.05,tua,cx,1.0,0);box(.7,.045,.05,tua,cx,1.5,0);box(.62,.46,.008,kaca,cx,1.25,0);
    box(.025,.1,.03,al,cx<0?-.06:.06,1.25,.04);});
  for(i=0;i<9;i++)box(.02,.98,.02,besi,-.64+i*.16,1.45,.11);
  box(1.46,.02,.02,besi,0,1.15,.11);box(1.46,.02,.02,besi,0,1.75,.11);
  return [0,0,1.45,6.8,0];},
 kulkas:function(){
  var merah=std('#c8362f',.4),led=new THREE.MeshBasicMaterial({color:'#fff4cf'}),dalam=std('#f4f3ee',.5),i,r;
  box(.92,.14,.68,hitam,0,.07,0);for(i=0;i<5;i++)box(.7,.012,.01,std('#555a60'),0,.03+i*.025,.341);
  box(.92,.08,.68,merah,0,.18,0);box(.92,.06,.68,merah,0,1.82,0);
  [-1,1].forEach(function(d){box(.05,1.6,.68,merah,d*.435,1.0,0);});
  box(.82,1.6,.04,dalam,0,1.0,-.3);
  box(.92,.2,.5,putih,0,1.95,0);teks('MINUMAN DINGIN',.8,.15,0,1.95,.2505,'#c8362f','#ffffff');
  [.3,.62,.94,1.26,1.58].forEach(function(y,lv){box(.82,.02,.6,al,0,y,-.01);
    for(r=0;r<2;r++)for(i=0;i<6;i++){var m=std(warna[(i+r*2+lv)%8],.3),x=-.33+i*.132,z=-.15+r*.25;cyl(.032,.032,.17,m,x,y+.095,z);cyl(.014,.017,.05,putih,x,y+.205,z);}});
  box(.06,1.62,.04,al,-.43,1.0,.35);box(.06,.62,.04,al,.43,1.0,.35);box(.06,1.62,.04,al,.43,1.0,.35);box(.92,.06,.04,al,0,1.77,.35);box(.92,.06,.04,al,0,.25,.35);
  box(.8,1.46,.01,kaca,0,1.0,.355);
  cyl(.016,.016,.8,al,.36,1.0,.41);box(.02,.02,.06,al,.36,.7,.38);box(.02,.02,.06,al,.36,1.3,.38);
  [-1,1].forEach(function(d){box(.015,1.4,.012,led,d*.395,1.0,.31);});
  return [1.4,1.1,1.0,6.4,0];},
 lampu:function(){
  var iron=std('#22302a',.45,.5),glow=new THREE.MeshStandardMaterial({color:'#fff0c0',emissive:'#ffd98a',emissiveIntensity:.9,transparent:true,opacity:.92,side:THREE.DoubleSide});
  cyl(1.2,1.2,.04,std('#78a85c',1),0,.02,0);box(.42,.12,.42,std('#9a9a94',.9),0,.1,0);cyl(.12,.17,.3,iron,0,.31,0);
  cyl(.045,.06,1.85,iron,0,1.3,0);cyl(.085,.085,.05,iron,0,.95,0);cyl(.07,.07,.04,iron,0,1.9,0);
  var rg=mesh(new THREE.TorusGeometry(.08,.012,8,20),iron,0,1.25,0);rg.rotation.x=Math.PI/2;
  cyl(.2,.12,.06,iron,0,2.26,0);mesh(new THREE.CylinderGeometry(.19,.13,.4,6,1,true),glow,0,2.49,0);
  bola(.07,new THREE.MeshBasicMaterial({color:'#fff6d8'}),0,2.49,0);
  for(var k=0;k<6;k++){var a=k*Math.PI/3;cyl(.012,.012,.42,iron,Math.cos(a)*.16,2.49,Math.sin(a)*.16);}
  mesh(new THREE.ConeGeometry(.27,.22,6),iron,0,2.8,0);cyl(.02,.02,.08,iron,0,2.95,0);bola(.04,iron,0,3.0,0);
  var L=new THREE.PointLight(0xffd98a,.9,4);L.position.set(0,2.5,.3);g.add(L);
  var gl=new THREE.Mesh(new THREE.CircleGeometry(.95,40),new THREE.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.22,depthWrite:false}));gl.rotation.x=-Math.PI/2;gl.position.y=.045;g.add(gl);
  bola(.22,std('#3f8a55',.9),.45,.26,.25).scale.y=.8;bola(.15,std('#4f9a55',.9),.62,.18,.02);
  return [0,0,1.5,7.8,0];},
 lampuplafon:function(){
  var pth=std('#e9ecee',.5),glow=new THREE.MeshBasicMaterial({color:'#fffbea'}),sock=std('#d9dde0',.5),s=new THREE.Group();
  s.position.set(0,1.3,0);s.rotation.x=-1.15;g.add(s);
  box(1.25,.03,.22,pth,0,.02,0,s);box(.5,.04,.12,std('#9aa0a6',.5,.4),0,.055,0,s);
  [-1,1].forEach(function(d){var f=box(1.2,.02,.1,pth,0,-.015,d*.12,s);f.rotation.x=d*.55;
    var tb=cyl(.02,.02,1.16,glow,0,-.04,d*.055,s);tb.rotation.z=Math.PI/2;});
  [-1,1].forEach(function(e){box(.04,.06,.16,sock,e*.6,-.03,0,s);box(.03,.08,.26,pth,e*.635,-.01,0,s);});
  [-1,1].forEach(function(d){box(.06,1.3,.06,besi,d*.66,.65,-.35);box(.05,.05,.3,besi,d*.66,1.3,-.2);box(.12,.04,.5,besi,d*.66,.02,-.2);});
  box(1.4,.05,.05,besi,0,.12,-.35);box(1.0,.18,.03,tua,0,.3,-.33);teks('LAMPU KELAS LED',.9,.12,0,.3,-.31,'#74482a','#ffffff');
  return [0,0,1.1,6.4,0];},
 papanabsen:function(){
  var c=document.createElement('canvas');c.width=1024;c.height=640;var q=c.getContext('2d');
  q.fillStyle='#f8faf9';q.fillRect(0,0,1024,640);q.fillStyle='#1f3f8a';q.fillRect(0,0,1024,70);
  q.fillStyle='#ffffff';q.font='bold 40px sans-serif';q.textBaseline='middle';q.textAlign='left';q.fillText('ABSENSI KELAS',24,36);
  q.font='24px sans-serif';q.textAlign='right';q.fillText('Hari/tanggal: ........',1000,36);
  q.fillStyle='#dfe8f5';q.fillRect(0,70,680,50);
  var cols=[['H',440,'#3f8a55'],['S',510,'#e0a830'],['I',580,'#3f6fa8'],['A',650,'#b8433a']],nm=['Andi','Budi','Citra','Dewi','Eko','Fitri','Gilang','Hana','Indra'],st=['H','H','S','H','H','I','H','H','H'],cnt={H:0,S:0,I:0,A:0};
  q.fillStyle='#22252a';q.font='bold 28px sans-serif';q.fillText('No',20,96);q.fillText('Nama siswa',80,96);q.textAlign='center';
  cols.forEach(function(c2){q.fillStyle=c2[2];q.fillText(c2[0],c2[1],96);});
  nm.forEach(function(n,i){var y=120+i*52;if(i%2){q.fillStyle='#eef2f7';q.fillRect(0,y,680,52);}
    q.fillStyle='#22252a';q.font='28px sans-serif';q.textAlign='left';q.fillText(String(i+1),24,y+26);q.fillText(n,80,y+26);cnt[st[i]]++;
    cols.forEach(function(c2){q.strokeStyle='#9aa3ad';q.lineWidth=2;q.beginPath();q.arc(c2[1],y+26,15,0,7);q.stroke();
      if(c2[0]===st[i]){q.fillStyle=c2[2];q.beginPath();q.arc(c2[1],y+26,15,0,7);q.fill();}});});
  q.strokeStyle='#1f3f8a';q.lineWidth=4;q.strokeRect(2,72,676,516);
  q.fillStyle='#fff7e0';q.fillRect(710,90,290,500);q.strokeStyle='#e0a830';q.strokeRect(710,90,290,500);
  q.fillStyle='#22252a';q.font='bold 32px sans-serif';q.textAlign='center';q.fillText('REKAP',855,130);
  [['Hadir','H','#3f8a55'],['Sakit','S','#e0a830'],['Izin','I','#3f6fa8'],['Alpa','A','#b8433a']].forEach(function(r,i){var y=200+i*80;
    q.fillStyle=r[2];q.beginPath();q.arc(750,y,22,0,7);q.fill();q.fillStyle='#22252a';q.font='30px sans-serif';q.textAlign='left';q.fillText(r[0],790,y);
    q.textAlign='right';q.font='bold 40px sans-serif';q.fillText(String(cnt[r[1]]),980,y);});
  q.textAlign='center';q.font='26px sans-serif';q.fillText('Jumlah siswa: 9',855,550);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  berdiri('PAPAN ABSEN',new THREE.MeshBasicMaterial({map:t,toneMapped:false}));
  box(1.9,.04,.12,tua,0,.63,.09);box(1.9,.03,.01,tua,0,.665,.15);
  ['#22252a','#1f3f8a','#b8433a'].forEach(function(col,i){var s=cyl(.014,.014,.2,std(col),-.7+i*.07,.673,.1);s.rotation.z=Math.PI/2;});
  box(.2,.07,.08,std('#3f6fa8'),.6,.685,.1);
  return [1.6,.9,1.3,7.4,0];},
 tiang:function(){
  var beton=std('#a6a49c',.9),emas=std('#d9ac4e',.3,.6);
  cyl(1.3,1.3,.04,std('#78a85c',1),0,.02,0);
  box(.9,.12,.9,beton,0,.06,0);box(.6,.12,.6,beton,0,.18,0);teks('MERAH PUTIH',.6,.07,0,.06,.452,'#2f4f7f','#ffffff');
  cyl(.08,.12,.3,al,0,.39,0);cyl(.03,.045,3.4,al,0,2.2,0);bola(.06,emas,0,3.95,0);
  function bd(col,y){var G=new THREE.PlaneGeometry(1.2,.4,16,1),p=G.attributes.position,i;
    for(i=0;i<p.count;i++){var u=(p.getX(i)+.6)/1.2;p.setZ(i,Math.sin(u*Math.PI*2.4)*.1*u);}
    G.computeVertexNormals();return mesh(G,dua(col,.7),.66,y,0);}
  bd('#d9372f',3.55);bd('#f4f3ee',3.15);
  return [0,0,2.0,11,0];},
 tumpukanbuku:function(){
  box(1.6,.05,1.0,muda,0,.025,0);
  function st(ox,oz,arr,k0){var y=.05;arr.forEach(function(s,i){var w=s[0],d=s[1],h=s[2],gp=new THREE.Group();
    gp.position.set(ox+(i%3-1)*.012,y+h/2,oz+(i%2?.01:-.01));gp.rotation.y=(i%5-2)*.07;g.add(gp);
    box(w,h,d,std(warna[(i+k0)%8],.7),0,0,0,gp);box(w-.02,h-.014,.01,putih,0,0,d/2,gp);box(w,h+.004,.016,std(warna[(i+k0+3)%8],.7),0,0,-d/2,gp);y+=h;});return y;}
  var yt=st(-.4,0,[[.44,.3,.055],[.4,.29,.045],[.42,.3,.06],[.36,.26,.04],[.4,.28,.05],[.34,.25,.04],[.38,.27,.055],[.3,.22,.035]],0);
  var lb=teks('BUKU TULIS',.24,.07,-.4,yt+.003,.01,'#f4f3ee','#22252a');lb.rotation.x=-Math.PI/2;lb.material.polygonOffset=true;lb.material.polygonOffsetFactor=-4;lb.material.polygonOffsetUnits=-4;
  st(.45,.12,[[.3,.22,.04],[.28,.2,.035],[.3,.22,.05],[.26,.19,.03]],4);
  var pn=cyl(.012,.012,.28,std('#1f3f8a'),.3,.062,-.3);pn.rotation.z=Math.PI/2;pn.rotation.y=.4;
  return [0,0,.3,4.6,0];},
 tumpukankertas:function(){
  var a=std('#f6f6f2',.9),b=std('#e2e6ea',.9),i;
  box(1.6,.05,1.0,muda,0,.025,0);
  for(i=0;i<14;i++)box(.3,.012,.42,i%2?a:b,-.4+((i*7)%5-2)*.004,.056+i*.012,((i*3)%5-2)*.004);
  var c=document.createElement('canvas');c.width=256;c.height=360;var q=c.getContext('2d');q.fillStyle='#f6f6f2';q.fillRect(0,0,256,360);
  q.fillStyle='#1f3f8a';q.font='bold 26px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('SOAL UJIAN',128,44);
  q.fillStyle='#8a929a';for(i=0;i<13;i++)q.fillRect(28,86+i*20,i%4===3?120:200,6);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  var tp=mesh(new THREE.PlaneGeometry(.3,.42),new THREE.MeshBasicMaterial({map:t,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),-.4,.2205,0);tp.rotation.x=-Math.PI/2;tp.castShadow=false;
  box(.1,.05,.03,hitam,-.28,.19,.21);
  box(.32,.2,.44,std('#c8362f',.6),.45,.15,0);box(.3,.004,.42,a,.45,.252,0);teks('A4 80 GSM',.26,.08,.45,.15,.223,'#f4f3ee','#c8362f');
  [0,1,2,3].forEach(function(k){box(.22,.01,.3,std(warna[(k+1)%8],.9),(k-1.5)*.006,.055+k*.01,-.28).rotation.y=(k-1.5)*.15;});
  return [0,0,.3,4.8,0];},
 tempatpulpen:function(){
  box(1.0,.03,.7,muda,0,.015,0);
  var cup=dua('#2f4f7f',.35),dk=std('#1f3560',.4);
  mesh(new THREE.CylinderGeometry(.11,.095,.22,28,1,true),cup,0,.14,0);cyl(.095,.095,.02,dk,0,.04,0);
  mesh(new THREE.TorusGeometry(.11,.007,8,28),dk,0,.25,0).rotation.x=Math.PI/2;
  var cols=['#22252a','#1f3f8a','#b8433a','#e0a830','#3f8a55','#7a4a8f','#e0a830','#c9703a','#3f6fa8'];
  cols.forEach(function(col,i){var a=i*Math.PI*2/9,t=.08+.05*(i%3),gp=new THREE.Group(),pc=std(col,.4),L=.26+(i%3)*.02;
    gp.position.set(Math.cos(a)*.035,.05,Math.sin(a)*.035);gp.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t);g.add(gp);
    cyl(.008,.008,L,pc,0,L/2,0,gp);mesh(new THREE.ConeGeometry(.008,.03,10),pc,0,L+.015,0,gp);if(i%2)box(.004,.07,.004,al,.009,L-.05,0,gp);});
  var r=box(.035,.34,.006,std('#e8c36a',.6),-.04,.2,-.03);r.rotation.z=.15;
  box(.3,.035,.2,std('#cfd6d8',.5),.5,.0475,.1);box(.06,.02,.03,putih,.42,.075,.08);box(.05,.02,.03,std('#e8708a'),.55,.075,.14);cyl(.012,.012,.03,al,.5,.075,.05);
  var pl=cyl(.008,.008,.2,std('#b8433a'),.1,.04,.3);pl.rotation.z=Math.PI/2;pl.rotation.y=.3;
  return [0,0,.2,3.8,0];},
 mejakomputer:function(){
  var i,r,kb=document.createElement('canvas');kb.width=256;kb.height=88;var q=kb.getContext('2d');
  q.fillStyle='#2a2d33';q.fillRect(0,0,256,88);q.fillStyle='#565c66';
  for(r=0;r<4;r++)for(i=0;i<14;i++){if(r===3&&i>1&&i<11){if(i===2)q.fillRect(41,66,157,17);continue;}q.fillRect(6+i*17.5,6+r*20,15.5,17);}
  var tk=new THREE.CanvasTexture(kb);tk.encoding=THREE.sRGBEncoding;
  var sc=document.createElement('canvas');sc.width=512;sc.height=300;var p=sc.getContext('2d');
  var gr=p.createLinearGradient(0,0,512,300);gr.addColorStop(0,'#2a7fc4');gr.addColorStop(1,'#1b3f7a');p.fillStyle=gr;p.fillRect(0,0,512,300);
  p.fillStyle='#f4f3ee';p.fillRect(50,30,300,200);p.fillStyle='#1f3f8a';p.fillRect(50,30,300,36);
  p.fillStyle='#ffffff';p.font='bold 20px sans-serif';p.textBaseline='middle';p.textAlign='left';p.fillText('SIAKAD SEKOLAH',64,48);
  p.fillStyle='#8a929a';for(i=0;i<7;i++)p.fillRect(66,90+i*20,i%3===2?150:260,8);
  p.fillStyle='#e0a830';p.fillRect(380,50,90,70);p.fillStyle='#3f8a55';p.fillRect(380,140,90,70);
  p.fillStyle='#22252a';p.fillRect(0,266,512,34);p.fillStyle='#3f8a55';p.fillRect(8,272,24,22);p.fillStyle='#ffffff';p.textAlign='right';p.fillText('08.00',500,283);
  var ts=new THREE.CanvasTexture(sc);ts.encoding=THREE.sRGBEncoding;
  var po={toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4};
  // meja: papan atas, sekat belakang, laci kiri, panel kanan
  box(1.6,.04,.75,muda,0,.76,0);box(1.09,.74,.02,sedang,.225,.37,-.335);
  box(.5,.74,.7,sedang,-.55,.37,0);box(.03,.74,.7,sedang,.78,.37,0);
  [.13,.37,.61].forEach(function(y){box(.44,.2,.02,muda,-.55,y,.36);box(.12,.02,.03,al,-.55,y,.385);});
  // CPU di bawah meja
  box(.2,.45,.42,std('#2d3e50',.5),.35,.225,-.05);box(.12,.02,.004,hitam,.35,.37,.162);box(.03,.03,.004,al,.35,.3,.162);
  box(.01,.01,.004,new THREE.MeshBasicMaterial({color:'#4cf07a'}),.395,.3,.162);
  // monitor, speaker
  cyl(.1,.11,.015,hitam,.1,.7775,-.08);box(.05,.2,.03,hitam,.1,.87,-.09);box(.64,.4,.035,hitam,.1,1.1,-.1);
  var sm=mesh(new THREE.PlaneGeometry(.58,.34),new THREE.MeshBasicMaterial(Object.assign({map:ts},po)),.1,1.1,-.081);sm.castShadow=false;
  [-.34,.54].forEach(function(x){box(.09,.18,.1,hitam,x,.87,-.1);var sp=cyl(.032,.032,.006,std('#555a60'),x,.85,-.047);sp.rotation.x=Math.PI/2;});
  // keyboard, mouse
  box(.46,.016,.16,std('#2a2d33'),.1,.788,.2);
  var kk=mesh(new THREE.PlaneGeometry(.44,.15),new THREE.MeshBasicMaterial(Object.assign({map:tk},po)),.1,.7975,.2);kk.rotation.x=-Math.PI/2;kk.castShadow=false;
  box(.22,.006,.2,std('#3f6fa8'),.45,.783,.2);mesh(rb(.06,.03,.1,.02,.008),std('#2a2d33'),.45,.803,.2);
  // tempat pulpen kecil
  cyl(.04,.035,.09,std('#2f4f7f'),-.6,.825,.1);['#b8433a','#1f3f8a','#22252a'].forEach(function(c,k){cyl(.006,.006,.12,std(c),-.615+k*.015,.9,.1);});
  kursi(.1,.8,std('#3f6fa8',.6));
  return [2.0,1.4,.8,7.4,0];}

};
return {B:B,setG:function(x){g=x;},std:std,kayu:kayu,teks:teks};})();
