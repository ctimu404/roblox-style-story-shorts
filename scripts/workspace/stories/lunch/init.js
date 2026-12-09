 // ---------- LUNCH additions: cafeteria (CFZ), serving counter, tables, trays w/ pudding + notes, rain window, umbrella, note overlay
 S.l={};{const CFZ=-5200;S.l.CFZ=CFZ;
 const fl=mkTex(api,128,128,x=>{x.fillStyle='#d8d0c0';x.fillRect(0,0,128,128);x.fillStyle='#b8ae9a';x.fillRect(0,0,64,64);x.fillRect(64,64,64,64)});fl.wrapS=fl.wrapT=THREE.RepeatWrapping;fl.repeat.set(10,10);
 const fm=new THREE.Mesh(new THREE.PlaneGeometry(24,22),M(0xffffff,.7,0,fl));fm.rotation.x=-PI/2;fm.position.set(0,.03,CFZ);sc.add(fm);
 const wm=M(0xeae4d4,.9),wt=M(0x7aa0c0,.8);
 B(24,.3,22,M(0xf6f6f2,.9),0,10.15,CFZ);B(24,10,.3,wm,0,5,CFZ-11);B(24,10,.3,wm,0,5,CFZ+11);B(.3,10,22,wm,12,5,CFZ);
 B(.3,3,22,wm,-12,1.5,CFZ);B(.3,1.6,22,wm,-12,9.2,CFZ);for(let k=0;k<5;k++)B(.4,5.4,.5,wm,-12,5.7,CFZ-10.5+k*5.25);
 B(24,1.2,.35,wt,0,.6,CFZ-10.8);
 // window view + rain layer
 const vT=mkTex(api,256,128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#7ab8f0');g.addColorStop(1,'#d8ecff');x.fillStyle=g;x.fillRect(0,0,256,128);x.fillStyle='#4a8a3a';for(let k=0;k<9;k++){x.beginPath();x.arc(k*32,112,28,0,7);x.fill()}x.fillStyle='#9a9aa2';x.fillRect(0,114,256,14)});
 const view=new THREE.Mesh(new THREE.PlaneGeometry(22,5.4),new THREE.MeshBasicMaterial({map:vT,fog:false}));view.position.set(-12.6,5.7,CFZ);view.rotation.y=PI/2;sc.add(view);S.l.view=view;
 const rT=mkTex(api,128,256,x=>{x.clearRect(0,0,128,256);x.strokeStyle='rgba(220,235,255,.75)';x.lineWidth=2;for(let i=0;i<90;i++){const X=Math.random()*128,Y=Math.random()*256;x.beginPath();x.moveTo(X,Y);x.lineTo(X-3,Y+22);x.stroke()}});rT.wrapS=rT.wrapT=THREE.RepeatWrapping;rT.repeat.set(6,1);
 const rain=new THREE.Mesh(new THREE.PlaneGeometry(22,5.4),new THREE.MeshBasicMaterial({map:rT,transparent:true,opacity:0,depthWrite:false,fog:false}));rain.position.set(-12.3,5.7,CFZ);rain.rotation.y=PI/2;sc.add(rain);S.l.rain=rain;S.l.rT=rT;
 // serving counter with food pans + sneeze guard
 const st=M(0xb8bcc4,.35,.6);B(14,3,1.8,st,0,1.5,CFZ-6.5);B(14.2,.15,2.0,M(0xd8dce4,.3,.5),0,3.05,CFZ-6.5);
 const food=[0xe8c040,0x60a040,0xc06030,0xf0e8d0,0x8a4a2a,0xe07040,0x50a060];for(let k=0;k<7;k++)B(1.6,.25,1.1,M(food[k],.7),-5.4+k*1.8,3.2,CFZ-6.5);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(14,1.2),new THREE.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.25,roughness:.1}));gl.position.set(0,4.3,CFZ-5.7);gl.rotation.x=-.4;sc.add(gl);S.l.glass=gl;gl.visible=false;
 for(const q of [-6.8,6.8])B(.12,1.4,.12,st,q,3.8,CFZ-5.9);
 // menu board
 const mC=canvasTex(THREE,512,256);{const x=mC.x;x.fillStyle='#2a3a30';x.fillRect(0,0,512,256);x.fillStyle='#f4f0e0';x.font='bold 46px "Comic Sans MS", Arial';x.textAlign='center';x.fillText("TODAY'S LUNCH",256,62);x.font='34px "Comic Sans MS", Arial';x.fillText('Pizza  •  Corn  •  Pudding',256,140);x.fillStyle='#ffd070';x.fillText('Have a good day! ♥',256,206);mC.t.needsUpdate=true}
 const mb=new THREE.Mesh(new THREE.PlaneGeometry(6,3),new THREE.MeshBasicMaterial({map:mC.t}));mb.position.set(0,7.6,CFZ-10.8);sc.add(mb);
 // tables + benches (2 long tables)
 const tm=M(0xd8d4c8,.6),lg=M(0x6a7280,.5,.5),bn=M(0x3a6ab0,.6);
 S.l.tables=[CFZ-1,CFZ+5];for(const z0 of S.l.tables){B(13,.2,2.4,tm,0,2.6,z0);for(const q of [-5.8,5.8])B(.2,2.5,1.8,lg,q,1.3,z0);for(const s of [-1.9,1.9]){B(13,.18,1.0,bn,0,1.45,z0+s);for(const q of [-5.6,5.6])B(.15,1.4,.8,lg,q,.7,z0+s)}}
 // trays with pudding + note
 const tray=(x,z)=>{const g=new THREE.Group();g.position.set(x,2.72,z);sc.add(g);B(2.0,.1,1.4,M(0xc86a3a,.6),0,0,0,0,g);B(.8,.12,.55,M(0xf0c040,.7),-.45,.08,-.25,0,g);B(.6,.14,.5,M(0x70b040,.7),.5,.08,-.3,0,g);
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.24,.2,.36,14),M(0xf8f8f8,.5));cup.position.set(.45,.24,.3);g.add(cup);const pd=new THREE.Mesh(new THREE.CircleGeometry(.22,14),M(0x6a3a1a,.5));pd.rotation.x=-PI/2;pd.position.set(.45,.43,.3);g.add(pd);
  const nt=new THREE.Mesh(new THREE.PlaneGeometry(.5,.36),M(0xfff8d8,.8));nt.rotation.x=-PI/2;nt.rotation.z=.25;nt.position.set(-.5,.08,.35);g.add(nt);return g};
 S.l.trayM=tray(0,CFZ-.5);S.l.trayL=tray(2.4,CFZ-.5);for(const [x,z] of [[-4,CFZ-1.5],[-2.2,CFZ-.5],[4.4,CFZ-1.5],[-3,CFZ+5.6],[1,CFZ+4.4],[3.6,CFZ+5.6]])tray(x,z);
 // pile of old notes (K6)
 S.l.pile=new THREE.Group();sc.add(S.l.pile);for(let i=0;i<9;i++){const n=new THREE.Mesh(new THREE.PlaneGeometry(.55,.4),M(0xfff6d0,.8));n.rotation.x=-PI/2;n.rotation.z=i*.7;n.position.set(-1.6+(i%5)*.4+Math.sin(i)*.15,2.72+i*.004,CFZ-.2+Math.floor(i/5)*.45);S.l.pile.add(n)}S.l.pile.visible=false;
 // spoon
 S.l.spoon=new THREE.Group();B(.08,.05,.6,M(0xd8d8e0,.3,.7),0,0,0,0,S.l.spoon);{const b=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),M(0xd8d8e0,.3,.7));b.scale.y=.4;b.position.z=.35;S.l.spoon.add(b)}sc.add(S.l.spoon);S.l.spoon.visible=false;
 // umbrella (open) - yellow
 S.l.umb=new THREE.Group();{const c=new THREE.Mesh(new THREE.ConeGeometry(2.2,.9,12,1,true),new THREE.MeshStandardMaterial({color:0xffd030,roughness:.6,side:THREE.DoubleSide}));c.position.y=2.4;S.l.umb.add(c);B(.08,2.6,.08,M(0x333333,.5),0,1.1,0,0,S.l.umb)}sc.add(S.l.umb);S.l.umb.visible=false;
 // hand anchors
 S.l.hand={};for(const id of ['bro','q10','cr4','gpa']){const arm=N(id+'_shR');arm.updateMatrixWorld(true);const inv=arm.matrixWorld.clone().invert();const bb=new THREE.Box3();arm.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)))}});
  S.l.hand[id]=new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.min.y+.15,(bb.min.z+bb.max.z)/2+.2)}
 // lunch lady apron + hairnet (placed per frame)
 S.l.apron=new THREE.Mesh(new THREE.PlaneGeometry(2.0,2.2),M(0xf4f4f0,.8));sc.add(S.l.apron);S.l.apron.visible=false;
 S.l.net=new THREE.Mesh(new THREE.SphereGeometry(1,16,10,0,PI*2,0,PI/2),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35,roughness:.9,wireframe:true}));sc.add(S.l.net);S.l.net.visible=false;
 // lights
 S.l.L1=pt(0xfff4e0,[0,9,CFZ-4],0);S.l.L1.distance=34;S.l.L2=pt(0xfff4e0,[0,9,CFZ+5],0);S.l.L2.distance=34;
 // note overlay (camera-attached)
 S.l.c=canvasTex(THREE,540,960);
 const ov=new THREE.Mesh(new THREE.PlaneGeometry(1,960/540),new THREE.MeshBasicMaterial({map:S.l.c.t,transparent:true,depthTest:false,depthWrite:false,fog:false}));ov.renderOrder=990;cam.add(ov);ov.visible=false;S.l.ov=ov;S.l.key='';
 S.l.draw=(txt,red,k)=>{const x=S.l.c.x;x.clearRect(0,0,540,960);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,540,960);
  x.save();x.translate(270,330);x.rotate(-.04);x.fillStyle='#fff6cf';x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=24;x.fillRect(-210,-150,420,300);x.shadowBlur=0;
  x.strokeStyle='rgba(120,150,200,.35)';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(-190,-90+i*44);x.lineTo(190,-90+i*44);x.stroke()}
  x.fillStyle=red?'#c01818':'#24304a';x.font='bold 44px "Segoe Print","Comic Sans MS",cursive';x.textAlign='center';x.textBaseline='middle';
  const w=txt.split(' ');const lines=[];let cur='';for(const s of w){const tt=cur?cur+' '+s:s;if(x.measureText(tt).width>360){lines.push(cur);cur=s}else cur=tt}lines.push(cur);
  const n=Math.floor(txt.length*(k===undefined?1:k));let used=0;lines.forEach((l,i)=>{const part=l.slice(0,Math.max(0,n-used));used+=l.length+1;x.fillText(part,0,-((lines.length-1)*30)+i*60)});
  x.fillStyle=red?'#c01818':'#e05a7a';x.font='34px Arial';x.fillText('♥',160,110);x.restore();S.l.c.t.needsUpdate=true};
 
 // ---- v2 additions: rain cloud over one kid, kitchen desk w/ mountain of notes + pen, held note, desk lamp
 S.l.cloud=new THREE.Group();{const cm=M(0x8a909c,.9);for(const [x,y,z,r] of [[0,0,0,1],[.9,-.1,.2,.8],[-.9,-.15,-.1,.75],[.3,.35,-.2,.8],[-.4,.3,.3,.7]]){const sp=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),cm);sp.position.set(x,y,z);S.l.cloud.add(sp)}
  const rt2=S.l.rT.clone();rt2.needsUpdate=true;rt2.repeat.set(1,1);S.l.rT2=rt2;for(const ry of [0,PI/2]){const rp=new THREE.Mesh(new THREE.PlaneGeometry(2.2,4.2),new THREE.MeshBasicMaterial({map:rt2,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));rp.position.y=-2.3;rp.rotation.y=ry;S.l.cloud.add(rp)}}
 sc.add(S.l.cloud);S.l.cloud.visible=false;
 const DX=3.4,DZ=CFZ-9.4;S.l.desk=[DX,DZ];const dm=M(0x8a5a36,.7);B(3.4,.18,1.7,dm,DX,2.6,DZ);for(const [qx,qz] of [[-1.5,-.7],[1.5,-.7],[-1.5,.7],[1.5,.7]])B(.15,2.55,.15,dm,DX+qx,1.28,DZ+qz);
 B(.9,.12,.9,M(0x5a5a62,.6),DX-.4,1.6,DZ+1.6);B(.12,1.6,.12,M(0x5a5a62,.6),DX-.4,.8,DZ+1.6);
 S.l.mount=new THREE.Group();sc.add(S.l.mount);{let s0=7;const rr=()=>((s0=(s0*16807)%2147483647)/2147483647);const nm=M(0xfff6d0,.8),nm2=M(0xf4ecc4,.8);
  for(let i=0;i<70;i++){const n=new THREE.Mesh(new THREE.PlaneGeometry(.55,.4),i%3?nm:nm2);n.rotation.x=-PI/2+(rr()-.5)*.3;n.rotation.z=rr()*6;const hgt=Math.max(0,1-Math.hypot(rr()-.5,rr()-.5)*2)*.9;n.position.set(DX-1.2+rr()*2.2,2.72+hgt*rr(),DZ-.6+rr()*1.1);S.l.mount.add(n)}
  for(let i=0;i<40;i++){const n=new THREE.Mesh(new THREE.PlaneGeometry(.55,.4),nm);n.rotation.x=-PI/2;n.rotation.z=rr()*6;n.position.set(DX-3+rr()*6,.05+i*.001,DZ-1.2+rr()*3);S.l.mount.add(n)}
  for(let k=0;k<5;k++){const bx=new THREE.Group();bx.position.set(DX+2.6+(k%2)*.2,.5+k*.95,DZ-.8);B(1.2,.9,1.0,M(0xc8a070,.8),0,0,0,0,bx);B(1.0,.1,.8,nm,0,.47,0,0,bx);S.l.mount.add(bx)}}
 S.l.mount.visible=false;
 S.l.pen=new THREE.Group();{const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.8,10),M(0x2050c0,.4));p.rotation.z=PI/2;S.l.pen.add(p);const tp=new THREE.Mesh(new THREE.ConeGeometry(.05,.14,10),M(0x222222,.4));tp.rotation.z=-PI/2;tp.position.x=.47;S.l.pen.add(tp)}
 S.l.pen.position.set(DX+.9,2.76,DZ+.45);S.l.pen.rotation.y=.4;sc.add(S.l.pen);
 S.l.last=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),M(0xffe0e6,.8));S.l.last.rotation.x=-PI/2;S.l.last.rotation.z=-.2;S.l.last.position.set(DX+.9,2.71,DZ+.45);sc.add(S.l.last);
 S.l.held=new THREE.Mesh(new THREE.PlaneGeometry(.6,.44),new THREE.MeshStandardMaterial({color:0xfff6d0,roughness:.8,side:THREE.DoubleSide}));sc.add(S.l.held);S.l.held.visible=false;
 S.l.L3=pt(0xffd8a0,[DX,6,DZ+1.5],0);S.l.L3.distance=16;
 // second apron + net for the ending (narrator takes over)
 S.l.apron2=S.l.apron.clone();sc.add(S.l.apron2);S.l.apron2.visible=false;S.l.net2=S.l.net.clone();sc.add(S.l.net2);S.l.net2.visible=false;
  sc.traverse(o=>{if(o.isMesh&&/h7|h6|h5/.test(o.name)){o.receiveShadow=false;}});
 }
