import {dist,items,isBuild} from './world.js'
import {build,eligible,fee,lineBuild,missing,order,placeReason} from './sim.js'
import {isFort,obstruction,span} from './walls.js'
import {activeCarrier} from './treasure.js'

// Chosen workers may already be gathering. The normal build order records
// the resource to return to after dousing, repair or construction.
export function repairWorker(s,u){
 return activeCarrier(s,s.players[0],u)&&items[u.def].civ
}
export function repairWorkers(s,target){
 const idle=u=>!u.task||u.task==='idle'
 return s.things.filter(u=>repairWorker(s,u)).sort((a,b)=>
  Number(idle(b))-Number(idle(a))||dist(a,target)-dist(b,target)||a.id-b.id)
}

const wallPart=b=>({x:b.x,z:b.z,span:span(b),angle:b.angle,def:b.def})
const labels={repair:'Repair',rebuild:'Rebuild',finish:'Finish construction',upgrade:'Finish upgrade',douse:'Douse and repair'}
function plan(kind='',cost={},issue=''){
 return {kind,label:labels[kind]||'',cost,issue}
}
export function repairPlan(s,target){
 const p=s.players[0],i=items[target?.def]
 if(!p||p.dead||s.result||p.split)return plan('',{},'The realm cannot issue orders')
 if(!i||!isBuild(i)||target.team!==p.id||s.index.get(target.id)!==target||target.gone){
  return plan('',{},'Choose one of your buildings or its ruins')
 }
 if(target.kind==='ruin'&&target.dead&&target.hp<=0){
  const cost=fee(p,i)
  if(!isFort(i)){
   return plan('rebuild',cost,placeReason(s,p,i,target.x,target.z,target.angle))
  }
  const lack=missing(p,cost)
  const issue=!eligible(p,i)?'Unavailable to this nation':i.req>p.era?'Requires Era '+i.req:
   lack?'Need '+lack:obstruction(s,p,wallPart(target))
  return plan('rebuild',cost,issue)
 }
 if(target.kind!=='b'||target.dead||!(target.hp>0))return plan('',{},'Building no longer available')
 if(target.site||target.wallWork)return plan('finish')
 if(target.up>0)return plan('upgrade')
 // Repairs use wood gradually at the ordinary rate of 36 base HP per
 // wood. A short supply allows partial repairs. Fire crews can always douse.
 const cost=target.hp<target.max?{wood:Math.ceil((target.max-target.hp)/36)}:{}
 if(target.burn>0)return plan('douse',cost)
 if(target.hp<target.max)return plan('repair',cost,p.stock.wood>0?'':'Need wood to repair')
 return plan('',{},'Building already at full health')
}

function rebuild(s,p,old,hands){
 const i=items[old.def]
 let result
 if(isFort(i)){
  const point=wallPart(old)
  result=lineBuild(s,p,i,{parts:[point],a:point,rebuild:old.id},hands)
  if(Array.isArray(result))result=result[0]
 }else result=build(s,p,i,old.x,old.z,old.angle,hands)
 if(typeof result==='string')return result
 // Retire the rubble only after a paid foundation exists. A stale selection
 // can neither respawn it nor bill the player twice, even on an immediate save.
 old.gone=true
 s.index.delete(old.id)
 const at=s.things.indexOf(old)
 if(at!==-1)s.things.splice(at,1)
 if(p.frontGate===old.id)p.frontGate=result.id
 if(old.original)result.original=true
 return result
}
export function repairOrder(s,target,group){
 const {kind,label,issue}=repairPlan(s,target)
 const refuse=note=>({count:0,note,target:null})
 if(issue)return refuse(issue)
 // Do not call either construction path with an empty list: they would
 // silently choose the nearest worker and override an unrelated assignment.
 const hands=[...new Set(group||[])].filter(u=>repairWorker(s,u))
 if(!hands.length)return refuse('Choose at least one available villager')
 if(kind==='rebuild'){
  target=rebuild(s,s.players[0],target,hands)
  if(typeof target==='string')return refuse(target)
 }else{
  const fresh=hands.filter(u=>u.target!==target.id||!['build','upgradeSite'].includes(u.task))
  if(fresh.length)order(s,fresh,target)
 }
 if(target.site||target.wallWork||target.up>0)target.chosenCrew=true
 const count=hands.length
 return {count,target,note:label+' · '+count+(count===1?' villager assigned':' villagers assigned')}
}
