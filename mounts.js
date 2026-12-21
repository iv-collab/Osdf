import {items,B,roster,elites,dist} from './world.js'
import {walk,contactBlocker} from './nav.js'
import {eruption,exposed,crater} from './caldera.js'

// A mounted warrior retains its own orders and identity. The horse alternates
// between an independent world entity and one rider's mount, never both.
export const HORSE_HP=100,HORSE_COST=60
export const attackPower=u=>u.atk*(u.riding?1.10:1)
export const cavalry=u=>u.riding??items[u.def]?.horse
export const nativeHorse=i=>!!(i.horse||i.i==='horse')&&!/camel|elephant/i.test(i.title+' '+i.role)
export const canRide=i=>!!i&&!i.civ&&!i.ship&&!i.siege&&parseFloat(i.m?.Attack)>0&&
 !/camel|elephant|musician/i.test(i.title+' '+i.role)&&
 /(^|-)inf$|spear|archer|hero|scout|militia|mercenary|cav$/.test(i.role)
const models=new Map()
export function rideModel(i,u){
 if(u.riding==null||!i)return i
 const key=2*i.id+Number(u.riding)
 if(!models.has(key))models.set(key,{...i,horse:u.riding,rideOverride:u.riding})
 return models.get(key)
}
function stance(s,u,on){
 const i=items[u.def],speed=parseFloat(i.m.Speed)||1.3
 u.riding=on
 u.r=on?.68:.46
 u.spd=on?Math.max(3.92,speed*2.45):Math.min(speed,nativeHorse(i)?1.46:Infinity)*2
 s.paths.delete(u.id)
 u.path=null
}
export function initRide(s,u){
 const i=items[u.def]
 if(u.kind!=='u'||!canRide(i))return
 if(u.riding==null){
  u.riding=nativeHorse(i)
  u.horseHp=u.riding?HORSE_HP:0
 }
 stance(s,u,!!(u.riding&&u.horseHp>0))
}
export const PICKUP_RADIUS=5,STABLE_RADIUS=8
const reachable=(s,u,v,r)=>dist(u,v)<=r&&!contactBlocker(s,u,v)
export function nearbyStable(s,u){
 return s.things.find(v=>v.team===u.team&&v.def===B[28].id&&v.hp>0&&v.kind==='b'&&!v.site&&!v.up&&reachable(s,u,v,STABLE_RADIUS))
}
function candidates(s,u){
 return (s.horses||[]).filter(h=>h.hp>0&&reachable(s,u,h,PICKUP_RADIUS)).sort((a,b)=>dist(a,u)-dist(b,u)||a.id-b.id)
}
export const nearbyHorse=(s,u)=>candidates(s,u)[0]
function selection(s,p,units,on){
 const available=[...new Set(units)].filter(u=>u?.kind==='u'&&u.hp>0&&u.team===p.id&&s.index.get(u.id)===u&&canRide(items[u.def])&&!!u.riding!==on)
 const group=available.filter(u=>!u.post&&!u.fall&&!u.wallAt&&!u.up&&!(u.lift>0))
 return {group,reason:!available.length?(on?'Select warriors on foot':'Select mounted warriors'):!group.length?'Stand down from the wall or finish upgrading first':''}
}
// The preview uses the same assignment as the action. Find an augmenting
// path if a rider needs the only horse another warrior could share.
export function planRide(s,p,units,specific){
 const {group,reason}=selection(s,p,units,true)
 const result={count:0,cost:0,paid:0,free:0,reason,orders:[]}
 if(reason)return result
 const reserve=[],walkers=[]
 for(const u of group){
  if(u.horseHp>0&&!specific)reserve.push({u})
  else{
   const horses=candidates(s,u).filter(h=>!specific||h===specific)
   walkers.push({u,horses,stable:!specific&&nearbyStable(s,u)})
  }
 }
 walkers.sort((a,b)=>Number(!!a.stable)-Number(!!b.stable)||a.horses.length-b.horses.length||
  (a.horses.length?dist(a.u,a.horses[0])-dist(b.u,b.horses[0]):0)||a.u.id-b.u.id)
 const matches=new Map()
 function assign(rider,seen){
  for(const h of rider.horses){
   if(seen.has(h))continue
   seen.add(h)
   const prior=matches.get(h)
   if(!prior||assign(prior,seen)){matches.set(h,rider);return true}
  }
  return false
 }
 for(const v of walkers)assign(v,new Set())
 const received=new Set(matches.values())
 const supplied=walkers.filter(v=>!received.has(v)&&v.stable)
 const paid=supplied.length,cost=paid*HORSE_COST
 const orders=[...reserve,...Array.from(matches,([horse,v])=>({u:v.u,horse})),...supplied.map(v=>({u:v.u,buy:true}))]
 const issue=!orders.length?(specific?'Move a warrior within 5 m of this horse':'Move within 5 m of a horse or 8 m of a complete Stable'):
  cost>p.stock.food?'Need '+cost+' food to mount this group':''
 return {count:orders.length,free:orders.length-paid,paid,cost,orders,reason:issue}
}
function random(h){
 h.seed=(Math.imul(h.seed,1664525)+1013904223)>>>0
 return h.seed/4294967296
}
function dropSpot(s,u){
 const a=u.angle||0,m=s.map
 for(let k=0;k<16;k++){
  const t=a+Math.PI*.5+k*2.39996323,r=1.48+k*.054
  const x=u.x+r*Math.sin(t),z=u.z+r*Math.cos(t),q={x,z}
  if(x<1||z<1||x>m.size-1||z>m.size-1||m.wet(x,z)||crater(m,x,z,1))continue
  if(s.horses.some(h=>dist(h,q)<1.32))continue
  if(s.things.some(v=>v!==u&&v.hp>0&&dist(v,q)<(v.kind==='b'?Math.max(v.r,v.span*.5||0)+.7:v.r+.55)))continue
  if(!contactBlocker(s,u,q))return q
 }
 // A packed formation may leave no clearance. Start where the mount was.
 return {x:u.x,z:u.z}
}
export function releaseHorse(s,u){
 if(u.kind!=='u'||!(u.horseHp>0))return
 s.horses??=[]
 const id=u.horseId||++s.id,{x,z}=dropSpot(s,u)
 const h={id,kind:'horse',def:elites[2].id,team:u.team,x,z,oldX:x,oldZ:z,angle:u.angle||0,
  r:.68,hp:u.horseHp,max:HORSE_HP,spd:2.35,task:'idle',action:'idle',
  seed:(s.cfg.seed^Math.imul(id,0x9e3779b1)^s.tick)>>>0}
 h.next=s.time+6+random(h)*6
 s.horses.push(h)
 u.horseHp=0;delete u.horseId
 stance(s,u,false)
 return h
}
// Convert pre-herd saves exactly once. Aveline keeps her initial reserved
// horse until she first mounts it, including on an old opening save.
export function attachHorses(s){
 s.horses??=[]
 for(const u of s.things)if(u.kind==='u'&&u.hp>0&&!u.riding&&u.horseHp>0&&u.def!==roster[0].id)releaseHorse(s,u)
}
export function changeRide(s,p,units,on,specific){
 if(!on){
  const {group,reason}=selection(s,p,units,false)
  if(reason)return reason
  for(const u of group)releaseHorse(s,u)
  return 'On foot · '+group.length+(group.length===1?' loose horse':' loose horses')
 }
 const plan=planRide(s,p,units,specific)
 if(plan.reason)return plan.reason
 p.stock.food-=plan.cost
 for(const {u,horse,buy} of plan.orders){
  if(horse){
   if(u.horseHp>0)releaseHorse(s,u)
   s.horses.splice(s.horses.indexOf(horse),1)
   s.paths.delete(horse.id)
   u.horseHp=horse.hp;u.horseId=horse.id
  }else if(buy)u.horseHp=HORSE_HP
  stance(s,u,true)
 }
 return 'Mounted · '+plan.count+(plan.count===1?' warrior':' warriors')+' · +10% attack'+(plan.cost?' · −'+plan.cost+' food':'')
}
function roam(s,h){
 const m=s.map
 for(let k=0;k<30;k++){
  const a=random(h)*Math.PI*2,r=k<20?30+15*random(h):5+11*random(h)
  const x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r,q={x,z}
  if(x<1||x>m.size-1||z<1||z>m.size-1||m.wet(x,z)||crater(m,x,z,2))continue
  // Avoid a long detour to a bridge for a short grazing trip.
  if((x-m.river(z))*(h.x-m.river(h.z))<0)continue
  if(s.things.some(v=>v.kind==='b'&&v.hp>0&&dist(q,v)<v.r+1))continue
  h.goal=q;h.task='walk';h.spd=1.85+1.15*random(h);h.until=s.time+40
  return
 }
 h.next=s.time+4
}
export function horseTick(s,dt){
 if(!s.horses?.length)return
 const lava=s.map.volcano&&eruption(s).active
 for(let j=s.horses.length-1;j>=0;j--){
  const h=s.horses[j]
  h.oldX=h.x;h.oldZ=h.z;h.action='idle'
  if(lava&&exposed(s.map,h))h.hp-=dt*HORSE_HP*.16
  if(h.hp<=0){s.paths.delete(h.id);s.horses.splice(j,1);continue}
  if(!h.goal&&s.time>=h.next)roam(s,h)
  if(h.goal&&(s.time>h.until||walk(s,s.players[h.team]||{},h,h.goal,dt,.4))){
   h.goal=null;h.next=s.time+4+random(h)*10;h.task='idle';s.paths.delete(h.id)
  }
 }
}
export function absorbHit(s,u,damage){
 if(!u.riding){u.hp-=damage;return false}
 // A killing blow to the horse unseats its rider. The following blow hits
 // the warrior, whose health, rank, gear and current orders are unchanged.
 u.horseHp=Math.max(0,u.horseHp-damage)
 if(u.horseHp>0)return false
 delete u.horseId
 stance(s,u,false)
 u.unhorsedAt=s.time
 return true
}
