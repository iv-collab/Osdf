import {rangedFamily,rangedMatchup,rangedBonuses} from './ranged.js'
// Rival headquarters. Only IDs, numbers and points cross the save boundary.
// Orders still pass through the same navigation, combat and production as player orders.
import {items,B,roster,dist,clamp,isTech} from './world.js'
import {attackPower,cavalry,changeRide,canRide,nearbyHorse} from './mounts.js'
import {stoneStops} from './stone-combat.js'
import {isReady,isGate} from './walls.js'
import {vents,eruption} from './caldera.js'
import {hostile as opposing,provoke,canFight} from './alliance.js'

export function initCommand(s,p){
 if(!p.id)return
 const pick=s.cfg.doctrine
 const first=pick==='caesar'?0:pick==='napoleon'?1:s.cfg.seed&1
 return p.command??={style:(first+p.id-1)%2?'napoleon':'caesar',
   phase:'Reserve',wave:0,ids:[],odds:50,target:0,losses:0}
}
const usable=u=>u.hp>0&&!u.post&&!u.fall&&!u.up&&!u.royal&&!u.raider&&u.atk>0&&!items[u.def].ship
const arm=u=>items[u.def].siege?'battery':u.range>4?'bow':cavalry(u)?'horse':'line'
const ratio=u=>u.hp/u.max
const sum=(list,f)=>list.reduce((n,u)=>n+f(u),0)
const center=list=>({x:sum(list,u=>u.x)/list.length,z:sum(list,u=>u.z)/list.length})
function point(a,b,forward,right=0){
 const d=dist(a,b)||1,x=(b.x-a.x)/d,z=(b.z-a.z)/d
 return {x:a.x+forward*x-right*z,z:a.z+forward*z+right*x}
}
function move(s,order,u,q,pace=0,march=false){
 u.pace=pace
 if(u.goal&&u.task===(march?'march':'walk')&&dist(q,u.goal)<1)return
 if(dist(q,u)<.65&&u.task==='idle'&&!u.enemy)return
 order(s,[u],q,march)
}
function hit(s,order,u,t){
 u.pace=0
 if(u.task!=='attack'||u.target!==t.id)order(s,[u],t)
}
// Compare effective remaining health and damage per second. A tower contributes
// only while it can actually reach the front, not with all its masonry as HP.
function strength(u,s){
 const p=s.players[u.team]
 if(u.kind==='b')return Math.sqrt(240*u.atk*ratio(u))
 const hp=(u.hp+(u.riding?u.horseHp:0))*(u.ward>s.time?1.54:1)
 const rate=attackPower(u)*(1+u.gear*.18+(p.mods.power||0))*(u.valor>s.time?1.18:1)
 const period=items[u.def].siege?2.45:u.range>4?1.45:1.05
 const reach=u.range<=4?1:(s.w.rain||s.w.kind==='Blizzard'||s.w.kind==='Fog')?1.1:1.34
 return Math.sqrt(hp*rate/period*(1+u.armor*.045))*reach
}
function company(s,c,army){
 const units=army.filter(usable),wing=c.style==='caesar'
 const foot=units.filter(u=>arm(u)==='line'&&!u.hero)
 const reserve=wing&&foot.length>=2?Math.max(1,Math.round(foot.length*(s.cfg.level?.32:.18))):0
 const rear=new Set(foot.slice(foot.length-reserve))
 const count={line:0,horse:0,battery:0,bow:0,reserve:0}
 for(const u of units){
  const job=rear.has(u)?'reserve':arm(u)
  u.wing=job;u.file=count[job]++
 }
 c.ids=units.map(u=>u.id)
 c.files=count
 c.sign=(c.wave+s.cfg.seed)%2?-1:1
 c.committed=false;c.fightAt=null;c.detour=null;c.checks=0
 c.initial=units.length
 c.pace=Math.min(...units.map(u=>u.spd))
}
// Width and depth differ by doctrine. The line shields both bowmen and guns.
// The wing's lateral displacement is amplified only near contact.
function slot(c,u,close=false){
 const n=u.file,caesar=c.style==='caesar'
 const cols=Math.min(c.files[u.wing],caesar?9:5)
 const row=Math.floor(n/cols),col=n%cols-(Math.min(cols,c.files[u.wing]-row*cols)-1)*.5
 if(u.wing==='horse')return [(caesar?1:-5)-row,c.sign*(close?11:5.8)+col*1.7]
 const [y,space]=u.wing==='bow'?[-3,1.35]:u.wing==='reserve'?[-7,1.48]:
    u.wing==='battery'?[caesar?-5:-1.3,2.4]:[caesar?1.8:3,caesar?1.52:1.2]
 return [y-row*1.55-(!caesar&&u.wing==='line'?Math.abs(col)*.8:0),col*space]
}
function cast(s,list,enemies,skill,cry){
 for(const h of list){
  if(!h.hero||h.callAt>s.time)continue
  const i=items[h.def],near=enemies.filter(t=>t.hp>0&&dist(h,t)<(i===roster[2]?i.radiusM:10+skill*1.4))
  if(!near.length)continue
  const allies=list.filter(u=>u.hp>0&&dist(h,u)<i.radiusM)
  if(i===roster[2]){
   if(skill&&near.length<2&&!near.some(t=>t.hero||t.hp<=40)&&ratio(h)>.5)continue
  }else if(allies.length<2&&ratio(h)>.5)continue
  cry(s,h)
 }
}
// Threat scoring is local. It favours counters, interrupted siege, wounded
// enemies and protecting heroes, without sending every fighter to the same foe.
function fight(s,list,hostile,objective,c,order,defend=false){
 const level=s.cfg.level,caesar=c.style==='caesar'
 const assigned=new Map()
 for(const u of list){
  const type=arm(u),spec=items[u.def],melee=u.range<=4,reach=Math.max(11,u.range+3)+level*2
  const siege=type==='battery',horse=type==='horse'
  const fort=s.index.get(u.enemy)
  if(isReady(fort)&&dist(u,fort)<10)continue // navigation discovered a necessary breach
  let best=-Infinity,t=null
  for(const v of hostile){
   if(v.hp<=0)continue
   const d=dist(u,v)-v.r-u.r
   if(d>reach+(horse?5:0))continue
   const j=items[v.def],b=v.kind==='b'
   if(!b&&melee&&v.lift>1.1)continue
   if(b&&(!v.atk&&!isGate(j)&&v!==objective||stoneStops(u,v)))continue
   const counter=spec.role==='spear'&&cavalry(v)||horse&&j.role==='archer'||spec.role==='archer'&&j.role==='light-inf'
   let score=-d*(melee?1.3:.52)+(d<=u.range?5:0)+(v.id===u.target?2.8:0)
   if(b)score+=(siege?21:-9)+(v===objective?caesar?6:11:0)+(v.atk?5:0)
   else{
    score+=v.royal&&s.cfg.mode==='regicide'?40:j.civ?-15:1
    score+=(counter?10:0)+(v.hero?3:0)+(horse&&(j.siege||v.range>4)?14:0)
    if(siege&&spec.role==='siege-ram')score-=25
    if(horse&&j.role==='spear')score-=7
    if(defend&&j.siege)score+=13
    score+=level*(1-ratio(v))*4
    if((assigned.get(v.id)||0)>v.hp+(v.riding?v.horseHp:0))score-=10
   }
   if(score>best){best=score;t=v}
  }
  if(!t||best< -14)t=objective
  if(!t||t.hp<=0)continue
  assigned.set(t.id,(assigned.get(t.id)||0)+attackPower(u))
  hit(s,order,u,t)
 }
}
// Emergency withdrawal remains a walk order. Attack-move would turn fleeing
// soldiers back towards their pursuers before the army could reform.
function recall(s,p,c,army,home,ward,order,message,reason){
 if(c.phase!=='Withdraw'){
  c.phase='Withdraw';c.reason=reason;c.retreatAt=s.time
  if(reason!=='objective taken')c.losses++
  if(!c.target)message(s,p.nation+' is withdrawing · '+reason)
 }
 let arrived=0
 for(const u of army){
  const centre=ward&&ratio(u)<.92?ward:home
  const a=u.id*2.39996,r=centre===home?7+u.id%4:4+u.id%3
  const q={x:centre.x+Math.sin(a)*r,z:centre.z+Math.cos(a)*r}
  if(dist(u,centre)<(centre===home?15:9)){u.pace=0;arrived++;continue}
  move(s,order,u,q)
 }
 if(arrived===army.length){
  c.phase='Regroup';c.ids=[];p.warned=false
  p.wave=s.time+[94,65,41][s.cfg.level]*(s.cfg.mode==='survive'?.58:1)
 }
}
// A nearby trading fort may be the cheaper flank to clear, especially
// if it has sent a company against us. Do not divert survival-mode waves.
function raidTarget(s,p,home,army,target,c){
 if(!s.towns?.length||s.cfg.mode==='survive'||army.length<11||!target)return
 const seed=(s.cfg.seed+17*p.id+13*c.wave)>>>0
 const engine=army.some(u=>items[u.def].siege)
 const options=s.towns.filter(t=>!t.dead&&s.index.get(t.keepId)?.hp>0&&
  !s.players.some(q=>q!==p&&!q.dead&&q.command?.target===t.id&&q.command.ids.length))
 options.sort((a,b)=>dist(a,home)-dist(b,home))
 return options.find(t=>{
  const retaliation=opposing(s,p.id,t.id)
  const exposed=t.wood||!isReady(s.index.get(t.frontGate))
  if(!engine&&!exposed)return false
  if(dist(t,home)>dist(home,target)*(retaliation?1.4:1.04))return false
  if(retaliation)return c.lastRaid!==t.id||seed%2===0
  return seed%(s.cfg.level===2?5:7)===0&&(exposed||army.length>=16)
 })
}
export function marshal(s,p,{troops,foe,home,target,ward,order,cry,message}){
 const c=initCommand(s,p),skill=s.cfg.level,t=s.time,caesar=c.style==='caesar'
 const mobile=troops.filter(usable)
 if(c.ids.length&&c.target<0){
  const town=s.players[c.target]
  if(town&&!town.dead){foe=town;target=s.index.get(town.keepId);if(!target?.hp)target=null}
 }
 const faction={team:p.id}
 const enemies=s.things.filter(v=>v.hp>0&&!v.site&&canFight(s,faction,v))
 const rivals=enemies.filter(v=>v.kind==='u'&&v.atk>0&&!items[v.def].civ)
 const threat=rivals.filter(v=>dist(v,home)<28+(items[v.def].siege?4:0)).sort((a,b)=>dist(a,home)-dist(b,home))
 let army=mobile.filter(u=>c.ids.includes(u.id))
 let guards=mobile.filter(u=>!c.ids.includes(u.id))
 if(threat.length){
  const locals=guards.filter(u=>dist(home,u)<40)
  cast(s,locals,threat,skill,cry)
  fight(s,locals,threat,threat[0],c,order,true)
  const risk=sum(threat,u=>strength(u,s))>sum(locals,u=>strength(u,s))*1.15
  if(army.length&&risk&&c.phase!=='Withdraw'&&dist(center(army),home)<(skill===2?90:48)){
   c.phase='Defend';c.ids=[];guards=mobile;army=[]
   p.wave=t+24
   for(const u of guards)if(!locals.includes(u))hit(s,order,u,threat[0])
  }
 }
 if(!army.length){
  if(c.ids.length){
   c.ids=[];c.phase='Regroup';c.losses++;p.warned=false
   p.wave=t+[125,90,54][skill]*(s.cfg.mode==='survive'?.58:1)
  }
  c.target=foe.id
  if(threat.length){c.phase='Defend';return}
  if(c.phase==='Defend')c.phase='Regroup'
  for(const u of guards)if((dist(u,home)>27||u.task==='attack')&&!u.enemy)move(s,order,u,home)
  if(!target||p.wave-t>20)return
  if(!foe.id&&!p.warned){message(s,p.nation+' is preparing an attack');p.warned=true}
  if(t<p.wave)return
  const ready=mobile.filter(u=>dist(home,u)<36&&ratio(u)>.45)
  const captain=ready.find(u=>u.def===roster[0].id&&!u.riding)
  if(captain&&(captain.horseHp||p.stock.food>200))changeRide(s,p,[captain],true)
  // Remount near the muster point before deciding which flank needs riders.
  if(s.horses?.length)for(const u of ready){
   if(u.riding||u.horseHp||!canRide(items[u.def]))continue
   const horse=nearbyHorse(s,u)
   if(horse)changeRide(s,p,[u],true,horse)
  }
  const hold=ready.filter(u=>!u.hero&&!items[u.def].siege&&arm(u)==='line')
   .slice(0,Math.min([3,2,2][skill],Math.floor(ready.length/5)))
  army=ready.filter(u=>!hold.includes(u))
  if(army.length<Math.min([5,7,9][skill]+Math.min(4,c.losses),t-p.wave>45?3:99))return
  const fort=raidTarget(s,p,home,army,target,c)
  if(fort){
   provoke(s,fort,p.id)
   foe=fort;target=s.index.get(fort.keepId);c.target=fort.id;c.lastRaid=fort.id
   message(s,p.nation+' has declared war on '+fort.name)
  }
  c.wave++;company(s,c,army)
  c.phase='Muster';c.since=t;c.reason='';c.odds=50
  c.meet=point(home,target,12)
  // Keep the search corridor and retreat timeout proportional to world size.
  c.best=dist(home,target)+22;c.progress=t
  p.warned=false;p.wave=t+[188,145,92][skill]*(s.cfg.mode==='survive'?.58:1)
 }
 if(c.phase==='Withdraw'||!target||c.target!==foe.id){
  recall(s,p,c,army,home,ward,order,message,s.players[c.target]?.dead?'objective taken':'objective lost');return
 }
 const mid=center(army)
 const gate=s.index.get(foe.frontGate)
 const objective=isReady(gate)&&dist(mid,gate)<dist(mid,target)+6?gate:target
 if(c.phase==='Muster'){
  if(t-c.since<14&&(t-c.since<4||army.filter(u=>dist(u,c.meet)<10).length<army.length*.75)){
   for(const u of army)move(s,order,u,point(c.meet,target,...slot(c,u)))
   return
  }
  c.phase='Advance';c.since=t
  if(!foe.id)message(s,p.nation+' is marching · '+(caesar?'Infantry and flankers':'Concentrated assault'))
 }
 const front=army.reduce((a,b)=>dist(a,objective)<dist(b,objective)?a:b)
 const visible=enemies.filter(v=>dist(v,mid)<32||dist(v,front)<24)
 const contacts=visible.filter(v=>v.hp>0&&v.atk&&(!items[v.def].civ)&&army.some(u=>dist(v,u)<=Math.max(v.range+v.r+2,13+skill*2)))
 const hostile=contacts.filter(v=>v.kind==='u')
 const active=army.filter(u=>dist(u,front)<24||contacts.some(v=>dist(v,u)<16))
 const own=sum(active,u=>strength(u,s)),other=sum(contacts,u=>strength(u,s))
 c.odds=Math.round(100*own/Math.max(1,own+other))
 const close=dist(front,objective)<18+objective.r
 if(dist(mid,target)<c.best-3){c.best=dist(mid,target);c.progress=t}
 const far=dist(mid,home)>25
 const broken=army.length<=c.initial*[.22,.34,.45][skill]
 const outmatched=contacts.length&&c.odds<[23,34,41][skill]
 const overrun=contacts.length&&c.odds<20
 c.checks=outmatched?1+(c.checks||0):0
 const stale=t-c.progress>100+dist(home,target)*.12&&!army.some(u=>u.action==='attack')
 if(far&&(broken||overrun||c.checks>=2||stale)&&!(close&&target.hp<target.max*.09&&!overrun)){
  cast(s,army,hostile,skill,cry)
  recall(s,p,c,army,home,ward,order,message,stale?'route blocked':broken?'heavy losses':'outnumbered')
  return
 }
 const inBattle=contacts.length>0||close
 if(inBattle){
  c.phase='Engage';c.fightAt??=t
  cast(s,army,hostile,skill,cry)
  const elapsed=t-c.fightAt
  const exposed=hostile.some(v=>army.some(u=>u.wing==='bow'&&dist(v,u)<5))
  if(!hostile.length||elapsed>=(caesar?7:4)||c.odds<46||exposed)c.committed=true
  const fighting=[]
  for(const u of army){
   // Caesar holds a fresh line against breakthroughs. Napoleon releases
   // cavalry into the gap after the first salvo, while the guns stay central.
   if(!c.committed&&(caesar?u.wing==='reserve':u.wing==='horse')){
    move(s,order,u,point(mid,objective,-6,c.sign*(caesar?u.file*1.5:7+u.file)))
   }else if(caesar&&u.wing==='horse'&&skill&&elapsed<3&&hostile.length&&dist(u,objective)>9){
    move(s,order,u,point(mid,objective,6,c.sign*10))
   }else fighting.push(u)
  }
  fight(s,fighting,visible,objective,c,order)
  return
 }
 c.phase='Advance';c.fightAt=null;c.committed=false
 let dest=objective
 if(s.map.volcano&&skill){
  const status=eruption(s)
  let closest=76,vent=null
  if(status.warning||status.active)for(const v of vents(s.map)){
   const away=dist(mid,v)
   if(away<closest){closest=away;vent=v}
  }
  if(vent){
   if(!c.detour||c.detour.cx!==vent.x||c.detour.cz!==vent.z){
    c.detour={...point(vent,target,5,c.sign*(vent.r+12)),cx:vent.x,cz:vent.z}
   }
   if(dist(mid,c.detour)>7)dest=c.detour
  }else c.detour=null
 }
 // Synchronise the column with its slowest weapon. Rear stragglers can
 // catch up without repeatedly changing destinations on long maps.
 const gap=dist(mid,dest),near=gap<38
 for(const u of army){
  const [ahead,side]=slot(c,u,near)
  const lag=dist(u,dest)-gap+ahead
  let pace=c.pace*clamp(1+.076*lag,.45,1.55)
  const stage=point(dest,home,9-ahead,-side)
  if(s.map.wet(stage.x,stage.z)){stage.x=dest.x;stage.z=dest.z}
  if(near&&dist(u,stage)<2)hit(s,order,u,objective)
  else move(s,order,u,stage,pace,true)
 }
}

// Re-evaluate the mix when a training slot opens. The score is a deficit
// relative to the field army, so losses and enemy composition change orders.
export function recruit(s,p,{troops,foeArmy,buildings,choices,produce,fee,bank,gate}){
 const c=initCommand(s,p),skill=s.cfg.level
 if(s.time<p.next)return
 p.next=s.time+[17,10,6][skill]
 const army=troops.filter(usable),defending=c.phase==='Defend',caesar=c.style==='caesar'
 const need=army.length<[13,23,33][skill]
 const replaceBattery=c.losses&&gate&&!army.some(u=>arm(u)==='battery')&&s.time>=(p.replaceAt||0)
 const paid=i=>Object.entries(fee(p,i)).every(([k,n])=>p.stock[k]>=n+
    ((defending||army.length<8||i.siege&&replaceBattery)?0:bank[k]||0))
 const available=buildings.filter(v=>!v.site&&!v.up&&!v.queue.length)
 const byRole=job=>army.filter(v=>arm(v)===job).length
 const badSight=s.w.rain||['Blizzard','Fog'].includes(s.w.kind)
 const bows=foeArmy.filter(u=>arm(u)==='bow').length,horse=foeArmy.filter(cavalry).length
 const target=Math.max(9,army.length+1)
 const weight={
  battery:(caesar?.11:.19)*target+Number(gate)-byRole('battery')+(byRole('battery')?0:3),
  horse:.16*target-byRole('horse')+skill*Math.min(2,bows*.17),
  bow:(badSight?.13:.3)*target-byRole('bow'),
  line:(caesar?.48:.36)*target-byRole('line')+skill*Math.min(2,horse*.16)
 }
 let best=-Infinity,choice
 const firstEngine=!c.wave&&s.time<115&&!byRole('battery')&&buildings.some(b=>b.def===B[29].id)
 if(need)for(const b of available){
  if(![B[26],B[27],B[28],B[29],B[66],B[67],B[69]].includes(items[b.def]))continue
  for(const i of choices(p,b)){
   if(firstEngine&&p.cap-p.pop-p.queued<5&&!i.siege)continue
   if(isTech(i)||i.civ||i.ship||!parseFloat(i.m.Attack)||!paid(i)||p.pop+p.queued+i.pop>p.cap)continue
   const job=i.siege?'battery':parseFloat(i.m.Range)>7?'bow':i.horse?'horse':'line'
   let score=weight[job]+Math.min(1.25,parseFloat(i.m.Attack)/36)
   const family=rangedFamily(i)
   if(family){
    // Reward useful counters, but conserve resources needed for the next age.
    const advantage=foeArmy.reduce((a,v)=>a+rangedMatchup(family,items[v.def],v)-1,0)/Math.max(1,foeArmy.length)
    const cost=Object.entries(fee(p,i)).reduce((a,[k,n])=>a+n*(1+n/Math.max(1,p.stock[k]-(bank[k]||0),n)),0)
    const dps=parseFloat(i.m.Attack)/rangedBonuses(i).cycle
    score+=advantage*(1+skill)+Math.min(.6,6*dps/cost)
   }
   if(job==='battery'){
    if(/Ladder|Mantlet|Siege tower/.test(i.title)||byRole(job)>=Math.ceil(target*.25))continue
    score+=i.role==='siege-ram'?(gate&&caesar?3:-2):caesar?0:1.6
    if(!caesar&&i.role==='anti-siege')score-=.5
   }
   if(i.role==='spear'&&horse>=2)score+=1.2
   if(i.s==='unique'&&!army.some(v=>v.def===i.id))score+=.42
   if(i.s==='warriors'&&+i.x===5&&p.order%5===1)score+=.85
   if(army.some(v=>v.def===i.id))score-=.41
   if(score>best){best=score;choice={b,i}}
  }
 }
 if(choice&&!produce(s,choice.b,choice.i)){
  p.order++
  if(choice.i.siege&&replaceBattery)p.replaceAt=s.time+180
 }
 if(skill&&s.time>=(p.studyAt||100)&&army.length>=9){
  for(const lab of available){
   if(![31,32,58,59,61,62,63].some(j=>B[j].id===lab.def))continue
   const tech=choices(p,lab).find(i=>isTech(i)&&paid(i))
   if(tech&&!produce(s,lab,tech)){p.studyAt=s.time+(skill===2?65:120);break}
  }
 }
}
