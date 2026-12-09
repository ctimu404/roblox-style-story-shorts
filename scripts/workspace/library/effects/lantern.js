export function create(api){const {THREE,sc,tex}=api;
const metal=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.45,metalness:.8});
const halo=tex(256,256,(x)=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)});
const dusk=new THREE.Mesh(new THREE.SphereGeometry(280,24,12),new THREE.MeshBasicMaterial({color:0x151a38,transparent:true,opacity:0,side:THREE.BackSide,depthWrite:false,fog:false}));sc.add(dusk);
function mk(col){const g=new THREE.Group(),c=new THREE.Color(col);
 const box=(w,h,d,y)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),metal);o.position.y=y;g.add(o);return o};
 box(.74,.12,.74,-.5);box(.82,.12,.82,.5);
 for(const [x,z] of [[-.33,-.33],[.33,-.33],[-.33,.33],[.33,.33]])box(.06,1,.06,0).position.set(x,0,z);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(.62,.4,4),metal);roof.position.y=.76;roof.rotation.y=Math.PI/4;g.add(roof);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.16,.03,8,16),metal);ring.position.y=1.08;g.add(ring);
 const glass=new THREE.Mesh(new THREE.BoxGeometry(.6,.9,.6),new THREE.MeshStandardMaterial({color:0xcfe0ea,transparent:true,opacity:.28,roughness:.1,metalness:0,depthWrite:false}));g.add(glass);
 const core=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),new THREE.MeshBasicMaterial({color:c.clone().multiplyScalar(3)}));g.add(core);
 const hal=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));hal.scale.setScalar(3.4);g.add(hal);
 const light=new THREE.PointLight(col,0,16,2);g.add(light);g.scale.setScalar(1.3);sc.add(g);
 const trail=[...Array(10)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0}));sc.add(s);return s});
 g.userData={core,glass,hal,light,c,trail};return g}
function glow(g,k){const u=g.userData;u.core.material.color.copy(u.c).multiplyScalar(.12+3.2*k);u.hal.material.opacity=.95*k;u.hal.visible=k>.01;u.light.intensity=45*k;u.glass.material.opacity=.3-.12*k}
return {mk,glow,dusk,halo}}
