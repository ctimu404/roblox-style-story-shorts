import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const TL=JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'timeline.json'),'utf8'));
export default function(SR,n){const x=new Float32Array(n);let s=71;const rnd=()=>((s=(s*16807)%2147483647)/2147483647)*2-1;const D=TL.duration,sg=TL.segs;
const at=k=>sg[k].at,du=k=>sg[k].dur,en=k=>at(k)+du(k);const st=k=>k===0?0:at(k)-.25;const E=k=>k+1<sg.length?st(k+1):D;
const add=(t,d,fn,g)=>{const a=Math.floor(t*SR);for(let i=0;i<d*SR&&a+i<n;i++){if(a+i>=0)x[a+i]+=g*fn(i/SR)}};const TP=2*Math.PI;
const noise=(t,d,env,g,lp=.1)=>{let y=0;add(t,d,u=>{y+=(rnd()-y)*lp;return y*env(u)},g)};
const DIR=path.dirname(fileURLToPath(import.meta.url));const CACHE={};
const real=nm=>{if(nm in CACHE)return CACHE[nm];let r=null;try{const b=fs.readFileSync(path.join(DIR,'sfx',nm+'.f32'));r=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}catch(e){}return CACHE[nm]=r};
const play=(t,nm,g,dur)=>{const s=real(nm);if(!s)return false;const len=Math.min(s.length,Math.floor((dur||99)*SR));const a=Math.floor(t*SR),fi=.008*SR,fo=Math.min(.25*SR,len/3);for(let i=0;i<len&&a+i<n;i++){if(a+i<0)continue;let e=1;if(i<fi)e=i/fi;if(len-i<fo)e=Math.min(e,(len-i)/fo);x[a+i]+=s[i]*g*e}return true};
const loop=(t0,t1,nm,g,g1)=>{const s=real(nm);if(!s)return false;const L=s.length,cf=Math.min(Math.floor(.5*SR),Math.floor(L/4)),a=Math.floor(t0*SR),N=Math.floor((t1-t0)*SR),fe2=Math.floor(.6*SR);for(let i=0;i<N&&a+i<n;i++){const p=i%(L-cf);let v=s[p];if(p<cf&&i>=L-cf){v=v*(p/cf)+s[p+L-cf]*(1-p/cf)}let e=1;if(i<fe2)e=i/fe2;if(N-i<fe2)e=Math.min(e,(N-i)/fe2);x[a+i]+=v*(g1===undefined?g:g+(g1-g)*i/N)*e}return true};
const hz=m=>440*Math.pow(2,(m-69)/12);const fe=(d,a=.3,r=.4)=>u=>Math.min(1,u/a)*Math.min(1,Math.max(0,(d-u)/r));
// ---- MUSIC BED: bouncy pluck + bass + soft hat, 132 bpm. Happy part until the kitchen (st(15)), mystery pad there, happy again from st(22)
const B=60/132/2;const prog=[[48,64,67],[45,60,64],[41,57,60],[43,59,62]];
const bed=(t0,t1,g)=>{for(let i=0;t0+i*B<t1;i++){const t=t0+i*B,bar=Math.floor(i/8)%4,ch=prog[bar],st8=i%8;
  if(st8%2===0)add(t,B*1.8,u=>Math.sin(TP*hz(ch[0]-12)*u)*Math.exp(-u*5),g*1.1);
  const mel=[ch[1]+12,ch[2]+12,ch[1]+12,ch[2]+12+2,ch[2]+12,ch[1]+12,ch[2]+12+5,ch[2]+12][st8];
  if(st8!==3&&st8!==7)add(t,B*.9,u=>(Math.sin(TP*hz(mel)*u)+.3*Math.sin(TP*hz(mel)*2*u))*Math.exp(-u*9),g*.45);
  if(st8%2===1)noise(t,.04,u=>Math.exp(-u*120),g*.5,.9)}};
bed(0,st(15)-.1,.055);bed(st(22),D-.4,.06);
loop(st(15)-.2,E(21)+.3,'drone',.10,.3)||add(st(15),E(21)-st(15),u=>Math.sin(TP*hz(38)*u)*fe(E(21)-st(15),1,1)(u),.05);
for(const m of [50,53,57])add(st(15),E(21)-st(15),u=>Math.sin(TP*hz(m)*u)*fe(E(21)-st(15),1.5,.8)(u)*(.6+.4*Math.sin(u*1.3)),.012);
// cafeteria murmur
loop(0,st(14)+1.5,'school',.10)||noise(0,st(14),fe(st(14),1,1),.02,.05);loop(st(22),D-.3,'school',.08);
// note overlays: paper crinkle
for(const k of [2,5,10,11,12,18,21,24])play(st(k)+(k===10?1.0:k===11?.9:0),'crinkle',.4,.8)||play(st(k),'paper',.4,.8);
// spoon slurp / pop, sick groan
play(st(3)+.5,'pop',.3);play(st(3)+1.3,'pop',.3);
add(st(4)+.2,1.2,u=>Math.sin(TP*(120+40*Math.sin(u*8))*u)*fe(1.2,.1,.4)(u),.05);
// rain only on him
const r0=st(6)+1.2;noise(r0,E(6)-r0,fe(E(6)-r0,.4,.4),.12,.6);play(r0-.3,'whoosh',.3,1);
// whoosh on scene cuts to kitchen + reveal
play(st(14)+.2,'steps',.35,2.8);play(st(15)-.1,'whoosh',.3,1.2);play(st(16),'whoosh',.25,1);
add(st(18)+.2,2.2,u=>Math.sin(TP*hz(30)*u)*Math.exp(-u*.9),.22);add(st(21)+.1,2.4,u=>Math.sin(TP*hz(29)*u)*Math.exp(-u*.8),.25);
play(st(19),'heartbeat',.35,2.5);
// stinger on the punchline
play(st(24)+.2,'pop',.35);play(st(24)+1.1,'laugh',.18,1.8);
return x}
