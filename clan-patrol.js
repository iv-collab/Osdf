import {dist,items} from './world.js'
import {canFight} from './alliance.js'
import {accessCell,contactBlocker} from './nav.js'
import {foot} from './walls.js'

// Patrols have their own saved random stream. Sending scouts out must not
// change the sequence of recruitment rolls, critical hits or loot.
function roll(s,p){
 const seed=p.patrolSeed??(s.cfg.seed^Math.imul(p.id,0x9e3779b1))
 p.patrolSeed=(Math.imul(seed,1664525)+1013904223)>>>0
 return p.patrolSeed/4294967296
}
const region=(s,p,q)=>accessCell(s,p.id,q.x,q.z)
const onLand=(s,q)=>!s.map.wet(q.x,q.z)&&s.map.dry?.(q.x,q.z,1)!==false

// Draw sectors without replacement. Test the hard walking grid rather than
// the siege planner, so a valid destination never requires breaking a gate.
function destination(s,p,leader){
 const zone=region(s,p,leader),n=s.map.size
 if(!zone)return
 if(!p.patrolSectors?.length)p.patrolSectors=[0,1,2,3,4,5,6,7,8]
 const bag=p.patrolSectors
 for(let i=bag.length-1;i>=0;i--){
  const j=Math.floor(roll(s,p)*(i+1)),sector=bag[j]
  bag[j]=bag[i];bag[i]=sector
  for(let k=0;k<12;k++){
   const x=3+(n-6)*(sector%3+roll(s,p))/3
   const z=3+(n-6)*(Math.floor(sector/3)+roll(s,p))/3
   const q={x,z}
   if(dist(q,leader)<Math.max(20,n*.12)||dist(q,p)<20||!onLand(s,q))continue
   if(s.map.bases.some(b=>dist(b,q)<22)||s.towns.some(t=>!t.dead&&
     Math.abs(x-t.x)<t.width/2+11&&Math.abs(z-t.z)<t.depth/2+11))continue
   if(region(s,p,q)!==zone)continue
   bag.splice(i,1)
   return q
  }
 }
 // A sector can be entirely water or disconnected after construction.
 // Retry the whole map next time rather than repeating an impossible draw.
 bag.length=0
}

// A return point is a patch of open ground beside the Longhouse. Do not
// click the building itself or use the raid landing/spawn routine.
function home(s,p,zone,id){
 if(!zone)return
 for(let j=0;j<72;j++){
  const a=(id+j)*2.39996323,r=7+Math.floor(j/18)*2
  const q={x:p.x+r*Math.sin(a),z:p.z+r*Math.cos(a)}
  if(region(s,p,q)===zone&&onLand(s,q))return q
 }
}
function hold(s,u,order){
 if(u.task==='hold'&&!u.enemy)return
 order(s,[u],null)
 u.task='hold';s.paths.delete(u.id)
}
function walkTo(s,u,q,order){
 if(!q||dist(u,q)<.6){hold(s,u,order);return}
 if(u.task==='walk'&&u.goal&&dist(u.goal,q)<.35)return
 order(s,[u],{x:q.x,z:q.z})
}

// Only a visible, exposed enemy on the same side of a wall can divert
// the file. The normal attack order still owns wind-up, damage and range.
function encounter(s,p,group,units){
 let best=Infinity,foe
 for(const v of s.things){
  if(v.team<0||v.kind!=='u'||v.hp<=0||v.hidden||v.embarked||v.dead||v.gone||
   v.refuge||v.post||v.rampart||items[v.def].ship||items[v.def].civ)continue
  for(const u of units){
   if(Math.abs(v.x-u.x)>12||Math.abs(v.z-u.z)>12)continue
   const d=dist(u,v)-(group.target===v.id?3:0)
   if(d>9||d>=best||!canFight(s,u,v)||contactBlocker(s,u,v))continue
   const zone=region(s,p,u)
   if(!zone||zone!==region(s,p,v))continue
   best=d;foe=v
  }
 }
 return foe
}
function engage(s,p,g,units,order){
 if(g.restUntil>s.time)return false
 const foe=encounter(s,p,g,units)
 if(!foe||s.time>=g.breakAt){
  if(g.mode==='fight'){
   // Prevent a fast enemy from dragging a file away indefinitely.
   if(foe)g.restUntil=s.time+10
   g.mode='roam';g.target=0;delete g.breakAt
  }
  return false
 }
 if(g.mode!=='fight'){g.breakAt=s.time+22;g.mode='fight'}
 g.target=foe.id
 const zone=region(s,p,foe)
 for(const u of units){
  if(region(s,p,u)!==zone||contactBlocker(s,u,foe)||!canFight(s,u,foe)){hold(s,u,order);continue}
  if(u.task!=='attack'||u.target!==foe.id||u.enemy)order(s,[u],foe)
 }
 return true
}
function release(s,u,order){
 delete u.clanPatrol
 hold(s,u,order)
}
function withdraw(s,p,g,units,order){
 g.mode='return';g.target=0
 g.x=p.x;g.z=p.z
 g.ids=[]
 for(const u of units){
  if(dist(p,u)<=14&&onLand(s,u)){release(s,u,order);continue}
  const zone=region(s,p,u)
  // Recheck the return route after thawing or a gate is sealed. Soldiers
  // cut off on a bank keep watch there until a crossing becomes available.
  const goal=u.task==='walk'&&u.goal&&dist(u.goal,p)<=14&&zone&&region(s,p,u.goal)===zone?u.goal:home(s,p,zone,u.id)
  walkTo(s,u,goal,order)
  g.ids.push(u.id)
 }
}
function advance(s,p,g,order,alarm){
 const units=[]
 for(const id of g.ids){
  const u=s.index.get(id)
  if(u?.clanPatrol!==g.id)continue
  if(u.team!==p.id||!foot(u)||u.wave||u.post||u.gone){delete u.clanPatrol;continue}
  units.push(u)
 }
 if(!units.length){g.ids=[];return}
 const leader=units[0]
 if(alarm||g.mode==='return'||units.length<g.ids.length||units.some(u=>u.hp<u.max*.4)){
  withdraw(s,p,g,units,order);return
 }
 if(engage(s,p,g,units,order))return
 const zone=region(s,p,leader)
 const reached=dist(leader,g)<2
 if(reached||!zone||region(s,p,g)!==zone||s.time>=g.checkAt&&dist(leader,g.anchor)<2){
  if(reached)g.legs--
  const q=g.legs>0&&destination(s,p,leader)
  if(!q){withdraw(s,p,g,units,order);return}
  Object.assign(g,q)
  g.checkAt=0
 }
 if(!(g.checkAt>s.time)){
  g.checkAt=s.time+15;g.anchor={x:leader.x,z:leader.z}
 }
 // One long path for the leader. Companions walk in file to the preceding
 // soldier, even on a narrow bridge, and the head waits for stragglers.
 if(units.some(u=>dist(leader,u)>12)){
  hold(s,leader,order)
  g.waitSince??=s.time
  if(s.time-g.waitSince>=15){withdraw(s,p,g,units,order);return}
 }else{
  delete g.waitSince
  walkTo(s,leader,g,order)
 }
 for(let i=1;i<units.length;i++){
  const u=units[i],ahead=units[i-1],d=dist(u,ahead)
  if(d<1.6){hold(s,u,order);continue}
  const q={x:ahead.x+(u.x-ahead.x)*1.25/d,z:ahead.z+(u.z-ahead.z)*1.25/d}
  walkTo(s,u,region(s,p,q)===zone?q:ahead,order)
 }
}
function dispatch(s,p,order){
 p.patrolAt=s.time+8
 // Keep the closest two defenders by the Longhouse. A second patrol
 // can set out only when at least four more guards would remain.
 const reserve=s.things.filter(u=>u.team===p.id&&u.viking&&u.resident&&foot(u)&&
  !u.clanPatrol&&!u.wave&&!u.post&&!u.guard&&!u.enemy&&!u.windTarget&&
  u.task==='hold'&&u.hp>=u.max*.8&&dist(u,p)<34)
 const guards=p.patrols.length?4:2
 if(reserve.length<guards+2)return
 reserve.sort((a,b)=>dist(a,p)-dist(b,p)).splice(0,guards)
 const captain=reserve[Math.floor(roll(s,p)*reserve.length)],zone=region(s,p,captain)
 if(!zone)return
 const size=2+Math.floor(roll(s,p)*3)
 const units=reserve.filter(u=>region(s,p,u)===zone).sort((a,b)=>dist(a,captain)-dist(b,captain))
  .slice(0,size).sort((a,b)=>a.spd-b.spd)
 if(units.length<2)return
 const q=destination(s,p,units[0])
 if(!q)return
 const g={id:(p.patrolCount||0)+1,ids:units.map(u=>u.id),mode:'roam',legs:2+Math.floor(roll(s,p)*2),...q}
 p.patrolCount=g.id
 for(const u of units)u.clanPatrol=g.id
 p.patrols.push(g)
 p.patrolAt=s.time+35+Math.floor(roll(s,p)*20)
 advance(s,p,g,order,false)
}

export function patrolClan(s,p,order){
 if(p.dead||!p.norse||p.id>-3)return
 p.patrols??=[]
 if(!p.patrols.length&&p.patrolAt>s.time)return
 const hall=s.index.get(p.hallId)
 const alarm=s.things.some(v=>v.team>=0&&v.kind==='u'&&v.hp>0&&!v.hidden&&!v.embarked&&
  !items[v.def].civ&&dist(p,v)<16&&canFight(s,hall,v))
 for(const g of p.patrols)advance(s,p,g,order,alarm)
 p.patrols=p.patrols.filter(g=>g.ids.length)
 if(!alarm&&p.patrols.length<2&&!(p.patrolAt>s.time))dispatch(s,p,order)
}
export function endPatrols(s,p){
 for(const g of p.patrols||[])for(const id of g.ids){
  const u=s.index.get(id)
  if(u?.clanPatrol!==g.id)continue
  delete u.clanPatrol
  s.paths.delete(id)
 }
 p.patrols=[]
}
