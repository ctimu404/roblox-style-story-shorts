export function dress(api){const {THREE,sc,inst,rnd,T}=api;
const blade=new THREE.ConeGeometry(.07,1,4);blade.translate(0,.5,0);
inst(blade,new THREE.MeshStandardMaterial({roughness:.9}),5200,(i,d)=>{const q=i%2?1:-1;let x=q*(7.4+rnd()*9),z=-24+rnd()*36;d.position.set(x,0,z);d.rotation.set((rnd()-.5)*.7,rnd()*6,(rnd()-.5)*.7);d.scale.set(1,.35+rnd()*.9,.5);return[.23+rnd()*.07,.5,.24+rnd()*.16]});
const leaf=new THREE.OctahedronGeometry(.34);leaf.scale(1,.18,.65);
const trees=[[-12,-3,6.5],[12.5,-4,6],[-9.5,-19,8],[13,-20,8],[-17,-16,7],[17,-12,8],[-13,6,6],[13,7,6],[-4,-36,8],[10,-36,8]];
const lv=inst(leaf,new THREE.MeshStandardMaterial({roughness:.8}),trees.length*750,(i,d)=>{const t=trees[Math.floor(i/750)],a=rnd()*6.283,b=Math.acos(rnd()*2-1),r=2.7*Math.pow(rnd(),.35);d.position.set(t[0]+Math.sin(b)*Math.cos(a)*r,t[2]+Math.cos(b)*r*.8,t[1]+Math.sin(b)*Math.sin(a)*r);d.rotation.set(rnd()*6,rnd()*6,rnd()*6);d.scale.setScalar(.6+rnd()*.8);return[.2+rnd()*.1,.42,.17+rnd()*.2]});lv.castShadow=true;
for(const t of trees){const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.5,t[2],10),new THREE.MeshStandardMaterial({color:0x4f3826,map:T.wood[0]}));m.position.set(t[0],t[2]/2,t[1]);m.castShadow=true;sc.add(m)}
}
