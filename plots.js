import {lotSize} from './lot-sizes.js'
import {items} from './world.js'

// Dimensions are full local extents. A positive yaw rotates +X toward -Z.
export const lane=1,epsilon=1e-6
export function plotFor(i,x,z,angle=0){
 const size=lotSize(i)
 return size?{x,z,w:size.w,d:size.d,angle}:null
}
export function existingPlot(s,b){
 if(b.kind!=='b'||!(b.hp>0)||b.village||b.stronghold||b.town||b.townScale||!b.plotVersion)return null
 if(b.keep)return {x:b.x,z:b.z,w:10,d:13,angle:b.angle||0}
 return plotFor(items[b.def],b.x,b.z,b.angle)
}
export function corners({x,z,w,d,angle=0}){
 const c=Math.cos(angle),sn=Math.sin(angle)
 const at=(u,v)=>({x:x+c*u+sn*v,z:z+c*v-sn*u})
 return [at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)]
}
export function pointGap(a,b){
 const c=Math.cos(a.angle),sn=Math.sin(a.angle),x=b.x-a.x,z=b.z-a.z
 return Math.hypot(Math.max(0,Math.abs(c*x-sn*z)-a.w/2),Math.max(0,Math.abs(sn*x+c*z)-a.d/2))
}
// Project both boxes onto the two local axes of each. Positive projection
// gaps give a lower bound. For separated corners, measure to the actual edge.
export function plotGap(a,b){
 const c=Math.abs(Math.cos(a.angle-b.angle)),sn=Math.abs(Math.sin(a.angle-b.angle))
 const x=b.x-a.x,z=b.z-a.z
 function separation(u,v){
  const co=Math.cos(u.angle),si=Math.sin(u.angle)
  return Math.max(Math.abs(x*co-z*si)-(u.w+v.w*c+v.d*sn)/2,
                  Math.abs(x*si+z*co)-(u.d+v.d*c+v.w*sn)/2)
 }
 const gap=Math.max(separation(a,b),separation(b,a))
 if(gap<=epsilon)return gap
 let d=Infinity
 for(const p of corners(a))d=Math.min(d,pointGap(b,p))
 for(const p of corners(b))d=Math.min(d,pointGap(a,p))
 return d
}
export const tooClose=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<(Math.hypot(a.w,a.d)+Math.hypot(b.w,b.d))/2+lane&&plotGap(a,b)<lane-epsilon

// Snap the edges to metre lines. Odd widths centre on half metres. Keep
// the raw target through rotations so repeated turns never drift a plot.
export function snapPoint(i,raw,angle=0,enabled=true){
 const size=lotSize(i)
 if(!raw||!size)return raw
 const x=raw.rawX??raw.x,z=raw.rawZ??raw.z
 const point={x,z,rawX:x,rawZ:z}
 if(!enabled)return point
 const q=Math.round(angle*2/Math.PI),aligned=Math.abs(angle-q*Math.PI/2)<epsilon
 const w=aligned?(q%2?size.d:size.w):0,d=aligned?(q%2?size.w:size.d):0
 point.x=Math.round(x-w/2)+w/2
 point.z=Math.round(z-d/2)+d/2
 return point
}

// A bounded, deterministic search. Always prefer a nearer lot, then the
// same row. The fit command only moves a preview and never spends resources.
const offsets=[]
for(let dz=-8;dz<=8;dz++)for(let dx=-8;dx<=8;dx++){
 const sq=dx*dx+dz*dz
 if(sq<=64)offsets.push({dx,dz,sq})
}
offsets.sort((a,b)=>a.sq-b.sq||Math.abs(a.dz)-Math.abs(b.dz))
export function nearestLot(i,target,angle,valid){
 const origin=snapPoint(i,target,angle)
 for(const {dx,dz} of offsets){
  const x=origin.x+dx,z=origin.z+dz
  if(valid(x,z))return {x,z}
 }
}

// A road reserves its entire path, including the rounded ends. A zero-depth
// centreline is a degenerate rectangle with the same gap calculation.
export function crossesLot(plot,{a,b,width}){
 const w=Math.hypot(b.x-a.x,b.z-a.z)
 const segment={x:(a.x+b.x)/2,z:(a.z+b.z)/2,w,d:0,angle:Math.atan2(a.z-b.z,b.x-a.x)}
 return plotGap(plot,segment)<width/2-epsilon
}

// Compare aligned neighbours before sampling open country. Ranking the
// candidates around the target keeps the mill and its fields together.
export function rowLots(s,buildings,i,anchor){
 const candidates=[],seen=new Set(),size=lotSize(i)
 if(!size)return candidates
 for(const b of buildings){
  const lot=existingPlot(s,b)
  if(!lot||Math.hypot(b.x-anchor.x,b.z-anchor.z)>36)continue
  const co=Math.abs(Math.cos(lot.angle)),sn=Math.abs(Math.sin(lot.angle))
  const w=lot.w*co+lot.d*sn,d=lot.d*co+lot.w*sn
  for(const angle of size.w===size.d?[0]:[0,Math.PI/2]){
   const dx=(w+(angle?size.d:size.w))/2+lane,dz=(d+(angle?size.w:size.d))/2+lane
   for(const [u,v] of [[dx,0],[-dx,0],[0,dz],[0,-dz]]){
    const {x,z}=snapPoint(i,{x:b.x+u,z:b.z+v},angle)
    const key=x+'/'+z+'/'+angle
    if(seen.has(key))continue
    seen.add(key)
    candidates.push({x,z,angle,distance:Math.hypot(x-anchor.x,z-anchor.z)})
   }
  }
 }
 return candidates.sort((a,b)=>a.distance-b.distance)
}
