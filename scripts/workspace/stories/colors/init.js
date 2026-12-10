 // ---------- COLORS additions: recolorable houses, trees moved between houses, vase + pedestal, ball, shards, phone, pet bed, stroller
 S.k={};{
 const KM=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 // white siding so a material colour gives a clean house colour
 const sid=mkTex(api,256,256,x=>{x.fillStyle='#ffffff';x.fillRect(0,0,256,256);for(let y=0;y<256;y+=16){x.fillStyle='rgba(0,0,0,.13)';x.fillRect(0,y+13,256,3);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,y,256,2)}});sid.wrapS=sid.wrapT=THREE.RepeatWrapping;sid.repeat.set(3,2);
 const HC=[0xd8d2c4,0xa9b8c4,0xe8dcc0,0xc4cfc0,0xd0c0b0,0xb8b0c8,0xf0ece4,0xa8a49c];
 S.k.H=[];let j=0;
 for(const o of sc.children){if(o.isGroup&&o.position.y===0&&Math.abs(Math.abs(o.position.z)-22)<.01&&o.children.length>6&&o.children[0].geometry&&o.children[0].geometry.parameters){
   const wl=o.children[0];const m=new THREE.MeshStandardMaterial({color:0xffffff,map:sid,roughness:.85});wl.material=m;
   const p=wl.geometry.parameters,side=Math.sign(o.position.z),k=j%8;
   const dx=side<0?o.position.x-p.width/2+1.6:o.position.x+p.width/2-1.6,dz=side<0?-16.3:16.3;
   S.k.H.push({g:o,m,x:o.position.x,side,w:p.width,h:p.height,base:HC[(k+j)%8],door:[dx,.3,dz]});j++}}
 S.k.find=(side,x)=>S.k.H.find(h=>h.side===side&&Math.abs(h.x-x)<.2);
 S.k.OUR=S.k.find(-1,-21);S.k.LEE=S.k.find(-1,6);S.k.BABY=S.k.find(-1,-34.5);S.k.GPA=S.k.find(-1,33);S.k.NB=S.k.find(-1,-7.5);
 S.k.GRANT=S.k.find(1,-15);S.k.TWINS=S.k.find(1,-1.5);S.k.CR1=S.k.find(1,12);S.k.CR6=S.k.find(1,-28.5);
 // trees: move them between the houses so they never block a facade
 sc.traverse(o=>{if(!o.isMesh||!o.geometry)return;const gt=o.geometry.type,pp=o.geometry.parameters||{},az=Math.abs(o.position.z);
   if(az>7.5&&az<13.5&&((gt==='IcosahedronGeometry'&&pp.radius<3&&pp.detail===1)||(gt==='CylinderGeometry'&&pp.radiusTop===.25&&pp.radiusBottom===.35&&pp.height===4)))o.position.x+=6.75});
 // kitchen wall material (room 0 of the home): tint it purple later
 S.k.kw=null;S.home.children.forEach(o=>{if(o.isMesh&&Math.abs(o.position.x+10.15)<.01&&Math.abs(o.position.y-4)<.01&&Math.abs(o.position.z)<.01)S.k.kw=o.material});
 if(S.k.kw){S.k.kw.color=new THREE.Color(0xffffff)}
 // living-room corner: pedestal + Mom's favourite vase
 const VX=-7.4,VZ=402.2;S.k.V=[VX,VZ];
 B(1.3,2.6,1.3,KM(0xf4f2ee,.5),VX,1.3,VZ);B(1.6,.2,1.6,KM(0xf4f2ee,.5),VX,2.7,VZ);
 S.k.vase=new THREE.Group();S.k.vase.position.set(VX,2.8,VZ);sc.add(S.k.vase);
 {const pts=[[.0,0],[.42,0],[.5,.25],[.62,.75],[.55,1.15],[.32,1.45],[.28,1.7],[.38,1.85]].map(([r,y])=>new THREE.Vector2(r,y));
  const v=new THREE.Mesh(new THREE.LatheGeometry(pts,28),new THREE.MeshStandardMaterial({color:0x2a9ab8,roughness:.25,metalness:.1,side:THREE.DoubleSide}));v.castShadow=true;S.k.vase.add(v);
  const band=new THREE.Mesh(new THREE.TorusGeometry(.6,.05,8,32),KM(0xe0b840,.3,.8));band.rotation.x=PI/2;band.position.y=.78;S.k.vase.add(band);
  for(let i=0;i<5;i++){const st=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.1,6),KM(0x3a8a3a));st.position.set(Math.cos(i*1.3)*.12,2.25,Math.sin(i*1.3)*.12);st.rotation.z=(i-2)*.15;S.k.vase.add(st);
   const fl=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),E([0xff5a8a,0xffd040,0xffffff,0xff8a30,0xc05ae0][i],.15));fl.position.set(Math.cos(i*1.3)*.12+(i-2)*.16,2.85,Math.sin(i*1.3)*.12);S.k.vase.add(fl)}}
 // shards on the floor (visible after the break)
 S.k.shards=new THREE.Group();sc.add(S.k.shards);{const sm=new THREE.MeshStandardMaterial({color:0x2a9ab8,roughness:.25,side:THREE.DoubleSide});
  for(let i=0;i<11;i++){const s=new THREE.Mesh(new THREE.TetrahedronGeometry(.14+(i%3)*.06),sm);s.position.set(VX+1.0+Math.cos(i*2.1)*(.5+(i%4)*.35),.1,VZ+.6+Math.sin(i*2.1)*(.4+(i%3)*.3));s.rotation.set(i,i*2,i*.5);S.k.shards.add(s)}
  for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),E([0xff5a8a,0xffd040,0xffffff,0xc05ae0][i],.15));f.position.set(VX+1.6+i*.5,.15,VZ+1.3-(i%2)*.6);S.k.shards.add(f)}}
 S.k.shards.visible=false;
 // ball
 const bT=mkTex(api,128,64,x=>{x.fillStyle='#e8402a';x.fillRect(0,0,128,64);x.fillStyle='#ffffff';for(let k=0;k<4;k++)x.fillRect(k*32,0,14,64)});
 S.k.ball=new THREE.Mesh(new THREE.SphereGeometry(.42,20,14),new THREE.MeshStandardMaterial({map:bT,roughness:.5}));S.k.ball.castShadow=true;sc.add(S.k.ball);S.k.ball.visible=false;
 // phone
 S.k.phone=new THREE.Group();B(.36,.66,.07,KM(0x1a1a1e,.3,.4),0,0,0,0,S.k.phone);{const sc2=new THREE.Mesh(new THREE.PlaneGeometry(.3,.56),new THREE.MeshBasicMaterial({color:0x9ad0ff}));sc2.position.z=-.04;sc2.rotation.y=PI;S.k.phone.add(sc2)}sc.add(S.k.phone);S.k.phone.visible=false;
 // empty pet bed + bowl (we don't have a cat)
 S.k.bed=new THREE.Group();S.k.bed.position.set(7.6,0,397.2);sc.add(S.k.bed);
 {const r=new THREE.Mesh(new THREE.TorusGeometry(.8,.3,10,28),KM(0x8a5ab0,.9));r.rotation.x=PI/2;r.position.y=.3;S.k.bed.add(r);const c=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.15,24),KM(0xf0e0f0,.95));c.position.y=.12;S.k.bed.add(c);
  const bw=new THREE.Mesh(new THREE.CylinderGeometry(.38,.3,.25,20),KM(0xe04a6a,.4));bw.position.set(1.4,.13,.4);S.k.bed.add(bw);
  const mT=mkTex(api,256,128,x=>{x.fillStyle='#fff6d8';x.fillRect(0,0,256,128);x.fillStyle='#c0392b';x.font='bold 54px Arial';x.textAlign='center';x.fillText('KITTY',128,82)});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.55),new THREE.MeshStandardMaterial({map:mT}));sg.position.set(0,.62,-.72);S.k.bed.add(sg)}
 // stroller in front of the white house
 S.k.str=new THREE.Group();{const h=S.k.BABY;S.k.str.position.set(h.door[0]+2.2,.05,-12.8);S.k.str.rotation.y=.4}
 {const nv=KM(0x2a3a6a,.6);B(1.5,.8,.9,nv,0,1.2,0,0,S.k.str);const hd=new THREE.Mesh(new THREE.SphereGeometry(.75,16,10,0,PI,0,PI/2),new THREE.MeshStandardMaterial({color:0x2a3a6a,roughness:.6,side:THREE.DoubleSide}));hd.rotation.y=PI/2;hd.position.set(-.45,1.55,0);S.k.str.add(hd);
  B(.08,.08,1.0,KM(0x222222),.95,1.9,0,0,S.k.str);B(.5,.08,.08,KM(0x222222),.75,1.75,.42,0,S.k.str);B(.5,.08,.08,KM(0x222222),.75,1.75,-.42,0,S.k.str);
  for(const [a,b] of [[-.55,-.45],[.55,-.45],[-.55,.45],[.55,.45]]){const w=new THREE.Mesh(new THREE.TorusGeometry(.28,.07,8,16),KM(0x111111));w.position.set(a,.32,b);S.k.str.add(w)}}
 sc.add(S.k.str);
 // hand anchors
 S.k.hand={};for(const id of ['q10','mom','maya','grant','gpa']){const arm=N(id+'_shR');if(!arm)continue;arm.updateMatrixWorld(true);const inv=arm.matrixWorld.clone().invert();const bb=new THREE.Box3();arm.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)))}});
  S.k.hand[id]=new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.min.y+.15,(bb.min.z+bb.max.z)/2+.2)}
 sc.traverse(o=>{if(o.isMesh&&/h7|h6|h5/.test(o.name)){o.receiveShadow=false;}});
 }
