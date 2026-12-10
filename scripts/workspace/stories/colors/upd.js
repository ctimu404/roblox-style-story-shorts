const BX5=200,BX4=160,BX3=120;
const ALLC=['q10','maya','mom','grant','gpa','noah','noah2','p2','cr1','cr3','cr4','cr5','cr6','cr7'];
const FACES={};for(const id of ALLC)FACES[id]=['shock','joy','joytalk','calm','talk','sad','cry','crytalk','blank','sadtalk','smirk'];
export default {set:'suburb',effects:'lantern',glb:'scene.glb',fps:24,faces:FACES,captions:[],
update(t,api){const {THREE,N,pose,cam,grade,bloom,g,m:{sm,lerp},faces,L,fx,ren,TL,sc}=api;
 if(!S){init({...api,N:id=>{try{return api.N(id)}catch(e){return new api.THREE.Group()}}})}
 const sg=TL.segs,D=TL.duration,at=k=>sg[k].at,du=k=>sg[k].dur,en=k=>sg[k].at+sg[k].dur;
 const st=k=>k===0?0:at(k)-.25;
 let K=0;for(let k=0;k<sg.length;k++)if(t>=st(k))K=k;
 const CL=x=>Math.max(0,Math.min(1,x));
 const SM=x=>{x=CL(x);return x*x*(3-2*x)};
 const mouth=k=>t>=at(k)&&t<en(k)-.12&&(Math.sin(t*23)+.6*Math.sin(t*13.7))>.1;
 const face=(id,q)=>{const F=faces[id];for(const n in F)F[n].visible=n===q};
 const say=(id,k,base,open)=>face(id,mouth(k)?open:base);
 for(const id of ALLC)N(id).visible=false;
 const P=(id,x,y,z,ry,o={})=>{N(id).visible=true;pose(id,x,y,z,ry,o)};
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const C=c=>new THREE.Color(c);
 const set=o=>{ren.toneMappingExposure=o.exp;fx.dusk.material.color.copy(o.dc);fx.dusk.material.opacity=o.dop;fx.dusk.renderOrder=-10;L.sun.intensity=o.sun;L.sun.color.copy(o.sc);L.fill.intensity=o.fill;if(S.hemi)S.hemi.intensity=o.hemi;if(sc.fog){sc.fog.color.copy(o.fog);sc.fog.near=o.fn;sc.fog.far=o.ff}};
 const DAY={exp:.86,dc:C(0xffffff),dop:0,sun:2.6,sc:C(0xfff0dc),fill:.55,hemi:.85,fog:C(0xb8ccd6),fn:45,ff:170};
 const MORN={exp:.9,dc:C(0xffd8b0),dop:.08,sun:2.4,sc:C(0xffe2c0),fill:.55,hemi:.85,fog:C(0xe8d8c8),fn:45,ff:170};
 const DUSK={exp:.92,dc:C(0xff7a30),dop:.2,sun:1.8,sc:C(0xff9a50),fill:.4,hemi:.6,fog:C(0xd89a70),fn:35,ff:150};
 const ROOM={exp:1.0,dc:C(0xffffff),dop:0,sun:0,sc:C(0xffffff),fill:.45,hemi:.7,fog:C(0xe8e4dc),fn:80,ff:260};
 // ---- reset shared scene
 for(const l of [S.kitL,S.kitSun,S.bedL,S.bedSun,S.deskL,S.bathL,S.bathL2,S.nbMoon,S.nbScreen,S.nbL,S.el.roomL,S.el.winL,S.el.cabL,S.el.btnL,S.el.towerFL,...S.el.lights])if(l)l.intensity=0;
 for(const n in S.mirrors)S.mirrors[n].visible=false;
 S.lamps.forEach(l=>l.intensity=0);S.el.towerM.emissiveIntensity=0;S.el.water.visible=false;
 for(const a of [S.chunks,S.trail,S.trail2,S.boom,S.fire,S.smoke,S.dust,S.magic,S.stars,S.embers,S.el.fireWin,S.el.towerSmoke])a.forEach(s=>s.visible=false);
 S.giant.visible=S.giantGlow.visible=false;S.coreGlow.material.opacity=0;S.chunk2.visible=false;S.pol.visible=S.polGlow.visible=false;S.beam.visible=S.beamCore.visible=false;S.ring.material.opacity=0;S.fireL.intensity=0;S.magicL.intensity=0;S.flash.material.opacity=0;S.touch.visible=false;S.el.glow.visible=false;
 S.c.pov.visible=false;S.c.hand.visible=false;S.c.truck.visible=false;S.c.car.visible=false;S.el.tPlane.visible=false;
 const k_=S.k;k_.ball.visible=false;k_.phone.visible=false;k_.shards.visible=false;k_.vase.visible=true;
 set(DAY);
 const sunAt=(x,z)=>{L.sun.target.position.set(x,0,z);L.sun.position.set(x-22,32,z+20);L.sun.target.updateMatrixWorld()};
 const q=t-st(K),U=SM(q/(du(K)+.35)),DK=du(K);
 const walk=(ph,a=.7)=>{const s=Math.sin(ph)*a;return {hipR:[s,0,0],hipL:[-s,0,0],shR:[-s*.9,0,.12],shL:[s*.9,0,-.12]}};
 const runP=ph=>{const s=Math.sin(ph);return {hipR:[s*1.05,0,0],hipL:[-s*1.05,0,0],shR:[-s*1.2,0,.15],shL:[s*1.2,0,-.15]}};
 const hand=id=>{N(id).updateMatrixWorld(true);return N(id+'_shR').localToWorld(k_.hand[id].clone())};
 const phone=(id,ry)=>{const hp=hand(id);const ph=k_.phone;ph.visible=true;ph.position.set(hp.x,hp.y+.25,hp.z);ph.rotation.set(-.25,ry,0)};
 const PH={shR:[-1.45,0,-.15]};
 // ---- house colours
 const H=k_.H,OUR=k_.OUR,LEE=k_.LEE,BABY=k_.BABY,GPA=k_.GPA,GRANT=k_.GRANT,TWINS=k_.TWINS;
 const BLUE=0x6f9fe0,PURP=0x9a4ad8,PINK=0xff7ab8,ORNG=0xff8a2a,GRN=0x4ac85a,YEL=0xffd030,RED=0xff4a4a,TEAL=0x30c8c8;
 const CRAY=[0xff4a4a,0xffd030,0x4ad04a,0x3a8aff,0xff8a2a,0xff5ab0,0x30d0d0,0xa0e040,0xe060ff];
 const col=(h,c)=>h.m.color.setHex(c);
 const mix=(h,a,b,k)=>h.m.color.setHex(a).lerp(C(b),CL(k));
 H.forEach(h=>col(h,h.base));
 col(BABY,0xffffff);col(LEE,PINK);
 if(K<=10)col(OUR,BLUE);else col(OUR,PURP);
 if(K===11)mix(OUR,BLUE,PURP,(q-.3)/1.2);
 if(K>=17)col(GRANT,GRN);if(K>=18)col(TWINS,RED);if(K>=19)col(GPA,TEAL);
 if(K>=20){H.forEach((h,i)=>{if(h===OUR||h===BABY||h===LEE||h===GRANT||h===TWINS||h===GPA)return;const c=CRAY[(i*5+2)%CRAY.length];if(K===20)mix(h,h.base,c,(q-.2-(i%8)*.18)/.35);else col(h,c)})}
 if(K===25)mix(OUR,PURP,ORNG,(q-DK*.55)/.6);
 // kitchen wall colour
 if(k_.kw){if(K===11)k_.kw.color.setHex(0xffffff).lerp(C(0xb070ff),CL((q-.3)/1.2));else if(K===24)k_.kw.color.setHex(0xffffff).lerp(C(0xb070ff),CL((q-DK*.25)/1.2));else if(K>11)k_.kw.color.setHex(0xb070ff);else k_.kw.color.setHex(0xffffff)}
 const [VX,VZ]=k_.V;
 const broken=K>=7&&K<=23;k_.vase.visible=!broken;k_.shards.visible=broken&&K<12;
 const kitchen=()=>{set(ROOM);S.kitL.intensity=2.4;S.kitSun.intensity=1.6;sunAt(0,400)};
 const MX=3.0,MZ=397.0;  // Mom on the phone in the kitchen
 const momPhone=(fc,ry=-.4)=>{P('mom',MX,0,MZ,ry,PH);face('mom',fc);phone('mom',ry)};
 let e,a,f=46,shk=0;
 if(K===0){sunAt(6,-18);const c1=CL((q-.7)/.25),c2=CL((q-1.7)/.25),c3=CL((q-2.7)/.25);
  LEE.m.color.setHex(0xf0ece4).lerp(C(0x5ad06a),c1).lerp(C(0x3a8aff),c2).lerp(C(PINK),c3);
  e=[lerp(4.4,6,U),lerp(7,5.4,U),lerp(5.5,3.5,U)];a=[6,4.6,-19];f=lerp(56,50,U)}
 else if(K===1){set(MORN);sunAt(4,-16);const [dx,dy,dz]=LEE.door;P('p2',dx,dy,dz,0,{shR:[-.3,0,.6]});face('p2',q<.6?'calm':'joy');
  e=[lerp(5.8,5.2,U),4.8,lerp(-3.2,-4.6,U)];a=[dx+.6,4.5,-17];f=48}
 else if(K===2){set(DUSK);sunAt(6,-18);col(LEE,ORNG);const [dx,dy,dz]=LEE.door;P('p2',dx,dy,dz,0,{});face('p2','smirk');
  e=[lerp(7,6.4,U),5.2,lerp(1.5,3,U)];a=[6,4.4,-19];f=50}
 else if(K===3){sunAt(-34.5,-18);e=[lerp(-33.4,-34.2,U),5,lerp(3,1.5,U)];a=[-34.5,4.2,-19];f=50}
 else if(K===4){sunAt(-21,-18);const [dx]=OUR.door;const k=CL(q/(DK+.2));P('q10',dx,.26,lerp(-8,-13.6,k),PI,walk(q*8,.55));face('q10','calm');
  e=[lerp(-20.2,-21,U),5.2,lerp(4,2,U)];a=[-21,4.6,-19];f=48}
 else if(K===5){sunAt(-21,-18);const [dx,dy,dz]=OUR.door;P('q10',dx,dy,dz,.15,{shR:[-1.0,0,.25]});face('q10','smirk');
  const hp=hand('q10');k_.ball.visible=true;k_.ball.position.set(hp.x,hp.y+.15,hp.z+.35);
  e=[dx+1.2,4.6,dz+lerp(7.5,6.5,U)];a=[dx,4.4,dz];f=38}
 else if(K===6){kitchen();momPhone('joytalk',PI-.6);
  const kx=-1.4,kz=404.4,kick=CL((q-.25)/.3);P('q10',kx,0,kz,-PI/2+.35,{hipR:[lerp(.6,-1.4,kick),0,0],shR:[lerp(.2,-.6,kick),0,.3],shL:[lerp(-.2,.5,kick),0,-.3]});face('q10',q<1.0?'smirk':'shock');
  const fl=CL((q-.55)/.5);const b=k_.ball;b.visible=true;
  if(q<.55)b.position.set(kx-.55,.42,kz+.15);else if(fl<1)b.position.set(lerp(kx-.8,VX+.4,fl),.5+Math.sin(fl*PI)*2.0+fl*2.4,lerp(kz+.1,VZ+.2,fl));else{const r=CL((q-1.05)/.6);b.position.set(VX+1.2+r*1.4,.42,VZ+1.6+r*.8)}
  if(q>1.05){k_.vase.visible=false;k_.shards.visible=true;shk=q<1.5?Math.sin(t*50)*.02:0}
  e=[-4.0,5.4,lerp(415.5,414.5,U)];a=[-4.2,2.8,403];f=60}
 else if(K===7){kitchen();momPhone(mouth(7)||q%1.2<.6?'joytalk':'joy',-.4);
  e=[MX+1.6,5.4,MZ+lerp(8.5,7.5,U)];a=[MX,4.6,MZ];f=40}
 else if(K===8){kitchen();P('mom',MX,0,MZ,-.95,PH);say('mom',8,'shock','talk');phone('mom',-.95);
  e=[MX-1.5,5.3,MZ+6.8];a=[MX,4.9,MZ];f=36}
 else if(K===9){kitchen();P('q10',-3.2,0,403.8,2.35,{shR:[.55,0,.25],shL:[.55,0,-.25],head:[0,0,Math.sin(t*6)*.06]});say('q10',9,'smirk','joytalk');
  e=[1.6,5.0,399.2];a=[-3.2,4.5,403.8];f=38}
 else if(K===10){kitchen();k_.ball.visible=true;k_.ball.position.set(5.6,.42,399.6);e=[lerp(6.0,6.6,U),lerp(3.6,3.0,U),lerp(403.4,402.2,U)];a=[7.6,.5,397.2];f=40}
 else if(K===11){kitchen();momPhone('joytalk',-.4);P('q10',-2.2,0,403.6,.35,{shR:[-.3,0,.6],shL:[-.3,0,-.6]});face('q10',q<.4?'calm':'shock');
  if(q>.4&&q<1.6)shk=Math.sin(t*40)*.01;e=[lerp(.2,.8,U),lerp(5.4,6.2,U),lerp(412,413.5,U)];a=[-2.6,4.4,399.5];f=lerp(48,56,U)}
 else if(K===12){L.sun.target.position.set(-20,0,-6);L.sun.position.set(-34,32,-30);L.sun.target.updateMatrixWorld();const mx=-20.4,mz=-6.4;
  if(q<1.3){P('maya',mx,.26,mz,PI+.15,{});face('maya',q<.5?'calm':'shock');e=[mx+.9,4.6,mz-6.6];a=[mx,4.5,mz];f=38}
  else{P('maya',mx,.26,mz,PI+.15,{});face('maya','shock');e=[mx+2.4,4.4,mz+5.5];a=[-21,4.4,-19];f=48}}
 else if(K===13){sunAt(-21,-10);P('maya',-22.4,.26,-6.6,.3,{shR:[-1.5,0,.5]});say('maya',13,'shock','joytalk');P('q10',-19.8,.26,-6.6,-.3,{});face('q10','shock');
  e=[-21.1,4.8,lerp(3.4,2.6,U)];a=[-21.1,4.6,-10];f=50}
 else if(K===14){sunAt(-20,-8);P('q10',-19.8,.26,-6.6,.1,{shR:[-.4,0,.5],shL:[-.4,0,-.5],head:[0,Math.sin(t*9)*.12,0]});face('q10','shock');
  e=[-19.2,4.7,lerp(0.4,-.4,U)];a=[-19.8,4.6,-6.6];f=36}
 else if(K===15){const k=CL(q/(DK+.2)),x=lerp(-18,-4,k);sunAt(x,-8);P('q10',x,.26,-6.6,PI/2,runP(q*12));face('q10','shock');
  e=[x+2.6,4.0,2.4];a=[x+.6,3.3,-6.6];f=46}
 else if(K===16){if(true){sunAt(-10,0);P('q10',-10,0,1,0,{shR:[-2.6,0,.3],shL:[-.3,0,-.3]});say('q10',16,'shock','crytalk');e=[-9.2,lerp(4.6,5.4,U),lerp(8.2,11.5,U)];a=[-10,4.5,1];f=lerp(40,46,U)}
  else{sunAt(-6,14);P('q10',-14,0,1,0,{shR:[-2.6,0,.3]});face('q10','crytalk');
   const [gx,gy,gz]=GRANT.door,[tx,ty,tz]=TWINS.door;P('grant',gx,gy,gz,PI,{});face('grant','calm');P('noah',tx-1.1,ty,tz,PI,{});face('noah','shock');P('noah2',tx+1.1,ty,tz,PI,{});face('noah2','shock');
   const [cx,cy,cz]=k_.CR1.door;P('cr1',cx,cy,cz,PI,{});face('cr1','shock');const [c6x,c6y,c6z]=k_.CR6.door;P('cr6',c6x,c6y,c6z,PI,{});face('cr6','calm');
   e=[-15.5,5.6,-7.5];a=[-7,3.6,17];f=52}}
 else if(K===17){const [gx,gy,gz]=GRANT.door;sunAt(gx,18);const turn=CL((q-DK*.55)/.5);mix(GRANT,GRANT.base,GRN,turn);
  P('grant',gx,gy,gz,PI,{shR:[-.5,0,.3]});if(turn<.5)say('grant',17,'smirk','talk');else face('grant','shock');
  e=[gx-.6,4.6,gz-lerp(7,9.5,turn)];a=[gx,4.8,gz+.6];f=lerp(40,48,turn)}
 else if(K===18){const [tx,ty,tz]=TWINS.door;sunAt(tx,18);const y1=CL((q-DK*.45)/.25),r1=CL((q-DK*.72)/.25);TWINS.m.color.setHex(TWINS.base).lerp(C(YEL),y1).lerp(C(RED),r1);
  P('noah',tx-1.15,ty,tz,PI,{});P('noah2',tx+1.15,ty,tz,PI,{});face('noah',y1<.5?'smirk':'shock');face('noah2',r1<.5?'smirk':'shock');
  e=[tx,4.8,tz-lerp(10,11,U)];a=[tx,4.9,tz+.6];f=46}
 else if(K===19){const [px,py,pz]=GPA.door;sunAt(px,-18);const k=CL((q-DK*.45)/.5);mix(GPA,GPA.base,TEAL,k);
  P('gpa',px,py,pz,0,{shL:[-.3,0,-.4]});if(k<.5)say('gpa',19,'smirk','talk');else face('gpa','joy');
  e=[px+2.0,4.7,pz+lerp(7.5,9.0,k)];a=[px,4.6,pz-.6];f=lerp(40,48,k)}
 else if(K===20){sunAt(-10,0);P('q10',-10,0,1,0,{shR:[-.3,0,.5],shL:[-.3,0,-.5]});face('q10','joy');
  const tx=lerp(-34,-4,U);e=[tx,6.5,-4.5];a=[tx+3,4,18];f=62}
 else if(K===21){sunAt(-21,-18);e=[lerp(-15,-18.5,U),lerp(7,5.6,U),lerp(14,6,U)];a=[-21,4.4,-19];f=lerp(56,46,U)}
 else if(K===22){sunAt(-23,-14);const [dx,dy,dz]=OUR.door;const k=CL(q/1.1),z=lerp(dz-.75,dz,k);P('mom',dx,dy,z,0,k<1?{...walk(q*8,.5),...PH}:PH);face('mom','joytalk');phone('mom',0);
  e=[dx+1.0,4.6,dz+lerp(7.5,7.0,U)];a=[dx,4.6,dz];f=40}
 else if(K===23){sunAt(-23,-14);const [dx,dy,dz]=OUR.door;const look=CL((q-DK*.45)/.4);P('mom',dx,dy,dz,lerp(.9,.25,look),PH);face('mom',look<.6?'calm':'smirk');phone('mom',lerp(.9,.25,look));
  P('q10',-22.2,.05,-11.2,PI-.2,{});face('q10','shock');
  e=[-24.9,5.3,-4.4];a=[dx,4.6,dz-.6];f=40}
 else if(K===24){kitchen();set({...ROOM,dc:C(0xd8a060),dop:.22});P('mom',-5.0,0,399.6,.42,PH);face('mom',mouth(24)?'joytalk':'joy');phone('mom',.42);k_.vase.visible=true;k_.shards.visible=false;
  if(q<DK*.55){e=[-2.6,5.2,406.0];a=[-5.0,4.6,399.6];f=42}else{e=[-3.4,4.6,408.6];a=[VX,3.6,VZ];f=lerp(44,38,U)}}
 else{sunAt(-22,-14);const [dx,dy,dz]=OUR.door;P('mom',dx,dy,dz,.15,PH);face('mom',q<DK*.5?'joytalk':'joy');phone('mom',.15);
  const turned=q>DK*.55;P('q10',-21.8,.05,-10.6,turned?-.1:PI-.3,{});face('q10',turned?'blank':'calm');
  e=[-22.2,4.7,lerp(-3.4,-4.2,U)];a=[-22.4,4.7,-14];f=48}
 g.scene.updateMatrixWorld(true);
 cam.fov=f;cam.updateProjectionMatrix();cam.position.set(e[0]+shk,e[1]+shk,e[2]);cam.lookAt(...a);
 grade.uniforms.stop.value=K===24?.35:0;grade.uniforms.hit.value=0;bloom.strength=.45;
}};
