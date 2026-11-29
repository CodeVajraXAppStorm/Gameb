(function(){
var T=THREE,$=function(i){return document.getElementById(i)};
var scene=new T.Scene(),cam=new T.PerspectiveCamera(70,innerWidth/innerHeight,.1,60),ren=new T.WebGLRenderer({antialias:false});
ren.shadowMap.enabled=true;document.body.prepend(ren.domElement);
var Q=[.6,1,1.5],QN=['Low','Med','High'],qi=1;
function setQ(){ren.setPixelRatio(Math.min(devicePixelRatio,Q[qi]));ren.setSize(innerWidth,innerHeight);$('bQ').textContent=QN[qi]}
setQ();addEventListener('resize',function(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();setQ()});
scene.background=new T.Color(0x030306);scene.fog=new T.FogExp2(0x030306,.075);
scene.add(new T.AmbientLight(0x334466,.28));scene.add(cam);
cam.rotation.order='YXZ';

function tex(base,n,rep){var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);
for(var i=0;i<900;i++){g.fillStyle='rgba(0,0,0,'+Math.random()*n+')';g.fillRect(Math.random()*128,Math.random()*128,2,Math.random()*14)}
var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t}
var floorM=new T.MeshStandardMaterial({map:tex('#3a2a1c',.5,10),roughness:.9}),
wallM=new T.MeshStandardMaterial({map:tex('#4a4036',.35,2),roughness:1}),
furnM=new T.MeshStandardMaterial({color:0x5b3a22,roughness:.8}),openM=new T.MeshStandardMaterial({color:0x2a1a10,roughness:.9}),
wardM=new T.MeshStandardMaterial({color:0x3a1f14,roughness:.7}),doorM=new T.MeshStandardMaterial({color:0x5a1010,roughness:.6}),
genM=new T.MeshStandardMaterial({color:0xcc6600,roughness:.5,metalness:.4});

var cols=[];
function box(x,z,w,d,h,m){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,h/2,z);o.castShadow=o.receiveShadow=true;scene.add(o);cols.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2});return o}
var fl=new T.Mesh(new T.PlaneGeometry(30,30),floorM);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
var ce=new T.Mesh(new T.PlaneGeometry(30,30),wallM);ce.rotation.x=Math.PI/2;ce.position.y=3.2;scene.add(ce);
function seg(h,f,a,b,g){(g==null?[[a,b]]:[[a,g-1.2],[g+1.2,b]]).forEach(function(p){var l=p[1]-p[0],m=(p[0]+p[1])/2;h?box(m,f,l,.3,3.2,wallM):box(f,m,.3,l,3.2,wallM)})}
[-10,0,10].forEach(function(i){
seg(true,15,i-5,i+5,null);seg(true,-15,i-5,i+5,i===0?0:null);seg(false,-15,i-5,i+5,null);seg(false,15,i-5,i+5,null);
seg(false,-5,i-5,i+5,i);seg(false,5,i-5,i+5,i);seg(true,-5,i-5,i+5,i);seg(true,5,i-5,i+5,i)});
var door=box(0,-15,2.4,.3,3.2,doorM),doorCol=cols[cols.length-1];

var items=['key','key','key','fuse','diesel','batt','batt','batt','bottle','bottle'];while(items.length<18)items.push(null);
items.sort(function(){return Math.random()-.5});
var F=[],W=[],lights=[],G={t:'g',x:-10,z:-13.2};
box(G.x,G.z,1.6,.8,1.2,genM);
for(var r=0;r<3;r++)for(var c=0;c<3;c++){var cx=(c-1)*10,cz=(r-1)*10;
[[-3.5,-3.5],[3.5,3]].forEach(function(o){var m=box(cx+o[0],cz+o[1],1.8,.9,1,furnM);F.push({t:'f',x:cx+o[0],z:cz+o[1],m:m,item:items.pop(),open:false})})}
[[0,2],[2,2],[1,0]].forEach(function(p){var x=(p[1]-1)*10+3.5,z=(p[0]-1)*10-3.5;W.push({t:'w',x:x,z:z,m:box(x,z,1.2,.9,2.4,wardM)})});
[[0,0],[1,1],[2,2]].forEach(function(p){var l=new T.PointLight(0xffaa55,.6,11);l.position.set((p[1]-1)*10,2.8,(p[0]-1)*10);scene.add(l);lights.push(l)});

var flash=new T.SpotLight(0xffeedd,2.4,20,.5,.5,1.5);flash.castShadow=true;flash.shadow.mapSize.set(512,512);
flash.position.set(.2,-.2,0);flash.target.position.set(0,0,-1);cam.add(flash);cam.add(flash.target);

var gh=new T.Group();
var gb=new T.Mesh(new T.ConeGeometry(.55,2,10),new T.MeshStandardMaterial({color:0x151515,roughness:1}));gb.position.y=1;gh.add(gb);
gh.add(gHead());
function gHead(){var h=new T.Mesh(new T.SphereGeometry(.22,12,12),new T.MeshStandardMaterial({color:0xcccccc}));h.position.y=2.15;
[-.08,.08].forEach(function(x){var e=new T.Mesh(new T.SphereGeometry(.04,6,6),new T.MeshBasicMaterial({color:0xff2200}));e.position.set(x,.03,.19);h.add(e)});return h}
var gl=new T.PointLight(0xff2200,.5,6);gl.position.y=1.8;gh.add(gl);
gh.position.set(10,0,-10);scene.add(gh);gh.mode='patrol';gh.path=[];gh.rp=0;gh.lost=0;gh.find=0;gh.wait=0;

var P={pos:new T.Vector3(-10,1.65,10),yaw:0,pitch:0,bat:100,on:true,hid:null,prev:null,keys:0,fuse:false,diesel:false,bot:0,gen:false,nt:0,bob:0,hb:0},
run=false,over=false,gate=false,near=null,mv={x:0,y:0},runH=false,K={};

function ri(v){return Math.max(0,Math.min(2,Math.floor((v+15)/10)))}
function pathTo(f,t){var p=[],c=ri(f.x),r=ri(f.z),tc=ri(t.x),tr=ri(t.z),n;
while(c!==tc){n=c+Math.sign(tc-c);p.push(new T.Vector3(((c+n)/2-1)*10,0,(r-1)*10),new T.Vector3((n-1)*10,0,(r-1)*10));c=n}
while(r!==tr){n=r+Math.sign(tr-r);p.push(new T.Vector3((c-1)*10,0,((r+n)/2-1)*10),new T.Vector3((c-1)*10,0,(n-1)*10));r=n}
p.push(new T.Vector3(t.x,0,t.z));return p}
function noise(x,z,rad){if(gh.mode==='chase')return;if(Math.hypot(gh.position.x-x,gh.position.z-z)<rad){gh.mode='inv';gh.path=pathTo(gh.position,{x:x,z:z})}}

var AC;function au(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();return AC}
function tone(f,d,ty,v){try{var a=au(),o=a.createOscillator(),g=a.createGain();o.type=ty||'sine';o.frequency.value=f;g.gain.value=v||.1;
g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
function drone(){try{var a=au();[48,50.5].forEach(function(f){var o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.04;o.connect(g);g.connect(a.destination);o.start()})}catch(e){}}
var tt;function msg(t){var e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(function(){e.style.opacity=0},2200)}
function hud(){$('m1').textContent=(P.keys>=3?'✔ ':'☐ ')+'Find keys '+P.keys+'/3';
$('m2').textContent=(P.gen?'✔ ':'☐ ')+'Start generator (Fuse '+(P.fuse?'✔':'✘')+' Diesel '+(P.diesel?'✔':'✘')+')';
$('m3').textContent=gate?'🚪 North door is open, run!':'';$('inv').textContent='🔑'+P.keys+'  🍾'+P.bot}
function checkGate(){if(P.gen&&P.keys>=3&&!gate){gate=true;doorCol.off=true;msg('Door is open! Run!');tone(90,1,'sawtooth',.15)}else if(P.gen&&P.keys<3)msg('The door is locked, you need the keys')}
function end(t,s){over=true;$('ovt').textContent=t;$('ovp').textContent=s;$('go').textContent='Play again';$('go').onclick=function(){location.reload()};$('ov').style.display='flex';if(navigator.vibrate)navigator.vibrate(400)}

function act(){if(!run||over)return;au();
if(P.hid){P.pos.copy(P.prev);P.hid=null;msg('You came out');return}
if(!near)return;
if(near.t==='w'){P.prev=P.pos.clone();P.hid=near;P.pos.set(near.x,1.65,near.z);msg('Hiding, hold your breath');return}
if(near.t==='g'){if(P.gen)return;if(!P.fuse||!P.diesel){msg('You need a fuse and diesel');return}
P.gen=true;msg('Generator on! She heard it and is coming!');noise(G.x,G.z,60);gh.mode==='chase'||(gh.mode='inv',gh.path=pathTo(gh.position,G));hud();checkGate();return}
near.open=true;near.m.material=openM;var i=near.item;tone(200,.15,'triangle',.15);noise(P.pos.x,P.pos.z,5);
if(i==='key'){P.keys++;msg('Key found! 🔑')}else if(i==='fuse'){P.fuse=true;msg('Fuse found!')}else if(i==='diesel'){P.diesel=true;msg('Diesel found!')}
else if(i==='batt'){P.bat=Math.min(100,P.bat+45);msg('Battery found 🔋')}else if(i==='bottle'){P.bot++;msg('Bottle found 🍾')}else msg('Empty');
hud();checkGate()}
function torch(){P.on=P.bat>0?!P.on:false}
function throwB(){if(!run||over||P.hid||P.bot<1)return;P.bot--;hud();
var tx=Math.max(-14,Math.min(14,P.pos.x-Math.sin(P.yaw)*9)),tz=Math.max(-14,Math.min(14,P.pos.z-Math.cos(P.yaw)*9));
setTimeout(function(){tone(900,.25,'square',.12);tone(500,.3,'sawtooth',.1);noise(tx,tz,25)},700)}

function res(){var rd=.4;for(var i=0;i<cols.length;i++){var c=cols[i];if(c.off)continue;
var cx=Math.max(c.x1,Math.min(P.pos.x,c.x2)),cz=Math.max(c.z1,Math.min(P.pos.z,c.z2)),dx=P.pos.x-cx,dz=P.pos.z-cz,d=Math.hypot(dx,dz);
if(d<rd){if(d>1e-4){P.pos.x+=dx/d*(rd-d);P.pos.z+=dz/d*(rd-d)}else P.pos.x+=rd}}}

function updGhost(dt){var gp=gh.position,d=Math.hypot(gp.x-P.pos.x,gp.z-P.pos.z),same=ri(gp.x)===ri(P.pos.x)&&ri(gp.z)===ri(P.pos.z);
var seen=!P.hid&&((same&&d<10)||d<3.5);
if(seen){gh.lost=0;if(gh.mode!=='chase'){gh.mode='chase';gh.rp=0;tone(70,.9,'sawtooth',.14)}}
else if(gh.mode==='chase'){gh.lost+=dt;if(gh.lost>4){gh.mode='patrol';gh.path=[]}}
if(P.hid&&d<2){gh.find+=dt;if(gh.find>2.2)end('You got caught','The ghost opened the wardrobe...')}else gh.find=0;
if(gh.mode==='chase'){gh.rp-=dt;if(gh.rp<=0){gh.path=pathTo(gp,P.pos);gh.rp=.4}}
if(!gh.path.length){if(gh.wait>0)gh.wait-=dt;else{gh.mode='patrol';gh.path=pathTo(gp,{x:(Math.floor(Math.random()*3)-1)*10,z:(Math.floor(Math.random()*3)-1)*10});gh.wait=1.5}}
else{var sp=(gh.mode==='chase'?3.4:gh.mode==='inv'?2.4:1.6)+(P.gen?.4:0),w=gh.path[0],dx=w.x-gp.x,dz=w.z-gp.z,l=Math.hypot(dx,dz),s=sp*dt;
if(l<s+.05)gh.path.shift();else{gp.x+=dx/l*s;gp.z+=dz/l*s;gh.rotation.y=Math.atan2(dx,dz)}}
gh.children[0].position.y=1+Math.sin(performance.now()/300)*.06;
if(!P.hid&&d<1){end('You got caught','The ghost caught you...')}
P.hb-=dt;if(d<12&&P.hb<=0){P.hb=.35+d*.07;tone(55,.14,'sine',.4);setTimeout(function(){tone(48,.14,'sine',.3)},130);if(d<5&&navigator.vibrate)navigator.vibrate(60)}
$('dmg').style.opacity=Math.max(0,1-d/9)*.55}

function upd(dt){
var kx=(K.KeyD?1:0)-(K.KeyA?1:0),ky=(K.KeyW?1:0)-(K.KeyS?1:0),ix=mv.x||kx,iy=mv.y||ky,m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m;m=1}
if(K.ArrowLeft)P.yaw+=dt*2;if(K.ArrowRight)P.yaw-=dt*2;
var running=(runH||K.ShiftLeft||m>.92)&&m>.05;
if(!P.hid&&m>.05){var sp=running?4.6:2.6,s=Math.sin(P.yaw),c=Math.cos(P.yaw);
P.pos.x+=(-s*iy+c*ix)*sp*dt;res();P.pos.z+=(-c*iy-s*ix)*sp*dt;res();
P.pos.x=Math.max(-14.6,Math.min(14.6,P.pos.x));P.pos.z=Math.max(gate?-17:-14.6,Math.min(14.6,P.pos.z));
P.bob+=dt*(running?11:7);P.nt-=dt;if(P.nt<=0){noise(P.pos.x,P.pos.z,running?13:4);P.nt=running?.4:.7;tone(110+Math.random()*30,.06,'square',.04)}}
cam.position.set(P.pos.x,P.hid?1.65:1.65+Math.sin(P.bob)*.04*(m>.05),P.pos.z);cam.rotation.set(P.pitch,P.yaw,0);
if(P.on){P.bat-=dt*.55;if(P.bat<=0){P.bat=0;P.on=false;msg('Torch off!')}}
flash.intensity=P.on?(P.bat<20&&Math.random()<.15?.3:2.4):0;$('batf').style.width=P.bat+'%';
lights.forEach(function(l){l.intensity=Math.random()<.04?.05:.6});
if(gate)door.position.y=Math.min(3.1,door.position.y+dt*1.5);
near=null;var best=2.3,lab='';
if(P.hid){near=P.hid;lab='Come out'}else{
F.concat(W,[G]).forEach(function(o){if(o.open)return;var d=Math.hypot(o.x-P.pos.x,o.z-P.pos.z);if(d<best){best=d;near=o}});
if(near)lab=near.t==='w'?'Hide':near.t==='g'?'Generator':'Open'}
$('prompt').textContent=near?'['+lab+']':'';$('bAct').textContent=near?lab:'Open';
updGhost(dt);
if(gate&&P.pos.z<-15.6)end('You escaped!','You made it out of the haveli. 🎉')}

var last=performance.now();
function loop(n){requestAnimationFrame(loop);var dt=Math.min(.05,(n-last)/1000);last=n;if(run&&!over)upd(dt);ren.render(scene,cam)}
requestAnimationFrame(loop);

$('go').onclick=function(){au();drone();$('ov').style.display='none';run=true;hud();msg('Walk quietly...')};
var sid=null,sx=0,sy=0,st=$('stick');
st.addEventListener('pointerdown',function(e){if(sid!==null)return;sid=e.pointerId;sx=e.clientX;sy=e.clientY;st.setPointerCapture(sid)});
st.addEventListener('pointermove',function(e){if(e.pointerId!==sid)return;var dx=Math.max(-50,Math.min(50,e.clientX-sx)),dy=Math.max(-50,Math.min(50,e.clientY-sy));
mv.x=dx/50;mv.y=-dy/50;$('knob').style.transform='translate('+dx*.6+'px,'+dy*.6+'px)'});
function sEnd(e){if(e.pointerId!==sid)return;sid=null;mv.x=mv.y=0;$('knob').style.transform=''}
st.addEventListener('pointerup',sEnd);st.addEventListener('pointercancel',sEnd);
var lid=null,lx=0,ly=0,lk=$('look');
lk.addEventListener('pointerdown',function(e){if(lid!==null)return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;lk.setPointerCapture(lid)});
lk.addEventListener('pointermove',function(e){if(e.pointerId!==lid)return;P.yaw-=(e.clientX-lx)*.005;P.pitch=Math.max(-1.2,Math.min(1.2,P.pitch-(e.clientY-ly)*.005));lx=e.clientX;ly=e.clientY});
function lEnd(e){if(e.pointerId===lid)lid=null}lk.addEventListener('pointerup',lEnd);lk.addEventListener('pointercancel',lEnd);
function tap(id,f){$(id).addEventListener('pointerdown',function(e){e.preventDefault();f()})}
tap('bAct',act);tap('bTorch',torch);tap('bThrow',throwB);tap('bQ',function(){qi=(qi+1)%3;setQ()});
$('bRun').addEventListener('pointerdown',function(e){e.preventDefault();runH=true});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){$('bRun').addEventListener(ev,function(){runH=false})});
addEventListener('keydown',function(e){K[e.code]=true;if(e.code==='KeyE')act();if(e.code==='KeyF')torch();if(e.code==='KeyQ')throwB()});
addEventListener('keyup',function(e){K[e.code]=false});
hud();
})();
  
