import * as T from 'three'
import {building} from './buildings.js'

// The building workshop batches timber, metal, paint and cloth. Each hull
// shares those immutable meshes, but moves its own sweeps, sail and bowmen.
const hull={s:'ships',n:'Raven Longship'}
export const isNorthShip=r=>r==='ship'||r==='knarr'||r==='drakkar'||r==='demo'
export function vikingShip(color='#b75237',onboard=0,role='ship',gunners=onboard,spears=false){
 const count=Math.max(0,Math.min(12,Math.trunc(onboard)||0))
 const shooters=Math.min(count,Math.max(0,Math.trunc(gunners)||0))
 const root=building(hull,3,'Vikings',color,0,'viking-ship',[role,shooters,spears?'s':''].join('/'),count)
 root.scale.setScalar(role==='knarr'?.692:role==='demo'?.817:1)
 const {sin,cos,PI}=Math
 const bits=Object.fromEntries(root.children.map(m=>[m.name,m]))
 const port=bits.port,starboard=bits.starboard
 root.userData.tick=(t,action='idle',phase=0)=>{
  const moving=action==='walk',draw=action==='attack'?Math.max(0,1-Math.abs(phase-.48)*2.12):0
  const wave=t*1.72,stroke=moving?t*3.76:t*1.37
  root.position.y=.044*sin(wave)+.011*cos(wave*2.08)
  root.rotation.z=.041*sin(.9*wave)+.013*sin(1.9*wave)
  root.rotation.x=.021*sin(1.24*wave)+.007*cos(.42*wave)
  for(const s of [-1,1]){
   const o=s<0?port:starboard
   if(!o)continue
   // Shear the entire bank at its rowlocks. Shafts stay pinned even on
   // the outer seats, unlike a rotation around one central pivot.
   const pull=cos(stroke)*(moving?.49:.045),lift=sin(stroke)*(moving?.226:.046)+(moving?.113:.145)
   o.matrixAutoUpdate=false
   o.matrix.set(1-.24*pull*pull,0,0,o.position.x,s*lift,1,0,o.position.y,s*pull,0,1,o.position.z,0,0,0,1)
   o.matrixWorldNeedsUpdate=true
  }
  if(bits.net)bits.net.rotation.x=(action==='work'?-.42:.044)+.14*sin(t*2.7)
  if(bits.lamp)bits.lamp.scale.y=1+.168*sin(12*t)+.118*cos(7*t)
  if(bits.sail){
   bits.sail.scale.z=.95+.074*sin(t*2.3)+.038*sin(t*5.7)
   bits.sail.rotation.y=.041*sin(t*1.87)
   bits.sail.rotation.x=.022*cos(t*2.72)
  }
  if(bits.flag)bits.flag.rotation.y=.16*sin(t*3.1)
  if(bits.arrows){
   const f=Math.max(0,phase-.47)
   bits.arrows.visible=action==='attack'&&phase<.645
   bits.arrows.position.z=12*f-.267*draw
   bits.arrows.position.y=.38*sin(PI*f*2.38)
  }
  if(bits.bows){
   bits.bows.position.z=-.077*draw
   if(role==='drakkar'){
    bits.bows.rotation.x=.1*sin(t*2.35)-draw*.197
    bits.bows.visible=action!=='attack'||phase<.51||phase>.841
   }
  }
  if(bits.archers)bits.archers.rotation.x=.044*sin(t*1.8)-.073*draw
 }
 root.userData.tick(0)
 return root
}

// A real rope mesh can be occluded by the mast, crew and gunwales. All ships
// share one geometry. Caught ships keep the mesh until disposal for repeat hits.
let boardingNet
export function castNet(){
 if(!boardingNet){
  const vertices=[]
  for(let n=-5;n<=5;n++)for(const side of [-1,1]){
   const p=(u,v)=>[u,.211+1.013*(1-u*u),.338*n+.719*side*u+v]
   for(let j=0;j<12;j++){
    const a=1.186*(j/6-1),b=a+.1976667
    vertices.push(...p(a,-.032),...p(a,.032),...p(b,.032),...p(a,-.032),...p(b,.032),...p(b,-.032))
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  boardingNet=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#f9c270',roughness:.97,side:T.DoubleSide}))
  boardingNet.castShadow=true
  boardingNet.name='netted'
 }
 return boardingNet.clone()
}
