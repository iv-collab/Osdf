import {items,B,dist} from './world.js'
import {footprint} from './scale.js'
import {homePlots} from './fjord.js'
import {crater} from './caldera.js'

// Independent Viking towns count people and vessels, not the weighted
// recruitment slots used by a playable realm. Embarked crews live only
// in the ship's cargo array, not in s.things.
export const CLAN_CAP=100

export function clanPopulation(s,p){
 if(!p||p.dead)return 0
 let count=0
 for(const u of s.things){
  if(u.team!==p.id||u.kind!=='u'||!(u.hp>0)||u.dead||u.gone)continue
  count++
  if(Array.isArray(u.cargo))for(const v of u.cargo)if(v.hp>0&&!v.dead&&!v.gone&&v.team===p.id)count++
 }
 return count
}

// Pull locally trained warriors into the next landing. Retain the actual
// IDs, health and veteran bonuses. An unfilled role can be raised abroad
// only while a slot is open. Leave anyone already fighting in place.
export function clanLevy(s,p,roles,berths=0){
 p.pop=clanPopulation(s,p)
 let room=CLAN_CAP-p.pop-berths
 if(berths&&room<0)return []
 const reserve=s.things.filter(u=>u.team===p.id&&u.kind==='u'&&u.hp>0&&u.resident&&!u.clanPatrol&&
  u.viking&&u.atk&&!items[u.def].civ&&!items[u.def].ship&&!items[u.def].siege&&!u.enemy&&!u.wave&&!u.windTarget&&!u.post&&!u.fall&&!u.up)
 const plan=[]
 for(const key of roles){
  let j=reserve.findIndex(u=>u.viking===key)
  if(j<0&&room<=0)j=reserve.length-1
  if(j>=0)plan.push({person:reserve.splice(j,1)[0]})
  else if(room>0){room--;plan.push({key})}
 }
 return plan
}
export function deployRaider(s,p,slot,q,spawn,spawnViking){
 if(!slot.person){
  const u=spawnViking(s,p,slot.key,q.x,q.z,spawn)
  p.pop++
  return u
 }
 const u=slot.person
 delete u.resident
 s.paths?.delete(u.id)
 Object.assign(u,{x:q.x,z:q.z,oldX:q.x,oldZ:q.z,task:'idle',action:'idle',target:0,enemy:0,path:null,goal:null})
 return u
}

// Keep the original map height pads and ID list of starting towers intact.
// Construction shares the ordinary building footprints and road corridors.
// Small local obstacle sets keep the bounded search cheap on very large maps.
export function clanLot(s,p,anchor,kind,item){
 const m=s.map,hall=kind==='hall',gate=kind==='gate',wall=kind==='wall'||gate
 const district=kind==='district',dock=kind==='dock'
 // Fit workshops and shrines to village plots like those in free towns.
 // Ship berths, Longhouses and walls keep their original footprints.
 const home=homePlots[kind]
 const scale=home?home.scale:district?(m.mapScale===1?.64:.74):1
 const radius=wall?3.04:footprint(item||(hall?B[52]:B[49]))*scale
 const max=home?16:dock?Math.max(46,m.size*.24):district?m.mapScale===1?31:72:hall?35:17
 const buffer=max+radius+11
 const nearby=v=>Math.abs(v.x-anchor.x)<buffer&&Math.abs(v.z-anchor.z)<buffer
 const obstacles=s.things.filter(v=>v.hp>0&&nearby(v))
 const lot=p.norse?.gateLot
 if(lot&&!gate){
  if(s.index.get(lot.wall)?.hp>0)obstacles.push({...lot,team:p.id})
  else delete p.norse.gateLot
 }
 const resources=s.nodes.filter(v=>v.amount>0&&nearby(v))
 const reserved=new Set()
 for(const u of s.things)if(u.hp>0&&u.kind==='u'){reserved.add(u.harvest);reserved.add(u.target)}
 for(const v of s.wild)if(v.amount>0&&nearby(v))resources.push(v)
 const axis=Math.atan2(m.size/2-anchor.x,m.size/2-anchor.z)
 const bank=Math.sign(anchor.x-m.river(anchor.z))||1
 const roads=m.routes.filter(([a,b])=>Math.min(a.x,b.x)<anchor.x+buffer&&Math.max(a.x,b.x)>anchor.x-buffer&&
  Math.min(a.z,b.z)<anchor.z+buffer&&Math.max(a.z,b.z)>anchor.z-buffer)
 for(const r of s.roads||[])roads.push([r.a,r.b,r.width/2])
 let best
 // Save the inner ring for Longhouses and palisades on large maps.
 const start=home?10:gate?max:dock?0:district?m.mapScale===1?15:20:hall?13:wall?10:9
 for(let d=start;d<=max;d+=2){
  const steps=dock||gate?2:district?54:36
  for(let i=0;i<steps;i++){
   // Face walls and sentries toward the interior. Place annexes on either flank.
   const a=gate?anchor.angle:axis+(home?home.bearing:hall?1.52:wall?.51:.26)+(i%2?1:-1)*Math.ceil(i/2)*Math.PI*2/steps
   // Leave the central approach passable for newly mustered warriors.
   if(home&&Math.cos(a-axis)>.91)continue
   const end=(i?1:-1)*5.6
   const z=anchor.z+(gate?-end*Math.sin(a):dock?(i?d:-d):Math.cos(a)*d)
   const x=dock?m.river(z)+bank*(m.half(z)+1.55):anchor.x+(gate?end*Math.cos(a):Math.sin(a)*d)
   const q={x,z,scale,angle:dock?-bank*Math.PI/2:hall||district||home?a+Math.PI:a}
   if(Math.min(x,z,m.size-x,m.size-z)<radius+1||crater(m,x,z,radius+2)||m.bases.some(v=>dist(v,q)<31))continue
   if(dock){
    if(dist(q,anchor)>max||m.wet(x,z)||m.bridges.some(v=>Math.abs(v-z)<radius+3))continue
    q.berth={x:m.river(z)+bank*Math.min(2,m.half(z)-2.5),z}
    if(!m.wet(q.berth.x,z)||obstacles.some(v=>dist(v,q.berth)<v.r+2))continue
   }else if(bank*(x-m.river(z))<m.half(z)+radius+1||m.dry?.(x,z,radius+.8)===false)continue
   if(wall){
    const dx=Math.cos(a)*2.8,dz=-Math.sin(a)*2.8
    if(Math.min(x,m.size-x)<Math.abs(dx)+2.4||Math.min(z,m.size-z)<Math.abs(dz)+2.4)continue
    const y=m.land(x,z)
    if(Math.abs(y-m.land(x-dx,z-dz))>.98||Math.abs(y-m.land(x+dx,z+dz))>.98)continue
   }
   if(s.towns.some(t=>!t.dead&&Math.abs(t.x-x)<t.width/2+radius+2&&Math.abs(t.z-z)<t.depth/2+radius+2))continue
   if(s.sites?.some(v=>dist(q,v)<radius+v.r+.8)||s.drops?.some(v=>dist(q,v)<radius+.8))continue
   if(obstacles.some(v=>!(gate&&v===anchor)&&dist(v,q)<radius+(v.span?v.span*.5+.3:v.r)+(v.kind==='u'?.26:v.team===p.id?1.26:3)))continue
   if(resources.some(v=>dist(v,q)<radius+v.r+.3&&(v.type!=='wood'||reserved.has(v.id))))continue
   if(roads.some(([a,b,width])=>{
    const dx=b.x-a.x,dz=b.z-a.z
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)))
    return (x-a.x-dx*t)**2+(z-a.z-dz*t)**2<(radius+width+.75)**2
   }))continue
   // As with ordinary construction, fell unclaimed trees only. Prefer
   // open lots and never remove a working woodcutter's assigned tree.
   const clear=resources.filter(v=>v.type==='wood'&&dist(v,q)<radius+v.r+.3)
   if(!clear.length)return {...q,clear}
   if(!best||clear.length<best.clear.length)best={...q,clear}
  }
 }
 return best
}

// Build and replace outlying Longhouses, then defend the new districts.
// Short, open timber flanks leave lanes for workers and siege parties.
// A single palisade doubles the navigation grid resolution on both axes,
// so previously unwalled large worlds use additional watchtowers instead.
export function clanBuild(s,p,g,spawn,hallCost){
 const n=p.norse
 if(g.workers.length<6||n.buildAt>s.time)return
 const halls=g.halls,guards=g.own.filter(u=>u.kind==='b'&&u.viking==='tower')
 const walls=g.own.filter(u=>u.kind==='b'&&u.def===B[43].id)
 const timber=s.map.mapScale<=2||s.things.some(v=>v.kind==='b'&&v.hp>0&&v.span)
 const wantHalls=Math.min(4,1+Math.floor((g.workers.length+2)/10))
 const wantTowers=Math.min(timber?5:7,2+Math.floor(p.pop/(timber?25:17)))
 const wantWalls=timber?Math.min(6,Math.floor(p.pop/12)):0
 if(halls.length>=wantHalls&&guards.length>=wantTowers&&walls.length>=wantWalls)return
 n.buildAt=s.time+12
 let blocked=false
 for(const kind of ['hall','tower','wall']){
  const hall=kind==='hall',tower=kind==='tower'
  if(hall?halls.length>=wantHalls:tower?guards.length>=wantTowers:walls.length>=wantWalls)continue
  const i=hall?B[52]:tower?B[49]:B[43],cost=hall?hallCost:i.fee
  if(!Object.entries(cost).every(([k,n])=>p.stock[k]>=n))continue
  blocked=true
  const coverage=tower?guards:walls
  const nearest=h=>coverage.reduce((best,v)=>Math.min(best,dist(h,v)),Infinity)
  const anchors=hall?[g.capital]:halls.slice().sort((a,b)=>nearest(b)-nearest(a))
  for(const anchor of anchors){
   const q=clanLot(s,p,anchor,kind,i)
   if(!q)continue
   for(const k in cost)p.stock[k]-=cost[k]
   for(const v of q.clear)v.amount=0
   const b=spawn(s,p,i,q.x,q.z)
   b.angle=q.angle
   if(hall)Object.assign(b,{viking:'hall',nickname:p.banner+' District Longhouse'})
   else if(tower)Object.assign(b,{viking:'tower',nickname:p.banner+' Watch',hp:1250,max:1250,range:14,atk:15})
   else Object.assign(b,{viking:'palisade',palisade:true,span:5.6,nickname:p.banner+' Palisade'})
   if(kind==='wall'&&!n.gateLot&&!g.own.some(v=>v.clanSite==='gate')){
    const next=clanLot(s,p,b,'gate',B[56])
    if(next)n.gateLot={x:next.x,z:next.z,r:3.04,wall:b.id}
   }
   n.buildAt=s.time+Math.max(32,i.seconds)
   s.nav=null
   return b
  }
 }
 // Cramped islands may not have room. Check again after a logging or
 // rebuilding cycle rather than running the site search every few ticks.
 if(blocked)n.buildAt=s.time+55
}
