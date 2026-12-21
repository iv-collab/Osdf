// Home guards collect only battlefield remains. Deliberate drops, claimed
// hoards, hidden treasures and trade inventories never enter a patrol's list.
import {dist,items} from './world.js'
import {wallDistance} from './alliance.js'
import {clearance,isFort} from './walls.js'
import {bagSize,canPack,groundBag,pickupRange} from './treasure.js'

const radius=15,quiet=1.5
const fighting=p=>p.alert||p.intruders?.length
const available=v=>v?.kind==='corpse'&&!v.gone&&v.spoils?.length
const room=u=>bagSize(u)-(u.bag?.length||0)
const mobile=u=>canPack(u)&&u.hp>0&&!u.dead&&!u.hidden&&!u.embarked&&!u.post&&!u.rampart&&
 !u.sentry&&!u.up&&!u.fall&&!u.hired&&!items[u.def].civ&&u.atk>0
function nearby(p,v){
 if(p.stronghold)return wallDistance(p,v)<=radius+1e-8
 const x=Math.abs(v.x-p.x)-p.width/2,z=Math.abs(v.z-p.z)-p.depth/2
 if(x<=0&&z<=0)return true
 if(Math.max(x,z)>radius+2)return false
 return p.plots?.some(b=>b.span&&isFort(items[b.def])&&clearance(b,v)<=radius+1e-8)
}
// A long fight or a second trip for overflow can outlast the body's usual
// lifetime. Do not lose the items while a home guard can still reach them.
export function awaitingPatrol(s,v){
 if(!available(v))return false
 const waiting=p=>p.lootWatch&&!p.dead&&!p.ruined&&!p.lootWatch.skipped.includes(v.id)&&nearby(p,v)
 return s.towns?.some(waiting)||s.strongholds?.some(waiting)
}

// The same objects travel corpse -> courier -> keep -> cache. Only IDs
// are used for targets so a save cannot reproduce a pile or its contents.
function moveLoot(from,to,limit=from.spoils.length){
 to.spoils.push(...from.spoils.splice(0,limit))
 if(from.loot){to.loot=(to.loot||0)+from.loot;from.loot=0}
 if(from.reagents){
  const stock=to.reagents??={}
  for(const [k,n] of Object.entries(from.reagents))stock[k]=(stock[k]||0)+n
  delete from.reagents
 }
}
function cache(s,p,at,bag){
 if(!bag){
  bag=groundBag(s,0,at)
  bag.hoard=p.name+' spoils'
 }
 bag.reclaimed=true
 return bag
}
export function defensiveKill(s,v,killer){
 // A fallen courier cannot deliver. Leave the carried treasures on the
 // field even if the last soldier of this faction is about to disappear.
 if(v.lootRun){
  const {cargo}=v.lootRun
  if(cargo)moveLoot(cargo,cache(s,s.players[v.team],v))
  delete v.lootRun
 }
 const p=killer&&s.players[killer.team]
 if(!p||(!p.town&&!p.stronghold)||p.dead||p.ruined||killer.hired||v.team===p.id||!nearby(p,v))return
 p.lootWatch={after:s.time+quiet,skipped:[]}
}

// The home ID survives a change of allegiance during a keep's destruction.
export function releaseDefenderLoot(s,p,keep,bag){
 const stock=p.warChest||{spoils:[]}
 for(const u of s.things)if(u.lootRun?.home===p.id){
  if(u.lootRun.cargo)moveLoot(u.lootRun.cargo,stock)
  delete u.lootRun
  s.paths.delete(u.id)
 }
 delete p.lootWatch
 delete p.warChest
 if(!stock.spoils.length)return
 // Leave an AI conqueror's own epic reward alone. Recovered battlefield
 // possessions remain accessible to the player beside the ruined keep.
 const ground=cache(s,p,bag||keep,bag?.team===0?bag:null)
 moveLoot(stock,ground)
 return ground
}

function route(s,u,id){
 const job=u.lootRun
 job.target=id
 job.x=u.x;job.z=u.z;job.at=s.time;job.until=s.time+120
 s.paths.delete(u.id)
}
function dispatch(s,p,claimed){
 const watch=p.lootWatch
 if(!watch||p.dead||p.ruined)return
 if(fighting(p)){watch.after=s.time+quiet;return}
 if(s.time<watch.after)return
 const crew=[],sites=[]
 let underway=0
 for(const u of s.things){
  if(u.team===p.id&&u.lootRun)underway++
  else if(u.team===p.id&&mobile(u)&&room(u)>0)crew.push(u)
  if(available(u)&&!watch.skipped.includes(u.id)&&nearby(p,u))sites.push(u)
 }
 if(!underway&&!sites.length){delete p.lootWatch;return}
 // Give a city time to recruit replacements after losing its field guards.
 if(!underway&&!crew.length){
  watch.emptySince??=s.time
  if(s.time-watch.emptySince>=30)delete p.lootWatch
  return
 }
 delete watch.emptySince
 // Keep the rest of the garrison on station. A second patrol can take
 // another pile while a full courier is making the trip home.
 while(underway<2&&crew.length){
  let pair,best=Infinity
  for(const v of sites){
   if(claimed.has(v.id))continue
   for(const u of crew){
    const d=dist(u,v)
    if(d<best){best=d;pair={u,v}}
   }
  }
  if(!pair)break
  const {u,v}=pair
  claimed.add(v.id)
  crew.splice(crew.indexOf(u),1)
  u.lootRun={home:p.id}
  route(s,u,v.id)
  underway++
 }
}
export function patrolLoot(s){
 if(s.tick%5)return
 const homes=[...s.towns||[],...s.strongholds||[]].filter(p=>p.lootWatch&&!p.dead&&!p.ruined)
 if(!homes.length)return
 const claimed=new Set()
 for(const u of s.things)if(u.hp>0){
  if(u.lootRun?.target)claimed.add(u.lootRun.target)
  if(u.task==='loot'||u.task==='bury'||u.task==='sweep')claimed.add(u.target)
 }
 for(const p of homes)dispatch(s,p,claimed)
}

export function defenderTrip(s,p,u,dt,walk){
 const job=u.lootRun,watch=p.lootWatch
 if(!watch||job.home!==p.id||p.ruined||!mobile(u))return false
 if(fighting(p)||s.time<watch.after){
  // Combat always wins. Release outbound claims, retaining a loaded pack.
  if(!job.cargo)delete u.lootRun
  else job.paused=true
  return false
 }
 if(job.paused){delete job.paused;route(s,u,0)}
 const v=job.target?s.index.get(job.target):s.index.get(p.keepId)
 if(job.target&&(!available(v)||room(u)<=0)){
  route(s,u,0)
  return true
 }
 if(!v)return false
 if(u.lootUntil>s.time){u.action='work';return true}
 if(Math.hypot(u.x-job.x,u.z-job.z)>=1.5){job.x=u.x;job.z=u.z;job.at=s.time}
 // A disconnected riverbank or a newly sealed wall must not monopolize
 // the garrison. The ordinary pathfinder handles gates and detours.
 if(s.time-job.at>12||s.time>job.until){
  if(job.target){watch.skipped.push(job.target);route(s,u,0)}
  else{
   if(job.cargo)moveLoot(job.cargo,cache(s,p,u))
   delete u.lootRun
   s.paths.delete(u.id)
  }
  return true
 }
 u.enemy=0
 const reach=job.target?pickupRange:p.stronghold?dist(u,v)-wallDistance(p,u)+1.4:v.r+1.4
 if(!walk(s,p,u,v,dt,reach)||dist(u,v)>reach+1e-8)return true
 if(job.target){
  job.cargo={spoils:[]}
  moveLoot(v,job.cargo,room(u))
  u.angle=Math.atan2(v.x-u.x,v.z-u.z)
  u.action='work';u.lootUntil=s.time+.85
  u.collected=job.cargo.spoils.length;u.pickupUntil=s.time+1.25
  route(s,u,0)
 }else{
  if(job.cargo)moveLoot(job.cargo,p.warChest??={spoils:[]})
  delete u.lootRun
 }
 return true
}
