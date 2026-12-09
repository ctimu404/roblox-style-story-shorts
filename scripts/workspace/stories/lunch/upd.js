const BX5=200,BX4=160,BX3=120;
const ALLC=['q10','bro','mom','gpa','cr1','cr2','cr3','cr4','cr5','cr6','cr7'];
const FACES={};for(const id of ALLC)FACES[id]=['shock','joy','joytalk','calm','talk','sad','cry','crytalk','blank','sadtalk','smirk'];
export default {set:'suburb',effects:'lantern',glb:'scene.glb',fps:24,faces:FACES,captions:[],
update(t,api){const {THREE,N,pose,cam,grade,bloom,g,m:{sm,lerp},faces,L,fx,ren,TL,sc}=api;
 if(!S){init(api)}
 const sg=TL.segs,D=TL.duration,at=k=>sg[k].at,du=k=>sg[k].dur,en=k=>sg[k].at+sg[k].dur;
 const st=k=>k===0?0:at(k)-.25;
 let K=0;for(let k=0;k<sg.length;k++)if(t>=st(k))K=k;
 const CL=x=>Math.max(0,Math.min(1,x));
 const mouth=k=>t>=at(k)&&t<en(k)-.12&&(Math.sin(t*23)+.6*Math.sin(t*13.7))>.1;
 const face=(id,q)=>{const F=faces[id];for(const n in F)F[n].visible=n===q};
 const say=(id,k,base,open)=>face(id,mouth(k)?open:base);
 for(const id of ALLC)N(id).visible=false;
 const P=(id,x,y,z,ry,o={})=>{N(id).visible=true;pose(id,x,y,z,ry,o)};
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const C=c=>new THREE.Color(c);
 const set=o=>{ren.toneMappingExposure=o.exp;fx.dusk.material.color.copy(o.dc);fx.dusk.material.opacity=o.dop;fx.dusk.renderOrder=-10;L.sun.intensity=o.sun;L.sun.color.copy(o.sc);L.fill.intensity=o.fill;if(S.hemi)S.hemi.intensity=o.hemi;if(sc.fog){sc.fog.color.copy(o.fog);sc.fog.near=o.fn;sc.fog.far=o.ff}};

 const room={exp:1.0,dc:C(0xffffff),dop:0,sun:.9,sc:C(0xfff4e8),fill:.7,hemi:.9,fog:C(0xe8e4dc),fn:80,ff:260};
 for(const l of [S.kitL,S.kitSun,S.bedL,S.bedSun,S.deskL,S.bathL,S.bathL2,S.nbMoon,S.nbScreen,S.nbL,S.el.roomL,S.el.winL,S.el.cabL,S.el.btnL,S.el.towerFL,...S.el.lights,S.l.L1,S.l.L2,S.l.L3])l.intensity=0;
 for(const n in S.mirrors)S.mirrors[n].visible=false;
 S.lamps.forEach(l=>l.intensity=0);S.el.towerM.emissiveIntensity=0;S.el.water.visible=false;
 for(const a of [S.chunks,S.trail,S.trail2,S.boom,S.fire,S.smoke,S.dust,S.magic,S.stars,S.embers,S.el.fireWin,S.el.towerSmoke])a.forEach(s=>s.visible=false);
 S.giant.visible=S.giantGlow.visible=false;S.coreGlow.material.opacity=0;S.chunk2.visible=false;S.pol.visible=S.polGlow.visible=false;S.beam.visible=S.beamCore.visible=false;S.ring.material.opacity=0;S.fireL.intensity=0;S.magicL.intensity=0;S.flash.material.opacity=0;S.touch.visible=false;S.el.glow.visible=false;
 S.c.pov.visible=false;S.c.hand.visible=false;S.c.truck.visible=false;S.c.car.visible=false;S.el.tPlane.visible=false;
 S.l.ov.visible=false;S.l.pile.visible=false;S.l.spoon.visible=false;S.l.umb.visible=false;S.l.rain.material.opacity=0;S.l.view.material.color.setRGB(1,1,1);S.l.cloud.visible=false;S.l.glass.visible=false;S.l.mount.visible=false;S.l.held.visible=false;S.l.apron2.visible=false;S.l.net2.visible=false;
 const CFZ=S.l.CFZ;set(room);S.l.L1.intensity=2.3;S.l.L2.intensity=2.1;L.sun.target.position.set(0,0,CFZ);L.sun.position.set(-30,30,CFZ+10);L.sun.target.updateMatrixWorld();
 const SY=.08,BZ=CFZ+.9;
 const seat=(id,x,fc,o={})=>{P(id,x,SY,o.z!==undefined?o.z:BZ,o.ry!==undefined?o.ry:PI,{hipR:[-1.57,0,0],hipL:[-1.57,0,0],shR:[-1.1,0,.15],shL:[-1.1,0,-.15],...(o.p||{})});face(id,fc)};
 const hand=id=>{N(id).updateMatrixWorld(true);return N(id+'_shR').localToWorld(S.l.hand[id].clone())};
 const lady=(fc,o={})=>{const x=1,z=CFZ-8.4;P('mom',x,0,z,0,{shR:[-.4,0,.1],shL:[-.4,0,-.1],...(o.p||{})});face('mom',fc);const ap=S.l.apron;ap.visible=true;ap.position.set(x,2.9,z+.66);ap.rotation.set(0,0,0);
   const nt=S.l.net;nt.visible=true;N('mom').updateMatrixWorld(true);const hd=N('mom_head');if(hd){const b=new THREE.Box3().setFromObject(hd);const c=b.getCenter(V(0,0,0));nt.position.set(c.x,c.y+(b.max.y-b.min.y)*.18,c.z);nt.scale.set((b.max.x-b.min.x)*.62,(b.max.y-b.min.y)*.55,(b.max.z-b.min.z)*.62)}};
 // background kids at table 2 + table 1 ends
 const crowd=(fc)=>{seat('cr1',-4,fc);seat('cr3',4.4,fc);seat('cr2',-3,fc,{z:CFZ+6.9});seat('cr4',1,fc,{z:CFZ+3.1,ry:0});seat('cr5',3.6,fc,{z:CFZ+6.9});seat('cr6',-1.2,fc,{z:CFZ+3.1,ry:0})};
 const overlay=(key,fn)=>{const ov=S.l.ov;ov.visible=true;const hh=Math.tan(f*PI/360);const w=2*hh*9/16*.98;ov.position.set(0,-.02*w,-1);ov.scale.set(w,w,1);if(S.l.key!==key){fn();S.l.key=key}};
 let e,a,f=46,hit=0,shk=0;
 const tableShot=()=>{e=[1.2,6.2,CFZ-5.6];a=[1.2,3.6,CFZ+.4];f=50};

 const walk=(ph,a=.7)=>{const s=Math.sin(ph)*a;return {hipR:[s,0,0],hipL:[-s,0,0],shR:[-s*.9,0,.12],shL:[s*.9,0,-.12]}};
 const q=t-st(K),U=CL(q/(du(K)+.35));
 const dress=(id,ap,nt,dz)=>{N(id).updateMatrixWorld(true);const hd=N(id+'_head');const p=N(id).position;ap.visible=true;ap.position.set(p.x,p.y+2.9,p.z+dz);ap.rotation.set(0,dz<0?PI:0,0);
   if(hd){nt.visible=true;const b=new THREE.Box3().setFromObject(hd);const c=b.getCenter(V(0,0,0));nt.position.set(c.x,c.y+(b.max.y-b.min.y)*.18,c.z);nt.scale.set((b.max.x-b.min.x)*.62,(b.max.y-b.min.y)*.55,(b.max.z-b.min.z)*.62)}};
 const hold=(id,o={})=>{const hp=hand(id);const h=S.l.held;h.visible=true;h.position.set(hp.x+(o.dx||0),hp.y+(o.dy||.2),hp.z+(o.dz||0));h.rotation.set(o.rx||0,o.ry||0,o.rz||0)};
 const ladyShot=(k)=>{e=[lerp(1.7,1.5,k),5.4,CFZ-lerp(1.4,2.6,k)];a=[1,5.0,CFZ-8.4];f=34};
 const [DX,DZ]=S.l.desk;
 const dark=(lv)=>{S.l.L1.intensity=2.3*lv;S.l.L2.intensity=2.1*lv;L.sun.intensity=.9*lv;L.fill.intensity=.7*(.4+.6*lv);if(S.hemi)S.hemi.intensity=.9*(.4+.6*lv)};
 const note=(key,txt,red,dur=.9,k0=0)=>{const k=CL((q-k0)/dur);overlay(key+Math.floor(k*24),()=>S.l.draw(txt,red,k))};
 if(K===0){crowd('calm');seat('q10',0,'calm');seat('bro',2.4,'joy');lady('joy',{p:{shR:[-1.3,0,.1]}});
  e=[lerp(9,3.2,U),lerp(9.5,6.2,U),CFZ+lerp(13,4,U)];a=[lerp(0,1,U),lerp(3.2,4.6,U),CFZ-lerp(3,7,U)];f=lerp(56,44,U)}
 else if(K===1){crowd('calm');seat('q10',0,'calm');seat('bro',2.4,'joy');lady(q<.5?'calm':'smirk');ladyShot(U)}
 else if(K===2){crowd('calm');seat('q10',0,'calm');seat('bro',2.4,'joy',{p:{head:[.35,0,0]}});lady('calm');tableShot();note('n2',"Don't eat the pudding.",false,1.0)}
 else if(K===3){crowd('calm');seat('q10',0,'shock',{p:{head:[0,.45,0]}});const sp=Math.sin(Math.min(q*2.6,PI*3))*.5+.5;
  seat('bro',2.4,'joy',{p:{shR:[-1.3-sp*.9,0,.35],head:[.1,0,0]}});face('bro',sp>.7?'joytalk':'joy');lady('calm');
  const hp=hand('bro');const s=S.l.spoon;s.visible=true;s.position.copy(hp);s.rotation.set(-.6-sp*.6,0,0);
  e=[3.6,5.6,CFZ-6.4];a=[2.4,4.4,BZ];f=40}
 else if(K===4){crowd('shock');seat('q10',0,'smirk',{p:{head:[0,.45,0]}});seat('bro',2.4,q%1.0<.5?'cry':'crytalk',{p:{shR:[-.5,0,.7],shL:[-.5,0,-.7],head:[.25,0,Math.sin(t*9)*.08]}});lady('calm');
  if(q>.3)shk=Math.sin(t*44)*.014;e=[2.2,5.3,CFZ-6.0];a=[2.2,4.0,BZ];f=lerp(44,34,U)}
 else if(K===5){crowd('calm');seat('q10',0,'calm');seat('bro',2.4,'calm');lady('calm');tableShot();note('n5',"Bring an umbrella.",false,.9)}
 else if(K===6){crowd(q>1.3?'shock':'calm');seat('q10',0,q>1.3?'shock':'calm',{p:{head:[.2,-.5,0]}});seat('bro',2.4,q>1.3?'joy':'calm',{p:{head:[.2,-.6,0]}});
  N('cr2').visible=false;const r=CL((q-1.2)/.4);const x=-3.2,z=CFZ+3.4;P('cr4',x,0,z,.25,{shR:[-1.45,0,.15]});face('cr4',r>.5?'blank':'calm');
  const hp=hand('cr4');const u=S.l.umb;u.visible=true;u.position.set(hp.x,hp.y-1.0,hp.z);u.scale.setScalar(.75);
  const cl=S.l.cloud;cl.visible=true;cl.position.set(x,9.0-.6*(1-r),z);cl.scale.setScalar(.4+.6*r);cl.children.forEach(o=>{if(o.material.map)o.material.opacity=r*.9});S.l.rT2.offset.y=t*3;
  e=[lerp(-1.2,-1.8,U),6.4,CFZ+lerp(10.6,10.0,U)];a=[x,6.0,z];f=56}
 else if(K===7){crowd('calm');seat('q10',0,'calm');seat('bro',2.4,'calm');lady(q<.6?'calm':'joy');e=[lerp(-2.6,-2.0,U),5.6,CFZ-lerp(2.2,3.2,U)];a=[1,5.0,CFZ-8.4];f=32}
 else if(K===8){crowd('joy');seat('cr1',-4,'joy',{p:{shR:[-1.6,0,.3],head:[.2,.4,0]}});seat('cr3',4.4,'smirk',{p:{shR:[-1.6,0,.2]}});seat('q10',0,'calm',{p:{head:[.4,0,0]}});seat('bro',2.4,'joy',{p:{head:[.3,0,0]}});lady('calm');
  S.l.pile.visible=true;N('mom').visible=false;e=[lerp(-1.6,-1,U),7.4,CFZ-lerp(8.6,8.0,U)];a=[-1.4,3.2,CFZ-.2];f=46}
 else if(K===9){crowd('calm');const gx=6,gz=CFZ+3.6;P('gpa',gx,0,gz,.4,{shR:[-1.35,0,.18],shL:[-.4,0,-.1],head:[.15,0,0]});face('gpa',q<.6?'calm':'shock');
  shk=q>.6?Math.sin(t*50)*.006:0;hold('gpa',{rx:-.3+Math.sin(t*40)*.15,ry:.4});
  e=[8.7,5.5,CFZ+10.2];a=[gx,4.8,gz];f=lerp(42,34,U)}
 else if(K===10){crowd('calm');seat('q10',0,'blank',{p:{head:[.45,0,0]}});seat('bro',2.4,'joy');lady('calm');
  if(q<1.0){N('mom').visible=false;e=[0,6.0,CFZ-6.2];a=[0,4.6,BZ];f=34}else{tableShot();note('n10',"Tie your shoe.",false,.7,1.0)}}
 else if(K===11){crowd('calm');seat('q10',0,'shock',{p:{head:[.35,0,0]}});seat('bro',2.4,'calm');lady('smirk');
  if(q<.9){N('mom').visible=false;e=[0,6.0,CFZ-6.2];a=[0,4.6,BZ];f=30}else{tableShot();overlay('n11',()=>S.l.draw("",false,1))}}
 else if(K===12){crowd('calm');seat('q10',0,'shock');lady('smirk');tableShot();note('n12',"Mia.",false,.4)}
 else if(K===13){crowd('calm');seat('q10',0,'shock',{p:{head:[0,.45,0]}});seat('bro',2.4,'smirk',{p:{head:[0,-.45,0],shR:[-1.2,0,.4]}});say('bro',13,'smirk','joytalk');
  e=[1.2,lerp(7.4,7.0,U),CFZ-lerp(8.6,8.0,U)];a=[1.2,4.4,BZ];f=lerp(50,44,U)}
 else if(K===14){crowd('calm');seat('bro',2.4,'shock',{p:{head:[0,-.3,0]}});lady('calm');N('mom').visible=false;
  const k=CL((q-.2)/(du(14)+.1));const x=lerp(0,7.4,k),z=CFZ+lerp(2.8,-3.6,k);P('q10',x,0,z,2.25,walk(q*9,.6));face('q10','calm');
  e=[x+2.5,9.4,z+6.8];a=[x,3.0,z];f=52}
 else if(K===15){crowd('calm');seat('bro',2.4,'calm');const lv=.55+.45*(Math.sin(t*31)>.7?.2:1);dark(lv);P('q10',7.9,0,CFZ-7.4,-2.0,{});face('q10','shock');
  S.l.mount.visible=true;e=[11,lerp(7.6,7.0,U),CFZ+lerp(1.2,0,U)];a=[3.6,3.2,CFZ-9.2];f=46}
 else if(K===16){dark(.5);S.l.L3.intensity=3;S.l.mount.visible=true;e=[DX+lerp(1.4,.6,U),lerp(7.6,6.4,U),DZ+lerp(10.5,8.5,U)];a=[DX,2.9,DZ];f=lerp(46,40,U)}
 else if(K===17){dark(.5);S.l.L3.intensity=3;S.l.mount.visible=true;const qx=DX-2.7,qz=DZ+.5;const lift=CL(q/.6);P('q10',qx,0,qz,PI/2-.35,{shR:[-.3-lift*1.25,0,.1],head:[.25*(1-lift),0,0]});face('q10','calm');
  hold('q10',{rx:-.6,ry:-.3});e=[qx+1,5.8,qz+9.5];a=[qx+.6,4.2,qz];f=44}
 else if(K===18){dark(.5);S.l.L3.intensity=3;S.l.mount.visible=true;e=[DX-1.7,5.8,DZ+10];a=[DX-2.1,4.2,DZ+.5];f=44;overlay('n18',()=>S.l.draw("Don't eat the pudding.",false,1))}
 else if(K===19){dark(.45);S.l.L3.intensity=3;S.l.mount.visible=true;const qx=DX-2.7,qz=DZ+.5;P('q10',qx,0,qz,PI/2-.35,{shR:[-1.55,0,.1]});face('q10','shock');hold('q10',{rx:-.6,ry:-.3});
  e=[qx+lerp(1,.7,U),lerp(5.8,5.4,U),qz+lerp(9.5,7.5,U)];a=[qx+.2,4.8,qz];f=lerp(40,28,U)}
 else if(K===20){dark(.4);S.l.L3.intensity=3*(Math.sin(t*29)>.85?.4:1);S.l.mount.visible=true;e=[DX+lerp(2.4,1.8,U),lerp(5.8,5.0,U),DZ+lerp(5,4,U)];a=[DX+.9,2.7,DZ+.45];f=lerp(34,28,U)}
 else if(K===21){dark(.4);S.l.L3.intensity=3;S.l.mount.visible=true;e=[DX+1.8,5.0,DZ+4];a=[DX+.9,2.7,DZ+.45];f=28;note('n21',"You start Monday.",true,.8)}
 else if(K===22){crowd('calm');seat('bro',2.4,'calm');P('q10',1,0,CFZ-8.4,0,{shR:[-1.3,0,.1],shL:[-.4,0,-.1]});face('q10',q<.5?'calm':'smirk');dress('q10',S.l.apron2,S.l.net2,.66);
  ladyShot(U)}
 else if(K===23){crowd('calm');seat('q10',0,'calm');N('q10').visible=false;seat('bro',2.4,q<.8?'calm':'blank',{p:{head:[.4,0,0],shR:[-1.1,0,.25]}});
  e=[lerp(3.4,3.0,U),5.6,CFZ-lerp(6.6,5.6,U)];a=[2.4,4.2,BZ];f=lerp(42,34,U)}
 else{crowd('calm');seat('bro',2.4,'blank');tableShot();note('n24',"Don't. Eat. The pudding.",false,1.6)}
 if(!N('mom').visible){S.l.apron.visible=false;S.l.net.visible=false}
 g.scene.updateMatrixWorld(true);
 cam.fov=f;cam.updateProjectionMatrix();cam.position.set(e[0]+shk,e[1]+shk,e[2]);cam.lookAt(...a);
 grade.uniforms.stop.value=(K>=15&&K<=21)?.25:0;grade.uniforms.hit.value=hit;bloom.strength=.45;
}};
