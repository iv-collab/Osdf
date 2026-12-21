import {crater} from './caldera.js'
import {returnGear} from './treasure.js'
// A Norse settlement has a serializable ledger. Keep world objects out of it:
// the same code runs for a player, a rival and the winter clan on team −3.
import {B,items,worker,main,isTech,dist,clamp} from './world.js'
import {spawnViking,VIKING_ROLES,VIKINGS} from './vikings.js'
import {royalOptions,royalOrder,sites} from './vikingMuster.js'
import {CLAN_CAP,clanPopulation,clanBuild} from './clan-growth.js'
import {clanDistricts} from './clan-districts.js'
import {recruitClan,clanDuties,CLAN_RECRUIT_RATE,clanClock} from './clan-units.js'
import {foot,isWall,clearance} from './walls.js'
import {hostile} from './alliance.js'

const stories=[
 ['forage','Björn’s Forage',1000,'Restore infantry health','Infantry +10% health, charge range +2 m'],
 ['village','Falkr’s Village',6,'Add Longhouse attachments','Workers arrive 2 s sooner, attachments cost 20% less'],
 ['raid','Hrafn’s Raid',2,'Destroy economic or research buildings','Research costs 15% less, automatic research takes 45 s less'],
 ['trade','Jörmungandr’s Trade',1000,'Earn gold from trade','Ships and siege weapons cost 8% less'],
 ['hunt','Jofurr’s Hunt',3000,'Gather boar, deer or shore fish with villagers','Villagers gather 10% faster and carry 5 more'],
 ['forester','Ulfr’s Forester',25,'Recruit infantry','Melee infantry +5 torch damage and +1 m torch range'],
 ['temple','Dreki’s Temple',1,'Build Gullinn Temple','Berserkers train 10% faster at Sacred Groves']
].map(([key,name,goal,task,bonus])=>({key,name,goal,task,bonus}))
const extensions=[
 ['farm','Farmstead',1,{wood:80},500,6,'Two vegetable plots at 145% farm yield. Accepts food deliveries.'],
 ['bees','Bee Skeps',1,{wood:80,food:35},500,6,'Produces 50 gold per minute.'],
 ['loom','Pasture & Loom',2,{wood:140,food:100},750,1,'Free armour research starting in Era II.'],
 ['smith','Smithy',2,{wood:140,iron:80},750,1,'Free damage research starting in Era II.']
].map(([key,name,era,cost,hp,limit,effect])=>({key,name,era,cost,hp,limit,bonus:effect+' +'+hp+' health. Limit '+limit+'.'}))
// The forge and loom advance one tier at a time. Researching the same
// technology elsewhere cancels its automatic timer without charging twice.
const technology=[
 ['bondi','Bondi Forester',1,26,{food:60,gold:45},'Each Bondi gathers 10 wood per minute, up to 250.'],
 ['welding','Forge Welding',2,31,{iron:70,gold:50},'Infantry, cavalry and emplacements deal +1 damage.','smith',1],
 ['tunics','Heavy Tunics',2,32,{food:80,gold:50},'Non-siege troops gain +1 armour.','loom',1],
 ['ulfberht','Ulfberht Swords',2,26,{iron:100,gold:80},'Hirdmen deal +5 sword damage.'],
 ['turnshoes','Turnshoes',2,26,{food:90,gold:65},'Melee infantry move 15% faster and charge 20% harder.'],
 ['farmathr','Farmathr',2,4,{food:70,gold:55},'Traders and trade ships gain 25% health and 10% speed.'],
 ['oars','Extra Oars',2,30,{wood:110,gold:50},'Longships gain 6 berths and +1 damage.'],
 ['leding','Leding',2,30,{wood:80,gold:80},'Each Longhouse in dock influence raises ship production 5%, up to 20%.'],
 ['sunstones','Sunstones',2,30,{stone:65,gold:55},'Ships gain 50% vision and 15% speed.'],
 ['ash','Bone Ash Steel',3,31,{iron:110,gold:80},'Weapon damage bonus rises to +2.','smith',2],
 ['shirts','Mail Shirts',3,32,{iron:95,gold:80},'Armour bonus rises to +2.','loom',2],
 ['hamrammr','Hamrammr',3,26,{food:120,gold:95},'Berserkers enrage at half health and heal 50% more.'],
 ['hagl','Hagl Brodda',3,27,{wood:130,gold:95},'Archers fire two extra arrows nearby, each at −4 damage.'],
 ['barding','Ship Barding',3,30,{iron:100,gold:75},'Warships gain 25% health and +1 ranged armour.'],
 ['snaeri','Snaerisspjot',3,30,{wood:100,iron:80},'Drakkar spears gain +2 damage and +1 m range.'],
 ['crucible','Crucible Steel',4,31,{iron:155,gold:120},'Weapon damage bonus rises to +3.','smith',3],
 ['lamellar','Lamellar Plating',4,32,{iron:150,gold:100},'Armour bonus rises to +3.','loom',3],
 ['keel','Reinforced Keel',4,30,{wood:150,gold:115},'Ships gain 25% health and +1 ranged armour.'],
 ['leikr','Leikr Training',4,39,{food:180,gold:140},'Melee infantry gain 15% damage, 20% health and 0.3 m reach.'],
 ['folkekirken','Folkekirken',4,null,{stone:175,gold:160},'Raise population and its limit by 10, to 220.']
].map(([key,name,era,station,cost,bonus,line,tier])=>({key,name,era,station,cost,bonus,line,tier}))
const enabled=p=>p?.nation==='Vikings'&&!p.dead
const built=(u,i)=>u.kind==='b'&&u.def===i.id&&!u.site&&u.hp>0
const hall=u=>built(u,B[52])||u.viking==='hall'&&u.kind==='b'&&!u.site&&u.hp>0
const grove=u=>u.viking==='grove'||u.norse==='gullinn'
const villager=u=>u.kind==='u'&&(u.def===worker.id||u.viking==='villager')
const trader=u=>u.kind==='u'&&/trad/i.test(items[u.def].role)
const active=(s,p)=>s.things.filter(u=>u.team===p.id&&u.hp>0&&!u.site)
const emptyState=()=>({progress:{},done:{},villagers:true,berserkers:true,living:true,recruit:0,bellAt:0})
const sagaGoal=(p,t)=>p.id<=VIKINGS&&t.key==='village'?4:t.goal
const stoneCount=p=>stories.filter(t=>p.norse.done[t.key]).length
const canPay=(p,cost)=>Object.keys(cost).every(k=>p.stock[k]>=cost[k])
const pay=(p,cost)=>{for(const k in cost)p.stock[k]-=cost[k]}
const scaleCost=(cost,f)=>Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,Math.ceil(v*f-1e-8)]))
const notify=(s,p,msg)=>{
 if(p.id!==0||!s.logs)return
 s.logs.unshift({time:s.time,msg});s.logs.length=Math.min(8,s.logs.length)
}
const choose=(v,list)=>list.reduce((best,a)=>!best||dist(v,a)<dist(v,best)?a:best,null)
function mark(s,p){
 const manor=s.things.find(u=>u.team===p.id&&u.hp>0&&(u.id===p.hallId||u.def===main.id))
 if(manor)manor.stones=stoneCount(p)
}
export function initNorse(s,p){
 if(!enabled(p))return
 p.mods??={}
 if(!p.norse){
  p.norse=emptyState()
  // Previously existing troops do not count as new recruits on a reload.
  for(const u of active(s,p))if(foot(u))u.norseOwner=p.id
 }
 if(p.id<=VIKINGS){p.cap=CLAN_CAP;p.pop=clanPopulation(s,p);p.queued=0}
 mark(s,p)
 return p.norse
}
export function norseEvent(s,p,key,amount=1){
 if(!enabled(p)||!p.norse||!Number.isFinite(amount)||amount<=0)return
 const n=p.norse,story=stories.find(r=>r.key===key)
 if(!story||n.done[key])return
 const goal=sagaGoal(p,story)
 n.progress[key]=Math.min(goal,(n.progress[key]||0)+amount)
 if(n.progress[key]+1e-7<goal)return
 n.done[key]=true
 p.mods[key]=true
 mark(s,p)
 notify(s,p,story.name+' Saga · '+story.bonus)
}
const ceiling=p=>p.id<=VIKINGS?CLAN_CAP:p.era<4?200:210+(p.mods?.folkekirken?10:0)
export function norseCap(p,base){
 if(!enabled(p)||!p.norse)return Math.min(120,base)
 if(p.id<=VIKINGS)return CLAN_CAP
 // Standard recount has already granted eight places per village hall.
 const bonus=17*(p.counts?.[B[52].title]||0)+(p.norse.rikets||p.norse.cathedral?10:0)+(p.mods?.folkekirken?10:0)
 return Math.min(ceiling(p),base+bonus)
}
export function norseCost(p,i,cost){
 if(!enabled(p)||!p.norse)return cost
 const n=p.norse
 let f=1
 if(i.ship||i.siege){
  if(n.done.trade)f*=.92
  if(i.ship)f*=1-.04*Math.min(4,n.docks||0)
 }
 if(isTech(i)||i.norseTech){
  if(n.done.raid)f*=.85
  if(n.baugr&&(i.station===26||i.k===B[26].n))f*=.85
  if(n.rikets&&(i.tier||i.s==='upgrades'&&/Barracks|Archery range|Stable/.test(i.k)))f*=.5
 }
 return f===1?cost:scaleCost(cost,f)
}
export function norseIncome(s,p,inc){
 if(!enabled(p)||!p.norse)return
 let bondi=0
 const weather=s.w.winter?0:s.w.rain?1.25:s.w.kind==='Drought'?.7:s.w.kind==='Sun'?1.1:1
 for(const u of s.things){
  if(u.team!==p.id||u.hp<=0||u.site)continue
  if(u.viking==='bondi')bondi++
  if(!u.attachment||!hall(u))continue
  const factor=u.boosted?1.5:1
  if(u.attachment==='bees')inc.gold+=factor*50/60
  if(u.attachment==='farm')inc.food+=2*2.1*1.45*weather*factor
 }
 if(p.mods.bondi)inc.wood+=Math.min(25,bondi)/6
}
function snapshot(s,p){
 const own=active(s,p),halls=own.filter(hall),groves=own.filter(grove)
 const priests=own.filter(u=>u.viking==='volur'&&u.kind==='u'&&!u.up&&!u.post)
 const sites=own.filter(u=>built(u,B[41])&&!grove(u)&&!u.up)
 const workers=own.filter(villager)
 const capital=own.find(u=>u.id===p.hallId||u.def===main.id)
 const villagers=workers.length+own.reduce((n,u)=>n+(u.passengersCiv||0),0)
 const capacity=(p.id<=VIKINGS?0:10)+10*halls.length
 const seconds=Math.max(1,12-(p.norse.done.village?2:0)-(p.id<=VIKINGS&&p.mods.folkekirken?2:0))
 return {own,halls,groves,priests,sites,workers,capital,villagers,capacity,seconds}
}
function unmet(p,row,cost){
 if(row.era>p.era)return 'Requires Era '+row.era
 if(!canPay(p,cost))return 'Insufficient resources'
 return ''
}
function techRow(p,group,t){
 const cost=norseCost(p,{...t,norseTech:true},t.cost),done=!!p.mods[t.key]
 const stationed=t.station==null?p.norse.cathedral:
   t.station===26&&p.norse.baugr||group.own.some(u=>built(u,B[t.station]))
 const prior=t.tier>1&&technology.find(r=>r.line===t.line&&r.tier===t.tier-1)
 const reason=done?'Researched':prior&&!p.mods[prior.key]?'Requires '+prior.name:
  !stationed?'Requires '+(t.station==null?'Kongens Dør Cathedral':B[t.station].title):unmet(p,t,cost)
 if(p.id<=VIKINGS&&t.key==='folkekirken')return {...t,done,cost,reason,bonus:'Villagers arrive 2 seconds sooner. The clan supports up to 100 units.'}
 return {...t,done,cost,reason}
}
function extensionRow(p,group,e){
 const cost=scaleCost(e.cost,p.norse.done.village?.8:1)
 const reason=group.halls.filter(h=>h.attachment===e.key).length>=e.limit?'Limit reached':
  !group.halls.some(h=>!h.attachment&&!h.up)?'Needs an empty Longhouse':unmet(p,e,cost)
 return {...e,cost,reason}
}
function groveRow(p,g){
 const reason=p.era<2?'Requires Era II':g.groves.filter(u=>u.viking==='grove').length>=3?'Grove limit reached':
  !g.sites.length?'Build a Sacred site':!g.priests.length?'Recruit a Völur':''
 return {key:'grove',name:'Establish Sacred Grove',bonus:'Sacrifice a Völur on a Sacred site. Nearby troops gain +1 armour and heal 2 HP/s. Trains Berserkers.',reason}
}
function powers(s,p,g){
 const n=p.norse
 const toggle=(key,name,bonus)=>({key,name:(n[key]?'Pause ':'Resume ')+name,bonus,reason:''})
 return [
  toggle('villagers','villagers','Automatic free recruitment from the capital. Each Longhouse adds 10 villagers and 25 population spaces.'),
  toggle('berserkers','Berserkers','Free recruitment at all active Sacred Groves.'),
  toggle('living','Living Off the Land','Wounded infantry use 1 nearby food every 3 s to recover health.'),
  {key:'bell',name:'Ring the Town Bell',bonus:'Call villagers home to the nearest tower, hall or manor.',reason:n.bellAt>s.time?'Ready in '+Math.ceil(n.bellAt-s.time)+' s':!g.workers.length?'No villagers':''},
  ...royalOptions(s,p).map(a=>({...a,bonus:a.description,reason:a.reason||''}))
 ]
}
export function norsePanel(s,p){
 if(!enabled(p)||!p.norse)return null
 const n=p.norse,g=snapshot(s,p)
 const rate=p.id<=VIKINGS?CLAN_RECRUIT_RATE:1
 return {
  villagers:g.villagers,capacity:g.capacity,seconds:Math.max(0,Math.ceil((g.seconds-n.recruit)/rate-1e-8)),maximum:ceiling(p),stones:stoneCount(p),
  groves:g.groves.length,volur:g.priests.length,boosted:g.halls.filter(h=>h.boosted).length,
  halls:g.halls.map((h,j)=>{
   const study=technology.find(a=>a.key===h.study&&!p.mods[a.key])
   const name=h.nickname&&h.nickname!=='Longhouse'?h.nickname:'Longhouse '+(j+1)
   const seconds=study?Math.max(0,Math.ceil((studyDuration(p,study)-h.elapsed)/(h.boosted?1.5:1))):0
   return {id:h.id,name,attachment:h.attachment||'',boosted:!!h.boosted,study:study?.name||'',seconds}
  }),
  sagas:stories.map(t=>({...t,goal:sagaGoal(p,t),count:Math.floor(n.progress[t.key]||0),done:!!n.done[t.key]})),
  attachments:extensions.map(t=>extensionRow(p,g,t)),
  techs:technology.map(t=>techRow(p,g,t)),
  abilities:powers(s,p,g),grove:groveRow(p,g)
 }
}
function learn(s,p,t){
 p.mods[t.key]=true
 if(t.line)p.mods[t.line==='loom'?'mailArmor':'ironDamage']=t.tier
 if(t.key==='folkekirken')p.cap=Math.min(ceiling(p),p.cap+10)
}
function attach(s,p,h,e){
 pay(p,e.cost)
 h.attachment=e.key
 h.max+=e.hp;h.hp+=e.hp
 norseEvent(s,p,'village',1)
}
function convert(s,p,g){
 const site=g.sites[0],priest=choose(site,g.priests)
 // Conversion creates no corpse, player kill credit or loot.
 returnGear(p,priest)
 priest.dead=true;priest.gone=true;priest.hp=0;s.index.delete(priest.id);s.paths?.delete(priest.id)
 p.pop=Math.max(0,(p.pop||0)-(p.id<=VIKINGS?1:items[priest.def].pop))
 Object.assign(site,{viking:'grove',nickname:'Sacred Grove',offering:priest.id,quietSince:s.time,growth:0})
}
function walkTo(u,b,map){
 const a=Math.atan2(u.x-b.x,u.z-b.z),r=b.r+u.r+.42
 u.task='walk';u.target=0;u.enemy=0;u.path=null;u.resume=null;u.progress=0
 u.goal={x:clamp(b.x+r*Math.sin(a),1,map.size-1),z:clamp(b.z+r*Math.cos(a),1,map.size-1)}
}
export function norseAction(s,p,key,id){
 if(!enabled(p)||!p.norse)return 'Requires the Vikings'
 const panel=norsePanel(s,p),g=snapshot(s,p)
 const row=[...panel.techs,...panel.attachments,...panel.abilities,panel.grove].find(a=>a.key===key)
 if(!row||row.reason)return row?.reason||'Unknown order'
 if(panel.attachments.includes(row)){
  const h=g.halls.find(v=>!v.attachment&&!v.up&&(id==null||v.id===+id))
  if(!h)return 'Choose an empty Longhouse'
  attach(s,p,h,row)
  return row.name+' added'
 }
 if(panel.techs.includes(row)){
  pay(p,row.cost);learn(s,p,row)
  return row.name+' researched'
 }
 if(key==='grove'){convert(s,p,g);return 'A Völur established a Sacred Grove'}
 if(key==='bell'){
  const shelters=g.own.filter(u=>hall(u)||u===g.capital||built(u,B[49])||built(u,B[46]))
  if(!shelters.length)return 'No shelter available'
  for(const u of g.workers)if(!u.up&&!u.post)walkTo(u,choose(u,shelters),s.map)
  p.norse.bellAt=s.time+30
  return 'Villagers called to shelter'
 }
 if(['call','procession'].includes(key))return royalOrder(s,p,key)||row.name
 p.norse[key]=!p.norse[key]
 return row.name
}

// Free recruits wait for population space and a passable exit. A blocked
// building cannot create units inside walls, on a tree, or in the river.
function freeRecruit(s,p,b,key,spawn,contract){
 const m=s.map,i=contract?.unit||VIKING_ROLES[key].unit,r=i.radius
 const clan=p.id<=VIKINGS,spaces=clan?1:i.pop
 if(p.pop+p.queued+spaces>p.cap)return
 const neighborhood=b.r+(clan?25:15)
 const near=q=>Math.abs(q.x-b.x)<neighborhood&&Math.abs(q.z-b.z)<neighborhood
 const obstacles=s.things.filter(v=>v.hp>0&&near(v))
 const resources=s.nodes.filter(v=>v.amount>0&&near(v))
 const gate=clan&&p.norse.gateLot
 if(clan)for(const v of s.wild)if(v.amount>0&&near(v))resources.push(v)
 // The outer rings have more circumference. Sample them densely enough
 // for the final recruits even on a crowded one-hall coastal headland.
 for(let j=0;j<(clan?1100:90);j++){
  const ring=clan?j<360?Math.floor(j/36):10+Math.floor((j-360)/185):Math.floor(j/18)
  const a=(b.angle||0)+2.39996323*j,d=b.r+1.25+ring*1.3
  const q={x:b.x+Math.sin(a)*d,z:b.z+Math.cos(a)*d}
  if(Math.min(q.x,q.z,m.size-q.x,m.size-q.z)<r+1)continue
  if(Math.abs(q.x-m.river(q.z))<m.half(q.z)+r+.4||crater(m,q.x,q.z,1))continue
  // Match clanLot's clearance so an idle recruit cannot block gate construction.
  if(gate&&dist(gate,q)<gate.r+r+.26)continue
  if(obstacles.some(v=>(isWall(v)?clearance(v,q):dist(v,q)-v.r)<r+.15))continue
  if(resources.some(v=>dist(v,q)<v.r+r+.1))continue
  if(clan&&(m.dry?.(q.x,q.z,r+.15)===false||s.sites?.some(v=>dist(v,q)<v.r+r+.2)||m.bases.some(v=>dist(q,v)<18)))continue
  const u=VIKING_ROLES[key]?spawnViking(s,p,key,q.x,q.z,spawn):spawn(s,p,i,q.x,q.z)
  p.pop+=spaces
  if(clan){
   if(contract){u.nickname=contract.name;u.clanRole=key}
   u.resident=true
   u.angle=a
   if(key==='villager'){u.task='borough';u.angle+=Math.PI}
   else if(u.atk)u.task='hold'
  }
  return u
 }
}

// Split residents among the Longhouses. A surrounded exit must not stall
// recruitment at the other end of the district.
function settle(s,p,g,key,spawn,contract){
 for(let j=0;j<g.halls.length;j++){
  const h=g.halls[(p.pop+j)%g.halls.length]
  const u=freeRecruit(s,p,h,key,spawn,contract)
  if(u)return u
 }
}

function boostHalls(s,p,g){
 const available=new Set(g.halls)
 for(const h of g.halls)h.boosted=false
 for(const priest of g.priests){
  // Respect manual orders, and share the blessing if several Völur are present.
  const candidates=[...available],nearest=choose(priest,candidates)
  if(!nearest){priest.boostHall=0;continue}
  const previous=candidates.find(v=>v.id===priest.boostHall)
  let target=previous||nearest
  const idle=(!priest.task||priest.task==='idle')&&!priest.enemy
  if(!previous||s.time>=priest.rotateAt&&idle){
   if(previous&&candidates.length>1){
    const j=candidates.indexOf(previous)
    target=candidates[(j+1)%candidates.length]
   }
   priest.boostHall=target.id
   priest.rotateAt=s.time+25
  }
  available.delete(target)
  const d=dist(priest,target)
  if(d<=12)target.boosted=true
  if(idle&&d>target.r+2&&p.id>VIKINGS)walkTo(priest,target,s.map)
 }
}

const studyDuration=(p,t)=>120-(p.era>t.era?60:0)-(p.norse.done.raid?45:0)
function study(s,p,h,dt){
 const line=h.attachment
 if(!['smith','loom'].includes(line))return
 const t=technology.find(a=>a.line===line&&a.era<=p.era&&!p.mods[a.key])
 if(!t){h.study='';h.elapsed=0;return}
 if(h.study!==t.key){h.study=t.key;h.elapsed=0}
 h.elapsed+=dt*(h.boosted?1.5:1)
 if(h.elapsed<studyDuration(p,t))return
 learn(s,p,t)
 h.study='';h.elapsed=0
 notify(s,p,t.name+' completed at the Longhouse')
}

function nurture(s,p,b,dt,spawn){
 if(s.things.some(v=>v.hp>0&&v.kind==='u'&&hostile(s,p.id,v.team)&&dist(v,b)<=15))b.quietSince=s.time
 b.quietSince??=s.time
 if(s.time-b.quietSince>=30)b.hp=Math.min(b.max,b.hp+5*dt)
 if(!p.norse.berserkers)return
 const time=dt*(p.norse.done.temple?1.1:1)
 const growth=p.id<=VIKINGS?clanClock(b.growth,60,time):Math.min(60,(b.growth||0)+time)
 b.growth=Math.min(60,growth)
 if(b.growth>=60&&freeRecruit(s,p,b,'berserk',spawn)){
  b.growth=growth-60
  notify(s,p,'Berserker joined from the Sacred Grove')
 }
}

// A unit receives permanent bonuses once. Restoring a saved battle, unloading
// a ship or dismounting must never multiply a previously granted bonus.
function train(p,u){
 if(p.mods.forage&&!u.bearGift){
  const amount=Math.round(u.max*.1)
  u.max+=amount;u.hp+=amount;u.bearGift=true
 }
 if(u.range>4)return
 if(p.mods.turnshoes&&!u.turnshoes){u.spd*=1.15;u.turnshoes=true}
 if(p.mods.leikr&&!u.leikr){
  const amount=Math.round(u.max*.2)
  u.max+=amount;u.hp+=amount;u.range+=.3;u.leikr=true
 }
}
function tend(s,p,g,dt){
 let sources
 const n=p.norse
 for(const u of g.own){
  if(u.kind==='b'){
   if(n.valdemar&&!u.danevirke&&[B[43],B[50],B[56]].includes(items[u.def])){
    u.max+=1000;u.hp+=1000;u.danevirke=true
   }
   continue
  }
  if(trader(u)&&!(s.w.winter&&items[u.def].ship))norseEvent(s,p,'trade',dt)
  if(u.kind!=='u'||items[u.def].ship)continue
  const infantry=foot(u)
  if(infantry&&u.norseOwner!==p.id){
   u.norseOwner=p.id
   if(!u.hero&&!u.guard&&u.converted==null)norseEvent(s,p,'forester')
  }
  const recovered=infantry&&u.norseMax===u.max?Math.max(0,u.hp-u.norseHP):0
  const before=u.hp
  if(g.groves.some(b=>dist(b,u)<=12)){
   u.hamingjaUntil=s.time+1.1
   u.hp=Math.min(u.max,u.hp+dt*2)
  }
  if(!infantry)continue
  if(n.living&&u.hp<u.max&&!u.post){
   if(!(u.livingUntil>s.time)){
    if(!sources){
     sources=s.nodes.filter(v=>v.type==='food'&&v.amount>=1)
     for(const v of s.wild)if(v.amount>=1&&!(v.species==='fish'&&s.w.winter))sources.push(v)
    }
    const source=sources.find(v=>v.amount>=1&&Math.abs(u.x-v.x)<=5&&dist(u,v)<=3+v.r)
    if(source){
     source.amount-=1;u.livingUntil=s.time+3
     if(!source.amount&&source.species==='fish')source.returnAt=s.time+90
    }
   }
   if(u.livingUntil>s.time)u.hp=Math.min(u.max,u.hp+.4*dt*Math.min(4,p.era))
  }
  norseEvent(s,p,'forage',recovered+u.hp-before)
  train(p,u)
  u.norseHP=u.hp;u.norseMax=u.max
 }
}

function manageClan(s,p,g,dt,spawn){
 const n=p.norse,h=g.capital
 if(!h)return
 p.cap=CLAN_CAP;p.queued=0;p.pop=clanPopulation(s,p)
 if(!n.settled){
  n.settled=true
  // The independent clan has no player economy or landmark queue. It starts
  // with enough supplies for one Smithy and researches further tiers in place.
  if(!h.attachment){
   p.stock.wood+=140;p.stock.iron+=80
   attach(s,p,h,extensions.find(e=>e.key==='smith'))
  }
  if(!g.priests.length)freeRecruit(s,p,h,'volur',spawn)
 }
 // The existing camp stipend guarantees recovery after a rout. Workshops
 // and farms scale with surviving villagers, excluding those aboard ships.
 const hands=g.workers.length
 const inc={gold:.4+hands*.092,food:.45+hands*.325,wood:.3+hands*.135,iron:.25+hands*.081}
 norseIncome(s,p,inc)
 for(const k in inc)p.stock[k]+=inc[k]*dt
 clanBuild(s,p,g,spawn,sites.find(v=>v.key==='hall').cost)
 clanDistricts(s,p,g,spawn,sites,dt)
 if(!groveRow(p,g).reason){
  convert(s,p,g)
  g.priests=g.priests.filter(v=>v.hp>0)
  g.own=g.own.filter(v=>v.hp>0)
 }
 const vacant=g.halls.find(v=>!v.attachment)
 if(vacant){
  const choice=['farm','bees','loom'].find(key=>!g.halls.some(h=>h.attachment===key))
  const e=extensions.find(v=>v.key===choice)
  if(e&&canPay(p,e.cost))attach(s,p,vacant,e)
 }
 // Recruits wait for an open berth or a dry exit. Reserving each slot
 // here lets the free Grove and worker cycles share the same census.
 const recruit=(key,at,q,c)=>{
  if(p.pop>=CLAN_CAP)return
  if(q){
   const u=VIKING_ROLES[key]?spawnViking(s,p,key,q.x,q.z,spawn):spawn(s,p,c.unit,q.x,q.z)
   u.clanRole=key;u.nickname=c.name;u.angle=at.angle||0
   if(u.atk)u.task='hold'
   p.pop++
   return u
  }
  return (at&&freeRecruit(s,p,at,key,spawn,c))||settle(s,p,g,key,spawn,c)
 }
 recruitClan(s,p,g,dt,recruit)
 clanDuties(s,p,g,dt)
 if(n.studyAt>s.time)return
 n.studyAt=s.time+21
 for(const t of technology){
  if(p.mods[t.key]||t.era>p.era||t.line&&g.halls.some(h=>h.attachment===t.line))continue
  const row=techRow(p,g,t)
  // Small headlands retain the three traditional winter camp drills.
  if(row.reason&&!(p.active&&['hamrammr','hagl','turnshoes'].includes(t.key)))continue
  if(Object.keys(row.cost).some(k=>!(p.stock[k]>=row.cost[k]+(k==='stone'?0:80))))continue
  pay(p,row.cost);learn(s,p,t);return
 }
}
function manageRival(s,p,g){
 const n=p.norse
 if(n.purchaseAt>s.time)return
 n.purchaseAt=s.time+24
 const h=g.halls.find(v=>!v.attachment&&!v.up)
 if(h){
  const want=p.stock.food<240?'farm':p.stock.gold<180?'bees':p.era>=2?'smith':'farm'
  for(const key of new Set([want,'loom','bees','farm'])){
   const e=extensionRow(p,g,extensions.find(v=>v.key===key))
   if(e.reason||p.stock.wood-e.cost.wood<100)continue
   attach(s,p,h,e);return
  }
 }
 if(!groveRow(p,g).reason){convert(s,p,g);return}
 for(const t of technology){
  if(p.mods[t.key]||p.era<t.era||t.line&&g.halls.some(h=>h.attachment===t.line))continue
  const row=techRow(p,g,t)
  if(row.reason||Object.keys(row.cost).some(k=>p.stock[k]-row.cost[k]<80))continue
  pay(p,row.cost);learn(s,p,t);return
 }
}

export function norseTick(s,p,dt,spawn){
 if(!enabled(p)||!p.norse)return
 const n=p.norse,g=snapshot(s,p)
 if(p.id<=VIKINGS)manageClan(s,p,g,dt,spawn)
 p.mods.valdemar=!!n.valdemar
 if(n.gullinn||g.groves.some(u=>u.norse==='gullinn'))norseEvent(s,p,'temple')
 boostHalls(s,p,g)
 for(const h of g.halls)study(s,p,h,dt)
 for(const b of g.groves)nurture(s,p,b,dt,spawn)
 if(n.villagers&&g.capital&&g.villagers<g.capacity){
  const clan=p.id<=VIKINGS
  const work=clan?clanClock(n.recruit,g.seconds,dt):Math.min(g.seconds,n.recruit+dt)
  n.recruit=Math.min(g.seconds,work)
  if(n.recruit>=g.seconds&&(clan?settle(s,p,g,'villager',spawn):freeRecruit(s,p,g.capital,'villager',spawn)))n.recruit=work-g.seconds
 }
 tend(s,p,g,dt)
 if(p.id>0)manageRival(s,p,g)
}
