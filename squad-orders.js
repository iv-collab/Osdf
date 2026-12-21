// Group dispatch keeps each unit's ordinary movement and inventory rules.
// A party contains IDs only. Saving in transit preserves claims and targets.
import {items,dist} from './world.js'
import {canPack,bagSize,isGroundDrop,pickupRange,activeCarrier} from './treasure.js'
import {canFight} from './alliance.js'

export const sweepRadius=16
export const available=u=>u?.kind==='u'&&u.hp>0&&u.team===0&&!u.dead&&!u.hidden&&!u.embarked&&!u.fall&&!u.up
export const field=u=>available(u)&&!u.post
export const hand=u=>field(u)&&items[u.def].civ&&canPack(u)&&!['Medic','Priest / Imam / Monk','Market vendor'].includes(items[u.def].title)
const medic=u=>field(u)&&items[u.def].title==='Medic'
const carrier=u=>field(u)&&canPack(u)
const room=u=>bagSize(u)-(u.bag?.length||0)
const wounded=(s,u)=>u?.kind==='u'&&u.team===0&&u.hp>0&&!u.hidden&&!u.embarked&&canPack(u)&&(u.hp<u.max||u.sick>s.time||u.exposure)
const lootable=u=>u&&!u.gone&&(isGroundDrop(u)?u.team===0&&u.spoils?.length:
 u.kind==='corpse'&&(u.loot>0||u.reagents||u.spoils?.length))
const canLift=(u,v)=>v.loot>0||v.reagents||room(u)>0
const jobs={
 move:available, stop:available, hold:field, attack:u=>available(u)&&u.atk>0,
 loot:carrier, gather:hand, assist:hand, healGroup:medic
}
export function readyFor(s,group,kind){
 const crew=group.filter(jobs[kind])
 return kind!=='healGroup'?crew:crew.filter(m=>group.some(u=>u!==m&&wounded(s,u)))
}
export const missingRole={
 move:'Select a mobile unit',stop:'Select a unit',hold:'Select field units',
 attack:'Select a unit with an attack',loot:'Select a worker, soldier or hero with a bag',
 gather:'Select workers or builders',assist:'Select workers or builders',
 healGroup:'Select a medic and at least one wounded companion'
}
const hasJob=(s,u,v,healing)=>healing?u!==v&&wounded(s,v):
 lootable(v)&&canLift(u,v)&&(!isGroundDrop(v)||activeCarrier(s,s.players[0],u))
function release(s,u){
 u.target=0;u.progress=0
 s.paths.delete(u.id)
}
function assign(s,run,task,message){
 const healing=run.job==='treat'
 const ids=run.units.map(id=>s.index.get(id)).filter(u=>field(u)&&u.task===run.job&&u.detail===run.id)
 if(!ids.length)return false
 const sites=run.sites.map(id=>s.index.get(id)).filter(v=>healing?wounded(s,v):lootable(v))
 const claimed=new Set()
 for(const u of ids){
  const v=s.index.get(u.target)
  if(!v||!hasJob(s,u,v,healing)){
   if(u.target)release(s,u)
   continue
  }
  const d=dist(u,v)
  if(d<(u.detailDistance??Infinity)-.6||d<=(healing?5:1.35)){
   u.detailAt=s.time;u.detailDistance=d
  }else if(s.time-u.detailAt>30){
   // A sealed gate must not stall every other volunteer.
   ;(u.skipped??=[]).push(v.id);release(s,u);run.blocked=true;continue
  }
  claimed.add(v.id)
 }
 // Reserve one visitor per target. If a site has more items than a bag
 // can hold, another collector gets the rest on the following pass.
 const waiting=ids.filter(u=>!u.target)
 function assignOne(v){
  let best=-1,min=Infinity
  for(let j=0;j<waiting.length;j++){
   const u=waiting[j]
   if(!hasJob(s,u,v,healing)||u.skipped?.includes(v.id))continue
   const score=dist(u,v)+(!healing&&v.spoils?.length&&room(u)<=0?1e6:0)
   if(score<min){best=j;min=score}
  }
  if(best===-1)return
  const u=waiting.splice(best,1)[0]
  u.target=v.id;u.detailAt=s.time;u.detailDistance=dist(u,v)
  claimed.add(v.id)
 }
 for(const v of sites){
  if(!waiting.length)break
  if(!claimed.has(v.id))assignOne(v)
 }
 if(claimed.size)return true
 for(const u of ids)task(u,'idle')
 if(sites.length&&run.blocked)message(s,'Route blocked · Check gates and paths')
 else if(!healing&&sites.length)message(s,'Bags full · Items remain on the field')
 else message(s,healing?'Treatment complete':'Loot collected · Check unit bags')
 return false
}
export function advanceParties(s,task,message){
 if(!s.parties?.length||s.tick%4)return
 s.parties=s.parties.filter(run=>assign(s,run,task,message))
}
function party(s,crew,sites,healing,task,order,message){
 const run={id:s.partyNumber=(s.partyNumber||0)+1,job:healing?'treat':'sweep',
  units:crew.map(v=>v.id),sites:sites.map(v=>v.id)}
 order(s,crew,null)
 for(const u of crew){task(u,run.job);u.detail=run.id}
 ;(s.parties??=[]).push(run)
 assign(s,run,task,message)
 return {count:crew.length,note:healing?'Treating '+sites.length+(sites.length===1?' companion':' companions'):
  'Searching '+sites.length+(sites.length===1?' site':' sites')+' · '+crew.length+' collecting'}
}
export function issue(s,selection,kind,t,order,task,message){
 const group=[...new Set(selection)].filter(u=>u&&s.index.get(u.id)===u)
 const crew=readyFor(s,group,kind)
 const fail=note=>({count:0,note})
 if(!crew.length)return fail(missingRole[kind])
 if(['move','attack','loot'].includes(kind)&&(!Number.isFinite(t?.x)||!Number.isFinite(t?.z)))return fail('Choose a position on the map')
 if(t?.id&&s.index.get(t.id)!==t)return fail('Target no longer available')
 if(kind==='move')t={x:t.x,z:t.z}
 if(kind==='loot'){
  const sites=s.things.concat(s.drops||[]).filter(v=>lootable(v)&&dist(t,v)<=sweepRadius)
   .sort((a,b)=>dist(t,a)-dist(t,b)||a.id-b.id)
  if(!sites.length)return fail('No loot within '+sweepRadius+' m · Choose another spot')
  const needed=crew.filter(u=>sites.some(v=>hasJob(s,u,v,false)))
  if(!needed.length)return fail('Bags full · Move items into the vault')
  return party(s,needed,sites,false,task,order,message)
 }
 if(kind==='healGroup'){
  const sites=group.filter(v=>wounded(s,v)&&crew.some(u=>u!==v)).sort((a,b)=>a.hp/a.max-b.hp/b.max)
  return party(s,crew,sites,true,task,order,message)
 }
 if(kind==='hold'){
  order(s,crew,null)
  for(const u of crew)task(u,'hold')
  return {count:crew.length,note:crew.length+' holding position'}
 }
 if(kind==='assist'){
  if(t?.kind!=='b'||t.hp<=0||t.team!==0)return fail('Choose a friendly building or construction site')
  if(!(t.site||t.up||t.burn>0||t.hp<t.max))return fail('Already complete and undamaged')
  if(!t.site&&!t.up&&!t.burn&&s.players[0].stock.wood<=0)return fail('Gather wood for repairs')
 }
 if(kind==='gather'&&!(t?.kind==='node'&&t.amount>0))return fail('Choose a resource or animal')
 if(kind==='attack'&&t.id&&(!(t.hp>0)||!canFight(s,crew[0],t)))return fail('Choose an enemy or an open position')
 order(s,crew,kind==='stop'?null:t,kind==='attack')
 return {count:crew.length,note:crew.length+' '+({attack:t?.id?'attacking':'advancing',assist:'assisting',move:'moving',gather:'gathering',stop:'stopped'})[kind]}
}
export function partyTick(s,p,u,v,dt,walk,recoverLoot,message){
 const healing=u.task==='treat'
 if(!v)return
 if(!hasJob(s,u,v,healing)){release(s,u);return}
 if(!healing&&u.lootUntil>s.time){u.action='work';return}
 if(!walk(s,p,u,v,dt,healing?4:pickupRange))return
 u.angle=Math.atan2(v.x-u.x,v.z-u.z)
 u.action='work'
 // The existing medical aura heals and cures illness. This order brings a
 // medic to the patient and follows them, with no second healing pulse.
 if(healing){u.treatUntil=s.time+.65;return}
 const receipt=recoverLoot(s,p,u,v)
 if(receipt){message(s,receipt);u.lootUntil=s.time+.85}
 release(s,u)
}
