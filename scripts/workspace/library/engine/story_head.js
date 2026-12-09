// The Boy Who Swapped Bodies With His Dog
import {Reflector} from 'three/addons/objects/Reflector.js';
const PI=Math.PI;
const CROWD=['p1','p3','p4','q1','q3','q5','q8','q10'];
const RUN={p1:[-3.2,-6,0.95,0],p3:[-.6,-9,1.05,1.3],p4:[-2.2,-12,.9,2.1],q1:[.4,-4,1.1,.7],q3:[-1.4,-15,1.0,1.7],q5:[-3.8,-10,.85,2.6],q8:[-.2,-13,1.0,.4],q10:[-2.8,-17,.95,3.1]};
const CR={p1:[5,-2.5],p3:[3.5,1.5],p4:[6.5,5.5],q1:[2,4.2],q3:[9,5],q5:[1,-1],q8:[4.8,8.2],q10:[0,2.5]};
const ALL=['girl','p2','p1','p3','p4','q1','q3','q5','q8','q10','mom','dad','bro','grey','q4','q6','q9','q12'];
const KIDS=['q4','q6','q9','q12','p1','q1','q5','q3','p3','p4'];
const HZ=400,BX=40;           // home interior offset (z) and bedroom x offset inside it
const GX=12,GZ=3;             // Mia on the street during the hook
const SCX=120;                // school centre x
let S=null;
const mkTex=(api,w,h,fn)=>api.tex(w,h,fn);
function canvasTex(THREE,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {c,x:c.getContext('2d'),t}}
const HAND="'Segoe Print','Comic Sans MS','Bradley Hand',cursive";
function drawNote(N,mode,n){const x=N.x,W=N.c.width,H=N.c.height;
 x.fillStyle='#3a2a20';x.fillRect(0,0,W,H);
 for(const p of [0,1]){const px=p*W/2+10;x.fillStyle=p?'#f6f0e2':'#f3ecdc';x.fillRect(px,12,W/2-20,H-24);x.strokeStyle='rgba(80,120,190,.35)';x.lineWidth=2;for(let y=110;y<H-30;y+=52){x.beginPath();x.moveTo(px+14,y);x.lineTo(px+W/2-34,y);x.stroke()}
  x.strokeStyle='rgba(220,80,80,.45)';x.beginPath();x.moveTo(px+70,20);x.lineTo(px+70,H-20);x.stroke()}
 x.fillStyle='rgba(0,0,0,.25)';x.fillRect(W/2-6,12,12,H-24);
 const L=(t,px,py,sz,c,rot=0)=>{x.save();x.translate(px,py);x.rotate(rot);x.font=`${sz}px ${HAND}`;x.fillStyle=c;x.fillText(t,0,0);x.restore()};
 const heart=(px,py,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(px,py+s*.3);x.bezierCurveTo(px,py,px-s*.5,py,px-s*.5,py+s*.3);x.bezierCurveTo(px-s*.5,py+s*.6,px,py+s*.8,px,py+s);x.bezierCurveTo(px,py+s*.8,px+s*.5,py+s*.6,px+s*.5,py+s*.3);x.bezierCurveTo(px+s*.5,py,px,py,px,py+s*.3);x.fill()};
 if(mode==='list'){L('THINGS I LOVE',90,82,40,'#5a2a8a');L('(don\'t lose them)',110,140,28,'#7a5a9a',-.03);
  L('My 7th birthday cake',90,250,30,'#2a2a3a');x.strokeStyle='#2a2a3a';x.lineWidth=4;x.beginPath();x.moveTo(84,240);x.lineTo(420,244);x.stroke();
  L('Grandpa\'s songs',90,302,30,'#2a2a3a');x.beginPath();x.moveTo(84,292);x.lineTo(330,296);x.stroke();
  heart(380,420,60,'#e04a6a');
  const items=['Mom','Dad','Leo','Zoe','Pancakes','Home'];
  for(let i=0;i<Math.min(n,items.length);i++){L((i+1)+'. '+items[i],W/2+90,95+i*52,40,'#22223a',(i%2?.02:-.015));if(i===5)heart(W/2+330,330,40,'#e04a6a')}}
 if(mode==='first'){L('If you forget everything,',90,95,32,'#22223a');L('read this.',90,147,32,'#22223a');L('Your name is',90,251,36,'#22223a');L('MIA.',300,256,52,'#5a2a8a');
  L('These people love you:',90,355,32,'#22223a');heart(420,400,46,'#e04a6a');
  ['Mom','Dad','Leo','Zoe'].forEach((t,i)=>L('- '+t,W/2+100,95+i*52,40,'#22223a'));L('Trust them.',W/2+100,355,38,'#5a2a8a');L('- Mia',W/2+250,460,34,'#5a2a8a')}
 if(mode==='last'){x.fillStyle='rgba(0,0,0,.06)';x.fillRect(W/2+10,12,W/2-20,H-24);
  const msg='THE MOON IS NOT DONE WITH YOU';const words=msg.split(' ');let shown=0;const tot=msg.length;const k=Math.floor(n*tot);
  x.save();x.shadowColor='#ff2a10';x.shadowBlur=18;let line=0,col=0;let cnt=0;
  for(const w of words){if(col+w.length>12){line++;col=0}for(let i=0;i<w.length;i++){if(cnt>=k)break;const ch=w[i];x.save();x.translate(W/2+70+(col+i)*36,140+line*96+Math.sin(cnt*1.7)*6);x.rotate(Math.sin(cnt*2.3)*.18);x.font=`bold 58px 'Chiller','Impact',${HAND}`;x.fillStyle='#b8140c';x.fillText(ch,0,0);x.restore();cnt++}col+=w.length+1;cnt++}
  x.restore();
  for(let i=0;i<Math.floor(n*8);i++){x.fillStyle='rgba(150,10,5,.8)';x.beginPath();x.ellipse(W/2+120+i*45,H-80+Math.sin(i*3)*30,6,10,0,0,7);x.fill()}}
 N.t.needsUpdate=true}
function init(api){const {THREE,sc,fx,N,rnd,pt,T,cam}=api;S={};const L=[];
 S.hemi=sc.children.find(o=>o.isHemisphereLight);fx.dusk.renderOrder=-10;
 const M=(c,r=.8,m=0,map)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map:map||null});
 const E=(c,i=2)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.4});
 const add=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;sc.add(o);return o};
 const B=(w,h,d,m,x,y,z,ry,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;(par||sc).add(o);return o};
 // textures
 const asph=mkTex(api,512,512,x=>{x.fillStyle='#2b2d31';x.fillRect(0,0,512,512);for(let i=0;i<5000;i++){const v=30+Math.random()*30;x.fillStyle=`rgb(${v},${v},${v+3})`;x.fillRect(Math.random()*512,Math.random()*512,2,2)}});asph.wrapS=asph.wrapT=THREE.RepeatWrapping;asph.repeat.set(20,2);
 const conc=mkTex(api,256,256,x=>{x.fillStyle='#9a9890';x.fillRect(0,0,256,256);x.strokeStyle='#7a7870';x.lineWidth=3;x.strokeRect(0,0,256,256);for(let i=0;i<1500;i++){const v=140+Math.random()*30;x.fillStyle=`rgb(${v},${v},${v-6})`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}});conc.wrapS=conc.wrapT=THREE.RepeatWrapping;conc.repeat.set(40,1);
 const grassT=mkTex(api,256,256,x=>{x.fillStyle='#3b6e2a';x.fillRect(0,0,256,256);for(let i=0;i<6000;i++){x.fillStyle=`hsl(${95+Math.random()*20},${40+Math.random()*20}%,${18+Math.random()*16}%)`;x.fillRect(Math.random()*256,Math.random()*256,1,3)}});grassT.wrapS=grassT.wrapT=THREE.RepeatWrapping;grassT.repeat.set(60,8);
 const siding=c=>{const t=mkTex(api,256,256,x=>{x.fillStyle=c;x.fillRect(0,0,256,256);for(let y=0;y<256;y+=16){x.fillStyle='rgba(0,0,0,.14)';x.fillRect(0,y+13,256,3);x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,y,256,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);return t};
 const brick=mkTex(api,256,256,x=>{x.fillStyle='#8a4a3a';x.fillRect(0,0,256,256);x.fillStyle='#c8bfb0';for(let y=0;y<256;y+=16){x.fillRect(0,y,256,2);for(let k=0;k<256;k+=32)x.fillRect(k+((y/16)%2)*16,y,2,16)}});brick.wrapS=brick.wrapT=THREE.RepeatWrapping;brick.repeat.set(3,3);
 const garT=mkTex(api,128,128,x=>{x.fillStyle='#e8e6e0';x.fillRect(0,0,128,128);x.fillStyle='rgba(0,0,0,.15)';for(let y=0;y<128;y+=16)x.fillRect(0,y+14,128,2)});
 // ground: road, sidewalks, curbs, lawns, driveways
 const road=add(new THREE.Mesh(new THREE.PlaneGeometry(400,10),M(0xffffff,.55,0,asph)),0,.02,0);road.rotation.x=-PI/2;
 for(let x=-200;x<200;x+=6){const l=add(new THREE.Mesh(new THREE.PlaneGeometry(3,.18),E(0xf2c230,.25)),x,.03,-.15);l.rotation.x=-PI/2;const l2=add(new THREE.Mesh(new THREE.PlaneGeometry(3,.18),E(0xf2c230,.25)),x,.03,.15);l2.rotation.x=-PI/2}
 for(const q of [-1,1]){B(400,.25,.35,M(0xb0aea6,.8),0,.12,q*5.15);const sw=add(new THREE.Mesh(new THREE.PlaneGeometry(400,2.6),M(0xffffff,.85,0,conc)),0,.26,q*6.6);sw.rotation.x=-PI/2;
  const gr=add(new THREE.Mesh(new THREE.PlaneGeometry(400,40),M(0xffffff,.95,0,grassT)),0,.05,q*27.9);gr.rotation.x=-PI/2;}
 // houses
 const houseCols=['#d8d2c4','#a9b8c4','#e8dcc0','#c4cfc0','#d0c0b0','#b8b0c8','#f0ece4','#a8a49c'];
 const roofM=[M(0x3a3a40,.7),M(0x4a3428,.75),M(0x2e3438,.7)];
 const winOn=E(0xffd890,1.6),winOff=M(0x1a2230,.2,.4),frame=M(0xf4f2ee,.6);
 S.win=[];
 function house(x,z,ry,w,h,col,j){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);const d=9;
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,map:j%3===2?brick:siding(col),roughness:.85});
  B(w,h,d,wall,0,h/2,0,0,g);
  // gable roof
  const sh=new THREE.Shape();sh.moveTo(-w/2-.5,0);sh.lineTo(0,h*.45);sh.lineTo(w/2+.5,0);sh.lineTo(-w/2-.5,0);
  const rg=new THREE.ExtrudeGeometry(sh,{depth:d+1,bevelEnabled:false});rg.translate(0,0,-(d+1)/2);const rf=new THREE.Mesh(rg,roofM[j%3]);rf.position.y=h;rf.castShadow=true;g.add(rf);
  // windows front (+z)
  const nw=Math.max(2,Math.floor(w/3.2));for(let k=0;k<nw;k++){const wx=-w/2+(k+.5)*w/nw;for(const wy of [h*.3,h*.72]){if(wy<h*.4&&k===nw-1)continue;const on=(j*7+k*3+(wy>h*.5?1:0))%5!==0;
   B(1.5,1.7,.15,frame,wx,wy,d/2+.02,0,g);const pane=B(1.25,1.45,.1,on?winOn.clone():winOff,wx,wy,d/2+.08,0,g);if(on)S.win.push(pane.material);B(.08,1.45,.12,frame,wx,wy,d/2+.12,0,g)}}
  // door + porch
  B(1.3,2.4,.15,M(['#7a2a2a','#2a3a5a','#2a4a3a','#5a4a3a'][j%4]),-w/2+1.6,1.2,d/2+.05,0,g);B(2.6,.3,1.6,M(0xb0aea6),-w/2+1.6,.15,d/2+.8,0,g);
  const pl=B(.25,.35,.2,E(0xffd890,2),-w/2+2.6,2.3,d/2+.1,0,g);
  // garage
  if(w>9){B(4.2,3.0,.12,new THREE.MeshStandardMaterial({map:garT,roughness:.6}),w/2-2.8,1.5,d/2+.04,0,g)}
  // chimney
  if(j%2)B(1,2.5,1,M(0x7a4a3a,.9,0,brick),w*.25,h+h*.3,0,0,g);
  // hedge + mailbox
  B(w*.6,1.0,.9,M(0x2e5a24,.95),w*.1,.5,d/2+3.5,0,g);B(.12,1.2,.12,M(0x333333),-w/2-.5,.6,d/2+6.8,0,g);B(.5,.4,.8,M(0x2a2a2a,.4,.6),-w/2-.5,1.3,d/2+6.8,0,g);
  return g}
 let j=0;for(const side of [-1,1])for(let k=0;k<8;k++){const w=8+((k*5+j)%4)*1.6,h=6+((k*3+j)%3)*.8;house(-48+k*13.5+(side>0?6:0),side*22,side>0?PI:0,w,h,houseCols[(k+j)%8],j);j++}
 // trees
 const leafM=[M(0x2f5a26,.85),M(0x3a6a2c,.85),M(0x28502a,.85)],trunkM=M(0x4a3524,.9);
 for(let k=0;k<16;k++){const side=k%2?1:-1,x=-50+k*7.1,z=side*(9.5+(k%3));const t=add(new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,4,8),trunkM),x,2,z);for(let c=0;c<5;c++){const r=1.6+((k+c)%3)*.4;add(new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),leafM[(k+c)%3]),x+Math.cos(c*1.3)*1.2,4.8+Math.sin(c*2.1)*.8+c*.3,z+Math.sin(c*1.3)*1.2)}}
 // street lamps
 for(let k=0;k<6;k++){const x=-40+k*16,z=(k%2?1:-1)*7.6;add(new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,7,8),M(0x4a4e54,.4,.7)),x,3.5,z);const arm=B(2.2,.12,.12,M(0x4a4e54,.4,.7),x,7,z-(k%2?1:-1)*1.0,PI/2);B(.9,.18,.5,E(0xfff0d0,3),x,6.9,z-(k%2?1:-1)*1.9);L.push(pt(0xffe8c0,[x,6.5,z-(k%2?1:-1)*1.9],22))}
 // parked cars
 const car=(x,z,ry,col)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);const body=M(col,.3,.6);B(4.4,1.0,1.9,body,0,.85,0,0,g);B(2.4,.85,1.75,body,-.2,1.75,0,0,g);
  const gl=M(0x223040,.05,.8);B(2.3,.7,1.8,gl,-.2,1.75,0,0,g);B(.1,.5,1.6,gl,1.0,1.7,0,0,g);
  for(const [a,b] of [[-1.4,-.95],[1.4,-.95],[-1.4,.95],[1.4,.95]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,16),M(0x151515,.8));w.rotation.x=PI/2;w.position.set(a,.42,b);g.add(w)}
  B(.1,.25,.4,E(0xffffe0,1.5),2.2,.95,-.6,0,g);B(.1,.25,.4,E(0xffffe0,1.5),2.2,.95,.6,0,g);B(.1,.2,.4,E(0xff2020,1.5),-2.2,1.0,-.6,0,g);B(.1,.2,.4,E(0xff2020,1.5),-2.2,1.0,.6,0,g);return g};
 S.cars=[car(-14,3.6,0,0x2a5a9a),car(-4,-3.6,PI,0xb02020),car(30,3.6,0,0xe0e0e0),car(-30,-3.6,PI,0x222222)];
 S.hitCar=S.cars[1];
 // ---------- cracked moon: two halves that can split, molten core
 const mt=mkTex(api,1024,1024,x=>{x.fillStyle='#d8d4c8';x.fillRect(0,0,1024,1024);for(let i=0;i<70;i++){const px=Math.random()*1024,py=Math.random()*1024,r=10+Math.random()*80;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(120,115,105,.7)');g.addColorStop(1,'rgba(120,115,105,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill()}
  x.strokeStyle='#ff9a40';x.shadowColor='#ffb060';x.shadowBlur=25;x.lineWidth=10;for(let k=0;k<7;k++){let px=512,py=512,a=k*.9;x.beginPath();x.moveTo(px,py);for(let s=0;s<7;s++){a+=Math.sin(k*5+s)*.6;px+=Math.cos(a)*70;py+=Math.sin(a)*70;x.lineTo(px,py)}x.stroke()}});
 const coreT=mkTex(api,512,512,x=>{const g=x.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#fff2b0');g.addColorStop(.35,'#ff7a20');g.addColorStop(.8,'#a01a08');g.addColorStop(1,'#3a0804');x.fillStyle=g;x.fillRect(0,0,512,512);x.strokeStyle='#2a0602';x.lineWidth=6;for(let k=0;k<40;k++){x.beginPath();let px=256,py=256,a=k;x.moveTo(px,py);for(let s=0;s<6;s++){a+=Math.sin(k+s)*.7;px+=Math.cos(a)*45;py+=Math.sin(a)*45;x.lineTo(px,py)}x.stroke()}});
 S.moonG=new THREE.Group();S.moonG.position.set(-210,95,22);sc.add(S.moonG);
 const mm=new THREE.MeshBasicMaterial({map:mt,fog:false});const cm=new THREE.MeshBasicMaterial({map:coreT,fog:false,side:THREE.DoubleSide});
 S.halves=[0,1].map(h=>{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(30,48,32,h*PI,PI),mm);g.add(m);const d=new THREE.Mesh(new THREE.CircleGeometry(29.6,48),cm);d.position.z=h?-.05:.05;g.add(d);S.moonG.add(g);return g});
 S.moonGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:fx.halo,color:0xffc890,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));S.moonGlow.scale.setScalar(150);S.moonG.add(S.moonGlow);
 S.coreGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:fx.halo,color:0xff4a10,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));S.coreGlow.scale.setScalar(120);S.moonG.add(S.coreGlow);
 // giant chunk with molten cracks
 const gGeo=new THREE.IcosahedronGeometry(14,2);{const p=gGeo.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);v.multiplyScalar(1+.18*Math.sin(v.x*.7)*Math.cos(v.y*.5)+.1*Math.sin(v.z*1.3));p.setXYZ(i,v.x,v.y,v.z)}gGeo.computeVertexNormals()}
 const crackT=mkTex(api,512,256,x=>{x.fillStyle='#000';x.fillRect(0,0,512,256);x.strokeStyle='#fff';x.lineWidth=5;for(let k=0;k<26;k++){x.beginPath();let px=Math.random()*512,py=Math.random()*256,a=Math.random()*6;x.moveTo(px,py);for(let s=0;s<8;s++){a+=Math.sin(k+s)*.8;px+=Math.cos(a)*24;py+=Math.sin(a)*24;x.lineTo(px,py)}x.stroke()}});
 S.giantM=new THREE.MeshStandardMaterial({color:0x5a4a44,roughness:.95,flatShading:true,emissive:0xff3a08,emissiveMap:crackT,emissiveIntensity:1.5,fog:false});
 S.giant=new THREE.Mesh(gGeo,S.giantM);S.giant.visible=false;sc.add(S.giant);
 S.giantGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:fx.halo,color:0xff5a20,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));S.giantGlow.scale.setScalar(70);sc.add(S.giantGlow);
 // falling chunks + fire (hook)
 const rockM=new THREE.MeshStandardMaterial({color:0x6a5a50,roughness:.9,emissive:0xff4a10,emissiveIntensity:.6,flatShading:true});
 S.rockM=rockM;
 S.chunks=[0,1,2,3].map(k=>{const m=new THREE.Mesh(new THREE.DodecahedronGeometry(k?1.2:2.2,0),rockM);m.visible=false;sc.add(m);return m});
 S.chunk2=new THREE.Mesh(new THREE.DodecahedronGeometry(3.2,1),rockM.clone());S.chunk2.visible=false;sc.add(S.chunk2);
 const spr=(c,add)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fx.halo,color:c,transparent:true,opacity:0,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.visible=false;sc.add(s);return s};
 S.spr=spr;
 S.trail=[...Array(60)].map(()=>spr(0xff8a30,true));
 S.trail2=[...Array(40)].map(()=>spr(0xff8a30,true));
 S.boom=[...Array(50)].map(()=>{const s=spr(0xff7a20,true);s.userData={v:new THREE.Vector3(rnd()-.5,rnd()*.9+.2,rnd()-.5).normalize().multiplyScalar(4+rnd()*8)};return s});
 S.smoke=[...Array(30)].map(()=>{const s=spr(0x2a2420,false);s.userData={x:rnd()-.5,z:rnd()-.5,r:rnd()};return s});
 S.fire=[...Array(40)].map(()=>{const s=spr(0xff7020,true);s.userData={x:rnd()-.5,z:rnd()-.5,r:rnd()};return s});
 S.dust=[...Array(70)].map(()=>{const s=spr(0x9ad8ff,true);s.userData={v:new THREE.Vector3(rnd()-.5,rnd()-.4,rnd()-.5).normalize().multiplyScalar(2+rnd()*6)};return s});
 S.fireL=pt(0xff6a20,[-4,3,-3.6],0);S.fireL.distance=50;S.lamps=L;
 S.magic=[...Array(50)].map(()=>{const s=spr(0x7ad0ff,true);s.userData={a:rnd()*6.28,r:rnd(),h:rnd()};return s});S.magicL=pt(0x7ad0ff,[0,4,0],0);S.magicL.distance=40;
 S.ring=new THREE.Mesh(new THREE.RingGeometry(.92,1,96),new THREE.MeshBasicMaterial({color:0x9ae0ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));S.ring.rotation.x=-PI/2;sc.add(S.ring);
 // beam + stars (finale)
 S.beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.6,1,24,1,true),new THREE.MeshBasicMaterial({color:0x8ad8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));S.beam.visible=false;sc.add(S.beam);
 S.beamCore=new THREE.Mesh(new THREE.CylinderGeometry(.18,.5,1,16,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));S.beamCore.visible=false;sc.add(S.beamCore);
 S.stars=[...Array(220)].map(()=>{const s=spr(rnd()<.5?0xbfe8ff:0xfff0c0,true);s.userData={v:new THREE.Vector3(rnd()-.5,rnd()-.3,rnd()-.5).normalize().multiplyScalar(30+rnd()*90),tw:rnd()*6};return s});
 // white flash overlay
 if(!cam.parent)sc.add(cam);
 S.flash=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));S.flash.position.z=-.5;S.flash.renderOrder=999;cam.add(S.flash);
 // memory polaroid (7th birthday)
 const polT=mkTex(api,256,300,x=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,256,300);const g=x.createLinearGradient(0,20,0,230);g.addColorStop(0,'#ffcf8a');g.addColorStop(1,'#e8806a');x.fillStyle=g;x.fillRect(16,16,224,214);
  x.fillStyle='#fff';x.fillRect(78,140,100,60);x.fillStyle='#f4a0c0';x.fillRect(78,140,100,14);for(let k=0;k<7;k++){x.fillStyle=['#5ad','#e55','#5c5','#fc3'][k%4];x.fillRect(86+k*13,112,6,28);x.fillStyle='#ffd040';x.beginPath();x.ellipse(89+k*13,104,5,8,0,0,7);x.fill()}
  x.fillStyle='#f6a';x.beginPath();x.ellipse(50,70,22,28,0,0,7);x.fill();x.fillStyle='#6cf';x.beginPath();x.ellipse(205,64,22,28,0,0,7);x.fill();x.font='bold 40px Arial';x.fillStyle='#fff';x.fillText('7',196,78);
  x.fillStyle='#2a2a3a';x.font='26px '+HAND;x.fillText('Mia - 7!',70,272)});
 S.pol=new THREE.Sprite(new THREE.SpriteMaterial({map:polT,transparent:true,opacity:0,fog:false,depthWrite:false}));S.pol.scale.set(1.0,1.17,1);S.pol.visible=false;sc.add(S.pol);
 S.polGlow=spr(0xffd8a0,true);S.embers=[...Array(40)].map(()=>{const s=spr(0xff9a40,true);s.userData={v:new THREE.Vector3(rnd()-.5,rnd()*.8+.2,rnd()-.5).normalize().multiplyScalar(.6+rnd()*1.4)};return s});

 // ---------- SCHOOL (same street, x≈120)
 {const brick2=mkTex(api,256,256,x=>{x.fillStyle='#9a5240';x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=`rgba(${120+Math.random()*60},${50+Math.random()*30},40,.5)`;x.fillRect(Math.random()*256,Math.random()*256,10,5)}x.fillStyle='#cfc6b6';for(let y=0;y<256;y+=16){x.fillRect(0,y,256,2);for(let k=0;k<256;k+=32)x.fillRect(k+((y/16)%2)*16,y,2,16)}});brick2.wrapS=brick2.wrapT=THREE.RepeatWrapping;brick2.repeat.set(9,3);
  const wallM=new THREE.MeshStandardMaterial({map:brick2,roughness:.9});
  B(36,10,14,wallM,SCX,5,-24);B(37,.8,15,M(0xcfcac0,.8),SCX,10.3,-24);
  B(14,13,14.4,wallM,SCX,6.5,-24);B(14.8,.8,15,M(0xcfcac0,.8),SCX,13.3,-24);
  const fr=M(0xf2f0ea,.6),gl=M(0x8fb8d8,.08,.7);S.schoolGlass=gl;
  for(let r=0;r<2;r++)for(let c=0;c<10;c++){const wx=SCX-16.5+c*3.67;if(Math.abs(wx-SCX)<6.5)continue;const wy=2.8+r*4.2;B(2.6,2.8,.2,fr,wx,wy,-16.9);B(2.3,2.5,.2,gl,wx,wy,-16.82);B(.1,2.5,.25,fr,wx,wy,-16.78)}
  for(let c=0;c<3;c++){B(2.8,2.2,.2,fr,SCX-4+c*4,11.4,-16.7);B(2.5,1.9,.2,gl,SCX-4+c*4,11.4,-16.62)}
  B(6,6.8,.25,M(0x2a3a4a,.3,.5),SCX,3.4,-16.8);
  B(9,.4,3.4,M(0xdedad2,.6),SCX,7.4,-15.3);for(const q of [-1,1])B(.3,7.4,.3,fr,SCX+q*4.2,3.7,-13.9);
  for(let k=0;k<3;k++)B(8-k*.6,.2+k*.2,1,M(0xb8b4ac,.8),SCX,.1+k*.1,-13.4-k);
  const walk=add(new THREE.Mesh(new THREE.PlaneGeometry(6,6),M(0xa9a59c,.85)),SCX,.07,-10.6);walk.rotation.x=-PI/2;
  const signT=mkTex(api,1024,128,x=>{x.fillStyle='#f4f1e8';x.fillRect(0,0,1024,128);x.fillStyle='#1f4a32';x.font='bold 66px Georgia';x.textAlign='center';x.fillText('MAPLE RIDGE MIDDLE SCHOOL',512,88)});
  const sign=add(new THREE.Mesh(new THREE.PlaneGeometry(13,1.6),new THREE.MeshStandardMaterial({map:signT,roughness:.6})),SCX,8.8,-16.75);
  // flag pole
  add(new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,13,10),M(0xd0d0d4,.3,.8)),SCX-15,6.5,-11);
  const flagT=mkTex(api,256,160,x=>{x.fillStyle='#1f6a3a';x.fillRect(0,0,256,160);x.fillStyle='#f2c230';x.font='bold 110px Georgia';x.textAlign='center';x.fillText('M',128,124)});
  S.flag=add(new THREE.Mesh(new THREE.PlaneGeometry(3,1.9,12,1),new THREE.MeshStandardMaterial({map:flagT,side:THREE.DoubleSide,roughness:.8})),SCX-13.5,11.8,-11);S.flagBase=S.flag.geometry.attributes.position.array.slice();
  // bike rack + bikes
  for(let k=0;k<6;k++){const r=add(new THREE.Mesh(new THREE.TorusGeometry(.5,.05,6,16,PI),M(0x3a3a40,.4,.7)),SCX+9+k*.9,0,-12);r.rotation.y=PI/2}
  for(let k=0;k<3;k++){const bx=SCX+9.4+k*1.8;for(const q of [-.7,.7]){const w=add(new THREE.Mesh(new THREE.TorusGeometry(.5,.06,6,20),M(0x111111,.6)),bx,.55,-12+q);w.rotation.y=PI/2}B(.08,.08,1.4,M([0xd03030,0x3060d0,0x30a050][k],.4,.5),bx,.9,-12)}
  // school bus
  const bus=new THREE.Group();bus.position.set(SCX-10,0,3.6);sc.add(bus);const yel=M(0xf2b812,.45,.2);
  B(11,3.0,2.6,yel,0,2.0,0,0,bus);B(1.6,1.6,2.5,yel,6.2,1.3,0,0,bus);B(10.2,1.0,2.66,M(0x1a2028,.1,.6),-.3,2.85,0,0,bus);B(11.05,.18,2.68,M(0x111111,.6),0,1.55,0,0,bus);
  const busT=mkTex(api,512,64,x=>{x.fillStyle='#f2b812';x.fillRect(0,0,512,64);x.fillStyle='#111';x.font='bold 46px Arial';x.textAlign='center';x.fillText('SCHOOL BUS',256,50)});
  const bt=new THREE.Mesh(new THREE.PlaneGeometry(4.5,.55),new THREE.MeshStandardMaterial({map:busT}));bt.position.set(-1,3.7,1.32);bus.add(bt);
  for(const [a,b] of [[-3.6,-1.2],[3.6,-1.2],[-3.6,1.2],[3.6,1.2]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.4,18),M(0x151515,.8));w.rotation.x=PI/2;w.position.set(a,.6,b);bus.add(w)}
  B(.1,.5,.5,E(0xff3020,1.2),-5.55,2.6,-.9,0,bus);B(.1,.5,.5,E(0xff3020,1.2),-5.55,2.6,.9,0,bus);
  // trees + benches
  for(const [tx,tz] of [[SCX-22,-12],[SCX+22,-12],[SCX-26,-30],[SCX+26,-30]]){add(new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,4.5,8),M(0x4a3524,.9)),tx,2.25,tz);for(let c=0;c<6;c++)add(new THREE.Mesh(new THREE.IcosahedronGeometry(2+c%2*.5,1),M([0x2f5a26,0x3a6a2c,0x46782e][c%3],.85)),tx+Math.cos(c)*1.4,5.4+Math.sin(c*2)*.8,tz+Math.sin(c)*1.4)}
  for(const q of [-1,1]){B(3,.15,.8,M(0x8a5a32,.8),SCX+q*8,1.0,-11);for(const e of [-1.2,1.2])B(.12,1,.7,M(0x333333,.5,.6),SCX+q*8+e,.5,-11)}
 }

 // ---------- HOME INTERIOR (kitchen at x≈0, bedroom at x≈BX) far away at z=HZ
 const H=new THREE.Group();H.position.set(0,0,HZ);sc.add(H);S.home=H;
 const wood=mkTex(api,512,512,x=>{for(let k=0;k<16;k++){x.fillStyle=`hsl(28,${38+Math.random()*10}%,${34+Math.random()*10}%)`;x.fillRect(0,k*32,512,32);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,k*32+30,512,2);x.fillRect(Math.random()*512,k*32,2,32)}for(let i=0;i<300;i++){x.fillStyle='rgba(60,30,10,.12)';x.fillRect(Math.random()*512,Math.random()*512,40,1)}});wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(3,3);
 const wallT=c=>{const t=mkTex(api,256,256,x=>{x.fillStyle=c;x.fillRect(0,0,256,256);for(let i=0;i<1500;i++){x.fillStyle='rgba(0,0,0,.025)';x.fillRect(Math.random()*256,Math.random()*256,3,3)}});return t};
 const HB=(w,h,d,m,x,y,z,ry)=>B(w,h,d,m,x,y,z,ry,H);
 const room=(ox,wcol,winTex,doorZ)=>{const fl=new THREE.Mesh(new THREE.PlaneGeometry(20,16),new THREE.MeshStandardMaterial({map:wood,roughness:.6}));fl.rotation.x=-PI/2;fl.position.set(ox,.01,0);fl.receiveShadow=true;H.add(fl);
  const wm=new THREE.MeshStandardMaterial({map:wallT(wcol),roughness:.9});
  HB(20,.3,16,M(0xf4f0ea,.9),ox,8.15,0);
  HB(4.5,8,.3,wm,ox-7.75,4,-7.15);HB(10.5,8,.3,wm,ox+4.75,4,-7.15);HB(5,3.6,.3,wm,ox-3,1.8,-7.15);HB(5,1.6,.3,wm,ox-3,7.2,-7.15);
  HB(.3,8,16,wm,ox-10.15,4,0);
  HB(.3,8,doorZ+6.5,wm,ox+10.15,4,(doorZ-9.5)/2);
  HB(.3,8,8-(doorZ+1.5),wm,ox+10.15,4,(8+doorZ+1.5)/2);HB(.3,2,3,wm,ox+10.15,7,doorZ);
  HB(5.4,.3,.5,M(0xf4f2ee,.6),ox-3,3.55,-6.9);HB(5.2,.25,.25,M(0xf4f2ee,.6),ox-3,6.5,-7.0);HB(.25,3,.25,M(0xf4f2ee,.6),ox-5.55,5,-7.0);HB(.25,3,.25,M(0xf4f2ee,.6),ox-.45,5,-7.0);HB(.12,3,.2,M(0xf4f2ee,.6),ox-3,5,-7.0);
  HB(20,.5,.12,M(0xf4f2ee,.7),ox,.25,-6.98);HB(.12,.5,16,M(0xf4f2ee,.7),ox-9.98,.25,0);
  const view=new THREE.Mesh(new THREE.PlaneGeometry(10,6),new THREE.MeshBasicMaterial({map:winTex,fog:false}));view.position.set(ox-3,5,-8.2);H.add(view);return view};
 const dayView=mkTex(api,512,320,x=>{const g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'#7fb6f0');g.addColorStop(1,'#d6ecff');x.fillStyle=g;x.fillRect(0,0,512,320);x.fillStyle='#fff';for(let k=0;k<5;k++){x.beginPath();x.ellipse(60+k*110,60+(k%2)*20,50,16,0,0,7);x.fill()}
  x.fillStyle='#4a8a3a';for(let k=0;k<9;k++){x.beginPath();x.arc(k*64,250,60,0,7);x.fill()}x.fillStyle='#3a6a2a';x.fillRect(0,250,512,70);x.fillStyle='#e8e2d4';for(let k=0;k<26;k++)x.fillRect(k*20,215,12,70);x.fillRect(0,230,512,8)});
 const nightView=mkTex(api,512,320,x=>{x.fillStyle='#0a1230';x.fillRect(0,0,512,320);for(let k=0;k<90;k++){x.fillStyle=`rgba(255,255,255,${Math.random()})`;x.fillRect(Math.random()*512,Math.random()*200,2,2)}
  x.fillStyle='#e8e2d0';x.beginPath();x.arc(360,90,46,0,7);x.fill();x.strokeStyle='#ff8a30';x.shadowColor='#ff8a30';x.shadowBlur=12;x.lineWidth=4;x.beginPath();x.moveTo(340,60);x.lineTo(362,88);x.lineTo(352,112);x.moveTo(362,88);x.lineTo(388,96);x.stroke();x.shadowBlur=0;
  x.fillStyle='#10180f';for(let k=0;k<9;k++){x.beginPath();x.arc(k*64,270,56,0,7);x.fill()}x.fillStyle='#ffd27a';x.fillRect(60,230,14,12);x.fillRect(420,240,14,12)});
 const mornView=mkTex(api,512,320,x=>{const g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'#ffcf9a');g.addColorStop(1,'#fff3dc');x.fillStyle=g;x.fillRect(0,0,512,320);const s=x.createRadialGradient(130,150,0,130,150,120);s.addColorStop(0,'#fff');s.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=s;x.fillRect(0,0,512,320);
  x.fillStyle='#d8d0b8';x.beginPath();x.arc(400,70,26,0,7);x.fill();x.strokeStyle='#b06a40';x.lineWidth=3;x.beginPath();x.moveTo(390,55);x.lineTo(402,70);x.lineTo(396,86);x.stroke();
  x.fillStyle='#5a8a40';for(let k=0;k<9;k++){x.beginPath();x.arc(k*64,262,58,0,7);x.fill()}});
 S.kitView=room(0,'#f1e6cf',dayView,1);
 S.bedViewN=room(BX,'#c9c2e6',nightView,3);
 S.bedViewM=new THREE.Mesh(new THREE.PlaneGeometry(10,6),new THREE.MeshBasicMaterial({map:mornView,fog:false}));S.bedViewM.position.set(BX-3,5,-8.19);S.bedViewM.visible=false;H.add(S.bedViewM);
 // kitchen furniture
 {const cab=M(0x6e8fa6,.6),top=M(0xece8e0,.25,.1),steel=M(0xc8ccd0,.25,.85),blk=M(0x1a1a1c,.4,.3);
  HB(11,2.6,1.6,cab,-3.7,1.3,-6.2);HB(11.3,.2,1.9,top,-3.7,2.7,-6.15);for(let k=0;k<6;k++){HB(1.6,2.0,.05,M(0x7fa2ba,.55),-8.4+k*1.85,1.3,-5.38);HB(.5,.08,.08,steel,-8.4+k*1.85,2.0,-5.33)}
  HB(3.4,2.0,1.0,cab,-7.5,6.4,-6.6);HB(2.0,2.0,1.0,cab,.8,6.4,-6.6);
  const tiles=mkTex(api,256,128,x=>{x.fillStyle='#f6f4ee';x.fillRect(0,0,256,128);x.strokeStyle='#cfd8dc';x.lineWidth=3;for(let a=0;a<256;a+=32)for(let b=0;b<128;b+=16)x.strokeRect(a+(b/16%2)*16,b,32,16)});tiles.wrapS=THREE.RepeatWrapping;tiles.repeat.set(4,1);
  const bs=new THREE.Mesh(new THREE.PlaneGeometry(11,2.6),new THREE.MeshStandardMaterial({map:tiles,roughness:.3}));bs.position.set(-3.7,4.1,-6.98);H.add(bs);
  HB(2.4,.15,1.5,blk,-7.5,2.85,-6.1);for(const [a,b] of [[-.5,-.35],[.5,-.35],[-.5,.35],[.5,.35]]){const r=new THREE.Mesh(new THREE.TorusGeometry(.28,.04,6,20),E(0xff3a20,.6));r.rotation.x=-PI/2;r.position.set(-7.5+a,2.95,-6.1+b);H.add(r)}
  const pan=new THREE.Mesh(new THREE.CylinderGeometry(.55,.48,.15,20),blk);pan.position.set(-7.0,3.0,-5.75);H.add(pan);const pc=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.08,20),M(0xd08a3a,.8));pc.position.set(-7.0,3.1,-5.75);H.add(pc);S.pancake=pc;
  HB(.8,.1,.1,blk,-6.2,3.0,-5.75);
  HB(3,1.6,1.6,steel,-7.5,6.5,-6.4);
  HB(2.6,.2,1.2,steel,-3,2.82,-6.2);HB(.15,1.2,.15,steel,-3,3.4,-6.6);HB(.15,.15,.7,steel,-3,4.0,-6.3);
  const plant=new THREE.Mesh(new THREE.CylinderGeometry(.3,.22,.5,12),M(0xc86a3a,.8));plant.position.set(-1.2,3.05,-6.6);H.add(plant);for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),M(0x3a8a3a,.8));l.position.set(-1.2+Math.cos(k)*.25,3.5+k%2*.2,-6.6+Math.sin(k)*.2);H.add(l)}
  // fridge
  HB(2.4,6.2,2,steel,4.6,3.1,-5.9);HB(2.42,.05,2.02,M(0x555555),4.6,4.3,-5.9);HB(.1,1.6,.1,M(0x888888,.3,.9),3.6,5.3,-4.85);HB(.1,1.2,.1,M(0x888888,.3,.9),3.6,3.2,-4.85);
  const draw=mkTex(api,256,256,x=>{x.fillStyle='#fff';x.fillRect(0,0,256,256);x.lineWidth=6;x.strokeStyle='#e04040';x.beginPath();x.moveTo(40,200);x.lineTo(128,60);x.lineTo(216,200);x.closePath();x.stroke();x.fillStyle='#4a8ad0';x.fillRect(90,140,76,60);x.fillStyle='#f0c020';x.beginPath();x.arc(210,50,26,0,7);x.fill();for(let k=0;k<4;k++){x.fillStyle=['#a050c0','#e08030','#3a3a3a','#e05080'][k];x.beginPath();x.arc(60+k*45,232,10,0,7);x.fill()}x.fillStyle='#333';x.font='22px '+HAND;x.fillText('MY FAMILY',70,30)});
  const dr=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshStandardMaterial({map:draw}));dr.position.set(4.9,4.9,-4.88);H.add(dr);
  for(let k=0;k<5;k++){const mg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.05,10),M([0xe04040,0x40a0e0,0xf0c020,0x40c060,0xc050e0][k],.4));mg.rotation.x=PI/2;mg.position.set(4.1+k*.3,3.6-k%2*.4,-4.88);H.add(mg)}
  // table + chairs + breakfast
  const tw=M(0x8a5a36,.55);HB(5,.25,3,tw,1,2.4,1.2);for(const [a,b] of [[-2.2,-1.2],[2.2,-1.2],[-2.2,1.2],[2.2,1.2]])HB(.2,2.3,.2,tw,1+a,1.15,1.2+b);
  for(const [cx,cz,ry] of [[1,-.8,0],[1,3.2,PI],[-2.2,1.2,PI/2]]){const c=new THREE.Group();c.position.set(cx,0,cz);c.rotation.y=ry;H.add(c);B(1.5,.15,1.4,tw,0,1.5,0,0,c);B(1.5,1.8,.15,tw,0,2.4,-.65,0,c);for(const [a,b] of [[-.6,-.55],[.6,-.55],[-.6,.55],[.6,.55]])B(.12,1.5,.12,tw,a,.75,b,0,c)}
  const plate=M(0xffffff,.3),cake=M(0xc98a46,.7),berry=M(0x2a3a8a,.4);
  for(const [px,pz] of [[0,.3],[2,.3],[1,2.1],[-.6,1.2]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.55,.45,.06,24),plate);p.position.set(px,2.56,pz);H.add(p);for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.1,20),cake);c.position.set(px,2.65+k*.11,pz);H.add(c)}for(let k=0;k<6;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),berry);b.position.set(px+Math.cos(k)*.22,3.0,pz+Math.sin(k)*.22);H.add(b)}}
  for(const [px,pz] of [[.6,.9],[1.6,1.6]]){const gl=new THREE.Mesh(new THREE.CylinderGeometry(.16,.14,.5,14),new THREE.MeshStandardMaterial({color:0xffa020,roughness:.1,transparent:true,opacity:.85}));gl.position.set(px,2.78,pz);H.add(gl)}
  const vase=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,.6,14),M(0x5a9ad0,.2));vase.position.set(1,2.82,1.2);H.add(vase);for(let k=0;k<5;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),E([0xffd040,0xff6a8a,0xffffff][k%3],.2));f.position.set(1+Math.cos(k*1.3)*.2,3.35+k%2*.15,1.2+Math.sin(k*1.3)*.2);H.add(f)}
  const syr=new THREE.Mesh(new THREE.CylinderGeometry(.15,.17,.7,12),new THREE.MeshStandardMaterial({color:0x8a3a10,roughness:.1,transparent:true,opacity:.9}));syr.position.set(2.6,2.87,1.4);H.add(syr);
  // pendant lamp
  HB(.04,1.4,.04,M(0x222222),1,7.3,1.2);const sh=new THREE.Mesh(new THREE.ConeGeometry(.9,.8,24,1,true),M(0x2a4a3a,.5));sh.position.set(1,6.3,1.2);H.add(sh);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),E(0xffe0a0,3));bulb.position.set(1,6.0,1.2);H.add(bulb);
  // wall decor: clock, photos, calendar
  const clk=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.1,32),M(0xffffff,.4));clk.rotation.z=PI/2;clk.position.set(-9.95,6,-1);H.add(clk);HB(.05,.5,.06,M(0x111111),-9.88,6.15,-1);HB(.05,.06,.4,M(0x111111),-9.88,6,-.85);
  const famT=mkTex(api,320,240,x=>{x.fillStyle='#6a4a30';x.fillRect(0,0,320,240);x.fillStyle='#bfe0f0';x.fillRect(14,14,292,212);x.fillStyle='#6ac060';x.fillRect(14,170,292,56);const ppl=[['#5a3220','#b9536b',60],['#2a1a12','#3d6b4f',120],['#d8641f','#7b3fa8',190],['#4a2a18','#e0a030',250]];for(const [h,s,px] of ppl){x.fillStyle=s;x.fillRect(px-20,120,40,60);x.fillStyle='#f2c9a0';x.beginPath();x.arc(px,100,20,0,7);x.fill();x.fillStyle=h;x.beginPath();x.arc(px,92,20,PI,0);x.fill()}});
  const fam=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.8),new THREE.MeshStandardMaterial({map:famT,roughness:.5}));fam.rotation.y=PI/2;fam.position.set(-9.97,5.2,3);H.add(fam);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(3.6,40),M(0xb0544a,.95));rug.rotation.x=-PI/2;rug.position.set(1,.03,1.2);H.add(rug);
  S.kitL=pt(0xffe2b0,[1,5.6,HZ+1.2],0);S.kitL.distance=26;S.kitSun=pt(0xfff4dc,[-3,5,HZ-5.5],0);S.kitSun.distance=22;
 }
 // bedroom furniture (room at BX)
 {const ox=BX;
  HB(4.2,1.0,7,M(0xf0ece4,.6),ox-5.8,.5,-3.3);HB(4,.6,6.8,M(0xffffff,.8),ox-5.8,1.3,-3.3);HB(4.1,.25,5,M(0x7b4fb8,.85),ox-5.8,1.72,-1.9);HB(4.2,3,.3,M(0xf0ece4,.6),ox-5.8,1.5,-6.95);
  const pil=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),M(0xffffff,.9));pil.scale.set(1.5,.35,.75);pil.position.set(ox-5.8,1.85,-5.9);H.add(pil);
  // plush bear
  {const bm=M(0xb07a4a,.9);const b1=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),bm);b1.position.set(ox-4.6,2.15,-5.4);H.add(b1);const b2=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),bm);b2.position.set(ox-4.6,2.75,-5.35);H.add(b2);for(const q of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),bm);e.position.set(ox-4.6+q*.2,3.0,-5.35);H.add(e)}}
  // nightstand + clock
  HB(1.4,1.8,1.3,M(0xf0ece4,.6),ox-2.8,.9,-6.2);const ck=new THREE.Mesh(new THREE.BoxGeometry(.6,.35,.3),M(0x222222,.4));ck.position.set(ox-2.8,1.98,-6.2);H.add(ck);
  // desk + lamp + notebook
  const dw=M(0xe8e2d6,.5);HB(4.6,.15,1.8,dw,ox+4.3,2.8,-5.7);for(const [a,b] of [[-2.1,-.75],[2.1,-.75],[-2.1,.75],[2.1,.75]])HB(.15,2.75,.15,dw,ox+4.3+a,1.38,-5.7+b);HB(1.4,1.6,1.6,dw,ox+5.9,1.6,-5.7);
  HB(.6,.12,.6,M(0x333333,.4,.5),ox+6,2.94,-6.1);HB(.08,1.4,.08,M(0x333333,.4,.5),ox+6,3.6,-6.2);const ls=new THREE.Mesh(new THREE.ConeGeometry(.45,.55,20,1,true),M(0xf2c230,.5));ls.position.set(ox+5.7,4.2,-6.0);ls.rotation.z=.5;H.add(ls);
  S.deskBulb=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),E(0xffe0a0,3));S.deskBulb.position.set(ox+5.6,4.05,-5.95);H.add(S.deskBulb);
  S.deskL=pt(0xffd8a0,[ox+5.3,3.9,HZ-5.6],0);S.deskL.distance=16;
  for(let k=0;k<4;k++)HB(1.4,.25,1.0,M([0xc04040,0x4060c0,0x40a060,0xe0a030][k],.7),ox+2.15,2.99+k*.25,-6.1);
  S.note=canvasTex(THREE,1024,560);drawNote(S.note,'list',0);
  const nb=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.04),new THREE.MeshStandardMaterial({map:S.note.t,roughness:.7}));nb.rotation.x=-PI/2;nb.position.set(ox+4.1,2.885,-5.45);H.add(nb);S.noteMesh=nb;
  const pen=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),M(0xf2c230,.5));pen.rotation.z=PI/2;pen.rotation.y=.6;pen.position.set(ox+5.2,2.91,-5.2);H.add(pen);
  // posters, photo strip, string lights, shelf, rug
  const post=mkTex(api,256,360,x=>{const g=x.createLinearGradient(0,0,0,360);g.addColorStop(0,'#1a1040');g.addColorStop(1,'#6a2a8a');x.fillStyle=g;x.fillRect(0,0,256,360);for(let k=0;k<60;k++){x.fillStyle='#fff';x.fillRect(Math.random()*256,Math.random()*360,2,2)}x.fillStyle='#ffd27a';x.beginPath();x.arc(128,150,50,0,7);x.fill();x.fillStyle='#fff';x.font='bold 34px Arial';x.textAlign='center';x.fillText('DREAM BIG',128,300)});
  const p1=new THREE.Mesh(new THREE.PlaneGeometry(1.8,2.5),new THREE.MeshStandardMaterial({map:post}));p1.rotation.y=PI/2;p1.position.set(ox-9.97,5.2,-2.2);H.add(p1);
  const strip=mkTex(api,128,400,x=>{x.fillStyle='#fff';x.fillRect(0,0,128,400);for(let k=0;k<4;k++){x.fillStyle=['#f6c0a0','#a0d0f0','#c0f0a0','#f0d0f0'][k];x.fillRect(10,10+k*96,108,86);x.fillStyle='#f2c9a0';x.beginPath();x.arc(48,52+k*96,16,0,7);x.arc(84,52+k*96,16,0,7);x.fill();x.fillStyle='#d8641f';x.beginPath();x.arc(48,46+k*96,16,PI,0);x.fill();x.fillStyle=['#e8a0b8','#5a3220','#4a2a18','#2a1a12'][k];x.beginPath();x.arc(84,46+k*96,16,PI,0);x.fill()}});
  for(let k=0;k<3;k++){const st=new THREE.Mesh(new THREE.PlaneGeometry(.55,1.7),new THREE.MeshStandardMaterial({map:strip}));st.position.set(ox+3+k*.8,5.6,-6.98);st.rotation.z=(k-1)*.08;H.add(st)}
  S.fairy=[];for(let k=0;k<22;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),E([0xffd27a,0xff8ab0,0x8ad8ff][k%3],2.5));b.position.set(ox-8.5+k*.75,7.5-Math.sin(k*.6)*.25,-6.95);H.add(b);S.fairy.push(b)}
  HB(1.2,5,3,M(0xf0ece4,.6),ox+9.3,2.5,-4.2);for(let r=0;r<4;r++){HB(1.1,.1,2.9,M(0xe0dad0,.6),ox+9.3,1+r*1.2,-4.2);for(let k=0;k<7;k++)HB(.8,.9,.25,M([0xc04040,0x4060c0,0x40a060,0xe0a030,0x8a4ab0][(k+r)%5],.7),ox+9.2,1.5+r*1.2,-5.4+k*.38)}
  const rug2=new THREE.Mesh(new THREE.CircleGeometry(3,40),M(0x8ad0c8,.95));rug2.rotation.x=-PI/2;rug2.position.set(ox,.03,-.5);H.add(rug2);
  // open door leaf
  const door=new THREE.Group();door.position.set(ox+10,0,1.5);door.rotation.y=-1.2;H.add(door);B(.15,6,3,M(0xf4f2ee,.6),0,3,1.5,0,door);B(.25,.25,.25,M(0xc0a050,.3,.8),-.2,3,2.6,0,door);
  S.bedL=pt(0xfff0dc,[ox,7,HZ],0);S.bedL.distance=30;S.bedSun=pt(0xffd8a8,[ox-3,5,HZ-5.6],0);S.bedSun.distance=26;
 }

 // ---------- REFLECTION STORY additions: mirrors, bathroom, Noah's room
 S.mirrors={};
 const mirror=(name,w,h,x,y,z,ry,par,col=0xc4c8cc)=>{const m=new Reflector(new THREE.PlaneGeometry(w,h),{textureWidth:1024,textureHeight:Math.round(1024*h/w),color:col,clipBias:.003});m.position.set(x,y,z);m.rotation.y=ry;(par||sc).add(m);m.visible=false;S.mirrors[name]=m;return m};
 // school entrance: tall glass door
 mirror('door',5.4,6.3,SCX,3.3,-16.62,0,null,0x8a98a6);B(.18,6.3,.3,M(0xf2f0ea,.6),SCX,3.3,-16.5);B(5.8,.25,.3,M(0xf2f0ea,.6),SCX,6.55,-16.5);
 // bathroom (BX2)
 const BX2=80,BX3=120;
 {const v=room(BX2,'#dcebe6',dayView,3);v.visible=false;const ox=BX2;
  const tileF=mkTex(api,256,256,x=>{x.fillStyle='#e8ecee';x.fillRect(0,0,256,256);x.strokeStyle='#b8c4c8';x.lineWidth=3;for(let a=0;a<=256;a+=32){x.beginPath();x.moveTo(a,0);x.lineTo(a,256);x.stroke();x.beginPath();x.moveTo(0,a);x.lineTo(256,a);x.stroke()}});tileF.wrapS=tileF.wrapT=THREE.RepeatWrapping;tileF.repeat.set(6,5);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(20,16),new THREE.MeshStandardMaterial({map:tileF,roughness:.3}));fl.rotation.x=-PI/2;fl.position.set(ox,.025,0);fl.receiveShadow=true;H.add(fl);
  const tw=mkTex(api,256,128,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,256,128);x.strokeStyle='#9ec8d0';x.lineWidth=3;for(let a=0;a<256;a+=32)for(let b=0;b<128;b+=32)x.strokeRect(a,b,32,32)});tw.wrapS=THREE.RepeatWrapping;tw.repeat.set(5,1);
  for(const [px,pz,ry,w] of [[ox-3,-6.98,0,20],[ox-9.98,0,PI/2,16]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,3.2),new THREE.MeshStandardMaterial({map:tw,roughness:.25}));p.position.set(px+(ry?0:3),1.6,pz);p.rotation.y=ry;H.add(p)}
  const wh=M(0xf6f6f4,.25);
  for(const c of [...H.children]){const p=c.position;if(p.z>-7.1&&p.z<-6.85&&p.x>ox-5.8&&p.x<ox-.2&&p.y>3.3&&p.y<6.8&&c.geometry&&c.geometry.type==='BoxGeometry')H.remove(c)}
  mirror('bath',5,2.8,ox-3,5,-7.06,0,H);HB(5.6,.25,.2,M(0xd0d4d8,.2,.8),ox-3,6.52,-6.9);HB(5.6,.25,.2,M(0xd0d4d8,.2,.8),ox-3,3.48,-6.9);HB(.25,3.3,.2,M(0xd0d4d8,.2,.8),ox-5.62,5,-6.9);HB(.25,3.3,.2,M(0xd0d4d8,.2,.8),ox-.38,5,-6.9);
  HB(5.4,2.5,1.6,M(0x5a7a8a,.6),ox-3,1.25,-6.2);HB(5.6,.2,1.8,wh,ox-3,2.6,-6.15);const bs=new THREE.Mesh(new THREE.CylinderGeometry(.8,.6,.3,24),wh);bs.position.set(ox-3,2.62,-6.1);H.add(bs);
  HB(.15,.7,.15,M(0xc0c4c8,.2,.9),ox-3,3.0,-6.8);HB(.15,.15,.6,M(0xc0c4c8,.2,.9),ox-3,3.3,-6.55);
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.18,.15,.45,12),M(0x3aa0d0,.4));cup.position.set(ox-5,2.95,-6.5);H.add(cup);for(let k=0;k<2;k++){const tb=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.7,6),M([0xe04040,0x40c060][k],.4));tb.position.set(ox-5+k*.08-.04,3.3,-6.5);H.add(tb)}
  // bathtub + curtain, toilet, towels, plant, shelf
  HB(3.6,1.8,7,wh,ox-8.1,.9,-3.4);HB(3.0,.3,6.4,M(0xbfe0ee,.1,.1),ox-8.1,1.7,-3.4);HB(.05,.05,7,M(0xc0c4c8,.2,.9),ox-6.2,7.3,-3.4);
  const cur=new THREE.Mesh(new THREE.PlaneGeometry(3.2,5.4,16,1),new THREE.MeshStandardMaterial({color:0xf4c0d0,side:THREE.DoubleSide,roughness:.8}));{const p=cur.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*6)*.12)}cur.rotation.y=PI/2;cur.position.set(ox-6.2,4.6,.5-1.6);H.add(cur);
  HB(1.4,1.4,1.9,wh,ox+3.5,.7,-6.0);HB(1.5,.2,2.0,wh,ox+3.5,1.45,-5.9);HB(1.6,1.8,.5,wh,ox+3.5,2.3,-6.75);
  HB(2.4,.12,.2,M(0xc0c4c8,.2,.9),ox+7,4.6,-6.95);HB(1.0,2.2,.15,M(0x3a8ac0,.9),ox+6.4,3.6,-6.85);HB(1.0,2.0,.15,M(0xf2d060,.9),ox+7.6,3.7,-6.85);
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(.35,.28,.6,12),M(0xe8e4dc,.5));pl.position.set(ox+8.8,.3,-6.2);H.add(pl);for(let k=0;k<7;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),M(0x3a8a3a,.8));l.position.set(ox+8.8+Math.cos(k)*.35,1.0+k%3*.35,-6.2+Math.sin(k)*.3);H.add(l)}
  const rugB=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2),M(0x6ab0c8,.95));rugB.rotation.x=-PI/2;rugB.position.set(ox-3,.04,-4.2);H.add(rugB);
  HB(1.2,.2,.8,M(0x8a6a4a,.7),ox-.6,7.6,-.4);const lmp=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),E(0xfff2d8,2));lmp.position.set(ox,7.7,-1);H.add(lmp);
  S.bathL=pt(0xfff0dc,[ox,6.8,HZ-1],0);S.bathL.distance=28;S.bathL2=pt(0xffffff,[ox-3,6,HZ-3.5],0);S.bathL2.distance=14;}
 // Noah's bedroom (BX3)
 {const ox=BX3;room(ox,'#b9cde2',nightView,3);
  HB(4.2,1.0,7,M(0x6a7a8a,.6),ox-5.8,.5,-3.3);HB(4,.6,6.8,M(0xffffff,.8),ox-5.8,1.3,-3.3);HB(4.1,.25,5,M(0x2a5aa0,.85),ox-5.8,1.72,-1.9);HB(4.2,3,.3,M(0x6a7a8a,.6),ox-5.8,1.5,-6.95);
  const pil=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),M(0xffffff,.9));pil.scale.set(1.5,.35,.75);pil.position.set(ox-5.8,1.85,-5.9);H.add(pil);
  const wd=M(0x8a6a4a,.6);HB(4.2,7.2,1.6,wd,ox+5.5,3.6,-6.2);mirror('room',2.8,6.2,ox+5.5,3.6,-5.38,0,H);HB(3.1,.25,.14,M(0x5a4030,.6),ox+5.5,6.8,-5.3);HB(3.1,.25,.14,M(0x5a4030,.6),ox+5.5,.4,-5.3);
  HB(1.6,.15,3.6,M(0xe8e2d6,.5),ox+9.0,2.8,-2.4);for(const [a,b] of [[-.6,-1.6],[-.6,1.6]])HB(.15,2.75,.15,M(0xe8e2d6,.5),ox+9.0+a,1.38,-2.4+b);
  HB(.2,1.6,2.4,M(0x111111,.3,.4),ox+9.6,4.0,-2.4);S.screen=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.4),new THREE.MeshBasicMaterial({color:0x3a7aff}));S.screen.rotation.y=-PI/2;S.screen.position.set(ox+9.48,4.0,-2.4);H.add(S.screen);
  const soc=mkTex(api,256,360,x=>{x.fillStyle='#1a6a3a';x.fillRect(0,0,256,360);x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(20,20,216,320);x.beginPath();x.arc(128,180,50,0,7);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(128,180,26,0,7);x.fill();x.font='bold 30px Arial';x.textAlign='center';x.fillText('GOAL!',128,320)});
  const ps=new THREE.Mesh(new THREE.PlaneGeometry(1.8,2.5),new THREE.MeshStandardMaterial({map:soc}));ps.rotation.y=PI/2;ps.position.set(ox-9.97,5.2,-2.2);H.add(ps);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.55,16,12),M(0xe07020,.6));ball.position.set(ox+1.5,.55,1.5);H.add(ball);
  const rugN=new THREE.Mesh(new THREE.CircleGeometry(3,40),M(0x3a4a6a,.95));rugN.rotation.x=-PI/2;rugN.position.set(ox,.03,-.5);H.add(rugN);
  S.nbMoon=pt(0x8aa8ff,[ox-3,5,HZ-5.5],0);S.nbMoon.distance=24;S.nbScreen=pt(0x4a8aff,[ox+8.4,4,HZ-2.4],0);S.nbScreen.distance=10;S.nbL=pt(0xfff0dc,[ox,7,HZ],0);S.nbL.distance=30;}
 // Mia's wall mirror (her bedroom, BX)
 mirror('mia',3.2,5.2,BX-9.92,4.0,4.0,PI/2,H);HB(.15,5.5,.2,M(0xd8b860,.3,.8),BX-9.9,4,2.3);HB(.15,5.5,.2,M(0xd8b860,.3,.8),BX-9.9,4,5.7);HB(.15,.2,3.6,M(0xd8b860,.3,.8),BX-9.9,6.7,4.0);HB(.15,.2,3.6,M(0xd8b860,.3,.8),BX-9.9,1.3,4.0);
 S.touch=spr(0xbfe8ff,true);

 // ---------- ELEVATOR STORY additions: apartment corridor, elevator cab, empty future room, tower exterior, phones, title overlay
 const ox=BX4;
 S.el={};
 // corridor (x ox-12..ox+12, z -3..3, h 8)
 {const carpet=mkTex(api,256,256,x=>{x.fillStyle='#7a2a2a';x.fillRect(0,0,256,256);x.strokeStyle='#a0503a';x.lineWidth=6;for(let a=-256;a<512;a+=48){x.beginPath();x.moveTo(a,0);x.lineTo(a+256,256);x.stroke();x.beginPath();x.moveTo(a+256,0);x.lineTo(a,256);x.stroke()}});carpet.wrapS=carpet.wrapT=THREE.RepeatWrapping;carpet.repeat.set(8,2);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(24,6),new THREE.MeshStandardMaterial({map:carpet,roughness:.95}));fl.rotation.x=-PI/2;fl.position.set(ox,.02,0);fl.receiveShadow=true;H.add(fl);
  const wm=new THREE.MeshStandardMaterial({map:wallT('#e6dcc4'),roughness:.9});S.el.wallM=wm;
  HB(15.55,8,.3,wm,ox-4.225,4,-3.15);HB(5.55,8,.3,wm,ox+9.225,4,-3.15);HB(2.9,1.6,.3,wm,ox+5,7.2,-3.15);HB(24,8,.3,wm,ox,4,3.15);HB(.3,8,6.6,wm,ox-12.15,4,0);HB(24,.3,6.6,M(0xf2eee6,.9),ox,8.15,0);
  for(const [w,c] of [[15.55,ox-4.225],[5.55,ox+9.225]]){HB(w,1.2,.06,M(0x8a6a4a,.7),c,.6,-2.98);HB(w,.12,.08,M(0x6a4a30,.7),c,1.25,-2.98)}HB(24,1.2,.06,M(0x8a6a4a,.7),ox,.6,2.98);HB(24,.12,.08,M(0x6a4a30,.7),ox,1.25,2.98);
  const winT=mkTex(api,256,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0a1230');g.addColorStop(1,'#26365a');x.fillStyle=g;x.fillRect(0,0,256,256);for(let k=0;k<40;k++){x.fillStyle='#ffd27a';x.fillRect(Math.random()*256,120+Math.random()*130,6,8)}});
  const w=new THREE.Mesh(new THREE.PlaneGeometry(3,3.4),new THREE.MeshBasicMaterial({map:winT,fog:false}));w.rotation.y=PI/2;w.position.set(ox-11.98,4.6,0);H.add(w);
  S.el.panels=[];for(let k=0;k<4;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(2.2,.12,1.2),E(0xfff2d8,2.2));p.position.set(ox-9+k*6,8.0,0);H.add(p);S.el.panels.push(p)}
  S.el.lights=[0,1,2].map(k=>{const l=pt(0xffe8c8,[ox-8+k*8,7,HZ],0);l.distance=16;return l});
  // doors on the back wall (z=-3): 1205 Mr. Kim, 1206, 1207 Emma ; and front wall doors
  const plate=(txt,sub)=>mkTex(api,256,128,x=>{x.fillStyle='#c9a85a';x.fillRect(0,0,256,128);x.fillStyle='#2a1a0a';x.font='bold 64px Georgia';x.textAlign='center';x.fillText(txt,128,70);if(sub){x.font='28px Georgia';x.fillText(sub,128,112)}});
  const door=(x,z,rot,num,name)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;H.add(g);for(const q of [-1,1])B(.25,6.6,.3,M(0xf2eee6,.6),q*1.575,3.3,0,0,g);B(3.4,.35,.3,M(0xf2eee6,.6),0,6.45,0,0,g);
   const leaf=new THREE.Group();leaf.position.set(-1.45,0,.1);g.add(leaf);B(2.9,6.2,.18,M(0x5a3a26,.6),1.45,3.1,0,0,leaf);B(.25,.25,.3,M(0xd8b860,.3,.8),2.6,3.1,.15,0,leaf);
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshStandardMaterial({map:plate(num,name)}));pl.position.set(0,7.0,.14);g.add(pl);return {g,leaf,pl}};
  S.el.kim=door(ox-8,-3.0,0,'1205','KIM');door(ox-2,-3.0,0,'1206');S.el.emma=door(ox+5,-3.0,0,'1207','EMMA');
  S.el.emmaBlank=plate('1207','');S.el.emmaNamed=S.el.emma.pl.material.map;
  door(ox-5,3.0,PI,'1201');door(ox+2,3.0,PI,'1202');
  // fire extinguisher, plant, mat
  HB(.5,1.2,.5,M(0xd02020,.4),ox+9.5,3.2,-2.75);const pl2=new THREE.Mesh(new THREE.CylinderGeometry(.4,.3,.8,12),M(0xe8e4dc,.5));pl2.position.set(ox-11,.4,2.3);H.add(pl2);for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),M(0x3a8a3a,.8));l.position.set(ox-11+Math.cos(k)*.3,1.2+k%3*.4,2.3+Math.sin(k)*.3);H.add(l)}
  // empty future room behind 1207 (z -3.3..-11, x ox+1..ox+9)
  const em=M(0x8a8a8c,.95);HB(8,.1,8,M(0x6a6460,.95),ox+5,.03,-7.2);HB(8,8,.3,em,ox+5,4,-11.2);HB(.3,8,8,em,ox+1,4,-7.2);HB(.3,8,8,em,ox+9,4,-7.2);HB(8,.3,8,em,ox+5,8.1,-7.2);
  const sheet=M(0xe8e6e0,.95);HB(4,2,1.8,sheet,ox+5.8,1,-9.6);HB(1.6,3,1.6,sheet,ox+2.6,1.5,-9.8);for(const [fx_,fy,w_,h_] of [[ox+3.2,5.2,1.4,1.0],[ox+5.4,5.6,1.0,1.3],[ox+7.2,5.0,1.6,1.1]]){const ghost=new THREE.Mesh(new THREE.PlaneGeometry(w_,h_),M(0xa8a8aa,.95));ghost.position.set(fx_,fy,-11.03);H.add(ghost)}
  const fallen=new THREE.Mesh(new THREE.BoxGeometry(1.2,.08,.9),M(0x6a4a30,.6));fallen.position.set(ox+4,.12,-6.4);fallen.rotation.y=.4;H.add(fallen);
  const wv=new THREE.Mesh(new THREE.PlaneGeometry(2.8,3.4),new THREE.MeshBasicMaterial({color:0xdfe8f4,fog:false}));wv.position.set(ox+8.84,4.6,-7.4);wv.rotation.y=-PI/2;H.add(wv);S.el.beam=spr(0xdfe8ff,true);S.el.winL=pt(0xdfe8ff,[ox+8,4.6,HZ-7.4],0);S.el.winL.distance=12;
  S.el.roomL=pt(0xb8c8e0,[ox+5,6,HZ-7],0);S.el.roomL.distance=14;
  // flood water
  S.el.water=new THREE.Mesh(new THREE.PlaneGeometry(24,6),new THREE.MeshStandardMaterial({color:0x2a6a8a,roughness:.05,metalness:.2,transparent:true,opacity:.75}));S.el.water.rotation.x=-PI/2;S.el.water.position.set(ox,1.15,0);S.el.water.visible=false;H.add(S.el.water);
 }
 // elevator cab (x ox+12..ox+18) with sliding doors at x=ox+12
 {const st=M(0xb8bcc2,.25,.85),dk=M(0x50545a,.3,.7);
  HB(9,.2,8,M(0x3a3a3c,.5),ox+16.5,.1,0);HB(9,.3,8,st,ox+16.5,7.6,0);HB(.3,7.6,8,st,ox+21.1,3.8,0);HB(9,7.6,.3,st,ox+16.5,3.8,-4.1);HB(9,7.6,.3,st,ox+16.5,3.8,4.1);HB(.3,7.6,1.1,st,ox+12.25,3.8,-3.55);HB(.3,7.6,1.1,st,ox+12.25,3.8,3.55);HB(9,.4,.12,M(0x8a6a3a,.4,.6),ox+16.5,3.0,3.93);HB(9,.4,.12,M(0x8a6a3a,.4,.6),ox+16.5,3.0,-3.93);
  const cl=new THREE.Mesh(new THREE.BoxGeometry(3,.1,3),E(0xf4f8ff,2));cl.position.set(ox+16.5,7.42,0);H.add(cl);S.el.cabL=pt(0xeef4ff,[ox+16.5,6.8,HZ],0);S.el.cabL.distance=14;
  // door frame in corridor end wall
  HB(.3,8,1.4,S.el.wallM,ox+12.15,4,-2.4);HB(.3,8,1.4,S.el.wallM,ox+12.15,4,2.4);HB(.3,1.2,3.6,S.el.wallM,ox+12.15,7.4,0);
  HB(.2,6.8,.2,st,ox+12.0,3.4,-1.75);HB(.2,6.8,.2,st,ox+12.0,3.4,1.75);
  S.el.dL=new THREE.Mesh(new THREE.BoxGeometry(.12,6.6,1.7),st);S.el.dR=S.el.dL.clone();S.el.dL.position.set(ox+12.1,3.3,-.85);S.el.dR.position.set(ox+12.1,3.3,.85);H.add(S.el.dL);H.add(S.el.dR);
  S.el.ind=canvasTex(THREE,256,128);S.el.indShown='';
  HB(.08,.9,1.6,M(0x111111,.4),ox+11.88,7.3,0);HB(.08,.9,1.6,M(0x111111,.4),ox+12.46,7.3,0);for(const [x,ry] of [[ox+11.82,-PI/2],[ox+12.52,PI/2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.7),new THREE.MeshBasicMaterial({map:S.el.ind.t}));m.position.set(x,7.3,0);m.rotation.y=ry;H.add(m)}
  S.el.pan=canvasTex(THREE,256,512);S.el.panShown='';
  HB(1.4,2.8,.08,dk,ox+14.5,4.2,3.92);const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.6),new THREE.MeshBasicMaterial({map:S.el.pan.t}));pm.position.set(ox+14.5,4.2,3.87);pm.rotation.y=PI;H.add(pm);
  S.el.glow=spr(0xffffff,true);S.el.btnL=pt(0xffa040,[ox+14.5,4.2,HZ+3.4],0);S.el.btnL.distance=4;
 }
 // apartment tower exterior (x=-80, front z=-26)
 {const tw=mkTex(api,256,512,x=>{x.fillStyle='#8a8478';x.fillRect(0,0,256,512);for(let r=0;r<16;r++)for(let c=0;c<6;c++){x.fillStyle=(r*7+c*3)%5===0?'#2a3040':'#ffd890';x.fillRect(14+c*40,16+r*31,26,20)}});S.el.towerT=tw;
  const tm=new THREE.MeshStandardMaterial({map:tw,emissive:0xffffff,emissiveMap:tw,emissiveIntensity:.0,roughness:.8});S.el.towerM=tm;
  const tb=new THREE.Mesh(new THREE.BoxGeometry(22,42,16),tm);tb.position.set(-80,21,-34);tb.castShadow=tb.receiveShadow=true;sc.add(tb);B(23,.8,17,M(0x5a5650,.8),-80,42.2,-34);
  B(6,4.8,1.2,M(0x3a4048,.3,.5),-80,2.4,-25.6);B(8,.4,3,M(0xd0ccc4,.6),-80,5.2,-24.4);
  const sgn=mkTex(api,512,96,x=>{x.fillStyle='#1a2a3a';x.fillRect(0,0,512,96);x.fillStyle='#e8d8a0';x.font='bold 56px Georgia';x.textAlign='center';x.fillText('MAPLE TOWER',256,68)});
  const s2=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshStandardMaterial({map:sgn}));s2.position.set(-80,6.3,-25.95);sc.add(s2);
  S.el.fireWin=[...Array(30)].map(()=>{const s=spr(0xff6a20,true);s.userData={x:rnd()-.5,r:rnd()};return s});S.el.towerSmoke=[...Array(24)].map(()=>{const s=spr(0x3a3430,false);s.userData={x:rnd()-.5,r:rnd()};return s});
  S.el.towerFL=pt(0xff7a30,[-76,31,-24],0);S.el.towerFL.distance=30;}
 // phones in characters' right hands (sized from the arm's own bounding box)
 S.el.phones={};
 for(const id of ['cr1','cr3','cr4','cr5','cr6','cr7']){const arm=N(id+'_shR');arm.updateMatrixWorld(true);const inv=arm.matrixWorld.clone().invert();const bb=new THREE.Box3();
  arm.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));bb.union(b)}});
  const L=bb.max.y-bb.min.y||1;const ph=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(L*.32,L*.55,L*.05),M(0x1a1a1e,.3,.4));const scr=new THREE.Mesh(new THREE.PlaneGeometry(L*.28,L*.48),new THREE.MeshBasicMaterial({color:0x9ad0ff}));scr.position.z=-L*.03;scr.rotation.y=PI;ph.add(body);ph.add(scr);
  ph.position.set((bb.min.x+bb.max.x)/2,bb.min.y+L*.08,bb.max.z+L*.02);ph.rotation.x=-PI/2;arm.add(ph);ph.visible=false;S.el.phones[id]=ph}
 // title overlay on the camera
 S.el.title=canvasTex(THREE,1024,384);S.el.titleShown='';
 S.el.tPlane=new THREE.Mesh(new THREE.PlaneGeometry(1,.375),new THREE.MeshBasicMaterial({map:S.el.title.t,transparent:true,depthTest:false,depthWrite:false,fog:false}));S.el.tPlane.renderOrder=1000;S.el.tPlane.position.z=-.5;cam.add(S.el.tPlane);

 // ---------- CALL FROM TOMORROW additions: phone POV overlay, bus stop, moving bus, truck, montage car
 S.c={};
 // POV phone attached to the camera
 S.c.scr=canvasTex(THREE,512,1024);
 {const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.2,.4,.02),M(0x111114,.25,.6));g.add(body);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(.184,.368),new THREE.MeshBasicMaterial({map:S.c.scr.t,fog:false}));sm.position.z=.0105;g.add(sm);
  const hand=new THREE.Mesh(new THREE.BoxGeometry(.26,.2,.06),M(0xd9a77d,.6));hand.position.set(.02,-.2,-.02);g.add(hand);
  g.position.set(0,-.06,-.62);g.rotation.x=-.12;g.visible=false;cam.add(g);S.c.pov=g;
  g.traverse(o=>{if(o.material){o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=900}})}
 // phone in Leo's right hand (sized from his arm)
 {const id='bro';const arm=N(id+'_shR');arm.updateMatrixWorld(true);const inv=arm.matrixWorld.clone().invert();const bb=new THREE.Box3();
  arm.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)))}});
  const L=bb.max.y-bb.min.y||1;const ph=new THREE.Mesh(new THREE.BoxGeometry(L*.3,L*.55,L*.06),M(0x111114,.3,.5));ph.position.set((bb.min.x+bb.max.x)/2,bb.min.y+L*.1,bb.max.z+L*.03);ph.rotation.x=-PI/2;arm.add(ph);ph.visible=false;S.c.hand=ph;
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(L*.26,L*.48),new THREE.MeshBasicMaterial({color:0x8ac8ff}));glow.position.z=-L*.035;glow.rotation.y=PI;ph.add(glow)}
 // bus: find the school bus group and park it at the curb facing -x
 S.c.bus=sc.children.find(o=>o.isGroup&&Math.abs(o.position.x-(SCX-10))<.01&&Math.abs(o.position.z-3.6)<.01);
 // bus stop sign
 {add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,5,8),M(0x9a9ea6,.3,.8)),SCX+1,2.5,-480.8);
  const bt=mkTex(api,256,256,x=>{x.fillStyle='#1f5aa8';x.fillRect(0,0,256,256);x.fillStyle='#fff';x.font='bold 54px Arial';x.textAlign='center';x.fillText('BUS',128,110);x.fillText('STOP',128,180)});
  const s=add(new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshStandardMaterial({map:bt,side:THREE.DoubleSide})),SCX+1,4.6,-480.8);s.rotation.y=PI/2;
  B(3.4,.2,1.0,M(0x5a4a3a,.8),SCX-27,1.2,-8.6);for(const q of [-1.4,1.4])B(.15,1.2,.8,M(0x333333,.5,.6),SCX-27+q,.6,-8.6)}
 // truck (crosses the road two blocks away)
 {const g=new THREE.Group();sc.add(g);const red=M(0xb02a20,.5,.2);B(3,3.4,2.8,red,1.6,2.2,0,0,g);B(7,4.2,2.9,M(0xdcdcdc,.6),-3.6,2.7,0,0,g);B(1.6,1.2,2.82,M(0x1a2028,.1,.6),2.4,3.3,0,0,g);
  for(const [a,b] of [[1.8,-1.2],[1.8,1.2],[-2,-1.2],[-2,1.2],[-5,-1.2],[-5,1.2]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.4,16),M(0x151515,.8));w.rotation.x=PI/2;w.position.set(a,.65,b);g.add(w)}
  g.visible=false;S.c.truck=g}
 // montage car
 {const g=new THREE.Group();sc.add(g);const bl=M(0x2a6ad0,.35,.4);B(5,1.2,2.4,bl,0,1.0,0,0,g);B(2.6,1.0,2.2,M(0x1a2028,.1,.6),-.2,2.0,0,0,g);
  for(const [a,b] of [[1.6,-1.1],[1.6,1.1],[-1.6,-1.1],[-1.6,1.1]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.35,14),M(0x151515,.8));w.rotation.x=PI/2;w.position.set(a,.5,b);g.add(w)}
  g.visible=false;S.c.car=g}
 S.c.scrShown='';
