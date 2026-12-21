import {crater} from './caldera.js'
// Independent towns use negative faction IDs. A contract grants a single,
// temporary enemy. Declaring war is separate and survives the end of a sortie.
import {items,main,warrior,elites,dist,clamp} from './world.js'
export const HIRE_COST=10000,HIRE_COUNT=30
const faction=(s,id)=>s.players[id]||(id<0&&s.towns?.find(p=>p.id===id))
const active=c=>c&&c.phase!=='Return'
const living=u=>u?.hp>0
const atWar=(town,id)=>!!town?.hostile?.includes(id)
export function hostile(s,a,b){
 if(a===b||a==null||b==null)return false
 if(a>=0&&b>=0)return !s.players[a]?.dead&&!s.players[b]?.dead
 if(a<0&&b<0)return false
 const town=faction(s,Math.min(a,b)),other=Math.max(a,b)
 if(!town||town.dead||s.players[other]?.dead)return false
 return town.id<=-3&&town.active||atWar(town,other)||!!(active(town.contract)&&town.contract.target===other)
}
export function canFight(s,u,v){
 if(!u||!v||!hostile(s,u.team,v.team))return false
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
function defend(s,town,order){
 const guards=s.things.filter(v=>v.team===town.id&&v.kind==='u'&&living(v)&&!v.hired&&!v.post&&v.patrol&&!v.fall&&!items[v.def].civ)
 if(!guards.length)return
 const bound=Math.hypot(town.width,town.depth)*.5+10
 const nearby=s.things.filter(v=>living(v)&&v.kind==='u'&&v.atk>0&&canFight(s,guards[0],v)&&dist(v,town)<bound)
 for(const g of guards){
  g.station??={x:g.x,z:g.z}
  const wall=s.index.get(g.enemy)
  if(wall&&living(wall)&&wall.kind==='b'&&canFight(s,g,wall)&&dist(g,wall)<7&&dist(g,town)<bound)continue
  let target=null,best=Infinity
  for(const v of nearby){
   const score=dist(g,v)-(items[v.def].siege?12:0)
   if(score<best){best=score;target=v}
  }
  if(target)issue(s,order,g,target)
  else if(g.task==='attack'||g.enemy||dist(g,g.station)>2.5)send(s,order,g,g.station)
 }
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
export function allianceTick(s,{order,message}){
 for(const town of s.towns||[]){
  if(!town.dead)defend(s,town,order)
  if(town.contract)mission(s,town,town.contract,order,message)
 }
}
