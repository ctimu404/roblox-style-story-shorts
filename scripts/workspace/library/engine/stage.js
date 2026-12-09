import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const Q=new URLSearchParams(location.search),SID=Q.get('story');
const story=(await import('/stories/'+SID+'/story.js')).default;
const TL=await fetch('/stories/'+SID+'/timeline.json').then(r=>r.ok?r.json():null).catch(()=>null);
const setm=await import('/library/sets/'+story.set+'.js');
const fxm=await import('/library/effects/'+(story.effects||'timestop')+'.js');
const W=1080,H=1920;

const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.8;
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xa9bfc8,34,105);
const cam=new THREE.PerspectiveCamera(46,W/H,.1,500);
const pm=new THREE.PMREMGenerator(ren);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.2;
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fbm(vec2 q){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(q);q*=2.03;a*=.52;}return s;}void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(vec3(.66,.74,.74),vec3(.13,.29,.43),pow(y,.55));vec2 q=d.xz/(d.y+.28)*1.7;float cl=smoothstep(.45,.82,fbm(q+vec2(3.,1.)));c=mix(c,vec3(.93,.91,.86),cl*smoothstep(0.,.18,y)*.9);c+=vec3(.5,.34,.16)*pow(max(dot(d,normalize(vec3(-.6,.35,-.6))),0.),9.)*.6;gl_FragColor=vec4(c,1.);}`}));sc.add(sky);
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

function noise(x,w,h,n,a){for(let i=0;i<n;i++){const v=rnd()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${rnd()*a})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}}
function wrap(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function stones(rows,cols,base,gap,round){return wrap(tex(1024,1024,(x,w,h)=>{x.fillStyle=gap;x.fillRect(0,0,w,h);const ch=h/rows,cw=w/cols;for(let r=0;r<rows;r++){const off=rnd()*cw;for(let c=-1;c<cols;c++){const px=c*cw+off,py=r*ch,j=()=>(rnd()-.5)*cw*.22;const pts=[[px+6+j(),py+6+j()*.5],[px+cw*.5,py+4+j()*.4],[px+cw-6+j(),py+7+j()*.5],[px+cw-5+j(),py+ch-7+j()*.5],[px+cw*.5,py+ch-4+j()*.4],[px+7+j(),py+ch-6+j()*.5]];const l=base[2]+(rnd()-.5)*18;x.fillStyle=`hsl(${base[0]+(rnd()-.5)*16},${base[1]}%,${l}%)`;x.beginPath();for(let i=0;i<=6;i++){const a=pts[i%6],b=pts[(i+1)%6],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(!i)x.moveTo(mx,my);else x.quadraticCurveTo(a[0],a[1],mx,my)}x.fill();x.strokeStyle='rgba(255,250,235,.28)';x.lineWidth=3;x.stroke()}}noise(x,w,h,9000,.16)}))}
const T={cobble:[stones(13,11,[38,9,60],'#4b463d'),.13],stone:[stones(10,6,[36,10,62],'#655d50'),.24],
plaster:[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);noise(x,w,h,5000,.09)})),.25],
wood:[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){x.strokeStyle=`rgba(40,20,5,${rnd()*.35})`;x.lineWidth=1+rnd()*4;const y=rnd()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+rnd()*14-7,340,y+rnd()*14-7,512,y);x.stroke()}})),.5],
roof:[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<12;r++)for(let c=-1;c<11;c++){const px=c*51+(r%2)*25,py=r*43;x.fillStyle=`rgba(30,10,0,${rnd()*.28})`;x.beginPath();x.roundRect(px+2,py,47,41,[0,0,18,18]);x.fill();x.fillStyle='rgba(30,12,5,.5)';x.fillRect(px+2,py+39,47,4)}noise(x,w,h,3000,.12)})),.34],
cloth:[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=5){x.fillStyle=`rgba(0,0,0,${.05+rnd()*.08})`;x.fillRect(i,0,2,h);x.fillRect(0,i,w,2)}noise(x,w,h,6000,.12)})),.55],
denim:[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=-512;i<512;i+=6){x.strokeStyle=`rgba(0,0,30,${.08+rnd()*.1})`;x.lineWidth=2;x.beginPath();x.moveTo(i,0);x.lineTo(i+512,512);x.stroke()}for(let i=0;i<40;i++){x.strokeStyle=`rgba(255,255,255,${rnd()*.35})`;x.lineWidth=2+rnd()*7;const px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd()*20-10,py+60+rnd()*90);x.stroke()}noise(x,w,h,5000,.14)})),.5]};
T.stripe=[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){x.fillStyle='rgba(0,0,0,.30)';x.fillRect(0,y,w,28)}for(let i=0;i<w;i+=5){x.fillStyle=`rgba(0,0,0,${.04+rnd()*.06})`;x.fillRect(i,0,2,h)}noise(x,w,h,5000,.12)})),.55];
T.plaid=[wrap(tex(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=128){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(i,0,40,h);x.fillRect(0,i,w,40)}for(let i=0;i<w;i+=64){x.fillStyle='rgba(255,255,255,.18)';x.fillRect(i+10,0,6,h);x.fillRect(0,i+10,w,6)}noise(x,w,h,5000,.12)})),.5];
const g=await new GLTFLoader().loadAsync('/stories/'+SID+'/'+(story.glb||'scene.glb'));sc.add(g.scene);g.scene.updateMatrixWorld(true);
const mats=new Map();
g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.material.emissiveIntensity<1.2;o.receiveShadow=true;const nm=o.material.name,k=(nm.match(/^tx_([a-z]+)/)||[])[1];const key=k&&k.replace(/2$/,'');if(!key||!T[key])return;
 const gm=o.geometry.clone(),p=gm.attributes.position,n=gm.attributes.normal,uv=new Float32Array(p.count*2),s=T[key][1];for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;if(ay>ax&&ay>az){u=p.getX(i);v=p.getZ(i)}else if(ax>az){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}uv[i*2]=u*s+.5;uv[i*2+1]=v*s+.5}gm.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.geometry=gm;
 if(!mats.has(nm)){const m=o.material;m.map=T[key][0];if(['cobble','stone','roof','wood'].includes(key)){m.bumpMap=T[key][0];m.bumpScale=key==='wood'?1:3}mats.set(nm,m)}o.material=mats.get(nm)});
const N=n=>{const o=g.scene.getObjectByName(n);if(!o)throw new Error('missing '+n);return o};
sc.add(new THREE.HemisphereLight(0xcfe4ff,0x6b5a46,.8));
const sun=new THREE.DirectionalLight(0xffdca8,2.7);sun.position.set(-20,28,16);sun.target.position.set(0,0,-8);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);{const c=sun.shadow.camera;c.left=-28;c.right=28;c.top=28;c.bottom=-28;c.far=90}sun.shadow.bias=-.0003;sun.shadow.normalBias=.04;sun.shadow.radius=3;sc.add(sun,sun.target);
const fill=new THREE.DirectionalLight(0xbfd6ff,.55);fill.position.set(6,8,20);sc.add(fill);
function pt(c,p,d){const l=new THREE.PointLight(c,0,d,2);l.position.set(...p);sc.add(l);return l}
const magic=pt(0xffa62b,[0,4,3],20),beamL=pt(0xffdf9a,[3,6,-4],20),manL=pt(0x9fe6ff,[0,6,-4],12);
const dm=new THREE.Object3D(),col=new THREE.Color();
function inst(geo,mat,n,fn){const m=new THREE.InstancedMesh(geo,mat,n);for(let i=0;i<n;i++){const c=fn(i,dm);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);if(c)m.setColorAt(i,col.setHSL(...c))}m.receiveShadow=true;sc.add(m);return m}
const add=(o)=>(sc.add(o),o);
const glowMat=(t,c,o=1)=>new THREE.MeshBasicMaterial({map:t,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const api={THREE,sc,cam,ren,tex,rnd,inst,dm,col,N,g,T,add,glowMat,pt,faces:{},L:{magic,beamL,manL,sun,fill}};
api.TL=TL;setm.dress(api);

function face(head,kind){const m=new THREE.Mesh(new THREE.CylinderGeometry(.628,.628,.92,48,1,true,-.8,1.6),new THREE.MeshStandardMaterial({map:faceTex(kind),transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.y=.62;N(head).add(m);return m}
function faceTex(kind){return tex(512,400,(x)=>{x.lineCap='round';x.lineJoin='round';const K='#17110f';
 const E=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};const L=(a,w,c=K)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(a[0],a[1]);x.quadraticCurveTo(a[2],a[3],a[4],a[5]);x.stroke()};
 if(kind==='man'){for(const q of[-1,1]){const cx=256+q*76;x.shadowColor='#2fd8ff';x.shadowBlur=26;E(cx,168,20,26,'#35cfff');x.shadowBlur=0;E(cx,168,8,12,'#06222e');L([cx-q*40,120,cx,126,cx+q*40,106],13,'#555a66')}L([196,272,262,306,334,260],13);return}
 if(kind==='blink'){for(const q of[-1,1]){const cx=256+q*74;L([cx-24,172,cx,182,cx+24,172],9);L([cx-30,112,cx,103,cx+30,112],9,'#3b2212')}L([216,300,256,298,296,302],9);return}
 if(['talk','sadtalk','cry','crytalk','blank','joytalk'].includes(kind)){const sad=kind.startsWith('sad')||kind.startsWith('cry'),tear=kind.startsWith('cry');
  for(const q of[-1,1]){const cx=256+q*74;if(kind==='blank'){E(cx,170,15,19,K);E(cx+5,163,5,6,'#fff');L([cx-26,124,cx,122,cx+26,124],8,'#3b2212')}else if(sad){E(cx,172,19,28,K);E(cx+5,160,6,8,'#fff');L([cx+q*30,128,cx,112,cx-q*30,104],9,'#3b2212')}else if(kind==='joytalk'){L([cx-24,176,cx,150,cx+24,176],12)}else{E(cx,166,19,31,K);E(cx+5,153,6,8,'#fff');L([cx-30,112,cx,103,cx+30,112],9,'#3b2212')}
   if(tear){x.fillStyle='rgba(110,185,255,.9)';x.beginPath();x.ellipse(cx-q*4,232,7,22,0,0,7);x.fill();x.beginPath();x.ellipse(cx-q*6,282,5,14,0,0,7);x.fill()}}
  if(kind.endsWith('talk')){E(256,302,kind==='joytalk'?34:24,kind==='joytalk'?30:20,'#2a0d0d');if(kind!=='sadtalk')E(256,312,16,7,'#d9606a')}else if(kind==='cry'){L([200,318,256,284,312,318],11)}else{L([216,300,256,298,296,302],9)}
  return}
 for(const q of[-1,1]){const cx=256+q*74;if(kind==='shock'){E(cx,166,24,36,K);E(cx+6,150,8,10,'#fff');L([cx-32,100,cx,80,cx+32,100],11,'#3b2212')}else if(kind==='smirk'){E(cx,176,23,24,K);E(cx+7,168,6,7,'#fff');L([cx-q*34,126,cx,128,cx+q*36,152],14,'#3b2212')}else if(kind==='sad'){E(cx,172,19,29,K);E(cx+5,160,6,8,'#fff');L([cx+q*30,128,cx,112,cx-q*30,104],9,'#3b2212')}else{E(cx,166,19,31,K);E(cx+5,153,6,8,'#fff');L([cx-30,112,cx,103,cx+30,112],9,'#3b2212')}}
 if(kind==='shock'){E(256,300,26,34,'#2a0d0d')}else if(kind==='sad'){L([196,316,256,276,316,316],12)}else if(kind==='smirk'){L([196,280,270,310,334,258],12)}else if(kind==='joy'){x.fillStyle='#2a0d0d';x.beginPath();x.moveTo(192,260);x.quadraticCurveTo(256,276,320,260);x.quadraticCurveTo(300,340,256,340);x.quadraticCurveTo(212,340,192,260);x.fill();E(256,320,30,14,'#d9606a')}else L([188,270,256,322,324,270],12)})}
for(const [id,kinds] of Object.entries(story.faces||{})){api.faces[id]={};for(const k of kinds)api.faces[id][k]=face(id+'_head',k)}
api.fx=fxm.create(api);

const comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));
const ao=new GTAOPass(sc,cam,W,H);ao._overrideVisibility=function(){const c=this._visibilityCache;this.scene.traverse(o=>{if((o.isPoints||o.isLine||o.isSprite||(o.material&&o.material.transparent&&o.material.depthWrite===false))&&o.visible){o.visible=false;c.push(o)}})};ao.updateGtaoMaterial({radius:.8,distanceExponent:1.4,thickness:1.2,scale:1.2,samples:16});ao.blendIntensity=.85;comp.addPass(ao);
const bloom=new UnrealBloomPass(new THREE.Vector2(W,H),.2,.45,1.25);comp.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},stop:{value:0},hit:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float stop,hit;varying vec2 v;void main(){vec2 d=v-.5;float a=.001+.016*hit;vec3 c=vec3(texture2D(tDiffuse,v-d*a).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v+d*a).b);float l=dot(c,vec3(.299,.587,.114));vec3 cold=mix(vec3(l),c,.62)*vec3(.9,1.02,1.14);c=mix(c,cold,stop*.7);c+=vec3(.5,.35,.12)*hit*.12;c=(c-.5)*1.06+.495;c*=1.-dot(d,d)*.6;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);comp.addPass(new OutputPass());
const sm=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)},lerp=(a,b,k)=>a+(b-a)*k,back=v=>{v=Math.min(1,Math.max(0,v));return 1+2.7*(v-1)**3+1.7*(v-1)**2},mix3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
api.comp=comp;api.bloom=bloom;api.grade=grade;api.m={sm,lerp,back,mix3};
const out=document.getElementById('out').getContext('2d');
const CAP=(TL&&TL.captions)||story.captions||[];
function caption(t){const w=CAP.find(w=>t>=w[1]&&t<w[2]);if(!w)return;const s=back((t-w[1])/.14);out.save();out.translate(W/2,1400);out.scale(.78+.22*s,.78+.22*s);out.font='900 108px "Arial Rounded MT Bold","Arial Black",Arial';out.textAlign='center';out.lineJoin='round';out.shadowColor='rgba(0,0,0,.55)';out.shadowOffsetY=8;out.lineWidth=20;out.strokeStyle='#0c0b0d';out.strokeText(w[0],0,0);out.shadowColor='transparent';out.fillStyle=w[3]||'#fff';out.fillText(w[0],0,0);out.restore()}
function pose(n,x,y,z,ry,o={}){const r=N(n);r.position.set(x,y,z);r.rotation.set(o.rx||0,ry,o.rz||0,'YXZ');const S=(p,v)=>N(n+'_'+p).rotation.set(...(v||[0,0,0]));S('torso',o.torso);S('head',o.head);S('shR',o.shR||[0,0,.04]);S('shL',o.shL||[0,0,-.04]);S('hipR',o.hipR);S('hipL',o.hipL)}
api.pose=pose;
window.meta={duration:(TL&&TL.duration)||story.duration,fps:story.fps||24};
window.frame=t=>{story.update(t,api);comp.render();out.drawImage(ren.domElement,0,0);caption(t);return document.getElementById('out').toDataURL('image/png')};
window.view=(e,a,f)=>{window.frame(.3);cam.fov=f;cam.updateProjectionMatrix();cam.position.set(...e);cam.lookAt(...a);comp.render();return ren.domElement.toDataURL('image/png')};
window.ready=true;