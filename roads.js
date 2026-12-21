import {existingPlot,crossesLot} from './plots.js'
import {vents} from './caldera.js'
import {items} from './world.js'
import {isFort,isGate,clearance} from './walls.js'
import {roadNetwork} from './streets.js'

// Widths in metres, prices per metre. Only the final bill rounds up.
export const roadTypes={
 earth:{name:'Earth road',width:1.55,rate:{wood:1}},
 timber:{name:'Timber road',width:2.05,rate:{wood:2}},
 stone:{name:'Paved road',width:2.7,rate:{stone:2}}
}
const point=p=>({x:p?.x,z:p?.z})
const squared=(x,z)=>x*x+z*z
function distance2(x,z,a,b){
 const dx=b.x-a.x,dz=b.z-a.z
 const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(squared(dx,dz)||1)))
 return squared(x-a.x-t*dx,z-a.z-t*dz)
}
function blocked(s,p,road){
 const {a,b,length,width,cost}=road,{map}=s
 if(!width)return 'Choose a road surface'
 if(!Number.isFinite(length))return 'Choose two points on the map'
 if(length<2)return 'Place the end at least 2 m away'
 const edge=Math.max(width/2,1.1)
 if([a,b].some(t=>t.x<edge||t.z<edge||t.x>map.size-edge||t.z>map.size-edge))return 'Outside the realm'
 for(const vent of vents(map))if(distance2(vent.x,vent.z,a,b)<(vent.core+edge)**2)return 'Avoid the volcanic crater'
 for(const aSite of s.sites||[])if(distance2(aSite.x,aSite.z,a,b)<(aSite.r+edge)**2)return 'Go around the ancient site'
 const walls=[]
 for(const t of s.things){
  if(t.kind!=='b'||!(t.hp>0))continue
  const i=items[t.def],d=distance2(t.x,t.z,a,b)
  if(!isFort(i)){
   const lot=existingPlot(s,t)
   if(lot?crossesLot(lot,road):d<(.84*t.r+.13+width*.35)**2)return 'Go around the building'
  }else if(d<((t.span||5.6)/2+width+2)**2)walls.push(t)
 }
 // A bridge deck is the only permanent crossing, even when winter freezes the water.
 const steps=Math.ceil(length/.35)
 for(let j=0;j<=steps;j++){
  const t=j/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  if(Math.abs(x-map.river(z))<map.half(z)+edge+.1&&!map.bridge(x,z))return 'Cross the river on a bridge'
  for(const g of walls){
   if(clearance(g,{x,z})>width*.33)continue
   if(!isGate(items[g.def])||g.team!==p.id||g.locked||g.site)return 'Route through an open friendly gate'
   if(Math.abs(Math.cos(g.angle)*(x-g.x)-Math.sin(g.angle)*(z-g.z))>1.1)return 'Aim at the centre of the gate'
  }
 }
 for(const v of s.nodes){
  if(v.amount>0&&!v.species&&distance2(v.x,v.z,a,b)<(.71*v.r+width*.2)**2)return 'Clear the resources or go around them'
 }
 // Roads may meet and cross. Avoid charging twice for an existing stretch.
 for(const r of s.roads||[]){
  if(distance2(a.x,a.z,r.a,r.b)<.08&&distance2(b.x,b.z,r.a,r.b)<.08)return 'Road already built here'
 }
 for(const k in cost)if(!(p.stock[k]>=cost[k]))return 'Need '+Math.ceil(cost[k]-(p.stock[k]||0))+' '+k
 return ''
}
export function roadPlan(s,p,type,a,b){
 const spec=Object.hasOwn(roadTypes,type)?roadTypes[type]:null
 a=point(a);b=point(b)
 const length=Math.hypot(a.x-b.x,a.z-b.z),cost={}
 if(Number.isFinite(length))for(const k in spec?.rate)cost[k]=Math.ceil((length-1e-8)*spec.rate[k])
 const road={a,b,type,width:spec?.width||0,length,team:p.id,cost}
 road.issue=blocked(s,p,road)
 return road
}
export function buildRoad(s,p,type,a,b){
 const {issue,cost,...road}=roadPlan(s,p,type,a,b)
 if(issue)return issue
 for(const k in cost)p.stock[k]-=cost[k]
 ;(s.roads??=[]).push(road)
 s.nav=null
}
// Do not trust a stale preview after spending elsewhere or placing a building.
export const placeRoad=(s,p,plan)=>buildRoad(s,p,plan?.type,plan?.a,plan?.b)

// A weak, sparse index keeps each movement step local, even on a 10× field.
// Split long stretches before indexing to avoid allocating a whole diagonal's
// bounding box. Keep derived state out of saves and avoid movement allocations.
const caches=new WeakMap(),bin=12
const key=(x,z)=>Math.floor(x/bin)+Math.floor(z/bin)*4096
function insert(c,road,swirl=0,fade=false){
 const {a,b,width,length}=road,D=b.x-a.x,E=b.z-a.z
 if(!(length>0))return
 const steps=Math.max(swirl?6:1,Math.ceil(length/bin))
 let x=a.x,z=a.z
 for(let j=1;j<=steps;j++){
  const t=j/steps,bend=swirl*(Math.sin(t*Math.PI)+.15*Math.sin(t*2*Math.PI))/length
  const x1=a.x+t*D-bend*E,z1=a.z+t*E+bend*D
  const r=width*.5*(fade?Math.min(1,(1-t+.5/steps)*1.5):1)
  const part={road,x,z,dx:x1-x,dz:z1-z,r2:r*r,inv:1/(squared(x1-x,z1-z)||1),
    minX:Math.min(x,x1)-r,maxX:Math.max(x,x1)+r,minZ:Math.min(z,z1)-r,maxZ:Math.max(z,z1)+r}
  c.parts.push(part)
  for(let ix=Math.floor(part.minX/bin);ix<=part.maxX/bin;ix++)for(let iz=Math.floor(part.minZ/bin);iz<=part.maxZ/bin;iz++){
   const k=ix+iz*4096
   if(!c.grid.has(k))c.grid.set(k,[])
   c.grid.get(k).push(part)
  }
  x=x1;z=z1
 }
}
function index(s){
 let c=caches.get(s)
 const count=s.roads?.length||0
 if(!c||c.map!==s.map||c.roads!==s.roads||c.count>count){
  c={map:s.map,roads:s.roads,grid:new Map(),parts:[],count:0}
  const generated=(x,z,u,v,width,bend=0,fade=false)=>insert(c,{
   a:{x,z},b:{x:u,z:v},width:width*1.35,length:Math.hypot(u-x,v-z),type:'street',team:null
  },bend,fade)
  if(s.map.bases&&s.map.bridges)roadNetwork(s.map,generated,generated)
  caches.set(s,c)
 }
 while(c.count<count)insert(c,s.roads[c.count++])
 return c
}
function inside(x,z,p){
 const dx=x-p.x,dz=z-p.z,t=Math.min(1,Math.max(0,(dx*p.dx+dz*p.dz)*p.inv))
 return squared(dx-p.dx*t,dz-p.dz*t)<=p.r2
}
export function roadAt(s,x,z){
 const parts=index(s).grid.get(key(x,z))
 if(parts)for(let i=parts.length-1;i>=0;i--){
  const part=parts[i]
  if(inside(x,z,part))return part.road
 }
 return null
}
export const roadSpeed=(s,x,z)=>roadAt(s,x,z)?(s.w.winter?1.30:1.20):1
// Prefer roads on detours. Never turn a blocked cell into a route or erase a
// deposit's cost. The continuous speed check above is independent of grid size.
export function markRoads(s,grid){
 const {scale,N,field}=grid
 for(const part of index(s).parts){
  const u=Math.max(0,Math.floor(part.minX*scale)),v=Math.min(N-1,Math.floor(part.maxX*scale))
  const a=Math.max(0,Math.floor(part.minZ*scale)),b=Math.min(N-1,Math.floor(part.maxZ*scale))
  for(let z=a;z<=b;z++){
   const row=field[z+1]
   for(let x=u;x<=v;x++)if(row[x+1]===10&&inside((x+.5)/scale,(z+.5)/scale,part))row[x+1]=8
  }
 }
}
