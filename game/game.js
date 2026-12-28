import * as THREE from 'three';
const cv=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x87b5d6);scene.fog=new THREE.Fog(0x9fc3dd,120,420);
const camera=new THREE.PerspectiveCamera(62,1,.1,900);
const sun=new THREE.DirectionalLight(0xfff2d8,2.6);sun.position.set(120,180,60);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;
scene.add(sun,sun.target,new THREE.HemisphereLight(0xbfe3ff,0x5a6b4a,1.1));
const B=60,N=5,HALF=N*B/2;
const colliders=[];const rnd=(a,b)=>a+Math.random()*(b-a);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(N*B+160,N*B+160),new THREE.MeshStandardMaterial({color:0x6f9a52}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.receiveShadow=true;scene.add(ground);
const roadMat=new THREE.MeshStandardMaterial({color:0x2e3138,roughness:.95});
const lineMat=new THREE.MeshBasicMaterial({color:0xf5d90a});
for(let i=0;i<=N;i++){const p=-HALF+i*B;
 for(const horiz of[true,false]){
  const r=new THREE.Mesh(new THREE.PlaneGeometry(horiz?N*B+24:18,horiz?18:N*B+24),roadMat);
  r.rotation.x=-Math.PI/2;r.position.set(horiz?0:p,0,horiz?p:0);r.receiveShadow=true;scene.add(r);
  for(let d=-HALF;d<HALF;d+=8){const l=new THREE.Mesh(new THREE.PlaneGeometry(horiz?3:.35,horiz?.35:3),lineMat);
   l.rotation.x=-Math.PI/2;l.position.set(horiz?d:p,.02,horiz?p:d);scene.add(l);}}}
function winTex(base){const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');
 x.fillStyle=base;x.fillRect(0,0,128,256);
 for(let r=0;r<12;r++)for(let col=0;col<5;col++){x.fillStyle=Math.random()<.25?'#ffe9a3':'#9fc6dd';x.fillRect(10+col*24,12+r*20,15,12);}
 return new THREE.CanvasTexture(c);}
const palette=['#b8a88f','#9aa7b4','#c4b299','#8f9aa8','#b59a8a','#a8b8a0'];
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const cx=-HALF+B/2+i*B,cz=-HALF+B/2+j*B;
 const sw=new THREE.Mesh(new THREE.BoxGeometry(B-16,.3,B-16),new THREE.MeshStandardMaterial({color:0xb9b9b4}));
 sw.position.set(cx,.15,cz);sw.receiveShadow=true;scene.add(sw);
 const nb=2+(Math.random()*2|0);
 for(let k=0;k<nb;k++){const w=rnd(13,19),d=rnd(13,19),h=rnd(16,58);
  const bx=cx+rnd(-11,11),bz=cz+rnd(-11,11);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({map:winTex(palette[Math.random()*palette.length|0]),roughness:.85}));
  m.position.set(bx,h/2,bz);m.castShadow=m.receiveShadow=true;scene.add(m);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.6,.8,d+.6),new THREE.MeshStandardMaterial({color:0x555b63}));
  roof.position.set(bx,h+.4,bz);scene.add(roof);
  colliders.push({x:bx,z:bz,hw:w/2+.9,hd:d/2+.9});}
 for(let k=0;k<4;k++){const tx=cx+rnd(-20,20),tz=cz+rnd(-20,20);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,2.4),new THREE.MeshStandardMaterial({color:0x6b4a2f}));
  trunk.position.set(tx,1.2,tz);trunk.castShadow=true;scene.add(trunk);
  const top=new THREE.Mesh(new THREE.SphereGeometry(rnd(1.6,2.4),10,8),new THREE.MeshStandardMaterial({color:0x3e7d32}));
  top.position.set(tx,3.6,tz);top.castShadow=true;scene.add(top);}}
function makeCar(color){const g=new THREE.Group();
 const paint=new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.28});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2,.62,4.4),paint);body.position.y=.62;body.castShadow=true;g.add(body);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(1.9,.42,1),paint);nose.position.set(0,.5,2.45);nose.castShadow=true;g.add(nose);
 const cab=new THREE.Mesh(new THREE.BoxGeometry(1.7,.58,2.1),new THREE.MeshStandardMaterial({color:0x18222e,metalness:.4,roughness:.15}));
 cab.position.set(0,1.18,-.25);cab.castShadow=true;g.add(cab);
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(2,.09,.5),paint);spoiler.position.set(0,1.12,-2.15);g.add(spoiler);
 for(const s of[-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.09,.35,.09),paint);post.position.set(s*.8,.92,-2.15);g.add(post);
  const hl=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.06),new THREE.MeshBasicMaterial({color:0xfff6c9}));hl.position.set(s*.62,.62,2.97);g.add(hl);
  const tl=new THREE.Mesh(new THREE.BoxGeometry(.5,.14,.06),new THREE.MeshBasicMaterial({color:0xff2222}));tl.position.set(s*.6,.72,-2.22);g.add(tl);}
 const wheels=[];
 const wg=new THREE.CylinderGeometry(.42,.42,.34,18),wm=new THREE.MeshStandardMaterial({color:0x14161a,roughness:.9});
 const hub=new THREE.CylinderGeometry(.2,.2,.36,10),hm=new THREE.MeshStandardMaterial({color:0xd7dde3,metalness:.8,roughness:.3});
 for(const[x,z,front]of[[-.95,1.5,1],[.95,1.5,1],[-.95,-1.5,0],[.95,-1.5,0]]){
  const pivot=new THREE.Group();pivot.position.set(x,.42,z);
  const w=new THREE.Mesh(wg,wm);w.rotation.z=Math.PI/2;w.castShadow=true;
  const h=new THREE.Mesh(hub,hm);h.rotation.z=Math.PI/2;pivot.add(w,h);g.add(pivot);wheels.push({pivot,front});}
 g.userData.wheels=wheels;return g;}
const car=makeCar(0xff3b30);scene.add(car);
const traffic=[];
for(let i=0;i<14;i++){const horiz=Math.random()<.5,line=(Math.random()*(N+1)|0),dir=Math.random()<.5?1:-1;
 const lane=dir*4.2,p=-HALF+line*B;
 const t=makeCar([0x3a7bd5,0xf2c230,0xe8e8e8,0x39b06b,0x8e5bd6][i%5]);scene.add(t);
 traffic.push({g:t,horiz,dir,p,along:rnd(-HALF,HALF),lane,speed:rnd(9,15)});}
const cps=[[-HALF,-HALF],[HALF,-HALF],[HALF,HALF],[-HALF,HALF],[0,-HALF],[HALF,0],[0,HALF],[-HALF,0]];
const cpMesh=new THREE.Mesh(new THREE.TorusGeometry(6,.45,10,36),new THREE.MeshBasicMaterial({color:0x00ff9d,transparent:true,opacity:.9}));
cpMesh.position.y=5;scene.add(cpMesh);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,60,12,1,true),new THREE.MeshBasicMaterial({color:0x00ff9d,transparent:true,opacity:.25,side:THREE.DoubleSide}));
beam.position.y=30;scene.add(beam);
let AC,eng,engGain,skidGain,muted=false;
function initAudio(){if(AC)return;AC=new(window.AudioContext||webkitAudioContext)();
 eng=AC.createOscillator();eng.type='sawtooth';const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=900;
 engGain=AC.createGain();engGain.gain.value=0;eng.connect(f);f.connect(engGain);engGain.connect(AC.destination);eng.start();
 const buf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const skid=AC.createBufferSource();skid.buffer=buf;skid.loop=true;
 const bf=AC.createBiquadFilter();bf.type='bandpass';bf.frequency.value=1400;
 skidGain=AC.createGain();skidGain.gain.value=0;skid.connect(bf);bf.connect(skidGain);skidGain.connect(AC.destination);skid.start();}
const keys={};let started=false,camMode=0;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')e.preventDefault();
 if(e.code==='KeyC')camMode=(camMode+1)%2;if(e.code==='KeyM')muted=!muted;
 if(e.code==='KeyR')resetToRoad();});
addEventListener('keyup',e=>keys[e.code]=false);
const S={x:4,z:-HALF+8,heading:0,vx:0,vz:0,steer:0,lap:1,cp:0,time:0,best:null,shake:0,drift:0,speed:0};
function resetToRoad(){S.x=Math.round(S.x/B)*B+4;S.z=Math.max(-HALF,Math.min(HALF,S.z));S.vx=S.vz=0;}
function placeCP(){const[x,z]=cps[S.cp];cpMesh.position.x=beam.position.x=x;cpMesh.position.z=beam.position.z=z;}
placeCP();
document.getElementById('go').onclick=()=>{document.getElementById('start').style.display='none';started=true;initAudio();};
const info=document.getElementById('info'),msg=document.getElementById('msg'),speedEl=document.getElementById('speed');
const map=document.getElementById('map').getContext('2d');
let msgT=0;function showMsg(t){msg.textContent=t;msgT=2.2;}
const fmt=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${Math.floor(t%1*10)}`;
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
const clock=new THREE.Clock();
function step(dt){
 const fwd=new THREE.Vector2(Math.sin(S.heading),Math.cos(S.heading));
 const right=new THREE.Vector2(fwd.y,-fwd.x);
 let vF=S.vx*fwd.x+S.vz*fwd.y, vR=S.vx*right.x+S.vz*right.y;
 const throttle=(keys.KeyW||keys.ArrowUp)?1:0, brake=(keys.KeyS||keys.ArrowDown)?1:0;
 const hand=keys.Space?1:0;
 const steerIn=((keys.KeyA||keys.ArrowLeft)?1:0)-((keys.KeyD||keys.ArrowRight)?1:0);
 S.steer+=(steerIn*.55-S.steer)*Math.min(1,dt*8);
 if(throttle)vF+=26*dt*(1-Math.max(0,vF)/52);
 if(brake)vF-=(vF>1?34:14)*dt;
 vF-=vF*.35*dt; if(hand)vF-=vF*1.1*dt;
 const grip=hand?1.6:8.5; vR-=vR*Math.min(1,grip*dt);
 S.drift=Math.abs(vR);S.speed=vF;
 const turn=S.steer*1.55*Math.min(1,Math.abs(vF)/9)*(vF<0?-1:1)*(hand?1.45:1);
 S.heading+=turn*dt;
 const nf=new THREE.Vector2(Math.sin(S.heading),Math.cos(S.heading));
 const nr=new THREE.Vector2(nf.y,-nf.x);
 S.vx=nf.x*vF+nr.x*vR;S.vz=nf.y*vF+nr.y*vR;
 S.x+=S.vx*dt;S.z+=S.vz*dt;
 S.x=Math.max(-HALF-14,Math.min(HALF+14,S.x));S.z=Math.max(-HALF-14,Math.min(HALF+14,S.z));
 for(const c of colliders){const dx=S.x-c.x,dz=S.z-c.z;
  if(Math.abs(dx)<c.hw&&Math.abs(dz)<c.hd){
   if(c.hw-Math.abs(dx)<c.hd-Math.abs(dz)){S.x=c.x+Math.sign(dx||1)*c.hw;S.vx*=-.25;}
   else{S.z=c.z+Math.sign(dz||1)*c.hd;S.vz*=-.25;}
   S.shake=Math.min(1,Math.hypot(S.vx,S.vz)/18+.2);}}
 for(const t of traffic){t.along+=t.dir*t.speed*dt;
  if(t.along>HALF+16)t.along=-HALF-16;if(t.along<-HALF-16)t.along=HALF+16;
  t.g.position.set(t.horiz?t.along:t.p+t.lane,0,t.horiz?t.p+t.lane:t.along);
  t.g.rotation.y=t.horiz?(t.dir>0?Math.PI/2:-Math.PI/2):(t.dir>0?0:Math.PI);
  const dx=S.x-t.g.position.x,dz=S.z-t.g.position.z,d2=dx*dx+dz*dz;
  if(d2<11&&d2>.01){const d=Math.sqrt(d2);S.x+=dx/d*(3.4-d);S.z+=dz/d*(3.4-d);
   S.vx*=.45;S.vz*=.45;S.shake=.8;showMsg('💥 خبطة!');}}
 car.position.set(S.x,0,S.z);car.rotation.y=S.heading;
 car.rotation.z=-S.steer*Math.min(1,Math.abs(vF)/30)*.09;
 car.rotation.x=throttle?-.02:(brake?.025:0);
 for(const w of car.userData.wheels){w.pivot.rotation.x+=vF*dt/.42;if(w.front)w.pivot.rotation.y=S.steer;}
 const[cx,cz]=cps[S.cp];
 if(Math.hypot(S.x-cx,S.z-cz)<9){S.cp++;
  if(S.cp>=cps.length){S.cp=0;S.lap++;
   if(S.lap>3){showMsg(`🏁 خلصت! وقتك ${fmt(S.time)}`);
    if(!S.best||S.time<S.best)S.best=S.time;S.lap=1;S.time=0;}
   else showMsg(`لفة ${S.lap} 🏁`);}
  else showMsg('✅ نقطة!');placeCP();}
 if(started)S.time+=dt;
 cpMesh.rotation.y+=dt*1.4;cpMesh.position.y=5+Math.sin(performance.now()*.003)*.7;
 const back=camMode?17:11.5,up=camMode?8:4.6;
 const camT=new THREE.Vector3(S.x-nf.x*back,up,S.z-nf.y*back);
 camera.position.lerp(camT,Math.min(1,dt*4.5));
 if(S.shake>0){camera.position.x+=rnd(-1,1)*S.shake*.35;camera.position.y+=rnd(-1,1)*S.shake*.25;S.shake-=dt*2.2;}
 camera.lookAt(S.x+nf.x*9,1.4,S.z+nf.y*9);
 camera.fov=62+Math.min(20,Math.abs(vF)*.42);camera.updateProjectionMatrix();
 sun.position.set(S.x+120,180,S.z+60);sun.target.position.set(S.x,0,S.z);
 speedEl.innerHTML=`${Math.round(Math.abs(vF)*3.6)} <small>km/h</small>`;
 info.innerHTML=`لفة ${S.lap}/3 · نقطة ${S.cp+1}/${cps.length}<br>⏱ ${fmt(S.time)}${S.best?`<br>الأفضل ${fmt(S.best)}`:''}${S.drift>4?'<br>🔥 دريفت!':''}`;
 if(msgT>0){msgT-=dt;if(msgT<=0)msg.textContent='';}
 map.fillStyle='#20303a';map.fillRect(0,0,170,170);
 const ms=v=>(v+HALF+16)/(2*HALF+32)*170;
 map.strokeStyle='#8fa5b5';map.lineWidth=5;
 for(let i=0;i<=N;i++){const p=ms(-HALF+i*B);map.beginPath();map.moveTo(p,0);map.lineTo(p,170);map.stroke();
  map.beginPath();map.moveTo(0,p);map.lineTo(170,p);map.stroke();}
 map.fillStyle='#00ff9d';map.beginPath();map.arc(ms(cx),ms(cz),6,0,7);map.fill();
 map.fillStyle='#ffd23f';for(const t of traffic){map.fillRect(ms(t.g.position.x)-2,ms(t.g.position.z)-2,4,4);}
 map.save();map.translate(ms(S.x),ms(S.z));map.rotate(Math.atan2(nf.x,-nf.y)+Math.PI);
 map.fillStyle='#ff3b30';map.beginPath();map.moveTo(0,-8);map.lineTo(5,6);map.lineTo(-5,6);map.fill();map.restore();
 if(AC){const rpm=55+Math.abs(vF)*4.2+(throttle?26:0);
  eng.frequency.setTargetAtTime(rpm,AC.currentTime,.05);
  engGain.gain.setTargetAtTime(muted?0:.045,AC.currentTime,.1);
  skidGain.gain.setTargetAtTime(muted?0:Math.min(.12,S.drift*.014),AC.currentTime,.08);}
}
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);
 if(started)step(dt);
 else{car.position.set(S.x,0,S.z);camera.position.set(S.x-9,5,S.z-13);camera.lookAt(S.x,1,S.z);}
 renderer.render(scene,camera);}
loop();
window.__game={S,step,car,traffic,colliders,keys,start:()=>{started=true;document.getElementById('start').style.display='none';}};
if(new URLSearchParams(location.search).has('test')){window.__game.start();keys.KeyW=true;}
