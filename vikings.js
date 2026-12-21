import {patrolClan,endPatrols} from './clan-patrol.js'
import {homePlots} from './fjord.js'
import {clanLot,clanLevy,deployRaider} from './clan-growth.js'
import {protectedRealm} from './viking-peace.js'
import {solidStone,stoneStops} from './stone-combat.js'
import {B,items,main,warrior,by,dist,clamp} from './world.js'
import {launchRaid,sailRaid,fitShip} from './longships.js'
import {YEAR} from './caldera.js'
import {isWall,clearance,foot} from './walls.js'
import {contactBlocker} from './nav.js'

// Array keys below the two free cities never enter the realm victory count.
// Preserve the original save slot. Additional clans live on the first one so
// JSON restores each clan exactly once despite dropping negative array keys.
export const VIKINGS=-3
const banners=[
 ['Raven','#864a2e','#fa9357'],['Wolf','#345666','#84c9ff'],
 ['Stag','#335a46','#63e8a4'],['Boar','#772e52','#fe8eca']
]
export const tribes=s=>s.vikings?[s.vikings,...(s.vikings.others||[])]:[]
export const clanInk=p=>banners[VIKINGS-p.id]?.[2]||banners[0][2]

export const VIKING_ROLES={
 bondi:{name:'Bondi',hp:330,atk:17,armor:6,range:2.4,spd:3.18,unit:by('newunits','Isles levy spearman'),
  description:'Nearby Bondi share a shield wall with 40 temporary health each. Double damage against cavalry and elephants.'},
 hird:{name:'Hirdman',hp:375,atk:23,armor:9,range:1.75,spd:2.85,unit:by('warriors','Swordsman'),
  description:'Heavy swordsman. Ulfberht Swords add 5 damage.'},
 volur:{name:'Völur',hp:150,atk:0,armor:1,range:0,spd:2.9,female:true,unit:by('civilians','Priest / Imam / Monk'),
  description:'Blesses Longhouses or can be sacrificed to establish a Sacred Grove.'},
 maiden:{name:'Shield Maiden',hp:360,atk:21,armor:7,range:12,spd:3.25,female:true,unit:by('newunits','Shield maiden'),
  description:'Gives nearby villagers +2 armor. Gains +2 damage and +25% speed near friendly buildings.'},
 knight:{name:'Jylland Knight',hp:380,atk:26,armor:8,range:2.25,spd:5.1,unit:by('unique','Norman knight'),
  description:'Heavy cavalry. Returns 10 gold upon death, or 25 with Valdemar.'},
 villager:{name:'Norse Villager',hp:95,atk:3,armor:1,range:1.5,spd:3.2,unit:by('civilians','Worker'),
  description:'Recruited automatically while there is space. Builds, repairs and gathers.'},
 skane:{name:'Skåne Crossbowman',hp:300,atk:23,armor:2,range:15,spd:3.05,unit:by('warriors','Crossbowman'),
  description:'Piercing bolts deal +50% damage to heavy units.'},
 ship:{name:'Longship',hp:480,atk:18,armor:5,range:16,spd:5.1,unit:by('ships','Longship'),
  description:'Transports troops. Each non-villager aboard adds 30 health and one arrow.'},
 drakkar:{name:'Drakkar',hp:560,atk:24,armor:7,range:14,spd:4.7,unit:by('ships','Dromon'),
  description:'Throwing axes and nets slow enemy ships. Snaerisspjot replaces axes with spears.'},
 knarr:{name:'Fishing Knarr',hp:320,atk:0,armor:4,range:0,spd:4.3,unit:by('newunits','Fishing boat'),
  description:'Fishes at shoals, returns catches to a Dock and can ferry a small crew.'},
 demo:{name:'Demolition Ship',hp:300,atk:0,armor:2,range:1,spd:5.2,unit:by('ships','Trireme'),
  description:'Detonate to damage nearby enemies.'},
 shield:{name:'Shield Bearer',hp:380,atk:15,armor:8,range:1.75,spd:3.15,unit:warrior(3,3),
  description:'Shield wall blocks 30% of incoming damage for this warrior and raiders within 4 m.'},
 axe:{name:'Axeman',hp:330,atk:21,armor:5,range:1.65,spd:3.2,unit:by('newunits','Hall-guard axeman'),
  description:'Rage raises attack by 35% for 4 seconds every 10 seconds in combat.'},
 berserk:{name:'Berserker',hp:350,atk:22,armor:3,range:1.65,spd:3.4,unit:by('unique','Berserker'),
  description:'Charge adds 65% speed and 60% impact damage. Below 25% health, rage heals 6 HP/s and raises damage by 35% for 6 s.'},
 bow:{name:'Raven Archer',hp:300,atk:15,armor:3,range:17,spd:3.4,unit:by('newunits','Skerry bowman'),
  description:'Long shots deal 40% more damage at 8 m or beyond.'},
 carl:{name:'Housecarl',hp:400,atk:20,armor:8,range:1.8,spd:3.05,unit:warrior(3,4),
  description:'Cleave hits up to 3 extra enemies within 3 m for 55% damage every 6 seconds.'}
}
for(const spec of Object.values(VIKING_ROLES))spec.def=spec.unit.id
export function spawnViking(s,p,key,x,z,spawn){
 const spec=VIKING_ROLES[key]
 if(!spec)throw Error('Unknown Norse role '+key)
 const u=spawn(s,p,spec.unit,x,z)
 const hp=Math.round(spec.hp*(1+(p.mods[spec.unit.ship?'hull':'health']||0)))
 Object.assign(u,{viking:key,nickname:spec.name,hp,max:hp,atk:spec.atk,range:spec.range,
   armor:spec.armor,spd:spec.spd,shieldUntil:0,skillUntil:0})
 if(spec.female)u.female=true
 if(spec.unit.ship)fitShip(s,p,u)
 return u
}
const distanceTo=(q,v)=>isWall(v)?clearance(v,q):dist(q,v)-v.r
const nearTown=(s,q,r)=>s.towns.some(t=>!t.dead&&Math.abs(q.x-t.x)<t.width/2+r&&Math.abs(q.z-t.z)<t.depth/2+r)
function dry(m,q,r){
 const {x,z}=q
 if(x<r+1||z<r+1||x>m.size-r-1||z>m.size-r-1)return false
 if((m.volcanoes||(m.volcano?[m.volcano]:[])).some(v=>dist(q,v)<r+v.r+2))return false
 if(m.dry)return m.dry(x,z,r+1.1)
 // Sample the meandering bank over the whole building, not only its centre.
 for(let dz=-r;dz<=r+.01;dz+=.75){
  if(Math.abs(x-m.river(z+dz))<m.half(z+dz)+Math.sqrt(Math.max(0,r*r-dz*dz))+1.35)return false
 }
 return true
}
function onRoad(m,q,r){
 return m.routes.some(([a,b,w])=>{
  const dx=b.x-a.x,dz=b.z-a.z
  const t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  return (q.x-a.x-t*dx)**2+(q.z-a.z-t*dz)**2<(r+w+.6)**2
 })
}

// Look for a coastal ridge out of the way of the three crossings. Bound the
// candidate count on large worlds. This search never consumes the combat RNG.
function campSite(s,clans){
 const m=s.map,n=m.size
 const edge=v=>Math.min(v.x,n-v.x,v.z,n-v.z)<52
 const resources=[...s.nodes,...s.wild].filter(v=>v.amount>0&&edge(v))
 const reserved=new Set(s.things.flatMap(u=>[u.harvest,u.target]))
 const slot=clans.length
 const bias=(s.cfg.seed+slot)%2===0?.34:.66
 const crowded=(q,gap)=>clans.some(p=>dist(p,q)<gap)
 const face=f=>(f-slot+4)%4
 let best,score=Infinity
 for(const f of [0,1,2,3]){
  for(let inset=8;inset<40;inset+=4){
   for(let a=8;a<n-7;a+=Math.max(3,Math.floor(n/110))){
    const q=[{x:a,z:inset},{x:a,z:n-inset},{x:inset,z:a},{x:n-inset,z:a}][f]
    let value=Math.abs(a/n-bias)*160+inset+face(f)*10
    if(value>=score||crowded(q,Math.max(26,n*.21))||!dry(m,q,6.1)||nearTown(s,q,8)||onRoad(m,q,5.9))continue
    if(m.bases.some(v=>dist(v,q)<31)||s.things.some(v=>v.hp>0&&distanceTo(q,v)<7.8))continue
    const blocked=resources.filter(v=>(v.x-q.x)**2+(v.z-q.z)**2<(v.r+6.2)**2)
    if(blocked.some(v=>v.type!=='wood'||reserved.has(v.id)))continue
    value+=blocked.length*40
    if(value>=score)continue
    const support=lookouts(s,q,resources)
    value+=[65,14,0][support.length]
    if(value<score){score=value;best={...q,blocked}}
   }
  }
 }
 // The four industrial citadels can leave only one narrow strip between
 // an outer gate and the boundary. Sweep that strip metre by metre before
 // giving up, retaining a gap around paths and all existing structures.
 if(!best&&m.mapScale===1){
  for(let x=7;x<=n-7;x++)for(let z=7;z<=n-7;z++){
   const q={x,z}
   if(!edge(q)||crowded(q,20)||!dry(m,q,5.86)||nearTown(s,q,7)||onRoad(m,q,5.45))continue
   if(m.bases.some(v=>dist(v,q)<28.5)||s.things.some(v=>v.hp>0&&distanceTo(q,v)<6.6))continue
   const blocked=[...s.nodes,...s.wild].filter(v=>v.amount>0&&(v.x-q.x)**2+(v.z-q.z)**2<(v.r+6.05)**2)
   if(blocked.some(v=>v.type!=='wood'||reserved.has(v.id)))continue
   const value=blocked.length*40+Math.abs(x-n*bias)+Math.min(z,n-z)
   if(value<score){score=value;best={...q,blocked}}
  }
 }
 if(!best)return null
 for(const v of best.blocked)v.amount=0
 return {x:best.x,z:best.z}
}

function lookouts(s,p,resources){
 const m=s.map,angle=Math.atan2(m.size/2-p.x,m.size/2-p.z)
 const local=resources.filter(v=>(v.x-p.x)**2+(v.z-p.z)**2<17*17)
 const sites=[]
 for(const flank of [-1,1]){
  for(const a of [.91,1.35,.55,1.85,2.4,1.1,2.7,.32,1.6,2.12]){
   const t=angle+flank*a,q={x:p.x+9.4*Math.sin(t),z:p.z+9.4*Math.cos(t)}
   if(!dry(m,q,2.5)||onRoad(m,q,2.3)||nearTown(s,q,5))continue
   if(m.bases.some(v=>dist(v,q)<30)||s.things.some(v=>v.hp>0&&distanceTo(q,v)<3.1))continue
   if(local.some(v=>dist(v,q)<v.r+2.55))continue
   if(sites.some(v=>dist(v,q)<5.4))continue
   sites.push({...q,angle:t})
   break
  }
 }
 return sites
}

function fortify(s,p,spawn){
 const m=s.map,angle=Math.atan2(m.size/2-p.x,m.size/2-p.z)
 const hall=spawn(s,p,B[52],p.x,p.z)
 Object.assign(hall,{viking:'hall',angle,nickname:p.banner+' Longhouse',max:3600,hp:3600,range:12,atk:17})
 p.hallId=hall.id
 const nearby=v=>v.amount>0&&Math.abs(v.x-p.x)<17&&Math.abs(v.z-p.z)<17
 for(const q of lookouts(s,p,[...s.nodes.filter(nearby),...s.wild.filter(nearby)])){
  const tower=spawn(s,p,B[49],q.x,q.z)
  Object.assign(tower,{viking:'tower',angle:q.angle,nickname:p.banner+' Watch',max:1250,hp:1250,range:14,atk:15})
  p.towers.push({...q,id:tower.id})
 }
}

// Found the village only once, after all clans have secured their halls.
// A tight coast can support fewer cottages. Never force a blocked plot.
function settle(s,p,spawn){
 p.homesteads=[]
 for(const key of ['hut','lodge','shed','cot']){
  const q=clanLot(s,p,p,key,B[1])
  if(!q)continue
  for(const tree of q.clear)tree.amount=0
  const b=spawn(s,p,B[1],q.x,q.z)
  const hp=Math.round(b.max*q.scale)
  Object.assign(b,{angle:q.angle,clanHome:key,nickname:p.banner+' '+homePlots[key].title,
   townScale:q.scale,r:b.r*q.scale,max:hp,hp})
  p.homesteads.push({x:b.x,z:b.z,r:b.r})
 }
}

// Level the timber foundations. Store positions independently of destructible
// objects so a reload after a tower falls leaves the hillside unchanged.
function terrace(m,clans){
 if(m.ravenSite)return
 m.ravenSite=true
 const height=m.height
 const pads=clans.flatMap(p=>[p,...p.towers,...p.homesteads||[]].map((q,i)=>({x:q.x,z:q.z,level:height(q.x,q.z),r:q.r||(i?2.3:5.8)})))
 m.height=(x,z)=>{
  for(const q of pads){
   const dx=x-q.x,dz=z-q.z
   if(Math.abs(dx)>=q.r+2||Math.abs(dz)>=q.r+2)continue
   const d=Math.hypot(dx,dz)
   if(d>=q.r+2)continue
   const t=Math.max(0,(d-q.r)/2)
   return q.level+(height(x,z)-q.level)*t*t*(3-2*t)
  }
  return height(x,z)
 }
 m.land=(x,z)=>m.bridge(x,z)?Math.max(.95,m.height(x,z)):m.height(x,z)
}

export function initVikings(s,spawn){
 if(s.cfg.mode==='free'){s.vikings=null;return}
 // An explicit null preserves the geography and rules of a legacy match.
 if(s.vikings===undefined){
  const count=Number.isInteger(s.cfg.vikingCount)?clamp(s.cfg.vikingCount,0,banners.length):1
  const offset=Number(s.cfg.front||0)%YEAR
  const firstRaid=YEAR*.75+(YEAR-offset)%YEAR
  const clans=[]
  for(let i=0;i<count;i++){
   const q=campSite(s,clans)
   if(!q)break
   const [banner,color]=banners[i]
   const p={...q,id:VIKINGS-i,banner,nation:'Vikings',name:banner+' Clan',color,era:3,
    nextRaid:firstRaid+25*i,raids:0,target:null,active:false,dead:false,towers:[],hostile:[],
    court:{crown:false,edict:0,purse:0,lord:0},mods:{},counts:{},tech:[],kills:0,lost:0,
    stock:{gold:0,food:0,stone:0,wood:0,iron:0,faith:0,influence:0}}
   fortify(s,p,spawn)
   clans.push(p)
  }
  for(const p of clans)settle(s,p,spawn)
  s.vikings=clans[0]||null
  if(clans.length>1)s.vikings.others=clans.slice(1)
 }
 if(!s.vikings)return
 const clans=tribes(s)
 for(const p of clans){
  p.banner??='Raven'
  s.players[p.id]=p
  s.map.bases[p.id]={x:p.x,z:p.z}
 }
 terrace(s.map,clans)
}

export function endRaids(s,message,p=s.vikings){
 if(!p||p.dead)return
 endPatrols(s,p)
 p.active=false;p.dead=true;p.nextRaid=null;p.target=null
 s.nav=null
 message(s,p.banner+' Longhouse destroyed · '+(tribes(s).some(t=>!t.dead)?p.name+' raids have ended':'Winter raids have ended'))
}

// The landing party approaches the next living realm on a rotating bearing.
// No troops spawn behind a starting citadel, inside a free city or in water.
const objective=(s,id)=>s.things.find(v=>v.team===id&&v.hp>0&&!v.site&&
 (s.cfg.mode==='regicide'?v.royal&&!v.refuge||v.sheltering:v.def===main.id))
function landing(s,p,home,count){
 const m=s.map,near=v=>Math.abs(v.x-home.x)<89&&Math.abs(v.z-home.z)<89
 const things=s.things.filter(v=>v.hp>0&&near(v))
 const deposits=[...s.nodes,...s.wild].filter(v=>v.amount>0&&near(v))
 const aim=Math.atan2(p.x-home.x,p.z-home.z)+p.raids*.73
 const seat=m.bases[home.team]||home
 const origin=dist(seat,home)>15?home:seat
 const legal=q=>dry(m,q,.7)&&!nearTown(s,q,1.6)&&!m.bases.some(v=>dist(q,v)<31)&&
  !things.some(v=>distanceTo(q,v)<1.55)&&!deposits.some(v=>dist(q,v)<v.r+.5)
 let best=[]
 for(let k=0;k<120;k++){
  const a=aim+k*2.39996323,dx=Math.sin(a),dz=Math.cos(a),r=37+(k%7)*3
  const intended={x:origin.x+dx*r,z:origin.z+dz*r}
  if(!dry(m,intended,3)||nearTown(s,intended,4))continue
  const points=[]
  for(let j=0;j<68&&points.length<count;j++){
   const across=(j%7-3)*1.58,back=Math.floor(j/7)*1.54
   const q={x:intended.x+dx*back+dz*across,z:intended.z+dz*back-dx*across}
   if(legal(q))points.push(q)
  }
  if(points.length===count)return points
  if(points.length>best.length)best=points
 }
 // A lake, a citadel and a walled borough can occupy the entire approach
 // on crowded 1× maps. Keep the chosen enemy and deploy in smaller files
 // over the nearest open ground, never inside a town or an existing squad.
 const side=Math.sign(origin.x-m.river(origin.z))
 const files=[]
 for(let k=0;k<110;k++){
  const a=aim+k*2.39996323,dx=Math.sin(a),dz=Math.cos(a)
  for(let r=31.3;r<=70;r+=1.72){
   const q={x:origin.x+dx*r,z:origin.z+dz*r}
   if(legal(q))files.push({...q,score:r+(Math.sign(q.x-m.river(q.z))===side?0:24)})
  }
 }
 files.sort((a,b)=>a.score-b.score)
 for(const q of files){
  if(best.some(t=>dist(t,q)<1.55))continue
  best.push({x:q.x,z:q.z})
  if(best.length===count)break
 }
 return best
}
const parties=[
 ['shield','axe','berserk','carl','bow','shield','bow','axe','berserk','carl','bow','shield'],
 ['bondi','bondi','hird','knight','maiden','skane','bow','axe','berserk','shield','carl','maiden'],
 ['knight','hird','berserk','skane','carl','knight','maiden','bow','shield','axe','bondi','bondi'],
 ['shield','carl','maiden','hird','bow','axe','bondi','bondi','skane','knight','berserk','axe']
]
function raid(s,p,spawn,message){
 if(!s.w.winter||s.time<p.nextRaid)return
 for(let j=1;j<=s.players.length;j++){
  const id=((p.target??(VIKINGS-p.id-1))+j)%s.players.length
  if(s.players[id].dead||protectedRealm(s,p,id))continue
  const home=objective(s,id)
  if(!home)continue
  const party=parties[p.norse?(p.raids+VIKINGS-p.id)%parties.length:0]
  const n=Math.min(party.length,5+Number(s.cfg.level??1)+p.raids*2+Math.floor((s.players[id].era-1)/3))
  const plan=clanLevy(s,p,party.slice(0,n))
  if(plan.length<5)return
  const points=landing(s,p,home,plan.length)
  if(points.length<5)continue
  p.active=true;p.raids++;p.target=id;p.nextRaid+=YEAR
  while(p.nextRaid<=s.time)p.nextRaid+=YEAR
  s.nav=null
  const raiders=points.map((q,j)=>{
   const u=deployRaider(s,p,plan[j],q,spawn,spawnViking)
   return Object.assign(u,{wave:p.raids,raidTarget:id,angle:Math.atan2(home.x-q.x,home.z-q.z)})
  })
  if(p.norse)launchRaid(s,p,raiders,home,spawn)
  message(s,p.banner+' raid '+p.raids+' · '+points.length+' warriors land near '+(id===0?'your settlement':s.players[id].nation))
  return
 }
}

function march(s,u,order){
 const clan=s.players[u.team]
 if(s.players[u.raidTarget]?.dead||protectedRealm(s,clan,u.raidTarget)){
  const next=s.players.find(v=>!v.dead&&!protectedRealm(s,clan,v.id)&&objective(s,v.id))
  if(!next){
   if(dist(u,clan)>9&&u.task!=='walk')order(s,[u],{x:clan.x,z:clan.z})
   return
  }
  u.raidTarget=next.id
 }
 const goal=objective(s,u.raidTarget)
 if(!goal)return
 const now=s.time,archer=u.range>4
 // Keep a breach underway. Reissuing an order every second would reset the path to the gate.
 const blocker=s.index.get(u.enemy)
 if(isWall(blocker)&&blocker.team===goal.team)return
 let target=goal,score=Infinity,danger
 for(const v of s.things){
  if(v.team<0||v.refuge||v.hp<=0||s.players[v.team].dead||protectedRealm(s,clan,v.team))continue
  const gap=dist(u,v)-v.r
  if(v.team!==goal.team&&gap>6||stoneStops(u,v))continue
  const fighter=v.kind==='u'&&!items[v.def].civ
  if(gap>(archer?18:fighter?10:6))continue
  if(fighter&&gap<4)danger=v
  // Spears protect the front, axe crews breach walls, archers focus
  // exposed archers and wounded troops instead of shooting masonry.
  const gate=isWall(v),breacher=u.viking==='axe'||u.viking==='carl'
  const bias=fighter?-4:gate&&breacher?-6:v.kind==='b'?2:0
  const bonus=u.viking==='bondi'&&v.riding||u.viking==='skane'&&v.armor>=5?-6:archer&&fighter&&v.range>4?-5:0
  const cost=gap+bias+bonus+v.hp/v.max*3
  if(cost<score){score=cost;target=v}
 }
 if(archer&&danger&&!(u.evadeUntil>now)){
  const a=Math.atan2(u.x-danger.x,u.z-danger.z),q={x:u.x+4*Math.sin(a),z:u.z+4*Math.cos(a)}
  if(dry(s.map,q,1)&&!nearTown(s,q,1)){
   u.evadeUntil=now+7;order(s,[u],q);return
  }
 }
 charge(s,u,dist(u,target)-target.r)
 if(u.task!=='attack'||u.target!==target.id||u.enemy&&u.enemy!==target.id)order(s,[u],target)
}

export function vikingTick(s,spawn,order,message){
 buffs(s)
 if(s.result)return
 for(const p of tribes(s))if(!p.dead)tickClan(s,p,spawn,order,message)
}
function tickClan(s,p,spawn,order,message){
 if(!(s.index.get(p.hallId)?.hp>0)){endRaids(s,message,p);return}
 if(p.nextRaid-s.time===30)message(s,p.name+' · Viking sails in 30 seconds')
 raid(s,p,spawn,message)
 patrolClan(s,p,order)
 if(!p.active)return
 if(p.norse)sailRaid(s,p,order,spawn,spawnViking,message)
 for(const u of s.things)if(u.team===p.id&&u.wave&&u.kind==='u'&&u.hp>0&&!u.embarked&&!items[u.def].ship&&!items[u.def].civ)march(s,u,order)
}

// Buff timers live on the warrior so a save during a charge resumes the
// remaining attack window. A rider cannot trigger a second infantry charge.
const nearby=(s,u,r,filter)=>s.things.find(v=>v!==u&&v.team===u.team&&v.hp>0&&!v.site&&filter(v)&&dist(u,v)<=r)
const infantry=u=>foot(u)&&u.range<=4
const meleeBuff=(p,u)=>p.norse&&p.nation==='Vikings'&&infantry(u)
export function charge(s,u,d){
 const p=s.players[u.team]
 if(u.post||u.chargeAt>s.time||!infantry(u))return
 const rage=u.viking==='berserk'
 if(!rage&&!p.norse)return
 if(d<5||d>(rage?12:9)+(p.mods.forage?2:0))return
 u.skillUntil=u.chargeEnd=s.time+3;u.chargeAt=s.time+10;u.charging=true
}
function buffs(s){
 for(const u of s.things){
  if(!u.viking||u.hp<=0||u.kind!=='u')continue
  if(u.viking==='maiden'){
   u.maidenUntil=nearby(s,u,12,b=>b.kind==='b')?s.time+1.01:0
  }else if(u.viking==='berserk'){
   const p=s.players[u.team],improved=p.mods.hamrammr
   if(u.hp<=u.max*(improved?.5:.25)&&!(u.furyAt>s.time)){
    u.furyAt=s.time+16;u.furyUntil=s.time+6
    u.skillUntil=Math.max(u.skillUntil||0,u.furyUntil)
   }
   if(u.furyUntil>s.time)u.hp=Math.min(u.max,u.hp+(improved?9:6))
  }else if(u.viking==='bondi'){
   // An ablative pool prevents loss of current health from breaking ranks.
   // Separating and rejoining cannot refill it while taking fire.
   u.wallActive=!!nearby(s,u,4,t=>t.viking==='bondi'&&!t.riding)&&!u.riding
   if(u.wallActive&&!(u.wallReady>s.time))u.wallHealth=40
  }
 }
}
export function norseArmor(s,v){
 if(v.kind!=='u')return 0
 const p=s.players[v.team],i=items[v.def]
 let extra=(v.hamingjaUntil>s.time?1:0)+(i.siege?0:p.mods.mailArmor||0)
 if(p.norse&&v.def===VIKING_ROLES.villager.def&&nearby(s,v,8,t=>t.viking==='maiden'))extra+=2
 return extra
}
// Direct combat hits only. Environmental damage bypasses the shield wall.
// Several overlapping shield bearers still block exactly 30%.
export function shieldWall(s,v,damage){
 if(v.kind!=='u'||(!v.viking&&!s.players[v.team].norse)||items[v.def].ship)return damage
 const guard=v.viking==='shield'?v:nearby(s,v,4,g=>g.viking==='shield')
 if(guard){
  guard.shieldUntil=v.shieldUntil=s.time+.65
  damage*=.70
 }
 if(v.viking==='bondi'&&!v.riding&&nearby(s,v,4,t=>t.viking==='bondi'&&!t.riding)){
  if(!(v.wallReady>s.time))v.wallHealth=40
  const saved=Math.min(v.wallHealth||0,damage)
  v.wallHealth-=saved;v.wallReady=s.time+10
  if(saved)v.shieldUntil=s.time+.65
  damage-=saved
 }
 return damage
}
// Two seeded scatter positions around the marked target. Arrows can fall in
// open ground. Each enemy in the cluster can be hit at most once per volley.
function hail(s,u,v,damage,strike,launch){
 const angle=(s.tick*2.39996323+u.id*5.01)%(Math.PI*2)
 let last
 for(const sign of [-1,1]){
  const q={x:v.x+Math.sin(angle)*2*sign,z:v.z+Math.cos(angle)*2*sign}
  let hit,d=3.25
  for(const t of s.things){
   if(t.team!==v.team||t===v||t===last||t.kind!=='u'||t.hp<=0||dist(v,t)>4)continue
   const gap=dist(q,t)
   if(gap<d){d=gap;hit=t}
  }
  if(hit)last=hit
  const n=Math.max(1,damage-4)
  if(launch){
   launch(s,u,hit,n,hit?{stagger:.04}:{tx:q.x,tz:q.z,ty:.2})
   continue
  }
  if(hit)strike(s,u,hit,n)
  const end=hit||q
  s.fx.push({x:u.x,z:u.z,y:1.4+(u.lift||0),ty:hit?(hit.lift||0)+1:.2,end:hit?.id,tx:end.x,tz:end.z,t:s.time,ranged:true,team:u.team,duration:.46})
 }
 u.skillUntil=s.time+.85
}
export function vikingHit(s,u,v,damage,strike,launch){
 const p=s.players[u.team],i=items[u.def],mods=p.mods
 const melee=meleeBuff(p,u)
 if(!i.siege&&!i.ship&&!i.civ)damage+=mods.ironDamage||0
 if(melee&&mods.leikr)damage*=1.15
 if(melee&&v.kind==='b'&&mods.forester&&!solidStone(v))damage+=5
 if(u.charging&&(u.chargeEnd??u.skillUntil)>s.time&&infantry(u)){
  u.charging=false;u.skillUntil=Math.max(u.furyUntil||0,s.time+.35)
  damage*=1+(u.viking==='berserk'?.6:.15)+(mods.turnshoes?.2:0)
 }
 if(u.viking==='axe'){
  if(!(u.rageAt>s.time)){u.rageAt=s.time+10;u.skillUntil=s.time+4}
  if(u.skillUntil>s.time)damage*=1.35
 }else if(u.viking==='berserk'&&u.furyUntil>s.time)damage*=1.35
 else if(u.viking==='hird'&&mods.ulfberht)damage+=5
 else if(u.viking==='maiden'&&u.maidenUntil>s.time)damage+=2
 else if(u.viking==='bondi'&&(v.riding||items[v.def].role==='elephant')){
  u.skillUntil=s.time+.6;damage*=2
 }else if(u.viking==='skane'&&v.kind==='u'&&(v.armor>=5||/heavy/.test(items[v.def].role))){
  u.skillUntil=s.time+.85;damage*=1.5
 }else if(u.viking==='bow'&&dist(u,v)>=8){
  u.skillUntil=s.time+.85;damage*=1.4
 }else if(u.viking==='carl'&&!(u.cleaveAt>s.time)){
  u.cleaveAt=s.time+6;u.skillUntil=s.time+.85
  let cuts=0
  for(const t of s.things)if(t!==v&&t.team===v.team&&t.kind==='u'&&t.hp>0&&dist(t,u)<=3&&!contactBlocker(s,u,t)){
   strike(s,u,t,damage*.55)
   if(++cuts===3)break
  }
 }
 if(u.norse==='rikets'||mods.hagl&&(u.viking==='bow'||(!u.viking&&i.role==='archer'&&!/crossbow/i.test(i.title))))hail(s,u,v,damage,strike,launch)
 return damage
}
