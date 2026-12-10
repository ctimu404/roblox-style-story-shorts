import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const TL=JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'timeline.json'),'utf8'));
export default function(SR,n){const x=new Float32Array(n);let s=71;const rnd=()=>((s=(s*16807)%2147483647)/2147483647)*2-1;const D=TL.duration,sg=TL.segs;
const at=k=>sg[k].at,du=k=>sg[k].dur,en=k=>at(k)+du(k);const st=k=>k===0?0:at(k)-.25;const E=k=>k+1<sg.length?st(k+1):D;
const add=(t,d,fn,g)=>{const a=Math.floor(t*SR);for(let i=0;i<d*SR&&a+i<n;i++){if(a+i>=0)x[a+i]+=g*fn(i/SR)}};const TP=2*Math.PI;
const noise=(t,d,env,g,lp=.1)=>{let y=0;add(t,d,u=>{y+=(rnd()-y)*lp;return y*env(u)},g)};
const DIR=path.dirname(fileURLToPath(import.meta.url));const CACHE={};
const real=nm=>{if(nm in CACHE)return CACHE[nm];let r=null;try{const b=fs.readFileSync(path.join(DIR,'sfx',nm+'.f32'));r=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}catch(e){}return CACHE[nm]=r};
const play=(t,nm,g,dur)=>{const s=real(nm);if(!s)return false;const len=Math.min(s.length,Math.floor((dur||99)*SR));const a=Math.floor(t*SR),fi=.008*SR,fo=Math.min(.25*SR,len/3);for(let i=0;i<len&&a+i<n;i++){if(a+i<0)continue;let e=1;if(i<fi)e=i/fi;if(len-i<fo)e=Math.min(e,(len-i)/fo);x[a+i]+=s[i]*g*e}return true};
const hz=m=>440*Math.pow(2,(m-69)/12);const fe=(d,a=.3,r=.4)=>u=>Math.min(1,u/a)*Math.min(1,Math.max(0,(d-u)/r));
// ---- MUSIC BED: bouncy pluck + bass + soft hat, 132 bpm; mystery pad for the flashback (seg 24)
const B=60/132/2;const prog=[[48,64,67],[45,60,64],[41,57,60],[43,59,62]];
const bed=(t0,t1,g)=>{for(let i=0;t0+i*B<t1;i++){const t=t0+i*B,bar=Math.floor(i/8)%4,ch=prog[bar],st8=i%8;
  if(st8%2===0)add(t,B*1.8,u=>Math.sin(TP*hz(ch[0]-12)*u)*Math.exp(-u*5),g*1.1);
  const mel=[ch[1]+12,ch[2]+12,ch[1]+12,ch[2]+12+2,ch[2]+12,ch[1]+12,ch[2]+12+5,ch[2]+12][st8];
  if(st8!==3&&st8!==7)add(t,B*.9,u=>(Math.sin(TP*hz(mel)*u)+.3*Math.sin(TP*hz(mel)*2*u))*Math.exp(-u*9),g*.45);
  if(st8%2===1)noise(t,.04,u=>Math.exp(-u*120),g*.5,.9)}};
bed(0,st(24)-.1,.055);bed(E(24),D-.4,.06);
const f0=st(24),f1=E(24);for(const m of [50,53,57,62])add(f0,f1-f0,u=>Math.sin(TP*hz(m)*u)*fe(f1-f0,.6,.6)(u)*(.6+.4*Math.sin(u*2.1)),.014);
// colour change "bloop": quick upward sweep
const bloop=(t,g=.12,lo=320,hi=980)=>{let ph=0;add(t,.22,u=>{ph+=TP*(lo+(hi-lo)*Math.min(1,u/.16))/SR;return Math.sin(ph)*Math.exp(-u*14)},g)};
for(const d of [.7,1.7,2.7])bloop(st(0)+d);
bloop(st(2)+.15,.1,260,700);
// the kick, the flight, the crash
add(st(6)+.45,.18,u=>Math.sin(TP*(110-200*u)*u)*Math.exp(-u*22),.35);
noise(st(6)+.55,.5,u=>Math.sin(Math.PI*u/.5),.08,.25);
const c0=st(6)+1.05;noise(c0,.7,u=>Math.exp(-u*7),.45,.85);for(let i=0;i<9;i++)add(c0+i*.04+rnd()*.02,.25,u=>Math.sin(TP*(2400+i*310)*u)*Math.exp(-u*18),.05);
// walls turning purple: rising shimmer
add(st(11)+.3,1.3,u=>Math.sin(TP*(400+500*u)*u)*Math.sin(TP*7*u)*fe(1.3,.2,.4)(u),.05);
// running footsteps
for(let t=st(15)+.1;t<E(15)-.1;t+=.19)noise(t,.06,u=>Math.exp(-u*60),.18,.6);
// neighbours' houses
bloop(st(17)+du(17)*.55);bloop(st(18)+du(18)*.45,.12,300,900);bloop(st(18)+du(18)*.72,.12,350,1100);bloop(st(19)+du(19)*.45);
for(let i=0;i<14;i++)bloop(st(20)+.2+(i%8)*.18+Math.floor(i/8)*.09,.07,280+i*30,800+i*40);
// flashback whoosh + final colour change + stinger
noise(st(24)-.05,.6,u=>Math.sin(Math.PI*u/.6),.12,.3);noise(E(24)-.1,.5,u=>Math.sin(Math.PI*u/.5),.1,.3);
bloop(st(25)+du(25)*.55,.16,240,760);add(st(25)+du(25)*.55+.3,.5,u=>Math.sin(TP*hz(72)*u)*Math.exp(-u*5),.06);add(st(25)+du(25)*.55+.45,.6,u=>Math.sin(TP*hz(79)*u)*Math.exp(-u*5),.06);
return x}
