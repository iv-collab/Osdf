import * as T from 'three'
import {sitePlan} from './relic-ground.js'
import {siteCache} from './sanctums.js'

export function cofferState(v){
 const cache=siteCache(v)
 if(!cache?.seen)return 0
 const base=!v.stone?1:cache.key==='immortalFrost'?5:cache.key==='immortalRose'?7:3
 return base+(cache.taken?1:0)
}

export function attachCoffer(model,v,map,lod){
 if(!cofferState(v))return null
 const chest=cofferModel(v,map,lod)
 model.add(chest)
 const release=model.userData.dispose
 // Ruins use the scene's default mesh traversal, shrines their own disposer.
 if(release)model.userData.dispose=()=>{
  chest.geometry.dispose();chest.material.dispose()
  release()
 }
 return chest.position.clone().add(new T.Vector3(0,v.stone?1.22:.83,0))
}

// A small cedar war chest backed by a buried stone. The same geometry feeds
// the perspective camera and the software renderer's cached depth sprites.
export function cofferModel(v,map,lod){
 const open=siteCache(v).taken
 const [width,depth]=sitePlan[v.form]
 const x=(v.seed&1?1:-1)*width*.62,z=depth+.55
 const cs=Math.cos(v.angle),sn=Math.sin(v.angle)
 const y=map.land(v.x+x*cs+z*sn,v.z+z*cs-x*sn)-map.land(v.x,v.z)
 const cedar=0x99432a,shadow=0x311a23,stone=0x988577,brass=0xc38a39,gold=0xffdb79,teal=0x125566
 const pos=[],col=[],stamp=new T.Matrix4(),point=new T.Vector3(),shade=new T.Color()
 const cube=new T.BoxGeometry(),oct=new T.OctahedronGeometry(),disc=new T.CylinderGeometry(1,1,1,lod?6:10)
 let frame=new T.Matrix4()
 function add(geo,ink,x,y,z,w,h,d,rx=0,rz=0){
  const vertices=geo.attributes.position,index=geo.index
  const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz))
  transform.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
  stamp.multiplyMatrices(frame,transform)
  shade.setHex(ink)
  for(let i=0;i<(index?.count||vertices.count);i++){
   point.fromBufferAttribute(vertices,index?index.getX(i):i).applyMatrix4(stamp)
   pos.push(point.x,point.y,point.z)
   col.push(shade.r,shade.g,shade.b)
  }
 }
 const block=(...args)=>add(cube,...args)
 block(stone,0,-.076,0,1.56,.31,1.04)
 block(0xceb68e,0,.065,0,1.5,.068,1)
 if(v.stone){
  // The cut of each stone reads from overhead. The plinth and empty
  // socket stay behind after the player lifts the crystal.
  const ice=v.stone.key==='immortalFrost',rose=v.stone.key==='immortalRose'
  const inlay=ice?0x204477:rose?0x7d3859:0x651529
  const glint=ice?0x8beeff:rose?0xffb3ec:0xff5353
  add(disc,0x1b2535,0,.16,0,.64,.14,.53)
  add(disc,brass,0,.24,0,.56,.052,.48)
  add(disc,inlay,0,.337,0,.44,.145,.38)
  add(disc,gold,0,.42,0,.47,.04,.39)
  add(disc,0x20243b,0,.495,0,.54,.11,.44)
  add(disc,brass,0,.569,0,.59,.049,.46)
  add(disc,shadow,0,.598,0,.24,.02,.205)
  for(let i=0;i<10;i++){
   const a=(i+.5)*Math.PI/5
   add(oct,open?brass:glint,.51*Math.sin(a),.602,.392*Math.cos(a),.039,.044,.039)
  }
  if(!open){
   // An irregular faceted shell over a bright crystal core. Shrink the
   // faces individually to let light escape along the ice fractures.
   const gem=new T.IcosahedronGeometry(1),verts=gem.attributes.position
   const centre=new T.Vector3(),face=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
   const facet=(p,ink,power=1)=>{
    pos.push(p.x,p.y+1.23,p.z)
    shade.setHex(ink).multiplyScalar(power);col.push(shade.r,shade.g,shade.b)
   }
   const shell=ice?[0x09234f,0x123979,0x0d2759,0x1a54a3,0x0b1638]:
    rose?[0xffc7e9,0xff85c9,0xffedf5,0xff9fdf,0xe372c5]:
    [0x9f0012,0xfb0020,0xfd2637,0xb8000a,0xff412d]
   for(let i=0;i<verts.count;i+=3){
    centre.set(0,0,0)
    for(let j=0;j<3;j++){
     const vtx=face[j].fromBufferAttribute(verts,i+j)
     const {x,y,z}=vtx
     const noise=Math.sin(6*x+8*y-7*z)
     if(ice)vtx.set(.515*x+.096*y,.698*y+.068*noise,.427*z)
     else if(rose)vtx.set(.566*x+.11*y+.028*noise,.576*y-.055*x+.074*noise,.477*z+.04*x)
     else vtx.set(.367*x-.04*y,.608*y,.366*z)
     centre.add(vtx)
    }
    centre.multiplyScalar(1/3)
    const inset=ice?.103:rose?.035:.057
    for(const p of face)facet(p,ice?0x26beff:rose?0xff238b:0xff0b03,ice?2.45:1.75)
    for(const p of face){
     p.lerp(centre,inset).multiplyScalar(1.025)
     const inner=rose&&Math.abs(p.y)<.22&&Math.abs(p.x)<.26
     facet(p,inner?0xff158f:shell[i%shell.length],inner?1.8:1)
    }
   }
   if(ice){
    for(const side of [-1,1]){
     add(oct,0x133678,side*.354,1.215,.065,.167,.49,.21,0,-side*.39)
     add(oct,0x48cbff,side*.368,1.215,.129,.097,.454,.163,0,-side*.39)
     add(oct,0x162f68,side*.364,1.174,.149,.106,.363,.16,0,-side*.42)
    }
   }else if(!rose){
    // A fan of volcanic glass around a hot red heart, shorter at the
    // front and back to keep the centre legible as the camera turns.
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a)
     const h=.21+.38*Math.abs(x)+(i%3)*.061
     const tilt=.19+.12*(i%3)
     add(oct,0x8e111d,x*.332,.61+h,z*.315,.171,h,.15,z*tilt,-x*tilt)
     add(oct,[0x14101c,0x292333,0x080813][i%3],x*.38,.61+h,z*.359,.182,h*1.04,.179,z*tilt,-x*tilt)
    }
   }
   for(const side of [-1,1]){
    if(ice)continue
    const front=side*(rose?.379:.292)
    add(oct,rose?0xed057f:0xfe0011,0,1.21,front,.222,.318,.106,.04,-.23)
    add(oct,rose?0xff83c5:0xff5731,0,1.21,front+side*.062,.13,.221,.084,.04,-.23)
    add(oct,rose?0xffecfc:0xffcb73,0,1.22,front+side*.121,.064,.148,.055,.04,-.23)
   }
   gem.dispose()
  }
 }else{
  chest()
 }
 function chest(){
  block(shadow,0,.175,0,1.3,.14,.82)
  // Recessed planks, inlaid brass bands and riveted feet.
  for(const sign of [-1,1]){
   block(cedar,.594*sign,.387,0,.093,.438,.762)
   for(let j=0;j<3;j++)block(j===1?teal:0x19434f,0,.273+.128*j,.362*sign,1.234,.12,.064)
   for(const band of [-.59,-.34,.34,.59]){
    block(brass,band,.38,.401*sign,.079,.45,.039)
    if(!lod)for(const h of [.275,.49])add(oct,gold,band,h,.422*sign,.032,.032,.028)
   }
   for(const side of [-1,1])block(brass,.583*sign,.156,.329*side,.138,.136,.154)
  }
  block(brass,0,.215,0,1.326,.054,.842)
  block(gold,0,.244,0,1.307,.015,.833)
  block(shadow,0,.485,0,1.19,.041,.7)
  for(const sign of [-1,1]){
   block(brass,0,.59,.372*sign,1.346,.079,.109)
   block(brass,.617*sign,.59,0,.107,.079,.77)
  }
  for(const sign of [-1,1]){
   block(gold,.181*sign,.391,.404,.18,.029,.021,0,.43*sign)
   block(gold,.181*sign,.328,.405,.18,.024,.021,0,-.43*sign)
  }
  block(brass,0,.426,.423,.244,.269,.037,0,.785)
  block(shadow,0,.426,.443,.183,.196,.026,0,.785)
  add(oct,open?teal:0x4fefff,0,.426,.464,.084,.112,.054)
  if(!lod){
   for(let i=0;i<(open?4:11);i++){
    const h=.519+.018*(i%3)
    add(disc,i%3?gold:brass,.387*Math.sin(i*2.4),h,.197*Math.cos(i*1.7),.088,.024,.088,.1,i%3*.065)
   }
  }
  // The lid rotates about a pin on the rear rail. The interior glows until
  // the weapon is removed, with a matching empty socket after collection.
  frame.makeRotationX(open?-1.98:-.069).setPosition(0,.633,-.402)
  block(shadow,0,.057,.408,1.32,.104,.801)
  block(open?teal:gold,0,-.002,.405,1.21,.046,.73)
  block(brass,0,-.033,.405,.307,.037,.307,0,0)
  add(oct,open?shadow:0x4fefff,0,-.065,.405,.097,.06,.098)
  for(let i=-2;i<=2;i++){
   const rise=.172-.022*i*i,angle=.265*i
   block(i%2?0x7d3525:cedar,0,rise,.407+i*.16,1.331,.117,.161,angle)
   for(const band of [-.609,-.338,.338,.609]){
    block(brass,band,rise,.407+i*.16,.081,.164,.179,angle)
    if(!lod)add(oct,gold,band,rise+.079,.407+i*.16,.023,.023,.023)
   }
  }
  block(gold,0,.083,.792,1.358,.028,.052)
  block(brass,0,.008,.808,.142,.125,.061)
 }
 cube.dispose();oct.dispose();disc.dispose()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.48}))
 mesh.position.set(x,y,z);mesh.rotation.y=x<0?.29:-.29
 mesh.name=v.stone?'Immortal Stone plinth':'Hidden coffer'
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
