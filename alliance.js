import {protectedRealm} from './viking-peace.js'
import {crater} from './caldera.js'
import {clearance,isReady,isFort,postUnit} from './walls.js'
import {reachOf} from './combat.js'
import {rebuildCity} from './city-rebuild.js'
// Independent towns use negative faction IDs. A contract grants a single,
// temporary enemy. Declaring war is separate and survives the end of a sortie.
import {items,main,warrior,elites,dist,clamp} from './world.js'
export const HIRE_COST=10000,HIRE_COUNT=30
const faction=(s,id)=>s.players[id]||(id<0&&s.towns?.find(p=>p.id===id))
const active=c=>c&&c.phase!=='Return'
const living=u=>u?.hp>0
const atWar=(town,id)=>!!town?.hostile?.includes(id)
// Measure from the four curtain walls, including the corners, not the keep
// centre. Use this same boundary for sentries, missiles and area damage.
export const wallDistance=(p,v)=>Math.hypot(Math.max(0,Math.abs(p.x-v.x)-5.4),Math.max(0,Math.abs(p.z-v.z)-5.4))
export const loyalty=(s,p)=>p?.stronghold&&!p.dead&&p.patron>=0&&!s.players[p.patron]?.dead&&p.until>s.time?p.until-s.time:0

export function hostile(s,a,b){
 if(a===b||a==null||b==null)return false
 if(a<0&&s.players[a]?.village||b<0&&s.players[b]?.village)return false
 const castle=a<0&&s.players[a]?.stronghold?s.players[a]:b<0&&s.players[b]?.stronghold?s.players[b]:null
 if(castle){
  const other=castle.id===a?b:a
  if(castle.dead||!s.players[other]||s.players[other].dead||s.players[other].stronghold)return false
  return !loyalty(s,castle)||hostile(s,castle.patron,other)
 }
 if(a>=0&&b>=0)return !s.players[a]?.dead&&!s.players[b]?.dead
 if(a<0&&b<0)return false
 const town=faction(s,Math.min(a,b)),other=Math.max(a,b)
 if(!town||town.dead||s.players[other]?.dead||protectedRealm(s,town,other))return false
 return town.id<=-3&&town.active||atWar(town,other)||!!(active(town.contract)&&town.contract.target===other)
}
export function canFight(s,u,v){
 if(!u||!v||u.refuge||v.refuge||u.team===v.team||u.village||v.village)return false
 const castle=s.players[u.team]
 if(castle?.stronghold)return v.kind==='u'&&!v.hidden&&!v.embarked&&wallDistance(castle,v)<=10+1e-8&&hostile(s,u.team,v.team)
 if(s.players[v.team]?.stronghold)return hostile(s,u.team,v.team)
 // Border defence is local to the armed intruder. It never declares war on
 // an entire nation, its peaceful workers or its unrelated hired company.
 if(!u.hired&&!v.hired){
  const home=u.team<0&&s.players[u.team]
  if(home?.town)return !home.dead&&!v.hidden&&!v.embarked&&!s.players[v.team]?.dead&&!!home.intruders?.includes(v.id)
  const town=v.team<0&&s.players[v.team]
  if(town?.town&&!town.dead&&town.intruders?.includes(u.id)&&!items[v.def]?.civ)return true
 }
 if(!hostile(s,u.team,v.team))return false
 if(u.hired){
  const c=faction(s,u.team)?.contract
  return !!(active(c)&&v.team===c.target&&c.ids.includes(u.id))
 }
 // The expedition is separate from the local garrison. It cannot be
 // diverted by an unrelated war or targeted by a third faction.
 if(v.hired){
  const c=faction(s,v.team)?.contract
  return !!(active(c)&&u.team===c.target)
 }
 return true
}
// The terrain is unchanged. Replan only the affected teams' siege routes.
function relationsChanged(s,a,b){
 if(!s.nav)return
 s.nav.layers.delete(a);s.nav.layers.delete(b)
 for(const id of s.paths.keys()){
  const team=s.index.get(id)?.team
  if(team===a||team===b)s.paths.delete(id)
 }
}
function standDown(s,town,result){
 const c=town.contract
 if(!active(c))return
 c.phase='Return';c.result=result;c.recalled=s.time
 relationsChanged(s,town.id,c.target)
 for(const id of c.ids){
  const u=s.index.get(id)
  if(!living(u))continue
  u.task='idle';u.enemy=u.target=u.pace=0;u.goal=null
  s.paths?.delete(id)
 }
}
export function provoke(s,town,aggressorId){
 if(typeof town==='number')town=faction(s,town)
 if(typeof aggressorId==='object')aggressorId=aggressorId?.id
 if(!town||town.id>=0||town.dead||!(aggressorId>=0)||!s.players[aggressorId]||s.players[aggressorId].dead)return 'Invalid declaration of war'
 if(town.village)return 'Trading villages remain neutral'
 if(town.stronghold)return 'Use Strongholds to review loyalty'
 if(protectedRealm(s,town,aggressorId))return 'Peace treaty in force'
 town.hostile??=[]
 if(!town.hostile.includes(aggressorId)){
  town.hostile.push(aggressorId)
  relationsChanged(s,town.id,aggressorId)
 }
 if(town.contract?.employer===aggressorId)standDown(s,town,'Betrayed')
}
function objective(s,town,target){
 let keep=null
 for(const v of s.things){
  if(v.team!==target.id||!living(v)||v.site)continue
  if(s.cfg.mode==='regicide'?!v.royal:items[v.def]!==main)continue
  if(!keep||dist(v,town)<dist(keep,town))keep=v
 }
 return keep
}
export function hireReason(s,employer,town,target){
 if(s.result)return 'The battle has ended'
 if(!town||!town.town||town.id>=0||faction(s,town.id)!==town||town.dead||!living(s.index.get(town.keepId)))return 'The city has fallen'
 if(!employer||employer.id<0||s.players[employer.id]!==employer||employer.dead)return 'The employer is no longer in the field'
 if(atWar(town,employer.id))return 'The city is at war with you'
 if(town.contract)return town.contract.phase==='Return'?'The company is returning home':'A sortie is already in progress'
 if(!target||target.id<0||s.players[target.id]!==target||target===employer||target.dead||!objective(s,town,target))return 'Choose a living rival'
 if(!(employer.stock.gold>=HIRE_COST))return 'Requires 10,000 gold'
}
// Deterministic rolls for each city and successive paid companies. Do not
// perturb the world's random stream when a player inspects the hire dialog.
function rollFor(s,town){
 let n=(s.cfg.seed^Math.imul(town.id,0x9e3779b1)^Math.imul(1+(town.sortieCount||0),0x85ebca77))>>>0
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
function assembly(s,town,roll){
 const m=s.map,start=town.exit||town,dir=town.axis||1,points=[]
 // Six staggered ranks outside the gate. If rocks, buildings or a bank
 // obstruct the first ranks, spread along the same side of the river.
 const bank=Math.sign(town.x-m.river(town.z))
 const nearby=s.things.filter(v=>living(v)&&dist(start,v)<48)
 const nodes=s.nodes.filter(v=>v.amount>0&&dist(start,v)<42)
 function tryPoint(x,z){
  const q={x,z}
  if(x<1.6||z<1.6||x>m.size-1.6||z>m.size-1.6||bank*(x-m.river(z))<m.half(z)+1.4)return
  if(crater(m,q.x,q.z,2))return
  if(town.width&&Math.abs(q.x-town.x)<town.width*.5+1&&Math.abs(q.z-town.z)<town.depth*.5+1)return
  if(points.some(p=>dist(p,q)<1.56)||nearby.some(v=>dist(v,q)<Math.max(v.span*.5||0,v.r)+1.1))return
  if(nodes.some(v=>dist(q,v)<v.r*.78+.35))return
  points.push(q)
 }
 for(let r=0;r<8&&points.length<HIRE_COUNT;r++)for(let k=0;k<8&&points.length<HIRE_COUNT;k++){
  tryPoint(start.x+dir*(1+r*2+roll()*.31),start.z+2.05*(k-3.5)+(r%2)*.7+roll()*.32)
 }
 for(let i=0;i<960&&points.length<HIRE_COUNT;i++){
  const a=i*2.39996323,r=2+Math.sqrt(i)*1.04
  tryPoint(start.x+r*Math.cos(a),start.z+r*Math.sin(a))
 }
 return points
}
const powers=['Rally','Bulwark','Field medicine']
function specialize(u,roll,index){
 // Fire weapons ignite structures through the standard damage path.
 const skill=index===0||index===15?'Firebrand':['Iron skin','Weapon drill','Endurance','Quickstep','Veteran'][Math.floor(roll()*5)]
 u.skill=skill
 if(skill==='Iron skin')u.armor+=4
 if(skill==='Weapon drill')u.atk=Math.ceil(u.atk*1.22)
 if(skill==='Endurance')u.hp=u.max=Math.round(u.max*1.28)
 if(skill==='Quickstep')u.spd*=1.24
 if(skill==='Veteran')u.gear+=1
 if(skill==='Firebrand')u.gem='Fire'
 u.superSkill=roll()<.09?powers[Math.floor(roll()*powers.length)]:''
}
export function hire(s,employer,town,target,spawn){
 const error=hireReason(s,employer,town,target)
 if(error)return error
 const roll=rollFor(s,town),points=assembly(s,town,roll)
 if(points.length<HIRE_COUNT)return 'Clear the city gate for the company'
 const goal=objective(s,town,target)
 const c={employer:employer.id,target:target.id,objective:goal.id,phase:'March',
  started:s.time,count:HIRE_COUNT,superCount:0,ids:[],best:dist(town,goal)+45,progress:s.time}
 const era=clamp(Math.max(employer.era,town.era),1,8)
 const mix=[3,2,1,4,5,2,3,4,2,5]
 for(let j=0;j<HIRE_COUNT;j++){
  const pos=points[j],group=j%10
  const i=group===3||group===7?elites[2]:warrior(era,mix[group])
  const u=spawn(s,town,i,pos.x,pos.z)
  Object.assign(u,{town:true,timber:town.wood,hired:true,era,angle:Math.atan2(goal.x-pos.x,goal.z-pos.z)})
  specialize(u,roll,j)
  if(u.superSkill)c.superCount++
  c.ids.push(u.id)
 }
 // No payment until all 30 distinct assembly positions are available.
 employer.stock.gold-=HIRE_COST
 town.sortieCount=(town.sortieCount||0)+1
 town.contract=c
 relationsChanged(s,town.id,target.id)
}
function issue(s,order,u,v){
 if(!living(v))return
 if(u.task!=='attack'||u.target!==v.id||u.enemy&&u.enemy!==v.id)order(s,[u],v)
}
function send(s,order,u,q,march=false){
 if(u.goal&&u.task===(march?'march':'walk')&&dist(q,u.goal)<1)return
 if(u.task==='idle'&&!u.enemy&&dist(q,u)<1.3)return
 order(s,[u],q,march)
}
function pulse(s,army,caster){
 if(!caster.superSkill||caster.nextSkill>s.time)return
 const near=army.filter(v=>dist(v,caster)<10)
 if(caster.superSkill==='Field medicine'){
  if(!near.some(v=>v.hp<v.max*.85))return
  for(const v of near)v.hp=Math.min(v.max,v.hp+Math.round(v.max*.18))
 }else{
  const k=caster.superSkill==='Rally'?'valor':'ward'
  if(near.every(v=>v[k]>s.time+2))return
  for(const v of near)v[k]=Math.max(v[k]||0,s.time+9)
 }
 caster.nextSkill=s.time+32
}
// The town's perimeter is a chamfered rectangle. Use the actual wall faces
// for distances (including a wider stone tower), but keep destroyed stretches
// in the perimeter until rebuilt. A gap in the inner keep is not a sortie.
export const WATCH_RANGE=10,SORTIE_RANGE=20
function rim(t,q){
 const x=Math.abs(q.x-t.x)-t.width/2,z=Math.abs(q.z-t.z)-t.depth/2
 return Math.max(x,z,(x+z+Math.min(4.5,t.depth*.145))/Math.SQRT2)
}
function watchLine(s,t){
 const walls=(t.plots||s.things).filter(b=>(b.team==null||b.team===t.id)&&b.span&&isFort(items[b.def])&&Math.abs(rim(t,b))<.1)
 t.breached=walls.some(b=>!isReady(s.index.get(b.id)))
 return walls
}
function eligible(s,t,u){
 if(u.kind!=='u'||u.team===t.id||u.hired||u.hidden||u.embarked||u.gone||u.dead||!living(u))return false
 const p=s.players[u.team]
 if(!p||p.dead||p.town)return false
 const i=items[u.def]
 // Workers have tools for self-defence. Visiting a market is not an attack.
 if(i.civ)return u.atk>0&&u.task==='attack'&&s.index.get(u.target)?.team===t.id
 return i.siege||u.atk>0
}
function threat(s,t,walls,u,previous){
 if(!eligible(s,t,u))return false
 const gap=rim(t,u)
 if(gap<=0)return true
 // A siege engine with an explicit order can bombard the city from well
 // beyond the warning line. Only count it while the city is in real reach.
 const aim=s.index.get(u.windTarget||u.enemy||(u.task==='attack'&&u.target))
 if(aim?.team===t.id&&!aim.hired&&living(aim)&&hostile(s,t.id,u.team)&&inReach(s,s.players[u.team],u,aim))return true
 const limit=t.breached&&previous?.includes(u.id)?SORTIE_RANGE:WATCH_RANGE
 if(gap>limit+2.01)return false
 if(!walls.length)return gap<=limit+1e-6
 return walls.some(b=>Math.abs(u.x-b.x)<=limit+8&&Math.abs(u.z-b.z)<=limit+8&&clearance(b,u)<=limit+1e-6)
}
function inReach(s,p,u,v){
 return dist(u,v)-u.r-v.r<=reachOf(u,p,s.w,Math.sign(v.x-u.x),s.time)
}
function preferred(s,p,u,foes){
 let pick,best=Infinity
 for(const v of foes){
  const d=dist(u,v)
  if(d-u.r-v.r>reachOf(u,p,s.w,Math.sign(v.x-u.x),s.time))continue
  if(v.id===u.windTarget)return v
  const score=d-(items[v.def].siege?12:0)-(v.id===u.enemy?2:0)
  if(score<best){best=score;pick=v}
 }
 return pick
}
// Sentries traverse connected wall sections using the ordinary rampart
// routes. They never teleport across a destroyed segment or abandon a shot.
function sentry(s,t,u,foes,walls){
 u.sentryHome??=u.post
 if(u.post&&u.phase!=='watch')return
 const target=preferred(s,t,u,foes)
 if(target&&u.post){u.mark=target.id;return}
 u.enemy=u.mark=0
 const home=s.index.get(u.sentryHome)
 if(!foes.length){
  if(isReady(home)&&home.id!==u.post)postUnit(s,u,home)
  return
 }
 const choices=[]
 for(const b of walls){
  const wall=s.index.get(b.id)
  if(!isReady(wall))continue
  let best=Infinity
  for(const v of foes)best=Math.min(best,dist(v,wall))
  choices.push({wall,score:best+.035*dist(u,wall)})
 }
 choices.sort((a,b)=>a.score-b.score)
 for(const {wall} of choices)if(postUnit(s,u,wall))return
}
// Divide the available watch among attacked fronts. A large force on the
// east wall cannot pull every guard away from a simultaneous western attack.
function fronts(t,foes){
 const sides=new Map()
 for(const v of foes){
  const dx=v.x-t.x,dz=v.z-t.z
  const side=Math.abs(dx)-t.width/2>Math.abs(dz)-t.depth/2?(dx>0?0:1):(dz>0?2:3)
  if(!sides.has(side))sides.set(side,{side,units:[],assigned:0})
  sides.get(side).units.push(v)
 }
 return [...sides.values()]
}
function frontFor(u,sides){
 let pick,best=Infinity
 for(const side of sides){
  const score=side.assigned/Math.sqrt(side.units.length)*1000+dist(u,side.units[0])
  if(score<best){best=score;pick=side}
 }
 return pick.units[pick.assigned++%pick.units.length]
}
function muster(t,goal,buildings,claimed){
 // Reserve different walkable places along the threatened stretch of wall.
 // Add streets and courtyards for very cramped cities and the return march.
 let best=Infinity,spot
 function take(q){
  const d=dist(q,goal)
  if(d>=best||rim(t,q)>-1.6||claimed.some(a=>dist(a,q)<1.48))return
  if(buildings.some(b=>isFort(items[b.def])?clearance(b,q)<.77:dist(b,q)<b.r+.78))return
  spot=q;best=d
 }
 if(goal.townKeep){
  // The civilian street plan can be missing on older saved maps, or have
  // no points near the inner keep. Fill any free space in its courtyard.
  for(let n=0;n<56;n++){
   const r=goal.r+1+Math.floor(n/28)*1.7,a=n*2.39996323
   take({x:goal.x+r*Math.cos(a),z:goal.z+r*Math.sin(a)})
  }
 }else{
  const x=clamp(goal.x,t.x-t.width/2+2,t.x+t.width/2-2)
  const z=clamp(goal.z,t.z-t.depth/2+2,t.z+t.depth/2-2)
  // Spread missile troops along the parapet before filling deeper ranks.
  const across=Math.abs(x-goal.x)>Math.abs(z-goal.z)
  for(let n=-3;n<=3;n++)take({x:x+(across?0:n*1.6),z:z+(across?n*1.6:0)})
  for(let n=0;n<42;n++){
   const r=Math.sqrt(n)*1.13,a=n*2.39996323
   take({x:x+r*Math.cos(a),z:z+r*Math.sin(a)})
  }
 }
 for(const q of t.borough?.pool||t.streets||[])take(q)
 if(spot)claimed.push(spot)
 return spot
}
function mobilize(s,t,walls,foes,guards,buildings,order,wasAlert){
 const keep=s.index.get(t.keepId)||t,sides=fronts(t,foes),claimed=[]
 if(t.alert)guards.sort((a,b)=>Number(b.range>4)-Number(a.range>4))
 for(const u of guards){
  if(u.lootRun&&!foes.length)continue
  if(u.sentry||u.post){
   sentry(s,t,u,foes,walls)
   if(u.post)continue
  }
  u.station??={x:u.x,z:u.z}
  const enemy=foes.length?frontFor(u,sides):null
  if(!enemy){
   if(wasAlert||rim(t,u.station)>-1.6){
    const q=muster(t,keep,buildings,claimed)
    if(q)u.station=u.regroup={x:q.x,z:q.z}
   }
   if(u.enemy||u.task==='attack')order(s,[u],null)
   if(u.regroup){
    u.station=u.regroup
    if(dist(u.station,u)<1.4)delete u.regroup
   }
   if(dist(u.station,u)>.6||u.task==='walk')send(s,order,u,u.station)
   delete u.watchTarget
   continue
  }
  const ranged=u.range>4
  const victim=ranged?preferred(s,t,u,foes):null
  u.watchTarget=enemy.id
  if(victim){claimed.push(u);issue(s,order,u,victim);continue}
  if(!ranged&&(rim(t,enemy)<-1.05||t.breached&&rim(t,enemy)<=SORTIE_RANGE+2)&&!items[enemy.def].ship){
   issue(s,order,u,enemy)
   continue
  }
  const point=muster(t,enemy,buildings,claimed)||u.station
  if(u.task==='attack'||u.enemy)order(s,[u],null)
  send(s,order,u,point)
 }
}

export function cityWatch(s,order){
 for(const t of s.towns||[]){
  if(t.dead||t.watchTick===s.tick)continue
  // Check five times a second and immediately when loading an older save.
  if(t.watchTick!=null&&s.tick%2)continue
  t.watchTick=s.tick
  const walls=watchLine(s,t),foes=[],guards=[],buildings=[]
  for(const u of s.things){
   if(u.team!==t.id){
    if(threat(s,t,walls,u,t.intruders))foes.push(u)
   }else if(living(u)&&!u.hired&&!u.hidden&&!u.embarked&&!u.dead){
    if(u.kind==='b'&&!u.site)buildings.push(u)
    if(u.kind==='u'&&!u.fall&&!u.up&&!items[u.def].civ&&!items[u.def].ship)guards.push(u)
   }
  }
  const wasAlert=t.alert
  t.intruders=foes.map(v=>v.id)
  t.alert=foes.length>0
  if(t.alert)t.lastCombat=s.time
  if(t.alert!==wasAlert||s.tick%10===0||t.alert&&s.tick%4===0){
   mobilize(s,t,walls,foes,guards,buildings,order,wasAlert)
  }
 }
}

// Town troops own their orders. Generic attack-move, retaliation and path
// pursuit would otherwise send an idle garrison through its own open gate.
export function cityGuard(s,t,u,dt,walk,attack){
 const i=items[u.def]
 if(!t.town||u.hired||u.post||i.civ||i.ship)return false
 if(u.up||u.hidden||u.embarked)return true
 if(u.kind==='b'&&!u.atk)return true
 let target=s.index.get(u.enemy||u.target)
 if(!living(target)||!canFight(s,u,target))target=null
 if(u.atk>0&&t.alert&&(u.range>4||u.kind==='b')){
  if(!target||!inReach(s,t,u,target)){
   target=null
   for(const id of t.intruders){
    const v=s.index.get(id)
    if(!living(v)||!canFight(s,u,v)||!inReach(s,t,u,v))continue
    if(!target||items[v.def].siege&&!items[target.def].siege)target=v
   }
  }
 }else if(target&&!t.breached&&rim(t,target)>=-1.05)target=null
 u.enemy=0
 const x=u.x,z=u.z
 if(target&&u.kind==='u'&&u.range<=4&&rim(t,u)<0&&rim(t,target)>0&&inReach(s,t,u,target)){
  // Even within nominal weapon reach a soldier needs a route through
  // masonry. Close through a gap or gate before swinging at an outsider.
  walk(s,t,u,target,dt,.65)
 }else if(target){
  if(u.target!==target.id||u.task!=='attack')u.enemy=target.id
  attack(s,t,u,dt)
 }else if(u.kind==='u'&&u.task==='walk'&&u.goal){
  if(walk(s,t,u,u.goal,dt,.26)){u.task='idle';u.goal=null}
 }else{
  const foe=s.index.get(u.watchTarget)
  if(living(foe))u.angle=Math.atan2(foe.x-u.x,foe.z-u.z)
 }
 if(u.kind==='u'&&(x!==u.x||z!==u.z)){
  // Constrain the actual step, including lateral steering and detours.
  // A returning troop that is still outside may need to go round a corner
  // to re-enter by a gate after the breach has closed.
  const before=rim(t,{x,z}),after=rim(t,u)
  const limit=t.breached&&t.alert||before>0?SORTIE_RANGE:0
  if(after>limit&&after>before){
   u.x=x;u.z=z;s.paths.delete(u.id)
  }
 }
 return true
}
function returnHome(s,town,c,army,order){
 const start=town.exit||town
 for(const [j,u] of army.entries()){
  const a=j*2.4,r=2+j%5
  const q={x:start.x+Math.cos(a)*r,z:start.z+Math.sin(a)*r}
  if(dist(u,start)>11)send(s,order,u,q)
  else if(u.task!=='idle')order(s,[u],null)
 }
 // Muster at the gate and disband. A sealed river crossing can't keep
 // one contract open forever. Dismissal is neither a kill nor a loot drop.
 if(!town.dead&&army.some(v=>dist(v,start)>12)&&s.time-c.recalled<65+s.map.size*1.5)return
 const leaving=new Set(army.map(u=>u.id))
 s.things=s.things.filter(v=>!leaving.has(v.id))
 for(const id of leaving){s.index.delete(id);s.paths?.delete(id)}
 town.lastContract={employer:c.employer,target:c.target,result:c.result,ended:s.time,survivors:army.length}
 town.contract=null
}
function mission(s,town,c,order,message){
 const enemy=faction(s,c.target),boss=faction(s,c.employer)
 const army=c.ids.map(id=>s.index.get(id)).filter(living)
 c.count=army.length;c.superCount=army.filter(u=>u.superSkill).length
 const goal=s.index.get(c.objective),now=s.time
 if(!army.length)standDown(s,town,'Defeated')
 else if(!boss||boss.dead||town.dead)standDown(s,town,'Recalled')
 else if(atWar(town,c.employer))standDown(s,town,'Betrayed')
 else if(!living(goal)||!enemy||enemy.dead)standDown(s,town,'Objective taken')
 else if(army.length<=5||now-c.progress>135+s.map.size*.4)standDown(s,town,'Repulsed')
 if(!active(c)){
  if(!c.announced){
   message?.(s,town.name+' · '+c.result+(army.length&&!town.dead?' · '+army.length+' returning':''))
   c.announced=true
  }
  returnHome(s,town,c,army,order);return
 }
 const gate=s.index.get(enemy.frontGate)
 const fort=living(gate)&&!gate.site&&gate.team===c.target?gate:null
 const enemies=s.things.filter(v=>v.team===c.target&&living(v)&&!v.site)
 const line=army.reduce((a,b)=>dist(a,goal)<dist(b,goal)?a:b)
 const dest=fort&&dist(line,fort)<dist(line,goal)+3?fort:goal
 const d=dist(line,goal)
 if(d<c.best-2){c.best=d;c.progress=now}
 let conflict=false
 for(const [k,u] of army.entries()){
  const blocker=s.index.get(u.enemy)
  if(living(blocker)&&blocker.team===c.target&&blocker.kind==='b'&&dist(u,blocker)<8){
   conflict=true
   if(u.action==='attack')c.progress=now
   pulse(s,army,u)
   continue
  }
  const range=Math.max(u.range+2,u.riding?14:10)
  let target=null,best=Infinity
  for(const v of enemies){
   const gap=dist(u,v)-u.r-v.r
   if(gap>range||!v.atk&&v!==dest||items[v.def].civ)continue
   if(u.range<=4&&v.lift>1.1)continue
   const score=gap-(v===dest?5:0)-(u.riding&&v.range>4&&v.kind==='u'?6:0)-(u.gem==='Fire'&&v.kind==='b'?7:0)
   if(score<best){target=v;best=score}
  }
  if(target||dist(u,dest)<15+dest.r){
   conflict=true
   if(u.action==='attack')c.progress=now
   pulse(s,army,u)
   issue(s,order,u,target||dest)
   continue
  }
  // March a broad column, split cavalry to opposite wings and allow
  // stragglers to catch up without constantly invalidating their paths.
  const dz=dest.z-town.z,dx=dest.x-town.x,len=Math.hypot(dx,dz)||1
  const side=u.riding?(k%2?7:-7):(k%7-3)*1.45
  const deep=u.range>4?8:4
  const q={x:dest.x-(deep*dx+side*dz)/len,z:dest.z-(deep*dz-side*dx)/len}
  u.pace=clamp(2+(dist(u,goal)-d-8)*.07,1.65,u.spd)
  send(s,order,u,q,true)
 }
 c.phase=conflict?'Engage':'March'
}
export function allianceTick(s,{order,message,spawn}){
 cityWatch(s,order)
 for(const town of s.towns||[]){
  if(!town.dead&&!town.alert)rebuildCity(s,town,spawn,1)
  if(town.contract)mission(s,town,town.contract,order,message)
 }
}
