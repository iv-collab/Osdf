import {hasSpringald,springald} from './stone-combat.js'
import {B,items,dist} from './world.js'
import {isFort,obstruction,clearance,adjustPosts,at} from './walls.js'
import {engineMount} from './engine-mount.js'
import {footprint} from './scale.js'

const redoubts=[42,46,47,48,49].map(k=>B[k])
export function isBatterySite(b){
 if(!b||b.kind!=='b'||b.team<0||b.stronghold||b.village||!(b.hp>0))return false
 const i=items[b.def]
 return !!i&&(!!b.keep||isFort(i)||redoubts.includes(i)||i.s==='castles')
}

// An emplacement has its own reload timer. It neither consumes a guard slot
// nor interrupts the base tower's sentry, gate travel or production queue.
export const batterySpecs={
 ballista:{name:'Ballista',range:17,damage:66,delay:2.8,cost:{wood:95,iron:40,gold:45},effect:'Double damage against siege engines.'},
 firepot:{name:'Mangonel',range:13,damage:48,delay:4.5,cost:{wood:125,stone:65,gold:60},effect:'Splash within 2.8 m. Starts with fire.'},
 oil:{name:'Hot oil',range:3,damage:32,delay:5,cost:{wood:40,iron:35,gold:25},effect:'Burns and slows up to six attackers.'}
}
const loads={
 iron:['Iron','Full impact damage.',{}],
 fire:['Fire','Burns for 4 s.',{wood:15,gold:15}],
 frost:['Frost','Slows for 3 s.',{iron:10,gold:20}]
}
function priceReason(p,cost){
 const due=[]
 for(const [k,n] of Object.entries(cost))if(!(p.stock[k]>=n))due.push(Math.ceil(n-(p.stock[k]||0))+' '+k)
 return due.length?'Need '+due.join(', '):''
}
export function batteryOptions(s,p,b){
 if(!p||p.dead||s.players[p.id]!==p||!isBatterySite(b)||b.site||b.team!==p.id||s.index.get(b.id)!==b)return []
 const ready=s.things.some(w=>w.team===p.id&&w.def===B[29].id&&w.kind==='b'&&w.hp>0&&!w.site)
 const choices=[]
 function add(key,name,detail,cost,block=''){
  const reason=block||(!ready&&key!=='dismantle'?'Finish a Siege Workshop':'')||priceReason(p,cost)
  choices.push({key,name,detail,cost:{...cost},reason})
 }
 const i=items[b.def]
 if(!b.wallWork&&!b.bastion&&(i===B[44]||i===B[51])){
  const wider={...b,bastion:true,def:B[51].id}
  add('bastion','Round bastion','Six guard posts and +1,400 HP.',{stone:160,wood:50,gold:55},obstruction(s,p,wider,b))
 }
 for(const [key,m] of Object.entries(batterySpecs)){
  add(key,m.name,m.range+' m · '+m.damage+' damage every '+m.delay+' s. '+m.effect,m.cost,b.emplacement===key?'Already mounted':'')
 }
 if(b.emplacement){
  if(b.emplacement!=='oil')for(const [key,[name,detail,cost]] of Object.entries(loads))add(key,name,detail,cost,b.ammo===key?'Already loaded':'')
  add('dismantle','Dismantle','Remove the weapon without a refund.',{})
 }
 return choices
}
function disarm(b){
 delete b.emplacement;delete b.ammo;delete b.batteryAt;delete b.batteryYaw
}
export function fitBattery(s,p,b,key){
 // Re-quote at confirmation, since the workshop or target can fall while
 // the player is choosing a site and prices share a live treasury.
 const q=batteryOptions(s,p,b).find(a=>a.key===key)
 if(!q||q.reason)return {ok:false,note:q?.reason||'Select a finished defence you own'}
 for(const [resource,n] of Object.entries(q.cost))p.stock[resource]-=n
 let note
 if(key==='bastion'){
  Object.assign(b,{bastion:true,def:B[51].id,r:footprint(B[51]),max:b.max+1400,hp:b.hp+1400,
   atk:Math.max(b.atk||0,15),range:Math.max(b.range||0,16)})
  for(const tree of s.nodes)if(tree.amount&&tree.type==='wood'&&clearance(b,tree)<tree.r+.26)tree.amount=0
  s.nav=null;s.paths.clear()
  note='Round bastion ready · Six guard posts'
 }else if(key==='dismantle'){
  disarm(b)
  note=hasSpringald(b)?'Tower springald restored':'Weapon removed'
 }else if(Object.prototype.hasOwnProperty.call(batterySpecs,key)){
  disarm(b)
  b.emplacement=key;b.ammo=key==='ballista'?'iron':'fire'
  b.batteryYaw=b.angle+Math.PI
  note=q.name+' mounted'
 }else{
  b.ammo=key
  note=q.name+' ammunition loaded'
 }
 delete b.springTarget;delete b.springRelease
 adjustPosts(s,b)
 return {ok:true,note}
}

const exposed=v=>v.kind==='u'&&v.hp>0&&!v.hidden&&!v.embarked
export function batteryTick(s,b,canFight,launch){
 const key=b.emplacement,m=batterySpecs[key]
 if(!m||!isBatterySite(b)||b.site||s.players[b.team].dead||b.batteryReady>s.time+1e-7)return
 const wall=isFort(items[b.def]),oil=key==='oil',bolt=key==='ballista',targets=[]
 const max=m.range+(wall?6:b.r)+1e-8
 for(const v of s.things){
  if(!exposed(v)||v.team===b.team||Math.abs(v.x-b.x)>max||Math.abs(v.z-b.z)>max)continue
  const gap=wall?clearance(b,v):Math.max(0,dist(b,v)-b.r)
  if(gap>m.range+1e-8||!canFight(s,b,v))continue
  const siege=bolt&&items[v.def].siege
  targets.push({v,siege,score:gap-(siege?m.range+1:0)})
 }
 // Scan idle positions at a lower rate. Active weapons fire exactly on reload.
 if(!targets.length){b.batteryReady=s.time+.3;return}
 targets.sort((a,c)=>a.score-c.score||a.v.id-c.v.id)
 const mount=engineMount(b),origin=at(b,mount.x,mount.z),first=targets[0].v
 b.batteryYaw=Math.atan2(first.x-origin.x,first.z-origin.z)
 b.batteryAt=s.time;b.batteryReady=s.time+m.delay
 for(const {v,siege} of targets.slice(0,oil?6:1)){
  const shot={...origin,y:mount.y+mount.h,battery:key,oil,ballista:bolt,spear:bolt,heavy:key==='firepot',splash:key==='firepot'}
  if(oil||b.ammo==='fire')Object.assign(shot,{fire:4,flaming:true,element:'fire',conversion:.7})
  if(oil)shot.slow=2
  if(b.ammo==='frost')Object.assign(shot,{slow:3,element:'frost',conversion:.7})
  launch(s,b,v,m.damage*(siege?2:1),shot)
 }
}

// A stone tower carries one engine. The free springald and replaceable
// workshop engines share the same socket, animation clock and reload.
export function springaldTick(s,b,canFight,launch){
 if(!hasSpringald(b)||b.site||b.hp<=0||s.players[b.team].dead||b.batteryReady>s.time+1e-7)return
 const spec=springald
 const legal=v=>v&&exposed(v)&&v.team!==b.team&&!s.players[v.team]?.dead&&
  Math.abs(v.x-b.x)<=spec.range+5&&Math.abs(v.z-b.z)<=spec.range+5&&
  clearance(b,v)<=spec.range+1e-8&&canFight(s,b,v)
 let target=s.index.get(b.springTarget)
 if(!legal(target)){
  delete b.springTarget;delete b.springRelease
  let best=Infinity
  for(const v of s.things)if(legal(v)){
   const score=clearance(b,v)-(items[v.def].siege?spec.range+1:0)
   if(score<best){best=score;target=v}
  }
  if(!Number.isFinite(best)){b.batteryReady=s.time+.3;return}
  b.springTarget=target.id;b.springRelease=s.time+spec.wind
 }
 b.batteryYaw=Math.atan2(target.x-b.x,target.z-b.z)
 if(s.time+1e-7<b.springRelease)return
 const socket=engineMount(b)
 launch(s,b,target,spec.power+(items[target.def].ship?spec.navalBonus:0),
  {battery:'springald',spear:true,y:socket.y+socket.h})
 b.batteryAt=s.time;b.batteryReady=s.time+spec.cycle-spec.wind
 delete b.springTarget;delete b.springRelease
}
