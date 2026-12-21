import {loyalty,wallDistance,hostile} from './alliance.js'
export {loyalty,wallDistance}
import {dist,items,clamp} from './world.js'
import {YEAR} from './caldera.js'

const PRICE=1000
function resetRelations(s,castle){
 // New allegiances invalidate both siege routing and the keep's old targets.
 s.nav=null
 s.paths?.clear()
 // Keep third-party sieges running. Only the new patron and its allies
 // should have their previous orders or pending damage cancelled.
 if(castle.patron==null)return
 const friendly=team=>!hostile(s,castle.id,team)
 for(const u of s.things){
  const home=u.team===castle.id
  if(!home&&!friendly(u.team))continue
  const stop=id=>{
   const team=id&&s.index.get(id)?.team
   return id&&(home?friendly(team):team===castle.id)
  }
  if(stop(u.enemy))u.enemy=0
  if(stop(u.mark))u.mark=0
  if(stop(u.windTarget)){u.windTarget=0;u.releaseAt=0;u.recoverUntil=0}
  if(u.task==='attack'&&stop(u.target)){
   u.task=u.rampart?'hold':'idle';u.action='idle';u.target=0;u.goal=null
  }
  if(home?friendly(u.aimBurnTeam):u.aimBurnTeam===castle.id)u.aimBurnUntil=0
 }
 const keep=s.index.get(castle.keepId)
 if(keep?.credited&&friendly(keep.credited.team)){
  keep.burn=keep.burnUntil=0
  delete keep.credited;delete keep.creditedUntil
 }
 for(const shot of s.fx)if(shot.pending&&(
  shot.team===castle.id&&friendly(shot.victimTeam)||shot.victimTeam===castle.id&&friendly(shot.team)
 ))shot.pending=false
}

export function pledge(s,player,castle){
 const fail=note=>({ok:false,note})
 if(!castle?.stronghold||s.players[castle.id]!==castle||castle.dead||!(s.index.get(castle.keepId)?.hp>0))return fail('The stronghold has fallen')
 if(s.result||!player||player.id<0||s.players[player.id]!==player||player.dead)return fail('Choose an active realm')
 if(player.era<5)return fail('Finish Era IV to secure loyalty')
 if(loyalty(s,castle))return fail('This stronghold has already pledged its loyalty')
 if(!(player.stock.gold>=PRICE))return fail('Requires 1,000 treasury gold')
 player.stock.gold-=PRICE
 castle.patron=player.id
 castle.until=s.time+YEAR
 resetRelations(s,castle)
 return {ok:true,note:castle.name+' · Loyalty secured for one year'}
}

// One medic belongs to the keep, never to individual guards. Save the
// current patient and next due tick so loading cannot grant a free point.
function attend(s,p){
 const wounded=u=>u?.team===p.id&&u.kind==='u'&&!u.dead&&!u.gone&&u.hp>0&&u.hp<u.max
 let patient=s.index.get(p.patient)
 if(!wounded(patient)){
  patient=null
  for(const id of p.garrison){
   const u=s.index.get(id)
   if(wounded(u)&&(!patient||u.hp/u.max<patient.hp/patient.max))patient=u
  }
  if(!patient){
   if(p.patient){delete p.patient;delete p.treatAt}
   return
  }
  p.patient=patient.id
  p.treatAt=s.tick+9
 }
 if(s.tick<p.treatAt)return
 patient.hp=Math.min(patient.max,patient.hp+1)
 patient.treatedUntil=s.time+1
 if(patient.hp===patient.max){delete p.patient;delete p.treatAt}
 else p.treatAt=s.tick+10
}

export function watchStrongholds(s,canFight,message){
 for(const p of s.strongholds||[]){
  if(p.dead)continue
  if(p.patron!=null&&!loyalty(s,p)){
   if(p.patron===0)message(s,p.name+' · Loyalty expired. Stay 10 m from the walls.')
   delete p.patron;delete p.until
   resetRelations(s,p)
  }
  // Surviving troops defend the same perimeter after the ruin itself fades.
  const keep=p.ruined?{team:p.id}:s.index.get(p.keepId)
  if(!p.ruined){
   if(!(keep?.hp>0))continue
   attend(s,p)
  }
  // One short list per castle, shared by every soldier on the walls.
  const targets=[]
  for(const v of s.things){
   if(v.kind!=='u'||v.hp<=0||Math.abs(v.x-p.x)>15.4+1e-8||Math.abs(v.z-p.z)>15.4+1e-8)continue
   if(canFight(s,keep,v))targets.push(v)
  }
  targets.sort((a,b)=>wallDistance(p,a)-wallDistance(p,b)||a.id-b.id)
  p.intruders=targets.map(v=>v.id)
 }
}

function batteries(s,p,u,targets,launch){
 const first=targets[0]
 if(!first)return
 u.action='attack'
 // The bolt thrower favours engines. Simultaneous wall slits cover the
 // other approaches. Defences use normal in-flight combat and armour.
 if(!(u.boltAt+3.4>s.time)){
  const mark=targets.find(v=>items[v.def].siege)||first
  launch(s,u,mark,items[mark.def].siege?96:48,{ballista:true,spear:true,x:p.x,z:p.z+4,y:5.35})
  u.boltYaw=Math.atan2(mark.x-p.x,mark.z-p.z-4)
  u.boltAt=s.time
 }
 if(!(u.arrowsAt+1.6>s.time)){
  for(const v of targets.slice(0,3)){
   const dx=v.x-p.x,dz=v.z-p.z,k=5.1/Math.max(.001,Math.abs(dx),Math.abs(dz))
   launch(s,u,v,13,{family:'bow',x:p.x+dx*k,z:p.z+dz*k,y:3.72})
  }
  u.arrowsAt=s.time
 }
 if(wallDistance(p,first)<=2.8&&!(u.oilAt+5>s.time)){
  for(const v of targets){
   if(wallDistance(p,v)>2.8)break
   launch(s,u,v,24,{oil:true,flaming:true,fire:4,slow:2,x:p.x+clamp(v.x-p.x,-5.35,5.35),z:p.z+clamp(v.z-p.z,-5.35,5.35),y:4.7})
  }
  u.oilAt=s.time
 }
}

export function strongholdTick(s,p,u,dt,canFight,attack,launch,walk,cry){
 const targets=(p.intruders||[]).map(id=>s.index.get(id)).filter(v=>v?.hp>0&&canFight(s,u,v))
 if(u.stronghold){
  u.open=clamp((u.open||0)+(targets.length?-1:1)*dt*.9,0,.68)
  return batteries(s,p,u,targets,launch)
 }
 // Defenders on the walkways have a fixed post. The hero and foot
 // guards may sally but cannot chase beyond the castle's perimeter.
 let target=null,best=Infinity
 for(const v of targets){
  const d=dist(u,v)-v.r-u.r
  if(u.rampart&&d>u.range)continue
  if(d<best){best=d;target=v}
 }
 if(target&&(u.rampart||wallDistance(p,u)<=10)){
  if(u.epic&&!(u.callAt>s.time)&&(u.hp<u.max*.76||targets.length>=3))cry(s,u)
  u.enemy=target.id
  if(!u.rampart){
   u.task='idle'
   if(best>u.range)return walk(s,p,u,target,dt,u.range+u.r+target.r)
  }
  return attack(s,p,u,dt)
 }
 u.enemy=0
 if(!u.rampart&&u.station&&dist(u,u.station)>.32)walk(s,p,u,u.station,dt,.22)
 else u.action='watch'
}
