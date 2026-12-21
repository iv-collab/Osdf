import {clanLevy,deployRaider} from './clan-growth.js'
import {protectedRealm} from './viking-peace.js'
import {crater} from './caldera.js'
import {B,items,dist,worker,main} from './world.js'
import {isWall,clearance} from './walls.js'
import {canFight} from './alliance.js'
import {walk} from './nav.js'

// Cargo is serialized on the boat. While aboard a unit has no world position,
// path or targetable ID, but still uses the same population and villager cap.
export const BOARD_RANGE=6,BERTHS=6,CREW_HP=30
export const isLongship=v=>v?.viking==='ship'||v?.viking==='knarr'
export const isVessel=v=>isLongship(v)||v?.viking==='drakkar'||v?.viking==='demo'
export const capacity=(s,v)=>v?.viking==='knarr'?2:v?.viking==='ship'?BERTHS*(s.players[v.team]?.mods?.oars?2:1):0
const alive=(s,v)=>v?.kind==='u'&&v.hp>0&&s.index.get(v.id)===v&&!s.players[v.team]?.dead
const naval=(s,v)=>alive(s,v)&&isVessel(v)
const passengerPop=u=>u.guard?1:items[u.def].pop
const civil=u=>u.def===worker.id||u.viking==='villager'
function crew(v){
 const prev=v.gunners||0
 v.onboard=v.cargo.length
 v.passengersCiv=v.cargo.filter(civil).length
 v.cargoPop=v.cargo.reduce((a,b)=>a+passengerPop(b),0)
 v.gunners=v.viking==='ship'?v.onboard-v.passengersCiv:0
 // Maintain hull percentage. Cycling the crew cannot heal previous damage.
 if(prev!==v.gunners){
  const ratio=v.hp/v.max
  v.max+=(v.gunners-prev)*CREW_HP
  v.hp=ratio*v.max
 }
}
export function fitShip(s,p,u){
 if(p.norse&&p.nation==='Vikings'&&items[u.def].n==='Longship'&&!u.viking){
  Object.assign(u,{viking:'ship',range:14,atk:18,spd:5.1})
 }
 if(!isLongship(u))return
 if(!Array.isArray(u.cargo))u.cargo=[]
 crew(u)
}
export function attachShips(s){
 for(const u of s.things)if(u.kind==='u'&&items[u.def].ship&&u.hp>0){
  if(isLongship(u)&&Array.isArray(u.cargo)){
   // Discard duplicate records if a save was made by an older boarding UI.
   const seen=new Set()
   u.cargo=u.cargo.filter(v=>v?.kind==='u'&&v.hp>0&&v.team===u.team&&!s.index.has(v.id)&&!seen.has(v.id)&&seen.add(v.id))
   for(const v of u.cargo){v.embarked=u.id;s.id=Math.max(s.id,v.id)}
  }
  fitShip(s,s.players[u.team],u)
 }
}
function blocked(a,b,scene){
 // A short ramp may cross a beach, never a wall, a tower or an occupied dock.
 for(const v of scene){
  if(v.kind!=='b')continue
  for(let n=1;n<9;n++){
   const q={x:a.x+(b.x-a.x)*n/9,z:a.z+(b.z-a.z)*n/9}
   if(isWall(v)?clearance(v,q)<.28:dist(v,q)<v.r*.95)return true
  }
 }
 return false
}
function nearShore(s,u){
 const a=s.things.filter(v=>u!==v&&v.hp>0&&Math.abs(v.z-u.z)<16&&Math.abs(v.x-u.x)<16)
 return a
}
function eligible(s,u,v,scene){
 if(!alive(s,v)||v.team!==u.team||v.royal||v.hero||v.post||v.fall||v.up||v.embarked||v.hidden||v.guard)return false
 const i=items[v.def]
 if(i.ship||i.siege||i.role==='elephant'||i.role==='camel'||(!i.civ&&!v.atk&&v.viking!=='volur'))return false
 return dist(u,v)<=BOARD_RANGE&&!blocked(u,v,scene)
}
export function passengers(s,u){
 if(!naval(s,u)||!isLongship(u))return []
 const scene=nearShore(s,u)
 return scene.filter(v=>eligible(s,u,v,scene)).sort((a,b)=>dist(u,a)-dist(u,b)||a.id-b.id)
}
function standDown(v){
 Object.assign(v,{task:'idle',action:'idle',goal:null,path:null,enemy:0,target:0,mark:0,resume:null,progress:0})
}
export function embark(s,u,units){
 if(!naval(s,u)||!isLongship(u))return 'Select a Longship or Fishing Knarr'
 if(s.w.winter)return 'Wait for the river to thaw'
 fitShip(s,s.players[u.team],u)
 const free=capacity(s,u)-u.onboard
 if(free<=0)return 'All berths are occupied'
 const list=passengers(s,u)
 const selected=units&&new Set(units)
 const loading=(selected?list.filter(v=>selected.has(v)):list).slice(0,free)
 if(!loading.length)return 'Bring land units within 6 m of the ship on an open bank'
 for(const v of loading){
  standDown(v);v.embarked=u.id
  s.index.delete(v.id);s.paths.delete(v.id)
  s.things.splice(s.things.indexOf(v),1)
  u.cargo.push(v)
 }
 crew(u)
 return ''
}
function landingSites(s,u,count,r=.54){
 const m=s.map,side=Math.sign(u.x-m.river(u.z))||1
 const scene=nearShore(s,u),sites=[]
 for(const n of s.nodes)if(n.amount>0&&Math.abs(n.z-u.z)<10&&Math.abs(n.x-u.x)<10)scene.push(n)
 const spacing=Math.max(1.25,2*r+.1)
 for(let row=0;row<5;row++)for(let j=0;j<=10;j++){
  const z=u.z+spacing*(j%2?-(j+1)/2:j/2)
  if(z<1||z>m.size-1||m.bridges.some(b=>Math.abs(z-b)<3))continue
  const x=m.river(z)+side*(m.half(z)+r+.75+spacing*row)
  const q={x,z}
  if(x<1||x>m.size-1||dist(q,u)>BOARD_RANGE||m.wet(x,z)||m.height(x,z)<.35)continue
  if(crater(m,q.x,q.z,1))continue
  if(scene.some(v=>isWall(v)?clearance(v,q)<r+.15:dist(v,q)<r+v.r+.12))continue
  if(sites.some(v=>dist(v,q)<spacing-.01)||blocked(u,q,scene))continue
  sites.push(q)
  if(sites.length===count)return sites
 }
 return sites
}
export function disembark(s,u){
 if(!naval(s,u)||!isLongship(u))return 'Select a transport'
 if(!u.cargo?.length)return 'No units aboard'
 const sites=landingSites(s,u,u.cargo.length,Math.max(...u.cargo.map(v=>v.r)))
 if(!sites.length)return 'Move to an open stretch of bank away from bridges'
 // A narrow shore may accept only part of the party. Keep the rest aboard.
 for(const q of sites){
  const v=u.cargo.shift()
  delete v.embarked
  Object.assign(v,q,{oldX:q.x,oldZ:q.z,angle:Math.atan2(q.x-u.x,q.z-u.z)})
  s.index.set(v.id,v);s.things.push(v)
 }
 crew(u)
 return ''
}
export function sinkShip(s,u,killer,message){
 if(!isLongship(u)||!u.cargo?.length)return
 const n=u.cargo.length
 for(const v of u.cargo){v.dead=true;v.hp=0;delete v.embarked}
 s.players[u.team].lost+=n
 if(killer){killer.kills+=n;s.players[killer.team].kills+=n}
 if(u.team===0)message(s,'Ship lost with '+n+' aboard')
 u.cargo=[];u.onboard=u.gunners=u.passengersCiv=u.cargoPop=0
}

// Each upgrade is applied once to every existing and newly built ship.
// Passenger bonuses are flat and do not compound with hull upgrades.
export function shipTech(s,p,u){
 const i=items[u.def],mods=p.mods
 if(!i.ship){
  if(mods.farmathr&&!u.farmathr){u.hp*=1.25;u.max*=1.25;u.spd*=1.1;u.farmathr=true}
  return
 }
 if(isLongship(u)&&!Array.isArray(u.cargo))fitShip(s,p,u)
 const hull=+!!mods.keel+Number(!!mods.barding&&!i.civ)+Number(!!mods.farmathr&&i.role==='ship-trade')
 if((u.hullTech||0)!==hull){
  const extra=(u.gunners||0)*CREW_HP,ratio=u.hp/u.max
  u.max=Math.round((u.max-extra)*(1+.25*hull)/(1+.25*(u.hullTech||0)))+extra
  u.hp=u.max*ratio;u.hullTech=hull
 }
 u.seaArmor=Number(!!mods.keel)+Number(!!mods.barding&&!i.civ)
 if(mods.oars&&u.viking==='ship'&&!u.oars){u.oars=true;u.atk++}
 if(mods.snaeri&&u.viking==='drakkar'&&!u.spears){u.spears=true;u.range++;u.atk+=2}
 const speed=(mods.sunstones?1.15:1)*(mods.farmathr&&i.role==='ship-trade'?1.1:1)*
  (u.sailsUntil>s.time?1.4:1)*(u.nettedUntil>s.time?.6:1)
 if(speed!==(u.sailRate||1)){
  u.spd*=speed/(u.sailRate||1)
  u.sailRate=speed
 }
}
export function manSails(s,u){
 if(!naval(s,u))return 'Choose a Viking ship'
 if(s.w.winter)return 'The river is frozen'
 if(u.sailsReady>s.time)return 'Crew available in '+Math.ceil(u.sailsReady-s.time)+' s'
 u.sailsUntil=s.time+10;u.sailsReady=s.time+45
 shipTech(s,s.players[u.team],u)
 return ''
}
export function volley(s,u,v,damage,aim,launch,shot){
 if(u.sailsUntil>s.time){u.sailsUntil=s.time;shipTech(s,s.players[u.team],u)}
 if(u.viking==='drakkar'){
  u.skillUntil=s.time+.85
  if(items[v.def].ship&&v.hp>0&&!(u.netReady>s.time)){
   shot.net=true;u.netReady=s.time+10
  }
 }
 for(let j=0;j<(u.gunners||0);j++){
  const f=(j%2?.54:-.54),d=((j>>1)-1.5)*.51
  const x=u.x+Math.cos(u.angle)*f+Math.sin(u.angle)*d
  const z=u.z-Math.sin(u.angle)*f+Math.cos(u.angle)*d
  launch(s,u,v,damage,{x,z,y:1.55,ty:aim,stagger:.036*(j+1)})
 }
}
export function detonate(s,u){
 if(!naval(s,u)||u.viking!=='demo')return 'Select a demolition ship'
 if(u.fuse)return 'The fuse is already lit'
 u.fuse=true
 return ''
}
export function explosion(s,u,strike,destroy){
 for(const v of s.things){
  if(v===u||!(v.hp>0)||!canFight(s,u,v))continue
  const d=isWall(v)?clearance(v,u):dist(u,v)-v.r
  if(d<=7)strike(s,u,v,(items[v.def].ship?670:v.kind==='b'?430:240)*(1-.055*Math.max(0,d)))
 }
 for(let j=0;j<20;j++){
  const a=j*Math.PI/10,r=1.6+(j%4)*1.31
  s.fx.push({x:u.x,z:u.z,y:.32,ty:.03,tx:u.x+Math.sin(a)*r,tz:u.z+Math.cos(a)*r,t:s.time,
   ranged:true,heavy:true,flaming:true,team:u.team,duration:.39+.09*(j%6)})
 }
 destroy(s,u)
}
export function ferryFish(s,p,u,dt,deposit,task){
 if(s.w.winter)return
 let dock=s.index.get(u.target)
 if(!dock||dock.hp<=0||dock.team!==p.id||items[dock.def]!==B[30]||dock.site){
  dock=s.things.filter(v=>v.team===u.team&&v.hp>0&&items[v.def]===B[30]&&!v.site)
   .sort((a,b)=>dist(a,u)-dist(b,u))[0]
  if(!dock){task(u,'idle');return}
  task(u,'drop',dock)
 }
 const side=Math.sign(dock.x-s.map.river(dock.z))
 const slip={x:s.map.river(dock.z)+side*(s.map.half(dock.z)-1.24),z:dock.z}
 if(!walk(s,p,u,slip,dt,.7))return
 if(u.pack)deposit(s,p,'food',u.pack,'fish')
 u.pack=0
 const shoal=s.index.get(u.harvest)
 if(shoal?.species==='fish'){task(u,'gather',shoal);u.job='food'}
 else task(u,'idle')
}

export function launchRaid(s,p,raidTroops,home,spawn){
 p.pendingVoyage={target:home.team,wave:p.raids}
}
export function sailRaid(s,p,order,spawn,spawnViking,message){
 if(s.w.winter||!p.active||p.dead)return
 if(p.pendingVoyage){
  const {target,wave}=p.pendingVoyage
  const home=s.things.find(v=>v.team===target&&v.hp>0&&(v.royal||items[v.def]===main))
  if(home&&!protectedRealm(s,p,target))launchFlotilla(s,p,home,wave,spawn,spawnViking,order,message)
  p.pendingVoyage=null
 }
 for(const ship of s.things){
  if(ship.team!==p.id||!naval(s,ship)||!ship.landing)continue
  if(protectedRealm(s,p,ship.raidTarget))continue
  const q=ship.landing
  if(dist(ship,q)>.92){
   if(ship.task!=='walk')order(s,[ship],q)
   continue
  }
  const troops=ship.cargo.slice()
  disembark(s,ship)
  for(const u of troops)if(!u.embarked){
   const goal=s.index.get(q.home)
   if(goal?.hp>0)order(s,[u],goal)
  }
  if(!ship.onboard){delete ship.landing;continue}
  // A new obstruction can block the planned beach. Try further along.
  const next=beach(s,q.z+5,q.side,1)
  if(next)ship.landing={...next,home:q.home}
 }
}
function beach(s,z,side,needed){
 const m=s.map
 for(let j=0;j<=34;j++){
  const at=z+(j%2?-(j+1):j)
  if(at<5||at>m.size-5||m.bridges.some(b=>Math.abs(b-at)<5))continue
  const q={x:m.river(at)+side*(m.half(at)-1.28),z:at,side}
  if(landingSites(s,q,needed).length===needed)return q
 }
}
function launchFlotilla(s,p,home,wave,spawn,spawnViking,order,message){
 const plan=clanLevy(s,p,['bondi','axe','bow'],1)
 if(plan.length<3)return
 const side=Math.sign(home.x-s.map.river(home.z))||1
 const out=home.z>s.map.size/2?-1:1
 const end=beach(s,home.z,side,3)
 if(!end)return
 const start=beach(s,end.z+out*32,-side,3)
 if(!start)return
 const ship=spawnViking(s,p,'ship',start.x,start.z,spawn)
 p.pop++
 fitShip(s,p,ship)
 Object.assign(ship,{wave,raidTarget:home.team,landing:{...end,home:home.id}})
 const sites=landingSites(s,ship,3)
 const party=sites.map((q,j)=>{
  const u=deployRaider(s,p,plan[j],q,spawn,spawnViking)
  Object.assign(u,{wave,raidTarget:home.team})
  return u
 })
 embark(s,ship,party)
 order(s,[ship],end)
 manSails(s,ship)
 message(s,'Spring thaw · A '+p.banner+' longship sails against '+(home.team?s.players[home.team].nation:'your settlement'))
}
