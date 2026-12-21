import {wallProgress} from './stone-kit.js'
import {items,dist} from './world.js'
import {worksRate} from './realm.js'
import {tradeBonus} from './trades.js'
import {packStats} from './gear-bonus.js'
import {supplyBuild} from './supply.js'

// Independent city and clan sites advance on their own reconstruction clocks.
export function constructionWorker(s,p,u){
 if(!p||p.id<0||p.dead||u?.kind!=='u'||u.team!==p.id||s.index.get(u.id)!==u)return false
 const i=items[u.def]
 return i.civ&&!i.ship&&u.hp>0&&!u.dead&&!u.gone&&!u.hidden&&!u.embarked&&!u.post&&
  !u.wallAt&&!(u.lift>0)&&!u.fall&&!u.up
}
function validSite(s,b){
 return b?.kind==='b'&&b.team>=0&&b.hp>0&&wallProgress(b)>0&&(b.wallWork||b).duration>0&&s.index.get(b.id)===b
}
function crew(s,b,candidates){
 const p=s.players[b.team],hands=[]
 let assigned=0
 for(const u of candidates){
  if(u.task!=='build'||u.target!==b.id||u.stoodDown||!constructionWorker(s,p,u))continue
  assigned++
  // Only walk() can set the work action after checking walls and reach.
  if(u.action!=='work'||u.enemy||b.burn>0||dist(u,b)>b.r+.8)continue
  const speed=tradeBonus(p,u,'build')*(1+packStats(u,s.time).gather)*(items[u.def].title==='Builder'?1.45:1)
  hands.push({u,speed})
 }
 // The best builder leads, regardless of selection order. Each helper adds
 // one third of their own speed. Ties use IDs for stable wall handoffs.
 hands.sort((a,b)=>b.speed-a.speed||a.u.id-b.u.id)
 const sum=hands.reduce((n,h)=>n+h.speed,0)
 const strength=hands.length?(2*hands[0].speed+sum)/3:0
 return {hands,assigned,sum,strength}
}
function rate(s,b,strength){
 const job=b.wallWork||b
 return strength*worksRate(s,s.players[b.team])*(job.supplyRate||1)/job.duration
}
// Read-only. Opening the HUD never claims a supply lot. The estimate assumes
// the same hands keep working, accounting for an expiring Public Works order.
export function constructionRate(s,b){
 if(!validSite(s,b))return null
 const {hands,assigned,strength}=crew(s,b,s.things)
 const perSecond=rate(s,b,strength)
 let seconds=null
 if(perSecond>0){
  seconds=(1-wallProgress(b))/perSecond
  const boost=s.players[b.team].court.works-s.time
  if(boost>0&&seconds>boost)seconds=boost+(seconds-boost)*1.6
 }
 return {builders:hands.length,assigned,rate:perSecond,seconds}
}

// Enrol at contact, settle once after all units have moved or fought. Pending
// work belongs only to this tick and is never persisted as a second payment.
const pending=new WeakMap()
export function joinConstruction(s,b,u){
 if(!validSite(s,b))return
 let sites=pending.get(s)
 if(!sites)pending.set(s,sites=new Map())
 if(!sites.has(b))sites.set(b,new Set())
 sites.get(b).add(u)
}
export function settleConstruction(s,dt,experience,complete,finished){
 const sites=pending.get(s)
 if(!sites?.size)return
 // Resolve simultaneous material requests in foundation order.
 for(const [b,candidates] of [...sites].sort(([a],[b])=>a.id-b.id)){
  if(!validSite(s,b)||s.result)continue
  const p=s.players[b.team],{hands,sum,strength}=crew(s,b,candidates)
  if(!hands.length)continue
  const job=b.wallWork||b
  job.supplyRate??=supplyBuild(s,p,b)
  const work=dt*rate(s,b,strength),left=1-wallProgress(b)
  const done=work+1e-10>=left,delta=done?left:work
  if(b.wallWork)job.progress+=delta
  else{
   b.site+=delta
   b.hp=Math.min(b.max,b.hp+b.max*.85*delta)
  }
  // Credit only the work the foundation accepted, including the final tick.
  if(!p.id)for(const {u,speed} of hands)experience(s,u,15*delta*speed/sum)
  if(done){
   complete(s,p,b)
   for(const {u} of hands)if(u.hp>0&&u.target===b.id)finished(s,u,b)
  }
 }
 sites.clear()
}
