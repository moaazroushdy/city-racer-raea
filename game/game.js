import * as THREE from 'three';
/* City Racer v2 — reflections/textures + open-city systems (original assets, procedural) */
const cv=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xa8c8e0,130,460);
const camera=new THREE.PerspectiveCamera(62,1,.1,1200);
const B=60,N=5,HALF=N*B/2;
const colliders=[];const rnd=(a,b)=>a+Math.random()*(b-a);const pick=a=>a[Math.random()*a.length|0];

/* ---------- procedural textures ---------- */
const maxAniso=renderer.capabilities.getMaxAnisotropy();
function ctex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=Math.min(8,maxAniso);
 t.colorSpace=THREE.SRGBColorSpace;return t;}
function noise(x,w,h,n,cols,aMax,sMax=3){for(let i=0;i<n;i++){x.globalAlpha=Math.random()*aMax;
 x.fillStyle=pick(cols);const s=1+Math.random()*sMax;x.fillRect(Math.random()*w,Math.random()*h,s,s);}x.globalAlpha=1;}
const asphaltTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#3d4148';x.fillRect(0,0,w,h);
 noise(x,w,h,9000,['#26292f','#41454d','#4b5058','#1e2024'],.5,2);
 for(let i=0;i<14;i++){x.globalAlpha=.10;x.fillStyle='#15171a';x.beginPath();
  x.ellipse(Math.random()*w,Math.random()*h,rnd(15,55),rnd(6,20),Math.random()*3,0,7);x.fill();}x.globalAlpha=1;
 x.strokeStyle='rgba(0,0,0,.35)';for(let i=0;i<8;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;
  x.moveTo(px,py);for(let k=0;k<6;k++){px+=rnd(-24,24);py+=rnd(-24,24);x.lineTo(px,py);}x.stroke();}},40,3);
const asphaltTexV=asphaltTex.clone();asphaltTexV.repeat.set(3,40);asphaltTexV.needsUpdate=true;
const concreteTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#9d9b94';x.fillRect(0,0,w,h);
 noise(x,w,h,6000,['#a3a19a','#c6c4bd','#97958e'],.45,2);
 x.strokeStyle='rgba(70,70,66,.30)';x.lineWidth=3;
 for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();
  x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}},10,10);
const grassTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#5d8a45';x.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){x.strokeStyle=pick(['#4c7838','#6f9c52','#7fae5e','#3f6a30']);
  x.globalAlpha=rnd(.3,.9);const px=Math.random()*w,py=Math.random()*h;
  x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd(-2,2),py-rnd(3,7));x.stroke();}x.globalAlpha=1;},60,60);
const barkTex=ctex(128,256,(x,w,h)=>{x.fillStyle='#6b4a2f';x.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){x.strokeStyle=pick(['#54381f','#7d5a3a','#46301b']);x.lineWidth=rnd(2,6);
  x.beginPath();const px=Math.random()*w;x.moveTo(px,0);x.bezierCurveTo(px+rnd(-9,9),h/3,px+rnd(-9,9),2*h/3,px+rnd(-6,6),h);x.stroke();}},2,2);
const leafTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#3e7d32';x.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){x.fillStyle=pick(['#2f6626','#4c9440','#5da84e','#79bd63','#356f2b']);
  x.globalAlpha=rnd(.5,1);x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,rnd(3,8),rnd(2,5),Math.random()*3,0,7);x.fill();}
 x.globalAlpha=1;},3,3);
function facadeTex(kind,base){return ctex(256,512,(x,w,h)=>{
 if(kind==='brick'){x.fillStyle=base;x.fillRect(0,0,w,h);
  for(let r=0;r<32;r++)for(let cix=0;cix<8;cix++){x.fillStyle=`rgba(${140+Math.random()*60|0},${70+Math.random()*30|0},55,.55)`;
   x.fillRect(cix*32+(r%2)*16-16,r*16+1,30,14);}noise(x,w,h,2500,['#00000022','#ffffff22'],.3,3);}
 else if(kind==='concrete'){x.fillStyle=base;x.fillRect(0,0,w,h);
  noise(x,w,h,7000,['#00000018','#ffffff20','#8a8a8422'],.5,3);
  x.strokeStyle='rgba(0,0,0,.22)';for(let r=0;r<16;r++){x.beginPath();x.moveTo(0,r*32);x.lineTo(w,r*32);x.stroke();}}
 else{x.fillStyle=base;x.fillRect(0,0,w,h);
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.35)');
  g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,20,40,.35)');
  x.fillStyle=g;x.fillRect(0,0,w,h);}
 const cols=kind==='glass'?6:5,rows=kind==='glass'?16:13,cw=w/cols,ch=h/rows;
 for(let r=0;r<rows;r++)for(let cix=0;cix<cols;cix++){
  const lit=Math.random()<.22,px=cix*cw+cw*.16,py=r*ch+ch*.18,pw=cw*.68,ph=ch*.62;
  const wg=x.createLinearGradient(px,py,px+pw,py+ph);
  if(lit){wg.addColorStop(0,'#ffe9a3');wg.addColorStop(1,'#e8a83e');}
  else{wg.addColorStop(0,'#cfe8f7');wg.addColorStop(.45,'#6f9dbd');wg.addColorStop(1,'#33566e');}
  x.fillStyle=wg;x.fillRect(px,py,pw,ph);
  x.strokeStyle='rgba(20,26,32,.75)';x.lineWidth=2;x.strokeRect(px,py,pw,ph);
  x.beginPath();x.moveTo(px+pw/2,py);x.lineTo(px+pw/2,py+ph);x.stroke();
  if(kind!=='glass'){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px-2,py+ph,pw+4,3);}}
 if(kind!=='glass'){x.fillStyle='rgba(30,30,34,.9)';x.fillRect(0,h-26,w,26);
  x.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<7;i++)x.fillRect(8+i*36,h-20,24,14);}
});}
const facadeMats=[];
for(const[kind,base]of[['glass','#7fb2cf'],['glass','#5f8fb5'],['glass','#93c3d8'],['brick','#a9705a'],
 ['brick','#96604c'],['concrete','#b8a88f'],['concrete','#9aa7b4'],['concrete','#c4b299'],['concrete','#a8b8a0']]){
 const glass=kind==='glass';
 facadeMats.push(new THREE.MeshPhysicalMaterial({map:facadeTex(kind,base),
  roughness:glass?.12:.82,metalness:glass?.55:.02,envMapIntensity:glass?1.9:.45,
  clearcoat:glass?.7:0,clearcoatRoughness:.18}));}
const signWords=['كافيه النيل','مطعم الشام','سوبر ماركت المدينة','صيدلية الشفا','محل الورد','جيم باور','مكتبة المعرفة','حلواني الشرق'];
function signTex(word,color){return ctex(512,128,(x,w,h)=>{x.fillStyle=color;x.fillRect(0,0,w,h);
 x.strokeStyle='#ffffffcc';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);
 x.fillStyle='#fff';x.font='bold 44px Tahoma,sans-serif';x.textAlign='center';x.textBaseline='middle';
 x.shadowColor='#000a';x.shadowBlur=8;x.fillText(word,w/2,h/2+2);});}
const glowTex=ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,2,64,64,62);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,240,200,.55)');
 g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
const smokeTex=ctex(128,128,(x)=>{for(let i=0;i<26;i++){const px=64+rnd(-26,26),py=64+rnd(-26,26),r=rnd(12,34);
 const g=x.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,'rgba(200,200,200,.30)');
 g.addColorStop(1,'rgba(200,200,200,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();}});
const cloudTex=ctex(256,128,(x)=>{for(let i=0;i<34;i++){const px=rnd(40,216),py=rnd(45,88),r=rnd(16,42);
 const g=x.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,'rgba(255,255,255,.75)');
 g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();}});

/* ---------- sky + environment reflections (procedural cubemap -> PMREM) ---------- */
const skyUni={top:{value:new THREE.Color(0x3d7dc4)},mid:{value:new THREE.Color(0x9cc8e8)},
 bot:{value:new THREE.Color(0xe8f2f8)},sunDir:{value:new THREE.Vector3(.5,.75,.25).normalize()},
 sunCol:{value:new THREE.Color(0xfff0c0)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(760,24,14),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,uniforms:skyUni,
 vertexShader:'varying vec3 vW;void main(){vW=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vW;uniform vec3 top,mid,bot,sunDir,sunCol;
 void main(){float h=clamp(vW.y,-1.,1.);vec3 c=h>.12?mix(mid,top,smoothstep(.12,.65,h)):mix(bot,mid,smoothstep(-.08,.12,h));
 float s=max(dot(normalize(vW),sunDir),0.);c+=sunCol*(pow(s,350.)*1.6+pow(s,18.)*.28);
 gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
function envFace(sunFace){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#3d7dc4');g.addColorStop(.55,'#a8cfe9');
 g.addColorStop(.72,'#d9e6ee');g.addColorStop(.74,'#6a7a72');g.addColorStop(1,'#3c4a42');
 x.fillStyle=g;x.fillRect(0,0,256,256);
 for(let i=0;i<26;i++){const bw=rnd(14,44),bh=rnd(30,105),bx=Math.random()*256;
  x.fillStyle=pick(['#5a6d7d','#74879a','#8a9aab','#4d5f70']);x.fillRect(bx,190-bh,bw,bh);
  x.fillStyle='rgba(255,240,190,.8)';for(let k=0;k<12;k++)if(Math.random()<.4)
   x.fillRect(bx+3+Math.random()*(bw-7),196-bh+Math.random()*(bh-10),3,4);}
 if(sunFace){const sg=x.createRadialGradient(180,58,2,180,58,70);
  sg.addColorStop(0,'rgba(255,252,230,1)');sg.addColorStop(.18,'rgba(255,240,190,.85)');
  sg.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=sg;x.fillRect(0,0,256,256);}
 return c;}
const cubeTex=new THREE.CubeTexture([envFace(true),envFace(false),envFace(false),envFace(false),envFace(false),envFace(false)]);
cubeTex.needsUpdate=true;cubeTex.colorSpace=THREE.SRGBColorSpace;
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromCubemap(cubeTex).texture;
const sun=new THREE.DirectionalLight(0xfff2d8,2.7);sun.position.set(120,180,60);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-95;sun.shadow.camera.right=95;
sun.shadow.camera.top=95;sun.shadow.camera.bottom=-95;sun.shadow.bias=-0.0004;
const hemi=new THREE.HemisphereLight(0xbfe3ff,0x5a6b4a,1.05);
scene.add(sun,sun.target,hemi);
const clouds=[];
for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,opacity:rnd(.5,.9),depthWrite:false}));
 s.position.set(rnd(-420,420),rnd(120,210),rnd(-420,420));const sc=rnd(90,190);s.scale.set(sc,sc*.42,1);
 scene.add(s);clouds.push(s);}

/* ---------- ground, roads, wet reflections, crosswalks ---------- */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(N*B+220,N*B+220),
 new THREE.MeshStandardMaterial({map:grassTex,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;scene.add(ground);
const roadMatH=new THREE.MeshStandardMaterial({map:asphaltTex,roughness:.92,envMapIntensity:.35});
const roadMatV=new THREE.MeshStandardMaterial({map:asphaltTexV,roughness:.92,envMapIntensity:.35});
const lineMat=new THREE.MeshBasicMaterial({color:0xf5d90a});
const edgeMat=new THREE.MeshBasicMaterial({color:0xf2f2ee});
const wetMat=new THREE.MeshPhysicalMaterial({color:0x2a3d4d,roughness:.05,metalness:.15,
 envMapIntensity:2.4,transparent:true,opacity:.5,clearcoat:1});
for(let i=0;i<=N;i++){const p=-HALF+i*B;
 for(const horiz of[true,false]){
  const r=new THREE.Mesh(new THREE.PlaneGeometry(horiz?N*B+30:18,horiz?18:N*B+30),horiz?roadMatH:roadMatV);
  r.rotation.x=-Math.PI/2;r.position.set(horiz?0:p,0,horiz?p:0);r.receiveShadow=true;scene.add(r);
  for(const side of[-8.2,8.2]){const e=new THREE.Mesh(new THREE.PlaneGeometry(horiz?N*B+30:.32,horiz?.32:N*B+30),edgeMat);
   e.rotation.x=-Math.PI/2;e.position.set(horiz?0:p+side,.015,horiz?p+side:0);scene.add(e);}
  for(let d=-HALF+4;d<HALF;d+=8){const l=new THREE.Mesh(new THREE.PlaneGeometry(horiz?3:.35,horiz?.35:3),lineMat);
   l.rotation.x=-Math.PI/2;l.position.set(horiz?d:p,.02,horiz?p:d);scene.add(l);}
  for(let k=0;k<7;k++){const wet=new THREE.Mesh(new THREE.CircleGeometry(rnd(2.5,6),20),wetMat);
   wet.rotation.x=-Math.PI/2;wet.scale.y=rnd(.4,.8);
   const along=rnd(-HALF,HALF),off=rnd(-5.5,5.5);
   wet.position.set(horiz?along:p+off,.012,horiz?p+off:along);scene.add(wet);}}}
const zebraMat=new THREE.MeshBasicMaterial({color:0xf4f4f0});
for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const ix=-HALF+i*B,iz=-HALF+j*B;
 for(let s=-3;s<=3;s++){for(const horiz of[true,false]){
  const z=new THREE.Mesh(new THREE.PlaneGeometry(horiz?.8:3.4,horiz?3.4:.8),zebraMat);
  z.rotation.x=-Math.PI/2;
  z.position.set(horiz?ix+s*1.7:ix+(s<0?-11.5:11.5),.018,horiz?iz+(s<0?-11.5:11.5):iz+s*1.7);
  if(Math.abs(s)<2)scene.add(z);}}}

/* ---------- city blocks: buildings, signs, lamps, signals, trees ---------- */
const lampGlowMat=new THREE.SpriteMaterial({map:glowTex,color:0xffe6b0,transparent:true,opacity:.0,depthWrite:false});
const lampHeadMat=new THREE.MeshBasicMaterial({color:0xfff3cf});
const poleMat=new THREE.MeshStandardMaterial({color:0x3a4149,metalness:.7,roughness:.45});
const trunkMat=new THREE.MeshStandardMaterial({map:barkTex,roughness:1});
const leafMat=new THREE.MeshStandardMaterial({map:leafTex,roughness:.95,flatShading:true});
const roofMat=new THREE.MeshStandardMaterial({color:0x4c525a,roughness:.95});
const curbMat=new THREE.MeshStandardMaterial({map:concreteTex,roughness:.95});
for(const[rx,ry]of[[2,2],[1,3],[2,4]]){for(const m of[...facadeMats]){const c=m.clone();
 c.map=m.map.clone();c.map.repeat.set(rx,ry);c.map.needsUpdate=true;facadeMats.push(c);}}
const signCols=['#c0392b','#2471a3','#1e8449','#7d3c98','#b9770e','#117a65','#922b21','#1a5276'];
function addLamp(x,z,dirX,dirZ){const g=new THREE.Group();
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,6.4,8),poleMat);
 pole.position.y=3.2;pole.castShadow=true;g.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(dirX)*2.4+.12,.12,Math.abs(dirZ)*2.4+.12),poleMat);
 arm.position.set(dirX*1.2,6.35,dirZ*1.2);g.add(arm);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.75,.14,.34),lampHeadMat);
 head.position.set(dirX*2.35,6.28,dirZ*2.35);head.rotation.y=Math.atan2(dirX,dirZ);g.add(head);
 const glow=new THREE.Sprite(lampGlowMat);glow.scale.set(4.4,4.4,1);
 glow.position.copy(head.position);g.add(glow);
 g.position.set(x,0,z);scene.add(g);}
const signalHeads=[];
function addSignal(x,z,rotY){const g=new THREE.Group();
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.2,8),poleMat);
 pole.position.y=2.6;pole.castShadow=true;g.add(pole);
 const box=new THREE.Mesh(new THREE.BoxGeometry(.42,1.15,.3),
  new THREE.MeshStandardMaterial({color:0x22262c,roughness:.6}));
 box.position.y=5.1;g.add(box);
 const lights=[];
 for(const[dy,col]of[[.36,0xff2a22],[0,0xffb020],[-.36,0x2ee66b]]){
  const m=new THREE.Mesh(new THREE.CircleGeometry(.13,14),
   new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.18}));
  m.position.set(0,5.1+dy,.16);g.add(m);lights.push(m);}
 g.position.set(x,0,z);g.rotation.y=rotY;scene.add(g);signalHeads.push(lights);}
for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const ix=-HALF+i*B,iz=-HALF+j*B;
 addSignal(ix+10.5,iz+10.5,Math.PI);addSignal(ix-10.5,iz-10.5,0);}
for(let i=0;i<=N;i++){const p=-HALF+i*B;
 for(let d=-HALF+15;d<HALF;d+=30){addLamp(p+9.6,d,-1,0);addLamp(d,p-9.6,0,1);}}
let signIdx=0;
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const cx=-HALF+B/2+i*B,cz=-HALF+B/2+j*B;
 const sw=new THREE.Mesh(new THREE.BoxGeometry(B-15,.32,B-15),curbMat);
 sw.position.set(cx,.16,cz);sw.receiveShadow=true;scene.add(sw);
 const nb=2+(Math.random()*2|0);
 for(let k=0;k<nb;k++){const w=rnd(13,20),d=rnd(13,20),h=rnd(15,64)*(1-Math.hypot(i-2,j-2)*.13);
  const bx=cx+rnd(-11,11),bz=cz+rnd(-11,11);
  const mat=Math.random()<.72?facadeMats[Math.random()*9|0]:pick(facadeMats);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(bx,h/2+.3,bz);m.castShadow=m.receiveShadow=true;scene.add(m);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.7,.8,d+.7),roofMat);
  roof.position.set(bx,h+.7,bz);roof.castShadow=true;scene.add(roof);
  const ac=new THREE.Mesh(new THREE.BoxGeometry(rnd(2,4),1.1,rnd(2,4)),
   new THREE.MeshStandardMaterial({color:0x9aa2ab,metalness:.5,roughness:.6}));
  ac.position.set(bx+rnd(-w/4,w/4),h+1.6,bz+rnd(-d/4,d/4));scene.add(ac);
  if(Math.random()<.55){const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.92,15),2.6),
    new THREE.MeshBasicMaterial({map:signTex(signWords[signIdx%signWords.length],signCols[signIdx%signCols.length])}));
   signIdx++;const faceZ=bz+(bz<cz?-d/2-.06:d/2+.06);
   sign.position.set(bx,3.4,faceZ);if(bz<cz)sign.rotation.y=Math.PI;scene.add(sign);}
  colliders.push({x:bx,z:bz,hw:w/2+.9,hd:d/2+.9});}
 for(let k=0;k<5;k++){const tx=cx+rnd(-20,20),tz=cz+rnd(-20,20);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,2.8,7),trunkMat);
  trunk.position.set(tx,1.4,tz);trunk.castShadow=true;scene.add(trunk);
  for(let s=0;s<3;s++){const top=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(1.5,2.4),1),leafMat);
   top.position.set(tx+rnd(-.9,.9),3.7+s*.95,tz+rnd(-.9,.9));top.castShadow=true;scene.add(top);}}}

/* ---------- cars: clearcoat paint, glass, detailed wheels/lights ---------- */
const tireTex=ctex(128,128,(x,w,h)=>{x.fillStyle='#14161a';x.fillRect(0,0,w,h);
 x.strokeStyle='#2c2f36';x.lineWidth=5;for(let i=0;i<16;i++){x.beginPath();
  x.moveTo(i*8,0);x.lineTo(i*8+14,h);x.stroke();}},6,1);
const rimTex=ctex(128,128,(x)=>{x.fillStyle='#20242a';x.fillRect(0,0,128,128);
 x.fillStyle='#d7dde3';x.beginPath();x.arc(64,64,58,0,7);x.fill();
 x.fillStyle='#39414b';for(let i=0;i<5;i++){const a=i/5*Math.PI*2;
  x.save();x.translate(64,64);x.rotate(a);x.fillRect(-9,-56,18,44);x.restore();}
 x.fillStyle='#aeb8c2';x.beginPath();x.arc(64,64,15,0,7);x.fill();});
const grilleTex=ctex(128,64,(x,w,h)=>{x.fillStyle='#101216';x.fillRect(0,0,w,h);
 x.fillStyle='#7e8894';for(let r=0;r<4;r++)x.fillRect(6,8+r*14,w-12,5);});
const glassMat=new THREE.MeshPhysicalMaterial({color:0x8fc3dd,metalness:.1,roughness:.05,
 envMapIntensity:2.2,transparent:true,opacity:.82,clearcoat:1});
const chromeMat=new THREE.MeshStandardMaterial({color:0xd7dde3,metalness:.95,roughness:.18,envMapIntensity:1.8});
function makeCar(color,police=false){const g=new THREE.Group();
 const paint=new THREE.MeshPhysicalMaterial({color,metalness:.18,roughness:.38,
  clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.05});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2,.62,4.4),paint);body.position.y=.62;body.castShadow=true;g.add(body);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(1.9,.4,1.05),paint);nose.position.set(0,.5,2.45);nose.castShadow=true;g.add(nose);
 const cab=new THREE.Mesh(new THREE.BoxGeometry(1.68,.58,2.05),glassMat);
 cab.position.set(0,1.18,-.28);cab.castShadow=true;g.add(cab);
 const roofP=new THREE.Mesh(new THREE.BoxGeometry(1.72,.07,2.1),paint);roofP.position.set(0,1.5,-.28);g.add(roofP);
 const grille=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.3),
  new THREE.MeshStandardMaterial({map:grilleTex,metalness:.6,roughness:.4}));
 grille.position.set(0,.48,2.99);g.add(grille);
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.02,.22,.18),
  new THREE.MeshStandardMaterial({color:0x22262c,roughness:.55}));
 bumper.position.set(0,.3,2.92);g.add(bumper);
 const bumper2=bumper.clone();bumper2.position.z=-2.28;g.add(bumper2);
 if(!police){const spoiler=new THREE.Mesh(new THREE.BoxGeometry(2,.09,.5),paint);
  spoiler.position.set(0,1.12,-2.15);g.add(spoiler);
  for(const s of[-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.09,.35,.09),paint);
   post.position.set(s*.8,.92,-2.15);g.add(post);}}
 for(const s of[-1,1]){
  const hl=new THREE.Mesh(new THREE.BoxGeometry(.46,.17,.07),
   new THREE.MeshBasicMaterial({color:0xfff6c9}));hl.position.set(s*.64,.64,2.97);g.add(hl);
  const hg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff0b8,transparent:true,opacity:.55,depthWrite:false}));
  hg.scale.set(1.15,1.15,1);hg.position.set(s*.64,.64,3.06);g.add(hg);
  const tl=new THREE.Mesh(new THREE.BoxGeometry(.52,.15,.07),
   new THREE.MeshBasicMaterial({color:0xff2222}));tl.position.set(s*.6,.74,-2.22);g.add(tl);
  const tg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff4444,transparent:true,opacity:.4,depthWrite:false}));
  tg.scale.set(.95,.95,1);tg.position.set(s*.6,.74,-2.3);g.add(tg);
  const mir=new THREE.Mesh(new THREE.BoxGeometry(.24,.16,.1),paint);
  mir.position.set(s*1.02,1.12,.62);g.add(mir);}
 if(police){
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.04,.34,4.42),
   new THREE.MeshStandardMaterial({color:0x1b3a6b,roughness:.4}));
  stripe.position.y=.66;g.add(stripe);
  const bar=new THREE.Mesh(new THREE.BoxGeometry(1.3,.17,.42),
   new THREE.MeshStandardMaterial({color:0x22262c}));bar.position.set(0,1.66,-.28);g.add(bar);
  const rl=new THREE.Mesh(new THREE.BoxGeometry(.58,.15,.4),new THREE.MeshBasicMaterial({color:0xff2222}));
  rl.position.set(-.34,1.68,-.28);g.add(rl);
  const bl=new THREE.Mesh(new THREE.BoxGeometry(.58,.15,.4),new THREE.MeshBasicMaterial({color:0x2266ff}));
  bl.position.set(.34,1.68,-.28);g.add(bl);
  const rg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff3333,transparent:true,opacity:.8,depthWrite:false}));
  rg.scale.set(3.2,3.2,1);rg.position.set(-.34,1.8,-.28);g.add(rg);
  const bg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x3388ff,transparent:true,opacity:.8,depthWrite:false}));
  bg.scale.set(3.2,3.2,1);bg.position.set(.34,1.8,-.28);g.add(bg);
  g.userData.siren={rl,bl,rg,bg};}
 const wheels=[];
 const wg=new THREE.CylinderGeometry(.42,.42,.34,20);
 const wm=new THREE.MeshStandardMaterial({map:tireTex,roughness:.92});
 const rimG=new THREE.CircleGeometry(.27,20);
 const rimM=new THREE.MeshStandardMaterial({map:rimTex,metalness:.75,roughness:.3,envMapIntensity:1.4});
 for(const[x,z,front]of[[-.95,1.5,1],[.95,1.5,1],[-.95,-1.5,0],[.95,-1.5,0]]){
  const pivot=new THREE.Group();pivot.position.set(x,.42,z);
  const w=new THREE.Mesh(wg,wm);w.rotation.z=Math.PI/2;w.castShadow=true;pivot.add(w);
  for(const s of[-1,1]){const rim=new THREE.Mesh(rimG,rimM);
   rim.position.x=s*.175;rim.rotation.y=s>0?Math.PI/2:-Math.PI/2;pivot.add(rim);}
  g.add(pivot);wheels.push({pivot,front});}
 g.userData.wheels=wheels;return g;}
const car=makeCar(0xd81f16);scene.add(car);
const headSpot=new THREE.SpotLight(0xffeec0,0,55,.62,.45,1.2);
car.add(headSpot);headSpot.position.set(0,.8,2.9);
headSpot.target.position.set(0,0,26);car.add(headSpot.target);
const traffic=[];
const carCols=[0x3a7bd5,0xf2c230,0xe8e8e8,0x39b06b,0x8e5bd6,0x22262c,0xd35400,0x16a3a3];
for(let i=0;i<16;i++){const horiz=Math.random()<.5,line=(Math.random()*(N+1)|0),dir=Math.random()<.5?1:-1;
 const lane=dir*4.2,p=-HALF+line*B;
 const t=makeCar(carCols[i%carCols.length]);scene.add(t);
 traffic.push({g:t,horiz,dir,p,along:rnd(-HALF,HALF),lane,speed:rnd(9,15),base:rnd(9,15)});}
for(let i=0;i<18;i++){const horiz=Math.random()<.5,line=(Math.random()*(N+1)|0);
 const p=-HALF+line*B,along=rnd(-HALF+8,HALF-8),side=Math.random()<.5?-7:7;
 const t=makeCar(pick(carCols));t.position.set(horiz?along:p+side,0,horiz?p+side:along);
 t.rotation.y=horiz?Math.PI/2:0;scene.add(t);
 colliders.push({x:t.position.x,z:t.position.z,hw:horiz?2.5:1.4,hd:horiz?1.4:2.5,parked:true});}
/* pedestrians */
const peds=[];
const skinCols=[0xe8b88a,0xc68863,0x8d5524,0xf1c27d];
function makePed(){const g=new THREE.Group();
 const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.55,4,10),
  new THREE.MeshStandardMaterial({color:pick([0xe74c3c,0x3498db,0x2ecc71,0xf39c12,0x9b59b6,0xecf0f1,0x34495e]),roughness:.85}));
 shirt.position.y=1.02;shirt.castShadow=true;g.add(shirt);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.21,12,10),
  new THREE.MeshStandardMaterial({color:pick(skinCols),roughness:.65}));
 head.position.y=1.66;head.castShadow=true;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.215,12,8,0,Math.PI*2,0,1.25),
  new THREE.MeshStandardMaterial({color:pick([0x1c1410,0x3a2618,0x0d0d0d,0x5a4030]),roughness:.9}));
 hair.position.y=1.7;g.add(hair);
 const legs=[];
 for(const s of[-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.5,3,8),
   new THREE.MeshStandardMaterial({color:pick([0x2c3e50,0x5d4037,0x212f3d,0x616a6b]),roughness:.9}));
  leg.position.set(s*.13,.42,0);g.add(leg);legs.push(leg);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.42,3,8),shirt.material);
  arm.position.set(s*.36,1.05,0);arm.rotation.z=s*.18;g.add(arm);legs.push(arm);}
 g.userData.limbs=legs;return g;}
for(let i=0;i<26;i++){const horiz=Math.random()<.5,line=(Math.random()*(N+1)|0);
 const p=-HALF+line*B,side=(Math.random()<.5?-1:1)*10.6,dir=Math.random()<.5?1:-1;
 const g=makePed();scene.add(g);
 peds.push({g,horiz,p,side,dir,along:rnd(-HALF,HALF),speed:rnd(1.1,2.1),phase:rnd(0,6),panic:0});}
/* police */
const police=[];
for(let i=0;i<3;i++){const g=makeCar(0xf4f6f8,true);g.visible=false;scene.add(g);
 police.push({g,x:0,z:0,heading:0,speed:0,active:false});}
const cps=[[-HALF,-HALF],[HALF,-HALF],[HALF,HALF],[-HALF,HALF],[0,-HALF],[HALF,0],[0,HALF],[-HALF,0]];
const cpMesh=new THREE.Mesh(new THREE.TorusGeometry(6,.45,10,36),
 new THREE.MeshBasicMaterial({color:0x00ff9d,transparent:true,opacity:.9}));
cpMesh.position.y=5;scene.add(cpMesh);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,70,12,1,true),
 new THREE.MeshBasicMaterial({color:0x00ff9d,transparent:true,opacity:.22,side:THREE.DoubleSide}));
beam.position.y=35;scene.add(beam);
/* damage smoke */
const smokes=[];
for(let i=0;i<22;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,
 transparent:true,opacity:0,depthWrite:false,color:0x888888}));
 s.visible=false;scene.add(s);smokes.push({s,life:Math.random()});}

/* ---------- audio ---------- */
let AC,eng,engGain,skidGain,sirenOsc,sirenGain,muted=false;
function initAudio(){if(AC)return;AC=new(window.AudioContext||webkitAudioContext)();
 eng=AC.createOscillator();eng.type='sawtooth';const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=950;
 engGain=AC.createGain();engGain.gain.value=0;eng.connect(f);f.connect(engGain);engGain.connect(AC.destination);eng.start();
 const buf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const skid=AC.createBufferSource();skid.buffer=buf;skid.loop=true;
 const bf=AC.createBiquadFilter();bf.type='bandpass';bf.frequency.value=1400;
 skidGain=AC.createGain();skidGain.gain.value=0;skid.connect(bf);bf.connect(skidGain);skidGain.connect(AC.destination);skid.start();
 sirenOsc=AC.createOscillator();sirenOsc.type='triangle';sirenOsc.frequency.value=760;
 sirenGain=AC.createGain();sirenGain.gain.value=0;sirenOsc.connect(sirenGain);sirenGain.connect(AC.destination);sirenOsc.start();}
/* ---------- state / HUD ---------- */
const keys={};let started=false,camMode=0,dayT=.32,dayAuto=true;
const S={x:4,z:-HALF+8,heading:0,vx:0,vz:0,steer:0,lap:1,cp:0,time:0,best:null,shake:0,drift:0,speed:0,
 wanted:0,wantedHeat:0,escapeT:0,health:100,hitCd:0};
const starsEl=document.createElement('div');starsEl.className='hud';starsEl.id='stars';
starsEl.style.cssText='top:12px;left:18px;font-size:34px;letter-spacing:4px;direction:ltr';
document.body.appendChild(starsEl);
const dmgEl=document.createElement('div');dmgEl.className='hud';
dmgEl.style.cssText='bottom:96px;left:22px;width:190px;height:12px;background:#0008;border:2px solid #fff8;border-radius:8px;overflow:hidden';
dmgEl.innerHTML='<div id="dmgbar" style="height:100%;width:100%;background:#2ee66b"></div>';
document.body.appendChild(dmgEl);
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')e.preventDefault();
 if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='KeyM')muted=!muted;
 if(e.code==='KeyN'){dayAuto=false;dayT=dayT<.5?.82:.32;}
 if(e.code==='KeyR')resetToRoad();});
addEventListener('keyup',e=>keys[e.code]=false);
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
function addWanted(amount,why){S.wantedHeat=Math.min(5,S.wantedHeat+amount);S.escapeT=0;
 const w=Math.min(5,Math.ceil(S.wantedHeat));
 if(w>S.wanted){S.wanted=w;showMsg(`🚔 الشرطة وراك! ${'★'.repeat(w)} ${why||''}`);}}
function damage(amount){if(S.hitCd>0)return;S.hitCd=.45;
 S.health=Math.max(0,S.health-amount);
 if(S.health<=0){showMsg('🔥 العربية ولعت! اتصلحت ورجعت للطريق');S.health=100;resetToRoad();}}
const clock=new THREE.Clock();let fpsAcc=0,fpsN=0,fps=0;
function updateDayNight(dt){
 if(dayAuto)dayT=(dayT+dt/240)%1;
 const ang=(dayT-.25)*Math.PI*2, elev=Math.sin(ang), az=Math.cos(ang);
 const day=THREE.MathUtils.clamp(elev*2.2+.25,0,1);
 const dusk=THREE.MathUtils.clamp(1-Math.abs(elev)*3.2,0,1)*(elev>-.25?1:0);
 sun.intensity=.12+day*2.6;hemi.intensity=.22+day*.85;
 sun.color.setHSL(.09,.75,.72-dusk*.18);
 skyUni.top.value.setHSL(.59,.62,.16+day*.42);
 skyUni.mid.value.setHSL(.58-dusk*.42,.55,.3+day*.42);
 skyUni.bot.value.setHSL(.07+dusk*.02,.5,.42+day*.48);
 skyUni.sunDir.value.set(az,Math.max(elev,-.2),.35).normalize();
 skyUni.sunCol.value.setHSL(.1,.85,.35+day*.45);
 scene.fog.color.copy(skyUni.mid.value);
 lampGlowMat.opacity=(1-day)*.85;
 headSpot.intensity=(1-day)*260;
 renderer.toneMappingExposure=.82+day*.32;
 return day;}
function step(dt){
 const fwd=new THREE.Vector2(Math.sin(S.heading),Math.cos(S.heading));
 const right=new THREE.Vector2(fwd.y,-fwd.x);
 let vF=S.vx*fwd.x+S.vz*fwd.y, vR=S.vx*right.x+S.vz*right.y;
 const throttle=(keys.KeyW||keys.ArrowUp)?1:0, brake=(keys.KeyS||keys.ArrowDown)?1:0;
 const hand=keys.Space?1:0;
 const steerIn=((keys.KeyA||keys.ArrowLeft)?1:0)-((keys.KeyD||keys.ArrowRight)?1:0);
 S.steer+=(steerIn*.55-S.steer)*Math.min(1,dt*8);
 const power=S.health<35?.55:1;
 if(throttle)vF+=26*power*dt*(1-Math.max(0,vF)/54);
 if(brake)vF-=(vF>1?34:14)*dt;
 vF-=vF*.35*dt; if(hand)vF-=vF*1.1*dt;
 const grip=hand?1.6:8.5; vR-=vR*Math.min(1,grip*dt);
 S.drift=Math.abs(vR);S.speed=vF;S.hitCd=Math.max(0,S.hitCd-dt);
 const turn=S.steer*1.55*Math.min(1,Math.abs(vF)/9)*(vF<0?-1:1)*(hand?1.45:1);
 S.heading+=turn*dt;
 const nf=new THREE.Vector2(Math.sin(S.heading),Math.cos(S.heading));
 const nr=new THREE.Vector2(nf.y,-nf.x);
 S.vx=nf.x*vF+nr.x*vR;S.vz=nf.y*vF+nr.y*vR;
 S.x+=S.vx*dt;S.z+=S.vz*dt;
 S.x=Math.max(-HALF-14,Math.min(HALF+14,S.x));S.z=Math.max(-HALF-14,Math.min(HALF+14,S.z));
 const spd=Math.hypot(S.vx,S.vz);
 for(const c of colliders){const dx=S.x-c.x,dz=S.z-c.z;
  if(Math.abs(dx)<c.hw&&Math.abs(dz)<c.hd){
   if(c.hw-Math.abs(dx)<c.hd-Math.abs(dz)){S.x=c.x+Math.sign(dx||1)*c.hw;S.vx*=-.25;}
   else{S.z=c.z+Math.sign(dz||1)*c.hd;S.vz*=-.25;}
   S.shake=Math.min(1,spd/18+.2);if(spd>7){damage(spd*.55);showMsg('💥 خبطة في مبنى!');}}}
 /* traffic AI: slow for player ahead */
 for(const t of traffic){
  const tx=t.horiz?t.along:t.p+t.lane, tz=t.horiz?t.p+t.lane:t.along;
  const aheadX=t.horiz?t.dir:0, aheadZ=t.horiz?0:t.dir;
  const relX=S.x-tx, relZ=S.z-tz, ahead=relX*aheadX+relZ*aheadZ;
  const lat=Math.abs(relX*aheadZ-relZ*aheadX);
  t.speed=(ahead>0&&ahead<17&&lat<3.4)?Math.max(0,t.speed-26*dt)
        :Math.min(t.base,t.speed+7*dt);
  t.along+=t.dir*t.speed*dt;
  if(t.along>HALF+16)t.along=-HALF-16;if(t.along<-HALF-16)t.along=HALF+16;
  t.g.position.set(t.horiz?t.along:t.p+t.lane,0,t.horiz?t.p+t.lane:t.along);
  t.g.rotation.y=t.horiz?(t.dir>0?Math.PI/2:-Math.PI/2):(t.dir>0?0:Math.PI);
  for(const w of t.g.userData.wheels)w.pivot.rotation.x+=t.speed*dt/.42;
  const dx=S.x-t.g.position.x,dz=S.z-t.g.position.z,d2=dx*dx+dz*dz;
  if(d2<11&&d2>.01){const d=Math.sqrt(d2);S.x+=dx/d*(3.4-d);S.z+=dz/d*(3.4-d);
   S.vx*=.45;S.vz*=.45;S.shake=.8;damage(9);addWanted(.55,'خبطة مرور');showMsg('💥 خبطة!');}}
 /* pedestrians: walk, panic-jump away from fast car */
 for(const p of peds){
  const px=p.horiz?p.along:p.p+p.side, pz=p.horiz?p.p+p.side:p.along;
  const dx=px-S.x,dz=pz-S.z,d=Math.hypot(dx,dz);
  if(d<9&&spd>11)p.panic=1.4;
  p.panic=Math.max(0,p.panic-dt);
  const sp=p.speed*(p.panic>0?3.4:1);
  p.along+=p.dir*sp*dt;p.phase+=dt*(p.panic>0?15:7);
  if(p.along>HALF+8)p.along=-HALF-8;if(p.along<-HALF-8)p.along=HALF+8;
  let ox=0,oz=0;
  if(p.panic>0&&d>0.1){ox=dx/d*2.2;oz=dz/d*2.2;}
  p.g.position.set((p.horiz?p.along:p.p+p.side)+ox,Math.abs(Math.sin(p.phase))*.09,
                   (p.horiz?p.p+p.side:p.along)+oz);
  p.g.rotation.y=p.horiz?(p.dir>0?Math.PI/2:-Math.PI/2):(p.dir>0?0:Math.PI);
  p.g.userData.limbs.forEach((l,i)=>l.rotation.x=Math.sin(p.phase+(i%2)*Math.PI)*.65);
  if(d<2.1&&spd>4){addWanted(1.1,'قربت من مشاة!');showMsg('😱 حاسب المشاة!');p.panic=2;}}
 /* wanted + police chase */
 S.wanted=Math.min(5,Math.ceil(S.wantedHeat));
 const wantPolice=S.wanted>0?Math.min(3,S.wanted):0;
 police.forEach((cop,i)=>{
  if(i<wantPolice&&!cop.active){cop.active=true;cop.g.visible=true;
   const a=rnd(0,Math.PI*2);cop.x=S.x+Math.sin(a)*75;cop.z=S.z+Math.cos(a)*75;
   cop.x=Math.max(-HALF,Math.min(HALF,cop.x));cop.z=Math.max(-HALF,Math.min(HALF,cop.z));}
  if(i>=wantPolice&&cop.active){cop.active=false;cop.g.visible=false;}
  if(!cop.active)return;
  const dx=S.x-cop.x,dz=S.z-cop.z,dist=Math.hypot(dx,dz);
  const targetH=Math.atan2(dx,dz);
  let dh=targetH-cop.heading;while(dh>Math.PI)dh-=Math.PI*2;while(dh<-Math.PI)dh+=Math.PI*2;
  cop.heading+=THREE.MathUtils.clamp(dh,-1.7*dt,1.7*dt);
  const top=30+S.wanted*3.2;
  cop.speed+=((dist>7?top:Math.min(top,spd+4))-cop.speed)*Math.min(1,dt*.8);
  cop.x+=Math.sin(cop.heading)*cop.speed*dt;
  cop.z+=Math.cos(cop.heading)*cop.speed*dt;
  cop.x=Math.max(-HALF-12,Math.min(HALF+12,cop.x));
  cop.z=Math.max(-HALF-12,Math.min(HALF+12,cop.z));
  cop.g.position.set(cop.x,0,cop.z);cop.g.rotation.y=cop.heading;
  for(const w of cop.g.userData.wheels)w.pivot.rotation.x+=cop.speed*dt/.42;
  const sir=cop.g.userData.siren,ph=Math.sin(performance.now()*.014+i*2)>0;
  sir.rg.material.opacity=ph?.95:.08;sir.bg.material.opacity=ph?.08:.95;
  sir.rl.material.color.setHex(ph?0xff2222:0x661111);
  sir.bl.material.color.setHex(ph?0x112266:0x2266ff);
  if(dist<3.6){S.vx*=.55;S.vz*=.55;S.shake=.9;damage(6);
   if(spd<4){showMsg('🚔 اتمسكت! النجوم اتصفرت');S.wantedHeat=0;S.wanted=0;S.health=Math.max(S.health,55);}}});
 if(S.wanted>0){const nearest=Math.min(...police.filter(c=>c.active)
   .map(c=>Math.hypot(S.x-c.x,S.z-c.z)),999);
  if(nearest>85){S.escapeT+=dt;
   if(S.escapeT>6){S.wantedHeat=Math.max(0,S.wantedHeat-1);S.escapeT=0;
    showMsg(S.wantedHeat>0?'⭐ نجمة راحت… كمّل هروب':'✅ هربت من الشرطة!');}}
  else S.escapeT=0;}
 starsEl.textContent=S.wanted>0?'★'.repeat(S.wanted)+'☆'.repeat(5-S.wanted):'';
 starsEl.style.color='#fff';
 /* car transform + damage smoke */
 car.position.set(S.x,0,S.z);car.rotation.y=S.heading;
 car.rotation.z=-S.steer*Math.min(1,Math.abs(vF)/30)*.09;
 car.rotation.x=throttle?-.02:(brake?.025:0);
 for(const w of car.userData.wheels){w.pivot.rotation.x+=vF*dt/.42;if(w.front)w.pivot.rotation.y=S.steer;}
 const dmg=S.health<62;
 smokes.forEach((sm,i)=>{sm.life+=dt*.55;if(sm.life>1)sm.life=0;
  sm.s.visible=dmg;
  if(dmg){const l=sm.life;
   sm.s.position.set(S.x+nf.x*2.2+rnd(-.15,.15),.95+l*2.6,S.z+nf.y*2.2+rnd(-.15,.15));
   const sc=.7+l*2.4;sm.s.scale.set(sc,sc,1);
   sm.s.material.opacity=(1-l)*(S.health<28?.75:.45);
   sm.s.material.color.setHex(S.health<28?0x333333:0x999999);}});
 const bar=document.getElementById('dmgbar');
 if(bar){bar.style.width=S.health+'%';
  bar.style.background=S.health>55?'#2ee66b':S.health>28?'#ffb020':'#ff2a22';}
 const[cx,cz]=cps[S.cp];
 if(Math.hypot(S.x-cx,S.z-cz)<9){S.cp++;
  if(S.cp>=cps.length){S.cp=0;S.lap++;
   if(S.lap>3){showMsg(`🏁 خلصت! وقتك ${fmt(S.time)}`);
    if(!S.best||S.time<S.best)S.best=S.time;S.lap=1;S.time=0;}
   else showMsg(`لفة ${S.lap} 🏁`);}
  else showMsg('✅ نقطة!');placeCP();}
 if(started)S.time+=dt;
 cpMesh.rotation.y+=dt*1.4;cpMesh.position.y=5+Math.sin(performance.now()*.003)*.7;
 /* signals cycle */
 const phase=(performance.now()/4200)%3|0;
 signalHeads.forEach((lights,i)=>{const on=(phase+(i%2))%3;
  lights.forEach((l,k)=>l.material.opacity=k===on?1:.16);});
 for(const c of clouds){c.position.x+=dt*1.6;if(c.position.x>460)c.position.x=-460;}
 /* camera modes: chase / far / hood */
 if(camMode===2){camera.position.set(S.x+nf.x*.4,1.32,S.z+nf.y*.4);
  camera.lookAt(S.x+nf.x*30,1.1,S.z+nf.y*30);}
 else{const back=camMode?17:11.5,up=camMode?8:4.6;
  const camT=new THREE.Vector3(S.x-nf.x*back,up,S.z-nf.y*back);
  camera.position.lerp(camT,Math.min(1,dt*4.5));
  if(S.shake>0){camera.position.x+=rnd(-1,1)*S.shake*.35;
   camera.position.y+=rnd(-1,1)*S.shake*.25;S.shake-=dt*2.2;}
  camera.lookAt(S.x+nf.x*9,1.4,S.z+nf.y*9);}
 camera.fov=62+Math.min(20,Math.abs(vF)*.42);camera.updateProjectionMatrix();
 const day=updateDayNight(dt);
 sun.position.set(S.x+Math.cos((dayT-.25)*Math.PI*2)*170,
  Math.max(28,Math.sin((dayT-.25)*Math.PI*2)*210),S.z+70);
 sun.target.position.set(S.x,0,S.z);
 sky.position.set(S.x,0,S.z);
 speedEl.innerHTML=`${Math.round(Math.abs(vF)*3.6)} <small>km/h</small>`;
 info.innerHTML=`لفة ${S.lap}/3 · نقطة ${S.cp+1}/${cps.length}<br>⏱ ${fmt(S.time)}`+
  `${S.best?`<br>الأفضل ${fmt(S.best)}`:''}${S.drift>4?'<br>🔥 دريفت!':''}`+
  `<br>${day>.5?'☀️ نهار':'🌙 ليل'} · N تبديل`;
 if(msgT>0){msgT-=dt;if(msgT<=0)msg.textContent='';}
 /* minimap + GPS route (Manhattan along grid roads) */
 map.fillStyle='#1d2b33';map.fillRect(0,0,170,170);
 const ms=v=>(v+HALF+16)/(2*HALF+32)*170;
 map.strokeStyle='#7e97a8';map.lineWidth=6;
 for(let i=0;i<=N;i++){const p=ms(-HALF+i*B);
  map.beginPath();map.moveTo(p,0);map.lineTo(p,170);map.stroke();
  map.beginPath();map.moveTo(0,p);map.lineTo(170,p);map.stroke();}
 const snap=v=>Math.round((v+HALF)/B)*B-HALF;
 const route=[[S.x,S.z],[snap(S.x),S.z],[snap(S.x),snap(cz)],[cx,snap(cz)],[cx,cz]];
 map.strokeStyle='#b06ee8';map.lineWidth=4;map.lineJoin='round';map.beginPath();
 route.forEach(([x,z],i)=>i?map.lineTo(ms(x),ms(z)):map.moveTo(ms(x),ms(z)));map.stroke();
 map.fillStyle='#00ff9d';map.beginPath();map.arc(ms(cx),ms(cz),6,0,7);map.fill();
 map.fillStyle='#ffd23f';for(const t of traffic)map.fillRect(ms(t.g.position.x)-2,ms(t.g.position.z)-2,4,4);
 map.fillStyle='#4da3ff';for(const c of police)if(c.active){
  map.beginPath();map.arc(ms(c.x),ms(c.z),4.5,0,7);map.fill();}
 map.save();map.translate(ms(S.x),ms(S.z));map.rotate(Math.atan2(nf.x,-nf.y)+Math.PI);
 map.fillStyle='#ff3b30';map.beginPath();map.moveTo(0,-8);map.lineTo(5,6);map.lineTo(-5,6);map.fill();map.restore();
 if(AC){const rpm=55+Math.abs(vF)*4.2+(throttle?26:0);
  eng.frequency.setTargetAtTime(rpm,AC.currentTime,.05);
  engGain.gain.setTargetAtTime(muted?0:.045,AC.currentTime,.1);
  skidGain.gain.setTargetAtTime(muted?0:Math.min(.12,S.drift*.014),AC.currentTime,.08);
  sirenOsc.frequency.setTargetAtTime(720+Math.sin(performance.now()*.006)*180,AC.currentTime,.03);
  sirenGain.gain.setTargetAtTime(muted||S.wanted===0?0:.018,AC.currentTime,.15);}}
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);
 fpsAcc+=dt;fpsN++;if(fpsAcc>=.5){fps=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;}
 if(started)step(dt);
 else{car.position.set(S.x,0,S.z);updateDayNight(0);
  camera.position.set(S.x-9.5,4.6,S.z-13);camera.lookAt(S.x,1.2,S.z+6);}
 renderer.render(scene,camera);}
loop();
window.__game={S,step,car,traffic,police,peds,colliders,keys,get fps(){return fps},
 start:()=>{started=true;document.getElementById('start').style.display='none';}};
if(new URLSearchParams(location.search).has('test')){window.__game.start();keys.KeyW=true;}
