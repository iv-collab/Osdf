import {items,B,by,cityTroops,dist} from './world.js'
import {isFort,isGate,isWall,clearance,foot} from './walls.js'
import {clearSalvage} from './sanctums.js'

// Keep a compact plan even after the simulation clears old ruins. Never
// copy HP, production queues, prisoners, targets, fire or other live state.
const shape=['def','x','z','angle','r','span','original','townScale','plot','crop','vineyard','cityMedic']
const links=['frontGate','innerGate','marketId','infirmaryId']
// Only newly raised defences get the free city's masonry bonus. Existing
// walls already have their own maximum and damage stored in the save.
export function reinforceCityWall(b){
 if(isWall(b)){
  b.max*=2
  b.hp*=2
 }
 return b
}
export function prepCity(s,t){
 if(t.dead||t.plots)return
 const local=s.things.filter(v=>v.team===t.id&&!v.hired)
 const sentries=new Set()
 for(const u of local)if(u.sentry&&u.post){
  u.sentryHome??=u.post
  sentries.add(u.sentryHome)
 }
 t.plots=[]
 for(const b of local){
  if(b.id===t.keepId||b.kind!=='b'&&b.kind!=='ruin')continue
  const q={id:b.id}
  for(const k of shape)if(b[k]!=null)q[k]=b[k]
  if(sentries.has(b.id))q.sentry=true
  const link=links.find(k=>t[k]===b.id)
  if(link)q.gateKey=link
  t.plots.push(q)
 }
 // Within each crew, gates and markets have priority. Existing work is
 // always resumed first, even across a siege or a saved game.
 t.plots.sort((a,b)=>Number(!!b.gateKey)-Number(!!a.gateKey))
}

export const cityCatapult=t=>by('machines',t.era>=3?'Mangonel':'Onager')
export const quiet=(s,t)=>!t.alert&&(t.lastCombat==null||s.time>=t.lastCombat+3)

// The borough already owns a paid recruitment queue and a population cap.
// Route vacancies through it, transferring a spare archer before hiring one.
export function garrisonVacancy(t,guards){
 if(!guards.some(u=>items[u.def].siege&&u.range>4))return {unit:cityCatapult(t)}
 for(const q of t.plots||[]){
  if(!q.sentry||guards.some(u=>u.sentryHome===q.id))continue
  const spare=guards.find(u=>!u.sentryHome&&!u.post&&!u.fall&&u.range>4&&foot(u))
  if(!spare)return {unit:cityTroops[1],home:q.id}
  spare.sentry=true;spare.sentryHome=q.id
 }
}

function pay(t,fee,part=1){
 for(const k in fee)if(!(t.stock[k]>=fee[k]*part))return false
 for(const k in fee)t.stock[k]-=fee[k]*part
 return true
}

// No construction over a foreign outpost, detachment or friendly patrol.
// Adjacent segments share endpoints by design and were checked at founding.
function occupied(s,t,q){
 const fort=isFort(items[q.def])
 for(const u of s.things){
  if(!(u.hp>0)||u.embarked||u.hidden||u.post&&u.phase==='watch')continue
  if(u.kind==='b'&&u.team===t.id)continue
  if(u.kind==='u'&&u.team===t.id&&isGate(items[q.def]))continue
  if(Math.abs(q.x-u.x)>12||Math.abs(q.z-u.z)>12)continue
  const gap=fort?clearance(q,u):dist(q,u)-q.r*.84
  if(gap<(isWall(u)?u.span/2||2.8:u.r))return true
 }
 return false
}

function foundation(s,t,q,spawn){
 const i=items[q.def],old=s.index.get(q.id)
 if(occupied(s,t,q)||!pay(t,i.fee))return false
 if(old?.kind==='ruin')old.gone=true
 clearSalvage(s,q.x,q.z,q.r)
 const b=reinforceCityWall(spawn(s,t,i,q.x,q.z))
 for(const k of shape)if(q[k]!=null)b[k]=q[k]
 Object.assign(b,{town:true,timber:t.wood,site:.01,hp:b.max*.15,duration:Math.max(5,i.seconds)})
 if(q.gateKey)t[q.gateKey]=b.id
 if(q.sentry)for(const u of s.things){
  if(u.team===t.id&&u.kind==='u'&&u.sentryHome===q.id)u.sentryHome=b.id
 }
 q.id=b.id
 // Unfinished walls are passable. Other structures block from foundation.
 if(!isFort(i))s.nav=null
 return true
}
function work(s,t,q,b,dt){
 if(b.burn>0||b.hurt>s.time)return
 if(b.site){
  const step=Math.min(1-b.site,dt/b.duration)
  const fort=isFort(items[b.def])
  if(fort&&b.site+step>=1&&occupied(s,t,q))return
  b.site+=step
  b.hp=Math.min(b.max,b.hp+b.max*.85*step)
  if(b.site>=1){
   b.site=0;b.hp=b.max
   if(fort)s.nav=null
  }
 }else{
  // Repair costs half the original materials per full bar of damage.
  const step=Math.min(b.max-b.hp,b.max*dt/(b.townKeep?24:12))
  if(step>0&&pay(t,items[b.def].fee,step*.5/b.max))b.hp=Math.min(b.max,b.hp+step)
 }
}
export function rebuildCity(s,t,spawn,dt=1){
 const keep=s.index.get(t.keepId)
 if(t.dead||!(keep?.hp>0)||!quiet(s,t)||!spawn)return
 if(keep.hp<keep.max)work(s,t,null,keep,dt)
 // One masonry crew and one district crew. Scan only this city's plots,
 // looking for blockers in the wider world only when actually building.
 for(const fort of [true,false]){
  let damaged,missing,active
  for(const q of t.plots||[]){
   if(isFort(items[q.def])!==fort)continue
   const b=s.index.get(q.id)
   if(!(b?.hp>0)){
    if(!missing)missing=[]
    missing.push(q)
   }else if(b.site){
    active=q;break
   }else if(!damaged&&b.hp<b.max&&!(b.burn>0))damaged=q
  }
  if(active)work(s,t,active,s.index.get(active.id),dt)
  else if(!missing?.some(q=>foundation(s,t,q,spawn))&&damaged)work(s,t,damaged,s.index.get(damaged.id),dt)
 }
}
