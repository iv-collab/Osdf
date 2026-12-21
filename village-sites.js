import {dist,clamp} from './world.js'
import {exposed} from './caldera.js'

const radius=5.3
const scales=[1,.88,.76,.65]
function nearRoad(v,r,roads){
 for(const [a,b,w] of roads){
  const dx=b.x-a.x,dz=b.z-a.z
  const t=clamp(((v.x-a.x)*dx+(v.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  if((v.x-a.x-t*dx)**2+(v.z-a.z-t*dz)**2<(w+r+.25)**2)return true
 }
 return false
}
function dry(m,p,r){
 if(m.dry)return m.dry(p.x,p.z,r+.6)
 // Older maps have a river without a precomputed lake shoreline.
 for(let k=-12;k<=12;k++){
  const dz=k*r/12,z=p.z+dz
  if(Math.abs(p.x-m.river(z))<m.half(z)+Math.sqrt(Math.max(0,r*r-dz*dz))+.95)return false
 }
 return true
}
const outside=(v,q,w,d)=>Math.hypot(Math.max(0,Math.abs(v.x-q.x)-w),Math.max(0,Math.abs(v.z-q.z)-d))

// The castle is already built. Search rings on its bank before considering
// compact layouts, and never reserve a plot on a road or inside another town.
export function villageSite(s,castle){
 const m=s.map,n=m.size
 const roads=[...m.routes,...s.roads.map(v=>[v.a,v.b,v.width])].filter(([a,b,w])=>
  Math.min(a.x,b.x)-w<castle.x+42&&Math.max(a.x,b.x)+w>castle.x-42&&
  Math.min(a.z,b.z)-w<castle.z+42&&Math.max(a.z,b.z)+w>castle.z-42)
 const nearby=v=>Math.abs(v.x-castle.x)<50&&Math.abs(v.z-castle.z)<50
 const live=s.things.filter(v=>v.hp>0&&nearby(v))
 const sites=s.sites.filter(nearby)
 const nodes=s.nodes.filter(v=>v.amount>0&&nearby(v))
 const herds=s.wild.filter(v=>v.amount>0&&nearby(v))
 const reserved=new Set(s.things.flatMap(v=>[v.harvest,v.target]))
 const sameBank=q=>(q.x-m.river(q.z))*(castle.x-m.river(castle.z))>0
 function clear(q,r,margin){
  const edge=r+margin
  if(Math.min(q.x,q.z,n-q.x,n-q.z)<edge+.85||!sameBank(q))return false
  if(m.bases.some(v=>dist(v,q)<edge+14)||exposed(m,q,edge+1))return false
  if(s.towns.some(t=>outside(q,t,t.width/2,t.depth/2)<edge+1))return false
  if(!dry(m,q,edge)||nearRoad(q,edge,roads))return false
  if(m.bridges.some(z=>Math.abs(q.z-z)<edge+3&&Math.abs(q.x-m.river(z))<edge+m.half(z)+6))return false
  if(sites.some(v=>dist(v,q)<edge+v.r+.5)||herds.some(v=>dist(v,q)<edge+v.r))return false
  for(const v of live){
   if(v.stronghold){
    if(outside(q,v,6.2,6.2)<edge+5)return false
   }else if(dist(v,q)<edge+Math.max(v.r,(v.span||0)/2)+(v.village?2:0))return false
  }
  return true
 }
 const offset=((s.cfg.seed+castle.id*191)>>>0)%360*Math.PI/180
 const fallback=[]
 for(const scale of scales){
  const r=radius*scale,margin=scale===1?1.1:scale===.65?.18:.55
  const steps=scale===.65?176:96
  for(const d of [26,28,24,29.9,22,20.1]){
   for(let j=0;j<steps;j++){
    const a=offset+j*2*Math.PI/steps
    const q={x:castle.x+Math.sin(a)*d,z:castle.z+Math.cos(a)*d,scale}
    if(!clear(q,r,margin))continue
    const moves=nodes.filter(v=>dist(v,q)<v.r+r+margin)
    if(!moves.length)return q
    if(moves.some(v=>v.species||reserved.has(v.id)))continue
    const cost=moves.reduce((k,v)=>k+(v.type==='wood'?1:8),0)+(1-scale)*4
    fallback.push({q,moves,cost})
   }
  }
 }
 // If every clearing contains resources, preserve each node's id, amount
 // and harvest state. Apply positions only once the entire group will fit.
 fallback.sort((a,b)=>a.cost-b.cost)
 for(const {q,moves} of fallback){
  const updates=[]
  for(const [j,v] of moves.entries()){
   for(let k=0;k<320;k++){
    const a=offset+k*2.39996323,d=radius*q.scale+v.r+.8+Math.sqrt(k)*.46
    const p={x:q.x+d*Math.cos(a),z:q.z+d*Math.sin(a),r:v.r}
    if(dist(p,castle)>37||!clear(p,p.r,.15))continue
    if(nodes.some(o=>dist(o,p)<p.r+o.r+.1)||updates.some(o=>dist(o,p)<p.r+o.r+.1))continue
    updates.push(p);break
   }
   if(updates.length===j)break
  }
  if(updates.length===moves.length){
   moves.forEach((v,j)=>Object.assign(v,updates[j]))
   return q
  }
 }
 return null
}
