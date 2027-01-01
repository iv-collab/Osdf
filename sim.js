import {rearStrike} from './flank.js'
import {unitReach} from './ranged.js'
import {recordYield} from './goldfields.js'
import {plotFor,existingPlot,snapPoint,rowLots} from './plots.js'
import {foundationIssue,touchesNode} from './foundations.js'
import {batteryTick,springaldTick} from './siege-works.js'
import {initVillages,villageIncome,settleVillages} from './villages.js'
import {initStrongholds} from './stronghold-sites.js'
import {defensiveKill,patrolLoot,defenderTrip,releaseDefenderLoot,awaitingPatrol} from './defender-loot.js'
import {strongholdTick,watchStrongholds,wallDistance} from './stronghold.js'
import {fallStronghold,guardLost,recruitSurvivors} from './stronghold-fall.js'
import {protectedRealm,settleTreaties} from './viking-peace.js'
import {thaw} from './ice.js'
import {rangedBonuses,rangedFamily,rangedOrder,rangedSkill} from './ranged.js'
import {deployWall,leaveShieldWall,updateWalls,wallGuard} from './shield-wall.js'
import {clearWallShot,frontContact,supportTarget} from './shield-fire.js'
export {breakWall} from './shield-wall.js'
import {advanceService} from './lifespan.js'
import {royalGlory,invoke,aegis} from './glory.js'
import {isRefuge,shelterOf,approachRefuge,refugeTick,breakShelter,restoreRefuges} from './royal-refuge.js'
export {isRefuge,shelterOf,releaseRuler} from './royal-refuge.js'
export function sendRuler(s,p,b){return approachRefuge(s,p,b,task)}
import {settleOrder} from './smith.js'
import {protection,matchup,attackTiming,reachOf,rangedTarget} from './combat.js'
import {tradeBonus} from './trades.js'
import {issue,partyTick,advanceParties} from './squad-orders.js'
import {setupSites,advanceSite,attackOmen,omenHit,uncoverSite,overlapsSite,clearSalvage} from './sanctums.js'
import {canPack,setupPacks,gainXP,makeLoot,burnHoard,autoCollect,recoverLoot,packLevel,isGroundDrop,activeCarrier,pickupRange} from './treasure.js'
import {packStats} from './gear-bonus.js'
import {infusion,armamentDamage,applyInfusion} from './elements.js'
import {rule,missingBuilding,trainingRate} from './building-rules.js'
import {supplyTick,supplyEquip} from './supply.js'
import {constructionWorker,joinConstruction,settleConstruction} from './construction-rate.js'
import {attachShips,fitShip,isVessel,shipTech,volley,explosion,ferryFish,sinkShip,CREW_HP} from './longships.js'
import {initNorse,norseTick,norseCost,norseCap,norseEvent,norseIncome} from './vikingCiv.js'
import {musterTick,replacedByMuster,applyNorseBuilding} from './vikingMuster.js'
const norse=p=>!!p?.norse&&p.nation==='Vikings'
import {spawnViking,charge,norseArmor,VIKINGS,tribes,initVikings,vikingTick,endRaids,vikingHit,shieldWall} from './vikings.js'
import {exposureTick} from './exposure.js'
import {initTowns,townMarkets} from './independent.js'
import {cityWatch,cityGuard,hostile,canFight,provoke,hire,allianceTick} from './alliance.js'
import {initCommand,marshal,recruit} from './tactics.js'
import {attachHorses,horseTick,releaseHorse,initRide,attackPower,cavalry,absorbHit,HORSE_HP} from './mounts.js'
import {YEAR,PERIOD,WARNING,DURATION,exposed,vents,crater} from './caldera.js'
import {attachWild,advanceWild,bankSpot} from './foraging.js'
import {footprint} from './scale.js'
import {armsShop,rangedBow,orderKnights,heroDef,dorian,roster,elites,cityTroops,honours,degree,items,eras,by,all,main,worker,warrior,R,B,dist,clamp,rank,ranks,rankSteps,geography,spawnNodes,nations,isUnit,isBuild,isTech,passive} from './world.js'
import {incomeFactor,recordVacancy} from './succession.js'
import {alive,guard,inaugurate,decree,govern,materialRate,region,lord} from './realm.js'
export function recruitGuards(s,p,castle){return recruitSurvivors(s,p,castle,recount)}
export function sign(s,p,code,farm){
 const result=decree(s,p,code,spawn,farm)
 if(!result){recount(s);economy(s,p,false)}
 return result
}
function advisor(s,p){
 const d=p.court
 const ruler=alive(s,p)
 if(!ruler){sign(s,p,'heir');return}
 if(d.crown){
  const injured=owned(s,p,v=>v.kind==='u'&&v.hp<v.max*.7)
  if(injured.filter(v=>dist(v,ruler)<=12).length>=2||ruler.hp<ruler.max*.65)invoke(s,p,ruler,'lion')
  if(injured.filter(v=>v.struck>s.time-3).length>=3||ruler.struck>s.time-3&&ruler.hp<ruler.max*.55)invoke(s,p,ruler,'aegis')
 }
 if(d.approval<47||p.stock.food<60){if(d.tax!==0)sign(s,p,'tax0');if(p.stock.food>260)sign(s,p,'feast')}
 else if(d.approval>70&&d.tax===0)sign(s,p,'tax1')
 if(!d.crown&&s.time>85)sign(s,p,'crown')
 if(d.crown&&s.time>68&&s.tick%240===0){
 for(let j=0;j<3;j++){
 let k=(p.id+j)%3,r=region(s,k)
 if(r.owner!==p.id&&!sign(s,p,'charter'+k)){
 message(s,p.nation+' claimed '+['Northwood','Kingsford','Iron Vale'][k]);break
 }
 }
 }
 if(s.time>56&&guard(s,p).length<1+s.cfg.level&&d.purse>=(d.crown?50:108))sign(s,p,'hire')
 if((s.time+16)>p.wave&&p.stock.stone>225&&p.stock.wood>180)sign(s,p,'mend')
}
const near=(u,l,ok,d=Infinity)=>{let v;for(let t of l)if(t.hp!==0&&ok(t)){let r=dist(t,u);if(r<d){v=t;d=r}}return v}
const hit=(u,v)=>(v.stronghold?wallDistance(v,u):isWall(v)?clearance(v,u):dist(u,v)-v.r)-u.r
const schemes=['#2464c3','#c22c2c','#813fad','#10876c']
const bonus=(p,key)=>p.mods[key]||0
const mod=(p,key,val)=>p.mods[key]=bonus(p,key)+val
const rnd=(s)=>((s.seed=Math.imul(s.seed,1664525)+1013904223>>>0)/4294967296)
export const message=(s,msg)=>{s.logs.unshift({time:s.time,msg});s.logs.length=Math.min(8,s.logs.length)}
const base=(s,p)=>s.map.bases[p.id]
const fronts=[[0,'Spring','Sun'],[52,'Spring','Rain'],[94,'Spring','Sun'],[135,'Summer','Sun'],[203,'Summer','Drought'],[270,'Autumn','Wind'],[316,'Autumn','Rain'],[360,'Autumn','Fog'],[405,'Winter','Snow'],[479,'Winter','Blizzard']]
export function weather(t,cfg={}){
 const seed=cfg.seed||0,clock=t+Number(cfg.front||0),day=clock%YEAR
 const i=fronts.findLastIndex(a=>day>=a[0]),[start,season,kind]=fronts[i],next=fronts[(i+1)%fronts.length],until=(next[0]||YEAR)-day
 const age=day-start,storm=kind==='Rain',gust=.5+.3*Math.sin(clock*.31+seed)+.2*Math.sin(clock*.81)
 const wind=clamp(.12+.35*(.5+.5*Math.sin(clock*.065-1.6))+.29*gust+(['Wind','Blizzard'].includes(kind)?.42:storm?.16:0),.1,1)
 const envelope=Math.min(1,(age+1)/6,(until+1)/7),rain=storm?envelope*(.55+.45*gust):0
 const strike=(age+seed%5)%14,flash=storm&&age>4&&until>3&&strike<.65?Math.exp(-strike*6):0
 let text={Sun:'Sunlight boosts farms by 10%.',Rain:'Farms +25% yield. Bows −20% range. Mud slows troops by 10%.',Wind:'Tailwind extends eastward shots. Headwind shortens them.',Drought:'Farms yield 30% less. Bodies decay faster.',Fog:'Range and sight reduced by 30%.',Snow:'Farms stop. Movement −15%. The river freezes.',Blizzard:'Farms stop. Range −50%. Movement −15%. Ice crossings open.'}[kind]
 if(season==='Winter'||rain)text+=(season==='Winter'?' Winter sickness · 30% risk, up to 50% health.':' Rain sickness · 15% risk, up to 30% health.')+' Shelter within 12 m of a hero or beside a friendly wall.'
 return {season,wind,kind,text,flash,until,next:next[1]+' · '+next[2],winter:season==='Winter',rain,snow:kind==='Snow'?.38+.26*gust:kind==='Blizzard'?.78+.22*gust:0}
}
export function attach(s){
 s.roads??=[]
 s.map=geography(s.cfg);s.index=new Map([...s.nodes,...s.things].map(t=>[t.id,t]));s.fx=s.missiles||[];delete s.missiles;s.paths=new Map();s.w=weather(s.time,s.cfg)
 for(const u of s.things)if(u.kind==='u'&&u.riding==null)initRide(s,u)
 for(let p of s.players){
  if(norse(p))initNorse(s,p)
  inaugurate(s,p,spawn)
  if(p.id)initCommand(s,p)
  // Older saves stored Fishing nets as a ship health upgrade. Leave the old
  // hulls intact and make the fishing bonus available on the first load.
  if(p.tech.some(id=>items[id]?.title==='Fishing nets'))p.mods.fishing??=.15
 }
 if(s.players.length&&!s.result&&!s.players[0].dead){
  // A missing entity with a recorded ID has fallen. Never revive on load.
  s.heroIds??=s.heroId==null?[]:[s.heroId]
  for(let slot=s.heroIds.length;slot<roster.length;slot++)if(!roster[slot].recruitCost)summon(s,s.players[0],slot)
 }
 // Upgrade old battles once. Lost captains keep their slots in saved rosters.
 if(!s.result)for(const p of s.players.slice(1))if(!p.dead&&!p.heroIds)deployHeroes(s,p)
 if(s.players.length){attachWild(s);s.towns??=[];initTowns(s,spawn);s.vikings??=null;initVikings(s,spawn);for(const clan of tribes(s))initNorse(s,clan);attachHorses(s);attachShips(s);recount(s)}
 setupPacks(s);setupSites(s);restoreRefuges(s)
 if(s.players.length){
  initStrongholds(s,spawn);initVillages(s,spawn)
  for(let p of s.players)economy(s,p,false)
 }
 return s
}
export function saveData(s){
 const {map,index,fx,paths,w,nav,...data}=s
 // Transient particles can be discarded. A released weapon carries a pending
 // hit, so serialize its trajectory and IDs along with queued unit orders.
 const missiles=fx.filter(a=>a.pending)
 if(missiles.length)data.missiles=missiles
 return JSON.stringify(data)
}
export function start(cfg){
 if(cfg.mode==='free')cfg={...cfg,foes:0,defences:cfg.defences==='siege'?'stone':cfg.defences}
 if((+cfg.strongholdCount>2||+cfg.strongholdCount>0&&cfg.foes>=2)&&!(cfg.mapScale>=2))cfg.mapScale=2
 cfg.layout=2;cfg.volcanoLayout=2;cfg.waterLayout=1;cfg.buildingRules=1
 if(Number.isInteger(cfg.volcanoCount)&&cfg.volcanoCount>0&&!(cfg.mapScale>=3))cfg.mapScale=3
 const map=geography(cfg),nodes=spawnNodes(map),s=attach({cfg,seed:cfg.seed,time:0,id:nodes.length,things:[],nodes,players:[],logs:[],tick:0,result:null,formation:'Line'})
 const used=[cfg.nation]
 for(let j=0;j<=cfg.foes;j++){
 let avail=all('unique').map(t=>t.k).filter(n=>!used.includes(n)),nation=j===0?cfg.nation:j===1&&cfg.rival!=='Random'?cfg.rival:avail[Math.floor(rnd(s)*avail.length)]
 if(j)used.push(nation)
 const p={id:j,nation,color:!j&&/^#[a-f0-9]{6}$/i.test(cfg.arms?.primary)?cfg.arms.primary:schemes[j],era:cfg.era,stock:{food:620,wood:610,stone:415,iron:230,gold:385,faith:0,influence:15},mods:{},tech:[],landmarks:[],kills:0,lost:0,pop:0,cap:0,dead:false,order:0,wave:[300,205,127][cfg.level]*(cfg.mode==='survive'?.42:cfg.mode==='wonder'?1.5:1)+Math.max(0,j-1)*38,next:4}
 if(cfg.era>1)for(let k of R.slice(0,5))p.stock[k]+=cfg.era*100
 s.players.push(p);const {x,z}=base(s,p)
 if(p.nation==='Vikings')initNorse(s,p)
 const make=(i,dx,dz)=>spawn(s,p,i,x+dx,z+dz)
 // Grid edges align across every map scale. Reserve the deeper citadel
 // manor, the gate approaches and a full working lane beside the mill.
 const lot=(k,dx,dz)=>Object.assign(make(B[k],dx,dz),{angle:0,plotVersion:1})
 for(const [k,dx,dz] of [[0,0,cfg.defences==='citadel'?-.5:0],[26,10.5,4],norse(p)?[52,-11,7]:[1,-8.5,5.5],[8,-1,-10.5],[49,13.5,-8.5],[7,-9,-9],[1,-12.5,-2.5],[4,3.5,12]])lot(k,dx,dz)
 if(cfg.era>=7){
  const rear=x>s.map.size*.5?1:-1
  lot(58,rear*27,-9);lot(59,rear*27.5,4.5)
  if(cfg.era>=8){lot(61,rear*27.5,15.5);lot(62,rear*26.5,-18.5)}
 }
 if(cfg.era>1){lot(27,7.5,-11);lot(31,-9.5,-16)}
 for(const b of owned(s,p,t=>t.kind==='b')){
  const box=existingPlot(s,b)
  if(b.def===main.id&&cfg.defences==='citadel')box.d=13
  for(const v of nodes)if(touchesNode(box,v))v.amount=0
 }
 if(cfg.defences==='citadel')citadel(s,p)
 for(let [k,dx,dz] of [['food',-3.5,7.1],['wood',-12.5,-5.5],['stone',-9.5,9.7],['iron',-5.5,-10.5],['gold',7.9,8.7]]){
 const u=norse(p)?spawnViking(s,p,'villager',x+(k==='stone'?-5:dx),z+dz,spawn):make(worker,dx,dz),v=near(u,nodes,v=>v.type===k&&v.amount>0)
 order(s,[u],v)
 }
 for(let k=0;k<6;k++){
  const dx=6.6+k%2*1.12,dz=-2.72+Math.floor(k/2)*1.066
  if(norse(p))spawnViking(s,p,['bondi','bondi','berserk','shield','bow','bow'][k],x+dx,z+dz,spawn)
  else make(warrior(p.era,[3,3,3,3,2,2][k]),dx,dz)
 }
 inaugurate(s,p,spawn)
 if(!j)deployHeroes(s,p)
 else initCommand(s,p)
 if(['stone','timber','siege'].includes(cfg.defences))opening(s,p)
 }
 if(cfg.defences==='siege')siegeStart(s)
 if(cfg.defences==='fire'){
 const house=owned(s,s.players[0],(v,i)=>i===B[1])[0]
 house.hp*=.76;s.outbreak=house.id;ignite(s,house,.83,41)
 message(s,'Village fire · Shift + F calls two workers')
 }
 // Assign the new captains after wildlife to preserve the original map IDs.
 attachWild(s)
 for(const p of s.players.slice(1))deployHeroes(s,p)
 // A later starting fort can replace an earlier worker's chosen deposit.
 // Repair those orders before the borough planner reserves occupied sites.
 for(const u of s.things)if(u.task==='gather'&&!(s.index.get(u.target)?.amount>0)){
  const next=near(u,s.nodes,v=>v.type===u.job&&v.amount>0)
  order(s,[u],next)
 }
 initTowns(s,spawn)
 initVikings(s,spawn)
 for(const clan of tribes(s))initNorse(s,clan)
 // A Saga rewards recruiting infantry, not the initial field army.
 for(const u of s.things)if(norse(s.players[u.team])&&u.kind==='u')u.norseOwner=u.team
 attachHorses(s)
 starterExchange(s,s.players[0])
 // A small civilian staff outside each starting manor. Keep all existing
 // soldier and hero IDs stable and never reissue personnel on save load.
 for(const p of s.players.slice(0,cfg.foes+1)){
  const h=owned(s,p,(v,i)=>i===main)[0]
  if(!h)continue
  for(const [id,dx] of [[30,-1.7],[32,0],[35,1.7]]){
   const u=spawn(s,p,items[id],h.x+dx,h.z+h.r+1.25)
   task(u,'idle')
  }
 }
 setupPacks(s);setupSites(s)
 initStrongholds(s,spawn)
 // Keep small maps when the requested number fits. Crowded valleys get
 // a second layout pass with more land when there is no safe site.
 const requested=clamp(Math.floor(+cfg.strongholdCount||0),0,4)
 if(s.strongholds.length<requested&&s.map.mapScale<5)return start({...cfg,mapScale:s.map.mapScale===3?5:s.map.mapScale+1})
 initVillages(s,spawn)
 recount(s);for(let p of s.players)economy(s,p,false);return s
}
// Shared endpoints let the same wall navigation serve both built and initial sections.
function citadel(s,p){
 const home=base(s,p),keep=owned(s,p,(v,i)=>i===main)[0],health=Math.round(keep.max*1.5)
 Object.assign(keep,{keep:true,max:health,hp:health,range:16,atk:25,nickname:'Castle manor'})
 const corners=[[20,-17],[20,13],[15,18],[-15,18],[-20,13],[-20,-17],[-15,-22],[15,-22]]
 const bow=warrior(p.era===2?1:p.era,2)
 for(let n=0;n<8;n++){
  const [a,z]=corners[n],[d,e]=corners[(n+1)%8],parts=n%2?1:5
  for(let k=0;k<parts;k++){
   const t=(k+.5)/parts,i=n%2?B[51]:k===2?B[45]:B[44]
   const b=spawn(s,p,i,home.x+a+(d-a)*t,home.z+z+(e-z)*t)
   Object.assign(b,{angle:Math.atan2(z-e,d-a),span:Math.hypot(d-a,e-z)/parts,original:true})
   if(k===2&&n===(home.x<s.map.size*.5?0:4))p.frontGate=b.id
   for(let v of s.nodes)if(clearance(b,v)<v.r+(v.type==='wood'?1.6:.05))v.amount=0
   if(n%2||k===1){
    const u=spawn(s,p,bow,b.x,b.z)
    postUnit(s,u,b,true)
   }
  }
 }
 if(!p.id)message(s,'Castle town · N selects the gate · H returns home')
}
function opening(s,p){
 const home=base(s,p),side=home.x>s.map.size*.5?-1:1,wood=s.cfg.defences==='timber',line=[]
 const center={x:home.x+18.4*side,z:home.z-2,angle:-Math.PI/2*side}
 for(let k=-2;k<=2;k++){
 const i=wood?(k?B[43]:B[56]):(!k?B[45]:Math.abs(k)===2?B[51]:B[44])
 const t=at(center,k*5.6)
 const b=spawn(s,p,i,t.x,t.z)
 Object.assign(b,{angle:center.angle,span:5.6,original:true});line.push(b)
 for(let v of s.nodes)if(clearance(b,v)<v.r+(v.type==='wood'?1.6:.05))v.amount=0
 }
 p.frontGate=line[2].id
 const bow=warrior(p.era===2?1:p.era,2)
 for(let k of [0,1,3,4,1,3]){
 const b=line[k],pt=at(b,0,4)
 const u=spawn(s,p,bow,pt.x,pt.z)
 postUnit(s,u,b,garrison(s,b).length===0)
 }
 if(!p.id)message(s,'Select foot soldiers, then right-click a wall')
}
function siegeStart(s){
 const p=s.players[1],b=s.index.get(s.players[0].frontGate)
 if(!p||!b)return
 const group=[]
 for(let j=0;j<12;j++){
 const ram=j===0||j===1
 const i=ram?by('machines','Ram'):warrior(p.era,j>8?2:3)
 let a=(j-2)%5-2,pos=at(b,ram?(j?3:-3):a*2.8,-(ram?8.3:j<7?6:j<9?7.4:9))
 while(s.map.wet(pos.x,pos.z))pos.x-=.4
 const v=spawn(s,p,i,pos.x,pos.z)
 v.angle=-Math.PI*.5;v.raider=true;group.push(v)
 order(s,[v],ram?b:linePart(j))
 function linePart(k){return s.things.find(w=>w.original&&w.team===0&&Math.abs(w.z-pos.z)<2.9)||b}
 }
 s.raid=group.map(u=>u.id)
 message(s,'Siege · Stop the rams at the gate')
}
import {stoneKit,anchorIssue,kitPrice,refitIssue,workTime,wallProgress} from './stone-kit.js'
import {validWallRun,adjustPosts} from './walls.js'
export function lineBuild(s,p,i,plan,builders=[]){
 if(!p||s.players[p.id]!==p||p.id<0||p.dead||p.split||s.result||!isFort(i)||!plan?.parts?.length||!eligible(p,i)||p.era<i.req)return 'Unavailable'
 if(plan.issue)return plan.issue
 const first=plan.parts[0],source=plan.refit!=null?s.index.get(plan.refit):null
 let addition=false
 if(plan.refit!=null){
  const reason=refitIssue(s,p,i,source)
  if(reason)return reason
  if(plan.parts.length!==1||first?.def!==i.id||first.x!==source.x||first.z!==source.z||first.angle!==source.angle||first.span!==span(source))return 'The wall has changed'
 }else{
  if(!validWallRun(i,plan.parts,s,p))return 'Choose a valid wall run'
  if(stoneKit(i)){
   const old=s.index.get(plan.rebuild)
   const rebuild=old?.kind==='ruin'&&old.dead&&!old.gone&&old.team===p.id&&old.def===i.id&&old.x===first.x&&old.z===first.z&&old.angle===first.angle&&span(old)===first.span
   if(!rebuild){
    const reason=anchorIssue(s,p,first)
    if(reason)return reason
    addition=true
   }
  }
  for(const b of plan.parts){const msg=obstruction(s,p,b);if(msg)return msg}
 }
 const paid=kitPrice(fee(p,i),fee(p,B[44]),addition)
 const cost=Object.fromEntries(Object.entries(paid).map(([k,q])=>[k,q*plan.parts.length]))
 const lack=missing(p,cost);if(lack)return 'Need '+lack
 const available=v=>constructionWorker(s,p,v)
 let hands=[...new Set(builders)].filter(available)
 if(!hands.length)hands=s.things.filter(v=>available(v)&&!v.stoodDown&&v.task!=='build'&&v.task!=='upgradeSite').sort((a,b)=>Number(a.task!=='idle')-Number(b.task!=='idle')||dist(a,first)-dist(b,first)).slice(0,1)
 if(!hands.length)return 'Assign a worker to build this line'
 spend(p,cost)
 const duration=workTime(p,i,addition)
 if(source){
  // A refit is a job on the existing wall. Until it finishes, the old
  // section still blocks the ground and supports its defenders and mounts.
  source.wallWork={def:i.id,paid,duration,progress:.001}
  delete source.batch
  for(const u of hands)order(s,[u],source)
  return [source]
 }
 const batch=s.id+1
 const jobs=plan.parts.map(t=>{
 let b=spawn(s,p,i,t.x,t.z)
 Object.assign(b,{site:.01,foundationPaid:paid,hp:b.max*.15,span:t.span,angle:t.angle,batch,duration})
 for(let tree of s.nodes)if(tree.amount&&tree.type==='wood'&&clearance(b,tree)<tree.r+.26)tree.amount=0
 return b
 })
 s.nav=null
 for(let [k,u] of hands.entries())order(s,[u],jobs[k%jobs.length])
 return jobs
}
function continueWall(s,u,v){
 if(!v.batch)return false
 const next=near(v,s.things,b=>b.kind==='b'&&b.hp>0&&b.site&&b.batch===v.batch&&b.team===u.team&&!s.things.some(w=>w.hp>0&&w.task==='build'&&w.target===b.id))
 if(!next)return false
 let resume=u.resume;task(u,'build',next);u.resume=resume;return true
}

function stats(i,p){
 const building=isBuild(i)
 const baseHP=Math.max(+i.m.HP||(building?2300:100),norse(p)&&!building&&!i.civ&&(parseFloat(i.m.Attack)>0||i.siege||roster.includes(i))?300:0)
 const hp=Math.round(baseHP*(building?(p.nation==='Russia'?1.1:1)*(1+bonus(p,'walls')):((i.role==='elephant'&&p.nation==='India'?1.2:1)*(1+bonus(p,i.ship?'hull':'health')))))
 const defense=building&&(/tower|castle|keep|donjon|fort|outpost|kremlin|manor|lighthouse/i.test(i.title)||i.s==='castles')
 let range=parseFloat(i.m.Range)||1,atk=parseFloat(i.m.Attack)||0
 if(building){range=i===main?11:16;atk=defense?15:0}
 if(!building&&!i.civic&&range>4)range=unitReach(i)
 if(i.siege&&!atk)atk=15
 return {max:hp,hp,r:building?footprint(i):i.radius,range,atk,spd:(parseFloat(i.m.Speed)||1.3)*(i.horse?2.45:2),armor:parseFloat(i.m['Armour (melee / ranged)'])||0}
}
function spawn(s,p,i,x,z){
 let u={id:++s.id,x,z,kind:isBuild(i)?'b':'u',team:p.id,def:i.id,era:p.era,angle:isBuild(i)?i===B[8]?-.42:.15:Math.PI*.78,action:'idle',kills:0,queue:[],cd:0,gear:0,...stats(i,p)}
 if(u.kind==='b'&&norse(p)&&p.id>=0)applyNorseBuilding(u,p,i)
 if(canPack(u)&&!p.id){u.bag=[];u.worn={};u.packXP=0}
 initRide(s,u);if(i.ship)fitShip(s,p,u);s.index.set(u.id,u);s.things.push(u);return u
}
function honourNotice(s,p,i,prev){
 const a=honours[i],tier=degree(p,a)
 if(!p.id&&prev<tier)message(s,a.name+' · Rank '+tier+' earned')
}
function deployHeroes(s,p){
 roster.forEach((h,slot)=>{if(!h.recruitCost)summon(s,p,slot)})
 s.index.get(p.id?p.heroIds[0]:s.heroId).horseHp=HORSE_HP
}
function summon(s,p,slot=0){
 const {x,z}=base(s,p),[dx,dz]=[[4.5,s.cfg.defences==='citadel'?7:6],[2.8,7.15],[5.95,6.65]][slot]
 const h=roster[slot],u=spawn(s,p,h,x+dx,z+dz)
 const ids=p.id?(p.heroIds??=[]):(s.heroIds??=[])
 ids[slot]=u.id
 if(!slot&&!p.id)s.heroId=u.id
 Object.assign(u,{hero:true,female:slot!==1,nickname:h.n,angle:.35})
}
export function recallHero(s,p,b,slot=0){
 const h=roster[slot]
 if(!h||!b||p.id||s.players[0]!==p||s.result||p.dead||s.index.get(b.id)!==b||b.team!==p.id||b.hp<=0||b.site||b.up||items[b.def]!==B[65])return 'Complete a Hall of Glory first'
 if(h===dorian&&p.era<B[65].req)return 'Dorian requires Era II'
 if(s.index.get(s.heroIds[slot])?.hp>0)return h.n+' is already in the field'
 const price=h.recruitCost?(s.heroIds[slot]?h.recallCost:h.recruitCost):180
 if(p.stock.gold<price)return 'Requires '+price+' gold'
 if(h.pop&&p.pop+p.queued+h.pop>p.cap)return 'Build a house for more room'
 if(h===dorian){
  const spot=deployment(s,b,h.radius+.24)
  if(!spot)return 'Clear space beside the Hall of Glory'
  const u=spawn(s,p,h,spot.x,spot.z)
  Object.assign(u,{hero:true,nickname:h.n,angle:spot.angle,female:false,packXP:180})
  s.heroIds[slot]=u.id
 }else summon(s,p,slot)
 p.stock.gold-=price;recount(s)
}
// Preview and release must agree about range, diplomacy and passengers.
export function validVolleyTarget(s,u,v){
 return v?.kind==='u'&&v.hp>0&&!v.dead&&!v.gone&&!v.hidden&&!v.embarked&&
  v.team!==u.team&&!s.players[v.team]?.dead&&dist(v,u)<=items[u.def].radiusM&&canFight(s,u,v)&&
  (u.task!=='brace'||clearWallShot(s,u,v))
}
export function warcry(s,u){
 if(u?.team!==0)return 'Select a living hero first'
 return teamWarcry(s,u)
}
function teamWarcry(s,u){
 const h=items[u?.def],slot=roster.indexOf(h)
 if(slot<0||!u.hero||s.result||s.players[u.team]?.dead||s.index.get(u.id)!==u||(!u.epic&&u.id!==(u.team?s.players[u.team]?.heroIds:s.heroIds)?.[slot])||u.hp<=0)return 'Select a living hero first'
 if(u.callAt>s.time)return h.ability+' ready in '+Math.ceil(u.callAt-s.time)+' s'
 if(h===dorian){
  if(u.embarked||u.hidden)return 'Bring Dorian into the field first'
  for(const v of owned(s,s.players[u.team],v=>v.kind==='u'&&!v.hidden&&!v.embarked&&dist(v,u)<=h.radiusM)){
   v.hp=Math.min(v.max,v.hp+Math.ceil(v.max*.25))
   v.dawnUntil=s.time+12
  }
 }else if(slot===2){
  const foes=s.things.filter(v=>validVolleyTarget(s,u,v))
   .sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,5)
  if(!foes.length)return 'Volley needs an enemy within 16 m'
  u.angle=Math.atan2(foes[0].x-u.x,foes[0].z-u.z)
  u.volleyAt=s.time;u.volleyTargets=foes.map(v=>v.id)
  beginSwing(s,u,0,true)
 }else{
  const boost=slot===1?'ward':'valor'
  for(const v of owned(s,s.players[u.team],(v,i)=>v.kind==='u'&&!i.civ&&dist(v,u)<=h.radiusM))v[boost]=s.time+(slot===1?12:15)
 }
 u.callAt=s.time+h.cooldown
}
export function count(s,p,i){return s.things.filter(v=>v.team===p.id&&v.def===i.id&&v.hp>0&&!v.site).length}
export function owned(s,p,f=()=>true){return s.things.filter(v=>v.team===p.id&&v.hp>0&&f(v,items[v.def]))}
const fighters=(s,p)=>owned(s,p,(v,i)=>v.kind==='u'&&!i.civ)
function recount(s){
 for(let p of s.players){p.pop=0;p.cap=0;p.queued=0;p.counts={}
 for(let u of s.things)if(u.team===p.id&&u.hp>0){
 const i=items[u.def]
 if(u.kind==='u')p.pop+=(u.royal?0:u.guard?1:i.pop)+(u.cargoPop||0)
 else {p.queued+=u.queue.reduce((n,q)=>n+(isUnit(items[q.def])?items[q.def].pop:0),0)
 if(u.site)continue
 p.counts[i.title]=(p.counts[i.title]||0)+1
 p.cap+=i===main?(u.keep?20:10):i===B[1]?5+(u.extended?3:0)+(u.era-1)*2+bonus(p,'plot'):i===B[60]?5:i===B[52]?8:i.s==='castles'?6:0}
 }
 p.cap=norse(p)?norseCap(p,p.cap+bonus(p,'capacity')):Math.min(120,p.cap+bonus(p,'capacity'))
 }
}
export function eligible(p,i){
 if(i.nations)return i.nations.includes(p.nation)
 if(i.civic)return true
 if(['unique','ubuild','ntechs'].includes(i.s)&&i.k!==p.nation)return false
 if(i.s==='castles'){
 const n=i.m.Nations.toLowerCase(),universal=n.includes('all')&&(!n.includes('european')||!['Egypt','Caliphate','India','Persia'].includes(p.nation))
 if(!universal&&!n.includes(p.nation.split(' ')[0].toLowerCase()))return false
 if(p.sea&&!i.n.includes('Viking'))return false
 }
 if(/^(Sea raider|Hall-guard axeman|Skerry bowman|Shield maiden|Skald)$/.test(i.n)&&p.nation!=='Vikings')return false
 if(i.s==='newunits'&&i.n.startsWith('Norman')&&p.nation!=='Normans')return false
 if(p.sea&&/knight|^Castle$/i.test(i.n))return false
 return true
}
function offeredAt(p,b,i){
 const h=b.norse==='baugr'?B[26]:b.norse==='cathedral'?B[35]:items[b.def],lib=h.s==='castles'?'Castle':h.title
 if(norse(p)&&(i===worker||replacedByMuster(i)))return false
 if(roster.includes(i)||i===lord||!eligible(p,i)||i.req>b.era||p.tech.includes(i.id))return false
 if(i===rangedBow)return h===B[27]&&p.era>=i.req
 if(orderKnights.includes(i))return h===B[26]&&p.era>=i.req
 if(h.ukraineKey==='council')return i.s==='unique'
 if(h.ukraineKey==='arsenal')return i.s==='machines'&&['Bombard','Field cannon','Mortar'].includes(i.n)
 if(h.ukraineKey==='cathedral')return i.s==='ntechs'||isUnit(i)&&i.role==='religious'
 if(i.s==='upgrades')return i.k===h.n
 if(i.s==='ntechs')return h===B[39]||h.s==='ubuild'||h===main
 if(!isUnit(i))return false
 if(i.s==='unique')return h===B[26]||h===B[28]||h.s==='ubuild'||lib==='Castle'
 if(i.s==='warriors')return i.e===b.era&&(+i.x===2?['Archery range','Barracks','Military academy','Castle'].includes(lib):['Barracks','Military academy','Castle'].includes(lib))
 if(i.s==='ships')return lib==='Dock'
 if(i.s==='machines')return lib==='Siege workshop'
 let station=i.m['Trained at']||''
 if(h===B[52]&&i===worker)return true
 if(h===main)return /Main building|Manor/.test(station)
 if(i.ship)return h===B[30]
 return station.split(' / ').some(n=>n===lib||n===h.n)||h===B[35]&&station.startsWith('Temple')||h.s==='castles'&&station.includes('Castrum')
}
export function choices(p,b){
 return items.filter(i=>offeredAt(p,b,i)).sort((a,b)=>(isTech(a)*20-(elites.includes(a)?6:0)+(a.s==='unique'?-1:a.s==='warriors'?0:a.s==='newunits'?3:1))-(isTech(b)*20-(elites.includes(b)?6:0)+(b.s==='unique'?-1:b.s==='warriors'?0:b.s==='newunits'?3:1)))
}
export function fee(p,i){
 let f=1
 if(isTech(i))f*=1-bonus(p,'scholar')-(p.nation==='Germany / Austria'&&i.k===B[31].n?.2:0)-(p.counts?.['House of Wisdom']?.1:0)
 if(p.nation==='Persia'&&(i.siege||i.role==='elephant'))f*=.9
 if(i.siege)f*=1-bonus(p,'artillery')
 if(norse(p)&&i===B[52])return {wood:120}
 const cost=Object.fromEntries(Object.entries(i.fee).map(([k,v])=>[k,Math.ceil(v*f)]))
 return norse(p)?norseCost(p,i,cost):cost
}
export const missing=(p,c)=>Object.keys(c).filter(k=>p.stock[k]<c[k]).map(k=>Math.ceil(c[k]-p.stock[k])+' '+k).join(', ')
function spend(p,c,a=1){for(let k in c)p.stock[k]-=c[k]*a}
// Siege purchases deploy a field unit, never an item in a personal bag.
// The preview and sale share the same dry, unoccupied deployment search.
export function deployEngine(s,p,shop,key,checkOnly=false){
 if(!p||s.players[p.id]!==p||p.dead||s.result||!openShop(s,p,shop))return 'Arms Exchange unavailable'
 const machine=key==='ballista'?by('machines','Ballista'):key==='catapult'?by('machines','Onager'):null
 if(!machine)return 'Unknown siege engine'
 if(p.pop+p.queued+machine.pop>p.cap)return 'Need '+machine.pop+' free population · Build a house'
 const spot=deployment(s,shop,machine.radius+.2)
 if(!spot)return 'Clear space beside the Arms Exchange'
 if(!checkOnly){
  const engine=spawn(s,p,machine,spot.x,spot.z)
  engine.angle=spot.angle
  if(key==='catapult')engine.nickname='Catapult'
  recount(s)
 }
 return ''
}
function deployment(s,shop,r){
 const m=s.map
 for(const gap of [.35,1.35])for(let n=0;n<32;n++){
  const a=shop.angle+n*Math.PI/16,d=shop.r+r+gap
  const x=shop.x+Math.sin(a)*d,z=shop.z+Math.cos(a)*d,t={x,z}
  if(x<r||z<r||x>m.size-r||z>m.size-r)continue
  if(Math.abs(x-m.river(z))<m.half(z)+r||m.dry?.(x,z,r)===false)continue
  if(crater(m,t.x,t.z,r)||overlapsSite(s,x,z,r))continue
  if(s.nodes.some(v=>v.amount>0&&dist(t,v)<v.r+r))continue
  if(s.things.some(v=>v.hp>0&&(isWall(v)?clearance(v,t):dist(v,t)-v.r)<r))continue
  return {x,z,angle:a}
 }
}
// A drawer can outlive its building, a technology or the selected trainer.
// Validate the current contract before either a charge or a refund.
function activeTrainer(s,b){
 return !s.result&&b?.kind==='b'&&b.hp>0&&b.team>=0&&s.index.get(b.id)===b&&s.players[b.team]&&!s.players[b.team].dead
}
export function produce(s,b,i){
 if(!activeTrainer(s,b)||!i||items[i.id]!==i)return 'Training unavailable'
 const p=s.players[b.team]
 if(norse(p)&&i===worker)return 'Villagers arrive automatically · Build a Longhouse for more space'
 if(norse(p)&&replacedByMuster(i))return 'Use Norse recruitment'
 if(roster.includes(i))return 'Recall '+i.n+' at the Hall of Glory'
 if(i===lord)return 'Use the court to appoint a ruler'
 if(isTech(i)&&p.tech.includes(i.id))return 'Already researched'
 if(!offeredAt(p,b,i))return isTech(i)?'Research unavailable at this building':'Requires '+(i.m['Trained at']||'a suitable trainer')+' in Era '+i.req
 if(i.workshop){
  if(!s.things.some(w=>w.team===p.id&&w.kind==='b'&&w.hp>0&&!w.site&&items[w.def].title===i.workshop))return 'Build '+i.workshop+' first'
 }
 if(b.site||b.up)return 'Finish construction first'
 if(b.queue.length>=6)return 'Training queue is full'
 if(isUnit(i)&&p.pop+p.queued+i.pop>p.cap)return 'Population limit reached · Build a house'
 if(isTech(i)&&owned(s,p,u=>u.queue.some(q=>q.def===i.id)).length)return 'Research already in progress'
 const cost=fee(p,i),lack=missing(p,cost)
 if(lack)return 'Need '+lack
 let duration=Math.max(2,i.seconds*(isTech(i)?1-bonus(p,'scholar'):(1-bonus(p,'drill'))*(steam(p)?.85:1)))
 if(norse(p)&&p.norse.baugr&&isUnit(i)&&(b.def===B[26].id||b.norse==='baugr'))duration/=1.25
 spend(p,cost);b.queue.push({def:i.id,t:duration,duration,cost});recount(s)
}
// Give an order to a mixed selection without interrupting movement,
 // hero abilities, explicit targets or a draw already in progress.
export function useRanged(s,group,epoch=0){
 const inactive={count:0,note:'Select ready ranged troops'}
 if(s.result||s.players[0].dead||s.players[0].split||!Array.isArray(group))return inactive
 let count=0,name='',wait=Infinity
 for(const u of new Set(group)){
  if(u?.team!==0||s.index.get(u.id)!==u)continue
  const i=items[u.def],d=rangedSkill(i,u)
  if(!d||epoch&&epoch!==d.era)continue
  const patch=rangedOrder(i,u,s.time)
  if(!patch){
   if(u.hp>0&&u.aimReady>s.time)wait=Math.min(wait,Math.ceil(u.aimReady-s.time))
   continue
  }
  Object.assign(u,patch)
  name=!count||name===d.name?d.name:'Ranged skills'
  count++
 }
 if(!count&&wait<Infinity)return {count,note:'Ready in '+wait+' s'}
 return count?{count,note:name+' · '+count+' active'}:inactive
}

export function trainRanged(s,p,epoch,preferred=null,unit=warrior(epoch,2)){
 const failed=note=>({count:0,note})
 if(!p||s.players[0]!==p||s.result||p.dead||p.split||!Number.isInteger(epoch)||epoch<1||epoch>p.era)return failed('Reach the selected epoch first')
 // Only the two national ranges offer an alternative to the standard
 // line. The contract check below still runs for every candidate trainer.
 const regional=unit===rangedBow
 const allowed=regional?epoch===unit.e&&eligible(p,unit):unit===warrior(epoch,2)
 if(!allowed||!rangedFamily(unit))return failed('Training unavailable')
 const trainers=owned(s,p,b=>b.kind==='b'&&!b.site&&!b.up&&offeredAt(p,b,unit))
 if(!trainers.length){
  if(regional)return failed('Need an Archery range of Era II or later')
  return failed(norse(p)&&replacedByMuster(unit)?'Use Norse recruitment':'Need a Barracks, Archery range, Military academy or Castle of that epoch')
 }
 const load=b=>b.queue.reduce((t,q)=>t+q.t,0)
 const b=trainers.filter(t=>t.queue.length<6).sort((a,b)=>(b===preferred)-(a===preferred)||a.queue.length-b.queue.length||load(a)-load(b))[0]
 if(!b)return failed('Training queues are full')
 const err=produce(s,b,unit)
 return err?failed(err):{count:1,note:unit.title+' queued · '+items[b.def].title}
}
export function unqueue(s,b){
 if(!activeTrainer(s,b)||!b.queue.length)return
 spend(s.players[b.team],b.queue.pop().cost,-1)
 recount(s)
}
function effect(i){
 if(i.perk)return i.perk
 if(i.s==='monuments')return [['gold',.1],['food',.15],['faith',.2],['drill',.2],['walls',.15],['healing',.3],['scholar',.2],['power',.14],['artillery',.2],['hull',.2],['gold',.2],['power',.3],['gold',.2],['siege',.2],['walls',.3],['health',.25]][all('monuments').indexOf(i)]
 const k=i.k,n=i.n
 if(/Armoury/.test(k))return ['armor',1.8]
 if(/Forge/.test(k))return [/Fletching|Bodkin|Rifled|Pitch/.test(n)?'arrows':'power',.12]
 if(/Mill|Sheep/.test(k))return ['food',.14]
 if(/Lumber/.test(k))return ['wood',.18]
 if(/Mine/.test(k))return ['ore',.18]
 if(/Temple/.test(k))return ['faith',.25]
 if(/Infirmary/.test(k))return ['healing',.28]
 if(n==='Fishing nets')return ['fishing',.15]
 if(/Dock/.test(k))return ['hull',.16]
 if(/tower|wall|Palisade|Outpost/i.test(k))return ['walls',.1]
 if(/Siege/.test(k))return ['siege',.15]
 if(/Stable/.test(k))return ['cav',.12]
 if(/Archery/.test(k))return ['arrows',.13]
 if(/Census/.test(n))return ['capacity',5]
 if(/Wheelbarrow/.test(n))return ['carry',.4]
 if(/Trading post|Market/.test(k))return ['gold',.15]
 if(/plough|fertil|flood|garden|salt|harvest|hunt|mill|stepwell|enclosur|granary/.test(n.toLowerCase()))return ['food',.18]
 if(/trade|tax|merchant|guild|caravan|road|survey|tribute|league|market/i.test(n))return ['gold',.17]
 if(/wall|castle|fort|kremlin/i.test(n))return ['walls',.15]
 if(/horse|knight|rider|wing|mamluk|cavalry|camel/i.test(n))return ['cav',.15]
 if(/armour|mail|shield/i.test(n))return ['armor',1.5]
 if(/medicine|training|discipline|conditioning/i.test(n))return ['health',.12]
 return ['power',.06]
}
export function resultText(i){
 if(i.workshop)return i.t
 let [k,v]=effect(i)
 return (k==='wonder'?'Palace victory':({gold:'Gold',food:'Food',wood:'Wood',ore:'Mining',fishing:'Fishing speed',hull:'Ship health',power:'Attack',drill:'Training time',arrows:'Ranged attack',armor:'Armour',artillery:'Siege cost',healing:'Healing',walls:'Building health',cav:'Cavalry attack',scholar:'Research cost and duration',siege:'Siege damage',faith:'Faith',capacity:'Population cap',carry:'Carry capacity',health:'Troop health'})[k]+(['drill','artillery','scholar'].includes(k)?' −':' +')+(v>=1?v:Math.round(v*100)+'%'))+(i.title==='Grand Aqueduct'?' · +1 housing':'')
}
function research(s,p,i,name=i.title){
 const [k,v]=effect(i),previous=bonus(p,k)
 mod(p,k,v);if(i.title==='Grand Aqueduct')mod(p,'plot',1)
 if(['walls','health','hull'].includes(k)){
  // Match the additive modifier used for new recruits. Only the hull gets
  // naval upgrades. The crew's flat HP leaves the ship when they disembark.
  const scale=1+bonus(p,k)
  const apply=u=>{
   if(u.hp<=0||u.team!==p.id)return
   const stat=u.kind==='b'?'walls':items[u.def].ship?'hull':'health'
   if(k!==stat)return
   const fixed=k==='hull'?(u.gunners||0)*CREW_HP:0,ratio=u.hp/u.max
   // Undo the previous spawn rounding for standard integer base stats.
   // Preserve separate fractional modifiers earned in the field.
   const base=(u.max-fixed)/(1+previous)
   const nominal=Math.round(base)
   u.max=fixed+(Math.round(nominal*(1+previous))===u.max-fixed?Math.round(nominal*scale):base*scale)
   u.hp=ratio*u.max
  }
  for(const u of s.things)if(u.team===p.id&&u.hp>0){
   apply(u)
   if(k==='health'&&u.onboard)for(const passenger of u.cargo)apply(passenger)
  }
 }
 if(isTech(i))p.tech.push(i.id)
 if(!p.id)message(s,name+' · '+resultText(i))
}
// Reserve a ready stall only when founding a realm. Old saves keep all their
// existing lots and can construct the exchange through the Military menu.
function starterExchange(s,p){
 const home=base(s,p),r=footprint(armsShop)
 const lot=(dx,dz)=>{
  const t=snapPoint(armsShop,{x:home.x+dx,z:home.z+dz})
  if(s.things.some(v=>v.hp>0&&v.kind==='u'&&dist(t,v)<r+v.r+.35))return false
  if(s.nodes.some(v=>v.amount>0&&dist(t,v)<r+v.r))return false
  if(placeReason(s,p,armsShop,t.x,t.z))return false
  Object.assign(spawn(s,p,armsShop,t.x,t.z),{angle:0,plotVersion:1})
  return true
 }
 for(const [x,z] of [[11.5,-3],[10.5,11],[5.75,-7],[14,-12.5],[-4.25,12.7],[15,14.4],[-15,-8.5]])if(lot(x,z))return
 for(let d=9;d<=28;d+=1.75)for(let k=0;k<36;k++)if(lot(d*Math.sin(k*Math.PI/18),d*Math.cos(k*Math.PI/18)))return
}
export function placeReason(s,p,i,x,z,angle=0){
 if(!p||s.players[p.id]!==p||p.dead||s.result||!i||items[i.id]!==i||!isBuild(i))return 'Construction unavailable'
 if(!eligible(p,i))return 'Unavailable to this nation'
 if(isFort(i))return 'Use the wall planner'
 if(i.req>p.era&&!(norse(p)&&i===B[52]))return 'Requires Era '+i.req
 const dependency=rule(s,p,i)
 if(dependency)return dependency
 if(i.s==='monuments'&&(p.era!==i.req||owned(s,p,(u,j)=>j.s==='monuments'&&j.e===p.era).length||p.landmarks.some(id=>items[id].e===i.e)))return 'A monument is already chosen'
 const location=foundationIssue(s,i,plotFor(i,x,z,angle))
 if(location)return location
 if(!owned(s,p,(u,j)=>j.civ&&!j.ship).length)return 'Train a worker first'
 let lack=missing(p,fee(p,i)); if(lack)return 'Need '+lack
}
export function build(s,p,i,x,z,angle=0,builders=[]){
 const issue=placeReason(s,p,i,x,z,angle)
 if(issue)return issue
 const lot=plotFor(i,x,z,angle)
 if(footprint(i)>=3)for(let t of s.nodes)if(t.type==='wood'&&t.amount>0&&touchesNode(lot,t))t.amount=0
 clearSalvage(s,x,z,footprint(i),lot)
 let b=spawn(s,p,i,x,z);b.plotVersion=1;b.angle=angle;b.site=0.01;b.hp=b.max*.15
 b.duration=i.seconds*(p.nation==='Normans'&&(i.s==='castles'||i.k==='Defence')?.7:1)
 b.foundationPaid=fee(p,i);spend(p,b.foundationPaid);s.nav=null
 let l=[...new Set(builders)].filter(u=>constructionWorker(s,p,u))
 if(!l.length){let can=owned(s,p,u=>constructionWorker(s,p,u)&&!u.stoodDown),v=near(b,can,u=>!u.task||u.task==='idle')||near(b,can,u=>u.task!=='build'&&u.task!=='upgradeSite');l=v?[v]:[]}
 order(s,l,b)
 return b
}
// Cancel only a live paid site. Resolve the original quote once, release
// the footprint immediately and restore interrupted gathering orders.
export function cancelFoundation(s,p,b){
 if(!p||p.dead||s.result||s.players[p.id]!==p||!b||b.team!==p.id||s.index.get(b.id)!==b||
    b.kind!=='b'||b.dead||!(b.hp>0)||!(wallProgress(b)>0))return false
 const cost=b.wallWork?.paid||b.foundationPaid||fee(p,items[b.def])
 for(const k in cost)p.stock[k]+=Math.floor(cost[k]*.75)
 if(b.wallWork){delete b.wallWork;delete b.chosenCrew}
 else Object.assign(b,{kind:'ruin',at:s.time,hp:0,site:0,dead:true,gone:true})
 delete b.foundationPaid
 s.nav=null
 for(const u of s.things)if(u.team===p.id&&u.hp>0&&u.task==='build'&&u.target===b.id)finishWork(s,u)
 return true
}
export function modernCost(p,u){let f=1+.25*Math.max(0,p.era-u.era-1);return u.kind==='u'?{gold:Math.round(20*f),iron:Math.round(12*f)}:{wood:Math.round(50*f),stone:Math.round(30*f)}}
export function modern(s,u){
 if(u.refuge)return 'Leave the refuge before modernizing'
 if(u.post)return 'Stand down from the wall before modernizing'
 let p=s.players[u.team],c=modernCost(p,u),lack=missing(p,c)
 if(lack)return 'Need '+lack
 if(u.wallWork)return 'Finish changing this section first'
 if(u.up||u.era>=p.era||u.site)return
 let v=u.kind==='b'?near(u,s.things,t=>items[t.def].civ&&!items[t.def].ship&&t.team===p.id&&t.task!=='build'&&t.task!=='upgradeSite'&&!t.up):near(u,s.things,t=>t.team===p.id&&!t.site&&[main,B[26],B[31]].includes(items[t.def]))
 if(!v)return 'Needs an available worker or a manor'
 spend(p,c);u.up=6
 if(u.kind==='u')u.modernPaid=c
 u.kind==='b'?order(s,[v],u):task(u,'upgrade',v)
}
function updateEra(s,u,p){
 delete u.modernPaid;delete u.chosenCrew
 delete u.aimUntil;delete u.aimEra
 let j=items[u.def];u.era=p.era;u.up=0
 // Preserve equipment, hull cargo and the combat identity of custom roles.
 if(u.viking||u.norse){
  u.max+=Math.round(u.max*.1);u.hp=u.max;u.atk*=1.12
  if(!p.id)message(s,(u.nickname||j.title)+' modernized')
  return
 }
 if(j.s==='warriors')j=warrior(p.era,+j.x)
 const a=stats(j,p)
 u.def=j.id;u.max=Math.round(Math.max(a.max,u.max*1.1));u.hp=u.max;u.atk=Math.max(u.atk*1.12,a.atk);u.range=u.keep?16:a.range;u.armor=a.armor;if(j.s==='warriors'){u.r=a.r;u.spd=a.spd;initRide(s,u)}
 if(!p.id)message(s,j.title+' modernized')
}
export function lineage(s,p,choice){
 p.nation=choice;p.sea=choice==='Vikings';if(p.sea)mod(p,'naval',.25)
 if(norse(p))initNorse(s,p)
 if(choice==='Normans')for(let u of owned(s,p,(u,i)=>i.title==='Thing assembly hall'))u.def=by('ubuild','Stone donjon').id
 p.split=false
}
function complete(s,p,b){
 delete b.chosenCrew;delete b.foundationPaid
 if(b.wallWork){
  const target=items[b.wallWork.def],next=stats(target,p)
  const fraction=b.hp/b.max
  // Keep the modernisation bonus, existing damage, ID and wall links.
  b.max=Math.max(b.max,Math.round(b.max*next.max/stats(B[44],p).max))
  b.hp=b.max*fraction
  Object.assign(b,{def:target.id,atk:next.atk,range:next.range,r:next.r,armor:next.armor})
  delete b.wallWork
  if(target===B[45]&&!isReady(s.index.get(p.frontGate)))p.frontGate=b.id
  for(const tree of s.nodes)if(tree.amount&&tree.type==='wood'&&clearance(b,tree)<tree.r+.26)tree.amount=0
  adjustPosts(s,b);s.nav=null;s.paths.clear()
  if(!p.id)message(s,target.title+' completed')
  recount(s);return
 }
 const i=items[b.def];b.site=0;b.hp=b.max
 if(i===B[45]&&!isReady(s.index.get(p.frontGate)))p.frontGate=b.id
 if(isFort(i))s.nav=null
 if(!p.id&&(!b.batch||!s.things.some(v=>v.batch===b.batch&&v.site&&v.hp>0)))message(s,(b.nickname||i.title)+' completed')
 if(i.s==='monuments'){
 research(s,p,i,b.nickname||i.title);p.landmarks.push(i.id)
 if(p.era===eras.length){if(s.cfg.mode==='wonder')finish(s,p,p.nation+' completed the '+(b.nickname||i.title));recount(s);return}
 p.era++
 const losses=advanceService(s,p,destroy)
 const ruler=alive(s,p);if(ruler)updateEra(s,ruler,p);message(s,p.nation+' entered '+eras[p.era-1]);if(!p.id&&owned(s,p,(v,j)=>j===main&&v.era<=p.era-2).length)message(s,'Modernize the manor before its third era of neglect')
 if(!p.id&&losses)message(s,losses+(losses===1?' soldier died':' soldiers died')+' of old age · Recover their gear')
 if(p.era===4&&['Vikings','Rus'].includes(p.nation)){p.split=p.nation==='Rus'?['Ukraine','Russia']:['Normans','Vikings'];if(p.id)lineage(s,p,p.split[rnd(s)<.5?0:1])}
 for(let u of owned(s,p,(u,j)=>u.kind==='b'&&p.era-u.era>=3&&j.s!=='monuments'))destroy(s,u)
 }
 recount(s)
}
function task(u,kind,target){
 if(u.task==='refuge')delete u.door
 delete u.stoodDown
 if(u.wallOrder)leaveShieldWall(u)
 delete u.tradeOrder
 if(u.detail){delete u.detail;delete u.detailDistance;delete u.detailAt;delete u.skipped}
 if(u.windTarget&&target?.id!==u.windTarget)cancelSwing(u)
 if(kind==='walk'||kind==='march')u.recoverUntil=0
 u.task=kind;u.target=target?.id||0;u.goal=target&&!target.id?target:null;u.action='idle';u.progress=0;u.enemy=0;u.resume=null;u.path=null
}
import {arrange} from './formations.js'
function layout(f,j,n){
 let cols=Math.ceil(Math.sqrt(n)),r=Math.floor(j/cols),c=j%cols-(Math.min(n-r*cols,cols)-1)*.5
 if(f==='Line'){cols=Math.min(n,8);r=Math.floor(j/cols);c=j%cols-(Math.min(n-r*cols,cols)-1)*.5}
 return [c*(f==='Loose'?2.4:1.26),(r-Math.floor((n-1)/cols)/2)*(f==='Loose'?2.4:1.3)+(f==='Wedge'?Math.abs(c)*1.25:0)]
}
export function contract(s,p,town,target){
 return hire(s,p,town,target,spawn)
}
export function shopper(s,p,u){
 return canPack(u)&&u.hp>0&&u.team===p.id&&!u.dead&&!u.up&&!u.fall&&!u.embarked&&!u.hidden&&s.index.get(u.id)===u
}
export function openShop(s,p,v){
 return v?.def===armsShop.id&&v.kind==='b'&&v.team===p.id&&v.hp>0&&!v.site&&!v.up&&s.index.get(v.id)===v
}
// Stop is explicit. Internal order(..., null) still returns a unit to normal
// duty. Never rewind a launched projectile or shorten an attack cooldown.
export function cancelOrders(s,group){
 const p=s.players[0],stopped=new Set()
 if(!p.dead&&!p.split&&!s.result)for(const u of new Set(group)){
  if(u?.kind!=='u'||u.team!==0||s.index.get(u.id)!==u||u.hp<=0||u.dead||u.hidden||u.embarked||u.fall)continue
  if(u.up&&u.task==='upgrade'){
   u.up=0
   if(u.modernPaid)spend(p,u.modernPaid,-1)
   delete u.modernPaid
  }
  if(u.up)continue
  const cooldown=u.cd||0
  order(s,[u],null)
  if(u.windTarget||u.volleyTargets)cancelSwing(u)
  if(u.post&&u.phase!=='watch')leaveWall(s,u,null)
  u.stoodDown=true;u.cd=Math.max(u.cd||0,cooldown)
  s.paths.delete(u.id)
  stopped.add(u.id)
 }
 if(s.counterOrders)s.counterOrders=s.counterOrders.filter(a=>!stopped.has(a.buyer))
 const count=stopped.size
 return {count,note:count?count+(count===1?' unit stopped':' units stopped'):'Select an active unit'}
}
export function squadOrder(s,units,kind,target){
 if(kind==='stop')return cancelOrders(s,units)
 return issue(s,units,kind,target,order,task,message)
}
export function formWall(s,group,draft={},point){
 return deployWall(s,group,draft,point,order)
}
export function order(s,units,t,attackMove=false,visit=false){
 const collecting=isGroundDrop(t)
 if(collecting&&(t.gone||t.team!==0||s.index.get(t.id)!==t))return
 let n=units.length
 const slots=n>1&&t&&units[0]?.team===0?arrange(s,units,t):null
 if(isReady(t)&&units.some(v=>v&&v.team===t.team&&foot(v)))manWall(s,units.filter(v=>v&&v.team===t.team),t)
 units.forEach((v,j)=>{
 if(!v||v.refuge||v.hp<=0||v.up&&v.kind==='u')return
 if(v.royal&&v.team===t?.team&&isRefuge(t)&&v.id===s.players[v.team]?.court?.lord){
  const error=sendRuler(s,s.players[v.team],t)
  if(error&&!v.team)message(s,error)
  return
 }
 if(t)delete v.stoodDown
 if(collecting&&!activeCarrier(s,s.players[0],v))return
 delete v.tradeOrder
 if(s.shopArrivals?.length)s.shopArrivals=s.shopArrivals.filter(a=>a.buyer!==v.id)
 if(v.kind==='b'){v.rally=t&&{x:t.x,z:t.z};return}
 let i=items[v.def]
 if(isReady(t)&&t.team===v.team&&!i.civ)return
 if(v.fall)return
 if(v.volleyTargets&&v.team===0)cancelSwing(v)
 // Only a deliberate hostile order breaks peace. Passing columns, sentries,
 // volleys and splash damage cannot involve a neutral town.
 if(t?.team<0&&v.team>=0&&v.atk>0&&t.hp>0&&!hostile(s,v.team,t.team)){
  if(t.village||s.players[t.team].stronghold||protectedRealm(s,s.players[t.team],v.team))return
  provoke(s,s.players[t.team],v.team)
 }
 if(v.post){
 if(!t){v.enemy=0;v.mark=0;v.patrol=false;v.after=null;return}
 // An attack while descending to the shop replaces the queued visit.
 // Defenders still at their posts simply aim at the new target.
 if(t.hp>0&&canFight(s,v,t)&&s.index.get(v.after?.id)?.def!==armsShop.id){v.mark=t.id;return}
 const [mx,mz]=slots?.[j]||layout('Line',j,n)
 if(leaveWall(s,v,t.id?t:{x:clamp(t.x+mx,.6,s.map.size-.6),z:clamp(t.z+mz,.6,s.map.size-.6)},attackMove))return
 }
 if(!t){v.recoverUntil=0;task(v,'idle');return}
 if(t.species==='fish'&&i.role==='fishing'){task(v,'gather',t);v.job='food';return}
 if(t.kind==='node'&&i.civ&&!i.ship){
  if(v.pack&&(v.job!==t.type||v.job==='food'&&(v.cargo||null)!==(t.species||null)||v.pack>=carryLimit(s.players[v.team],v))){unload(s,v,t);return}
  task(v,'gather',t);v.job=t.type;return
 }
 if(collecting||t.kind==='corpse'){if(!canPack(v)||t.gone)return;task(v,!collecting&&i.civ?'bury':'loot',t);return}
 // A worker sent by the repair or fire crew control still repairs the shop.
 if(!v.team&&!attackMove&&openShop(s,s.players[0],t)&&shopper(s,s.players[0],v)&&(visit||!i.civ||t.hp>=t.max&&!t.burn)){
  task(v,'visit',t);v.recoverUntil=0;v.shopDistance=dist(v,t);v.shopSince=s.time
  return
 }
 if(t.kind==='b'&&t.team===v.team&&v.viking==='knarr'&&items[t.def]===B[30]&&v.pack>0){
  v.harvest=v.task==='gather'?v.target:0;task(v,'drop',t);return
 }
 if(t.kind==='b'&&t.team===v.team&&i.civ&&!i.ship){let resume=v.task==='gather'?v.target:v.task==='drop'?v.harvest:null;task(v,t.up?'upgradeSite':'build',t);v.resume=resume;return}
 if(t.hp>0&&canFight(s,v,t)&&v.atk>0){task(v,'attack',t);return}
 let [x,z]=slots?.[j]||layout('Line',j,n)
 task(v,attackMove?'march':'walk',{x:clamp(t.x+x,.6,s.map.size-.6),z:clamp(t.z+z,.6,s.map.size-.6),face:slots?.angle})
 })
}
import {walk,contactBlocker} from './nav.js'
import {isFort,isWall,isReady,isGate,span,at,clearance,obstruction,gateTick,wallTick,drop,postUnit,foot,garrison,manWall,leaveWall,unpost} from './walls.js'
const depots=[main,B[2],B[3],B[8],B[10],B[13],B[14],B[52]]
const stations={sheep:['Sheep farm'],deer:['Hunting camp'],fish:['Fishing hut','Dock']}
function unload(s,u,next){
 if(u.viking==='knarr'){
  u.harvest=next?.id||0;task(u,'drop');return
 }
 const site=near(u,s.things,t=>{
  if(t.team!==u.team||t.hp<=0||t.kind!=='b'||t.site)return false
  if(t.viking==='hall'&&u.job==='food')return t.attachment==='farm'
  const destination=items[t.def]
  if(stations[u.cargo]?.includes(destination.title))return true
  if(!depots.includes(destination))return false
  if(!s.cfg.buildingRules||destination===main||destination===B[52])return true
  if(u.job==='food')return destination===B[3]||destination===B[8]
  if(destination===B[2])return true
  return u.job==='wood'?destination===B[10]:u.job==='stone'?destination===B[13]:destination===B[14]
 })
 u.harvest=next?.id||0
 // Keep the pack intact if the last store has fallen.
 if(site)task(u,'drop',site)
 else task(u,'idle')
}
function deposit(s,p,job,n,species){
 n*=incomeFactor(p)
 if(job==='food'&&n>0&&species)(p.court.fresh??={})[species]=s.time+60
 const prev=degree(p,honours[0])
 p.delivered=(p.delivered||0)+n
 p.stock[job]+=n
 honourNotice(s,p,0,prev)
}
const fishRate=p=>4*(1+bonus(p,'fishing'))
// Resolve all miners in a tick together, so neither unit order nor a second
// faction can give a shared deposit extra output. Only active workers count.
const pending=new WeakMap()
const capped=v=>Math.min(.5,Math.max(0,v))
function extract(s,u,v,rate,dt){
 let requests=pending.get(s)
 if(!requests)pending.set(s,requests=new Map())
 if(!requests.has(v))requests.set(v,[])
 requests.get(v).push({u,rate:capped(rate),dt})
}
function settleExtraction(s){
 const requests=pending.get(s)
 if(!requests)return
 for(const [v,list] of requests){
  const total=list.reduce((n,r)=>n+r.rate*r.dt,0)
  if(!total)continue
  const n=Math.min(v.amount,.5*list[0].dt,total)
  v.amount-=n
  recordYield(v,s.time,n,list[0].dt)
  for(const {u,rate,dt} of list){
   u.pack=(u.pack||0)+n*rate*dt/total
   if(u.pack>=carryLimit(s.players[u.team],u)||!v.amount)unload(s,u,v)
  }
 }
 requests.clear()
}
const carryLimit=(p,u)=>(16*(1+bonus(p,'carry'))+(norse(p)&&p.mods.hunt?5:0))*tradeBonus(p,u,'carry')
function gather(s,p,u,dt){
 let v=s.index.get(u.target),i=items[u.def]
 const boat=i.role==='fishing'
 if(u.viking==='knarr'&&u.task==='drop')return ferryFish(s,p,u,dt,deposit,task)
 if(u.task==='drop'){
  if(!v||v.hp<=0){unload(s,u,s.index.get(u.harvest));return}
  if(walk(s,p,u,v,dt,v.r+.65)){
   if(norse(p)&&!boat&&u.job==='food'&&['deer','boar','fish'].includes(u.cargo))norseEvent(s,p,'hunt',u.pack)
   if(!u.team&&u.pack>0)experience(s,u,Math.min(6,Math.ceil(u.pack*.36)))
   deposit(s,p,u.job,u.pack,u.cargo);u.pack=0;u.cargo=null
   const next=s.index.get(u.harvest)
   if(next){u.job=next.type;task(u,'gather',next)}
   else task(u,'idle')
  }
  return
 }
 if(boat&&s.w.winter)return
 if(!v||v.amount<=0){
  if(u.pack){unload(s,u,v);return}
  // Continue in the same herd. Never send a fisher across land to forage.
  const species=v?.species,side=v?.side
  v=species&&near(u,s.wild,t=>t.species===species&&t.amount>0&&(boat||t.side===side),
   boat?Infinity:species==='fish'?30:16)
  if(!v&&!boat&&species!=='fish')v=near(u,s.nodes,t=>t.type===u.job&&t.amount>0,species?25:Infinity)
  if(!v){
   if(species&&!u.team)message(s,species==='fish'?'Fishing finished · No more nearby shoals':'No more food nearby')
   task(u,'idle');return
  }
  task(u,'gather',v)
 }
 const fish=v.species==='fish',bank=fish&&!boat
 const point=bank?bankSpot(s,v):v
 if(!walk(s,p,u,point,dt,bank?.8:v.r+.55)){
  if(v.species&&!boat){
   u.progress=dist(u,{x:u.oldX,z:u.oldZ})<.02?(u.progress||0)+dt:0
   if(u.progress>5){
    if(!u.team)message(s,'Route blocked · Try another food source')
    if(u.pack)unload(s,u,null);else task(u,'idle')
   }
  }
  return
 }
 u.action='work';u.angle=Math.atan2(v.x-u.x,v.z-u.z)
 if(v.species){v.action='harvest';v.until=s.time+.65}
 const job=u.job,gain=1+bonus(p,job)+(['stone','iron','gold'].includes(job)?bonus(p,'ore'):0)
 const specialty=fish?1+bonus(p,'fishing'):v.species==='sheep'&&i.role==='herder'?1.5:1
 const speed=boat?fishRate(p):6.8*specialty*gain*tradeBonus(p,u,job)*(1+packStats(u,s.time).gather)*(norse(p)&&p.mods.hunt?1.1:1)*(u.sick>s.time?.65:1)*(job==='gold'&&p.nation==='Caliphate'?1.1:1)*(job==='stone'&&s.map.height(v.x,v.z)>1.65?1.1:1)
 if(job!=='food')return extract(s,u,v,.40*speed/6.8*materialRate(p),dt)
 const n=Math.min(v.amount,dt*speed)
 v.amount-=n
 if(fish&&!v.amount)v.returnAt=s.time+90
 if(u.viking==='knarr'){
  u.pack=(u.pack||0)+n
  if(u.pack>=16*(1+bonus(p,'carry'))||!v.amount)unload(s,u,v)
  return
 }
 if(boat){deposit(s,p,'food',n,'fish');return}
 u.pack=(u.pack||0)+n;u.cargo=v.species||null
 if(u.pack>=carryLimit(p,u)||!v.amount)unload(s,u,v)
}
const steam=p=>!!(p.counts?.['Coal yard']&&p.counts.Steamworks)
const powered=p=>!!p.counts?.['Power station']
export const millRadius=10
export function fieldsNear(s,t,other){
 return s.things.filter(v=>v.team===t.team&&v.kind==='b'&&v.hp>0&&!v.site&&items[v.def]===other&&dist(t,v)<=millRadius+1e-8)
}
export function fieldInfo(s,t){
 if(!t||t.kind!=='b'||t.site||t.hp<=0)return ''
 const p=s.players[t.team]
 if(items[t.def]===B[28])return trainingRate(s,p,t)>1?'Mounted training +20%':'No nearby horse pasture'
 if(items[t.def]===B[30])return trainingRate(s,p,t)>1?'Shipbuilding +10%':'No nearby lighthouse'
 if(items[t.def]===B[54])return 'Stable training +20% · 14 m'
 if(items[t.def]===B[55])return 'Shipbuilding +10% · Repairs 1 HP/s · 18 m'
 if(items[t.def]===B[53])return 'Training time −15%'
 if(items[t.def]===B[57])return 'Tax revenue +10%'
 if(items[t.def]===B[58])return 'Iron +25% · Fuel ready'
 if(items[t.def]===B[59])return steam(p)?'Training time −15%':'Needs a coal yard'
 if(items[t.def]===B[60])return steam(p)?'+5 cap · +2 gold / s':'+5 cap · No steam'
 if(items[t.def]===B[61])return 'Grid online'
 if(items[t.def]===B[62])return powered(p)?'+0.6 influence / s':'+0.3 influence / s'
 if(items[t.def]===B[63])return (powered(p)?'8':'4')+' HP / s · 14 m'
 if(items[t.def]===B[8]){
 const n=fieldsNear(s,t,B[7]).length
 return n+' farm'+(n===1?'':'s')+' · 10 m · +30%'
 }
 if(items[t.def]===B[7])return (t.crop==='apple'?'Apples':t.crop==='potato'?'Potatoes':t.crop==='turnip'?'Turnips':'Grain')+' · Lv '+Math.min(5,t.era)+' · '+(s.w.winter?'Winter · Fallow':fieldsNear(s,t,B[8]).length?'Mill +30%':'No mill')
 if(items[t.def]===B[3])return t.era>=2?'Lv 2 · +12% farm yield':'Lv 1 · +8% farm yield'
 if(items[t.def]===B[64])return '+2 faith · +0.3 influence / s'
 if(items[t.def]===B[65])return '+0.5 influence / s'
 return ''
}

import {foodBudget,limitHealth} from './food.js'
function economy(s,p,credit=true){
 let c=p.counts,farm=0
 for(let u of owned(s,p,(v,j)=>j===B[7]&&!v.site)){
 let river=Math.abs(u.x-s.map.river(u.z))<s.map.half(u.z)+15
 farm+=2.1*(1+.1*(Math.min(5,u.era)-1))*(fieldsNear(s,u,B[8]).length?1.30:1)*(river?p.nation==='Egypt'?1.5:1.25:1)*(u.up?.5:1)
 }
 let has=n=>c[n]||0,weather=s.w.winter?0:s.w.rain?1.25:s.w.kind==='Drought'?.7:s.w.kind==='Sun'?1.1:1
 let food=farm*weather*(1+.24*has('Bakery')+.08*has('Granary')+.04*owned(s,p,(v,j)=>j===B[3]&&!v.site&&v.era>=2).length+.08*has('Hitching post'))+has('Manor')*.62+has('Sheep farm')+has('Hunting camp')*1.1+has('Fishing hut')*1.45+has('Horse pasture')*.7
 const production=materialRate(p),timber=production*(1+bonus(p,'wood')),ore=production*(1+bonus(p,'ore')),metal=ore*(has('Coal yard')?1.25:1)
 let inc={food:food*(1+bonus(p,'food')),
  wood:capped(.22*timber)+has('Lumber camp')*capped(.4*timber)+(has('Sawpit')+has('Woodcutter'))*capped(.3*timber),
  stone:capped(.18*ore)+has('Quarry')*capped(.4*ore),
  iron:capped(.12*metal)+has('Mine')*capped(.4*metal)+has('Bloomery')*capped(.3*metal),gold:(.45+has('Market')*.85+has('Trading post')*1.7+has('House')*(p.nation==='Normans'?.35:.12)+['Weaver','Tailor','Tannery','Cobbler','Malthouse','Brewery','Tavern','Courthouse','Village hall'].reduce((g,n)=>g+has(n)*.7,0))*(1+bonus(p,'gold'))*(p.nation==='Caliphate'?1.1:1),faith:(has('Temple')+has('Cathedral')+has('Great Temple'))*(1+bonus(p,'faith')),influence:(.12+has('Courthouse')*.25+has('Sacred site')*.5)*(has('Thing assembly hall')?1.1:1)}
 for(let v of s.things)if(v.hp>0&&v.team===p.id&&v.kind==='u'){
  const i=items[v.def]
  if(i.ship&&s.w.winter)continue
  if(i.role==='fishing'&&v.viking!=='knarr'&&v.task!=='gather'&&!s.w.winter)inc.food+=1
  if(/trade/.test(i.role))inc.gold+=1
 }
 if(steam(p))inc.gold+=has('Rail depot')*2
 inc.faith+=2*has('Sun oracle')+2*has('Pokrova Cathedral')
 inc.influence+=.3*has('Rada Hall')
 inc.influence+=.3*has('Sun oracle')+.5*has('Hall of Glory')
 inc.influence+=has('Telegraph office')*(powered(p)?.6:.3)
 if(norse(p))norseIncome(s,p,inc)
 const stats=govern(s,p,inc,credit,spawn)
 // Fixed outputs from civic buildings. A town's merchants have a separate
 // treasury, so only a player's own completed buildings appear in counts.
 const factor=incomeFactor(p)
 inc.gold+=.3*has(B[66].title)*factor
 inc.iron+=.2*has(B[67].title)*factor
 inc.food+=.3*has(B[68].title)*factor
 if(credit)for(let k in inc)p.stock[k]+=inc[k]
 // Directed fishing is credited when the catch is removed. Show its rate once.
 if(!s.w.winter)for(const v of s.things)if(v.hp>0&&v.team===p.id&&v.action==='work'&&v.task==='gather'&&items[v.def].role==='fishing')inc.food+=fishRate(p)*factor
 // Settlement has its own clock. Show both rates without paying twice.
 inc.gold+=villageIncome(s,p)
 inc.food+=villageIncome(s,p,'food')
 p.inc=inc
 foodBudget(s,p,inc.food,stats,credit,destroy,message)
}
function finish(s,p,cause){if(!s.result&&(!s.endless||s.players[0].dead))s.result={win:!p?.id&&!!p,cause,winner:p?.nation}}
function experience(s,u,n){
 if(gainXP(u,n)&&u.team===0)message(s,(u.nickname||items[u.def].title)+' · Level '+packLevel(u)+' · 2 skill points')
}
function destroy(s,v,byUnit){
 if(v.dead)return
 if(v.refuge||v.sheltering)breakShelter(s,v,message)
 if(v.wallOrder)leaveShieldWall(v)
 if(v.kind==='u'){delete v.omen;delete v.vigil;delete v.venom;releaseHorse(s,v);if(v.onboard)sinkShip(s,v,byUnit,message)}
 if(isFort(items[v.def])&&v.kind==='b'&&!v.site){
 for(let q of s.things)if(q.kind==='u'&&q.hp>0&&(q.post===v.id||q.wallAt===v.id)){
 const wasUp=q.lift>.6
 drop(s,q)
 if(wasUp){q.hp-=q.max*.3;if(q.hp<=0)destroy(s,q,byUnit)}
 }
 s.breach={x:v.x,z:v.z,t:s.time}
 }
 if(v.post||v.fall){unpost(v);v.fall=0}
 if(v.wallWork)delete v.wallWork
 v.hp=0;v.dead=true
 const p=s.players[v.team],i=items[v.def]
 if(v.viking==='knight')p.stock.gold+=p.mods.valdemar||p.norse?.valdemar?25:10
 if(byUnit){
 const o=s.players[byUnit.team]
 if(norse(o)&&v.kind==='b'&&!v.site&&['Technology','Economic','Economy','Food'].includes(i.k)&&p!==o)norseEvent(s,o,'raid',1)
 if(v.kind==='u'){const prev=degree(o,honours[1]);o.kills++;honourNotice(s,o,1,prev)
 if(v.team!==byUnit.team)experience(s,byUnit,v.hero||v.royal?55:30)
 byUnit.kills++;o.stock.influence+=2
 if(byUnit.hp>0&&rankSteps.includes(byUnit.kills)){byUnit.max*=1.05;byUnit.hp=Math.min(byUnit.max,byUnit.hp+byUnit.max*.3);if(!o.id)message(s,items[byUnit.def].title+' promoted to '+ranks[rank(byUnit)].n)}
 const heal=items[byUnit.def]?.healOnKill
 if(heal&&byUnit.kind==='u'&&byUnit.hp>0&&v.team!==byUnit.team&&v.atk>0&&!i.civ&&!i.ship&&!i.siege){
  byUnit.hp=Math.min(byUnit.max,byUnit.hp+heal)
  limitHealth(byUnit)
 }
 }
 else o.stock.gold+=50
 }
 if(v.kind==='u'){p.lost++;v.kind='corpse';v.at=s.time;v.diseaseAt=s.time+(s.w.kind==='Drought'?17:26)*(bonus(p,'healing')?1.5:1);v.loot=10+Math.floor(rnd(s)*30)
 const gem=rnd(s)<.18?['Fire','Ice','Power'][Math.floor(rnd(s)*3)]:null
 v.gem=v.gem||gem
 makeLoot(s,v)
 defensiveKill(s,v,byUnit)
 }
 else {s.nav=null;v.kind='ruin';v.at=s.time;if(!p.id)message(s,(v.nickname||i.title)+' was destroyed')}
 if(p.stronghold){
  if(v.id===p.keepId){
   const credit=byUnit||(v.creditedUntil>=s.time?v.credited:null)
   fallStronghold(s,p,v,credit,message)
   recount(s)
  }else if(v.kind==='corpse')guardLost(s,p,message)
  return
 }
 if(p.id<=VIKINGS){
  if(v.kind==='ruin'&&!isFort(i)){
   const hoard=burnHoard(s,p,v)
   if(hoard)message(s,hoard.hoard+' · '+hoard.spoils.length+' treasures in the ashes · Pick up the bag')
  }
  if(v.id===p.hallId)endRaids(s,message,p)
  return
 }
 if(p.id<0){
  if(p.borough&&v.kind==='corpse'&&!v.hired&&!i.civ&&!v.occupation)
   p.borough.vacancies=(p.borough.vacancies||0)+1
  if(v.id===p.keepId&&!p.dead){
   p.dead=true;p.contract=null;s.nav=null
   const bag=releaseDefenderLoot(s,p,v)
   message(s,p.name+' has fallen · Trade closed'+(bag?' · '+bag.spoils.length+' treasures in the ruins':''))
  }
  return
 }
 if(v.royal&&p.court?.lord===v.id&&!p.dead&&s.cfg.mode!=='regicide'){
  const loss=recordVacancy(s,p)
  economy(s,p,false)
  if(!p.id)message(s,'Ruler fallen · Taxes and income −'+loss+'% · Appoint a successor in Court → Household')
 }
 if((s.cfg.mode==='regicide'?i.n==='Sovereign':i===main&&!count(s,p,main))){
 p.dead=true;s.nav=null;message(s,p.nation+' has fallen')
 if(!p.id)finish(s,s.players.find(a=>!a.dead),i.n==='Sovereign'?'Your sovereign has fallen':'Your last manor has fallen')
 else if(s.players.filter(a=>!a.dead).length===1)finish(s,s.players[0],'All rival nations have fallen')
 }
}
// A successful conversion transfers the unit itself. Do not copy its horse,
// equipment or experience, or leave old AI orders attached to the new team.
export function convert(s,u){
 if(!u||s.result||u.hp<=0||u.kind!=='u'||u.embarked||u.viking==='volur'||items[u.def].role!=='religious')return 'Select a Monk'
 const p=s.players[u.team]
 if(!norse(p)||u.team<0)return 'Requires a Norse Monk'
 if(u.convertAt>s.time)return 'Conversion ready in '+Math.ceil(u.convertAt-s.time)+' s'
 const targets=s.things.filter(v=>{
  if(v.team<0||!canFight(s,u,v)||v.hp<=0||v.kind!=='u'||v.hired||v.royal||v.guard||v.post||v.fall||v.up||v.wave||v.embarked)return false
  const i=items[v.def]
  return !i.ship&&!i.siege&&!i.civ&&!roster.includes(i)&&dist(u,v)<=9&&!contactBlocker(s,u,v)
 }).sort((a,b)=>dist(u,a)-dist(u,b)||a.id-b.id)
 if(!targets.length)return 'No eligible enemy troops within 9 m'
 recount(s)
 let room=p.cap-p.pop-p.queued,n=0
 for(const v of targets){
  const pop=items[v.def].pop
  if(pop>room)continue
  room-=pop;n++
  v.team=u.team;v.squad=null;v.pace=0;v.chargeEnd=v.skillUntil=v.furyUntil=v.maidenUntil=v.hamingjaUntil=0
  v.charging=false;v.blessed=s.time+4;v.converted=s.time
  task(v,'idle');s.paths.delete(v.id)
 }
 if(!n)return 'Population full · Add a Longhouse'
 u.convertAt=s.time+120;u.skillUntil=s.time+1.5
 recount(s)
 message(s,'Monk converted '+n+(n===1?' warrior':' warriors'))
}
import {solidStone,stoneStops,deckScale,siegePayload} from './stone-combat.js'
// The swing covers the entire cooldown. Starting a draw consumes no
// ammunition, and no damage occurs before the scheduled release frame.
function beginSwing(s,u,id,ranged){
 const i=items[u.def]
 u.action='attack'
 u.attackAt=s.time
 const timing=u.volleyTargets?{wind:.5,cycle:1.45}:attackTiming(u,s.time)
 u.releaseAt=Math.round((s.time+timing.wind)*10)/10
 u.windTarget=id
 u.delay=timing.cycle

 u.cd=u.delay
}
function cancelSwing(u){
 u.windTarget=0;u.volleyTargets=null;u.cd=0;u.recoverUntil=0
}
function release(s,u){
 u.windTarget=0;u.launchAt=s.time;u.recoverUntil=s.time+.3
}
function launch(s,u,v,damage,extra={}){
 const x=extra.x??u.x,z=extra.z??u.z
 const d=Math.hypot((v?.x??extra.tx)-x,(v?.z??extra.tz)-z)
 const speed=extra.family==='rifle'?110:extra.family==='crossbow'?49:extra.bullet?85:extra.heavy?19:extra.axe||extra.spear?23:35
 const duration=Math.round(clamp(d/speed+(extra.stagger||0),extra.bullet?.1:extra.heavy?.4:.2,extra.heavy?1.7:1.1)*10)/10
 const a={source:u.id,end:v?.id,team:u.team,victimTeam:v?.team,gem:u.gem,
   x,z,y:u.kind==='b'?4:(u.riding?2.1:1.4)+(u.lift||0),tx:v?.x,tz:v?.z,
   ty:(v?.lift||0)+(v?.kind==='b'?1.9:v?.riding?1.69:1),
   ranged:true,siegePayload:siegePayload(u,extra),wallPower:u.wallDamage,t:s.time,duration,relic:attackOmen(u,s.time),...infusion(u),...extra,hitPower:damage,pending:!!v}
 if(u.task==='brace')a.braced=true
 s.fx.push(a)
 return a
}
function impact(s,u,v,n,shot){
 if(v.hp<=0||!canFight(s,u,v)||stoneStops(u,v,shot))return
 if(shot?.ice)v.frozen=Math.max(v.frozen||0,s.time+2.6)
 if(shot?.net){
  v.nettedUntil=s.time+4
  shipTech(s,s.players[v.team],v)
 }
 strike(s,u,v,n,shot)
 if(shot?.splash)for(const t of s.things){
  if(t!==v&&t.hp>0&&t.kind==='u'&&t.team===v.team&&(!shot.battery||!t.hidden&&!t.embarked)&&dist(v,t)<2.8)strike(s,u,t,n*.46,shot)
 }
}
function resolveShots(s){
 for(const a of s.fx){
  if(!a.pending)continue
  const u=s.index.get(a.source),v=s.index.get(a.end)
  // Never transfer a shot to a new owner or hit a disembarked replacement.
  // An arrow already released by a fallen archer can still reach its target.
  if(!u||!(v?.hp>0)||(a.battery||a.hero||a.braced)&&(v.hidden||v.embarked||v.dead||v.gone)||u.team!==a.team||v.team!==a.victimTeam||!canFight(s,u,v)){
   a.pending=false;continue
  }
  a.tx=v.x;a.tz=v.z
  a.ty=(v.lift||0)+(v.kind==='b'?1.9:v.riding?1.69:1)
  if(s.time+1e-7<a.t+a.duration)continue
  a.pending=false
  impact(s,u,v,a.hitPower,a)
 }
}
function fireVolley(s,u){
 u.action='attack'
 if(s.time<u.releaseAt)return
 release(s,u)
 for(const id of u.volleyTargets){
  const v=s.index.get(id)
  if(validVolleyTarget(s,u,v)){
   const kit=packStats(u,s.time,s),raw=40*(1+kit.attack)*(u.weakenedUntil>s.time?.8:1)
   launch(s,u,v,armamentDamage(raw,0,kit,infusion(u),kit.crit?rnd(s):1),{y:(u.riding?2.29:1.55)+(u.lift||0),hero:true})
  }
 }
 u.volleyTargets=null
}
function attack(s,p,u,dt){
 let v=s.index.get(u.enemy||u.target),i=items[u.def]
 if(!v||v.hp<=0||s.players[v.team]?.dead||!canFight(s,u,v)){if(u.enemy)u.enemy=0;else task(u,'idle');return}
 const ranged=u.range>4
 if(stoneStops(u,v)){
  if((u.mark===v.id||u.target===v.id)&&!p.id&&!(s.stoneTip>s.time)){
   message(s,'Stone blocks ordinary shots · Aim at defenders or bring a ram')
   s.stoneTip=s.time+4
  }
  if(u.mark===v.id)u.mark=0
  // Navigation can request a breach while marching toward a deeper target.
  // Cover allied rams instead of shooting the obstruction. Recheck the
  // route periodically in case a nearby section falls first.
  if(u.enemy===v.id&&u.target!==v.id&&(u.task==='attack'||u.task==='march')){
   if((s.tick+u.id)%5===0){
    const threat=rangedTarget(s,p,u,canFight,true)
    if(threat)u.enemy=threat.id
    else if((s.tick+u.id)%30===0)u.enemy=0
   }
  }else if(u.task==='attack')task(u,'idle')
  else u.enemy=0
  return
 }
 if(!ranged&&v.rampart){
  const keep=s.index.get(s.players[v.team].keepId)
  if(!keep?.hp)return
  u.enemy=keep.id;v=keep
 }
 if(!u.post&&!ranged&&(v.lift||0)>1.1){
 const fort=s.index.get(v.wallAt||v.post)
 if(isReady(fort)){u.enemy=fort.id;v=fort}
 }
 const j=items[v.def]
 let reach=reachOf(u,p,s.w,Math.sign(v.x-u.x),s.time)
 if(norse(p)&&p.mods.forester&&v.kind==='b'&&!solidStone(v)&&!ranged&&foot(u))reach+=1
 const gap=hit(u,v)
 if(gap>reach){
  if(u.post||u.rampart||u.task==='hold'||u.task==='brace'||u.kind==='b'||
     u.enemy&&gap>Math.max(14,reach+2)*(i.ship&&p.mods.sunstones?1.5:1)){u.enemy=0;return}
  if((u.viking||norse(p))&&!ranged)charge(s,u,gap)
  const charging=u.viking==='berserk'&&u.charging&&(u.chargeEnd??u.skillUntil)>s.time
  // Navigation needs a centre-to-centre distance. Derive it from the actual
  // contact gap so a projecting corner and a flat wall use the same reach.
  walk(s,p,u,v,dt*(charging?1.65:1),dist(u,v)-gap+reach);return
 }
 if(!ranged&&!u.post&&u.kind==='u'){
 let wall=contactBlocker(s,u,v)
 if(wall&&wall!==v){if(canFight(s,u,wall))u.enemy=wall.id;else u.enemy=0;return}
 }
 if(u.kind==='u'&&!u.wallOrder)u.angle=Math.atan2(v.x-u.x,v.z-u.z)
 u.action='attack'
 if(u.windTarget&&u.windTarget!==v.id)cancelSwing(u)
 if(!u.windTarget){
  if(u.cd>0)return
  if(ranged&&p.id!==0&&rangedFamily(i,u))Object.assign(u,rangedOrder(i,u,s.time))
  beginSwing(s,u,v.id,ranged)
  return
 }
 if(s.time<u.releaseAt)return
 release(s,u)
 let mult=(1+bonus(p,'power')+rank(u)*.05+u.gear*.18+(ranged?bonus(p,'arrows'):0)+(cavalry(u)?bonus(p,'cav'):0)+(i.ship?bonus(p,'naval'):0)+(i.siege?bonus(p,'siege'):0))
 const kit=packStats(u,s.time,s),rune=infusion(u)
 mult*=1+kit.attack
 if(u.weakenedUntil>s.time)mult*=.8
 mult*=matchup(u,v)*tradeBonus(p,u,'attack')
 if(cavalry(u)&&p.nation==='France')mult*=1.1

 if(i.title==='Ram'&&isFort(items[v.def]))mult*=isGate(items[v.def])?2.45:1.55
 if(ranged&&v.rampart&&v.lift>1.3&&!i.siege)mult*=.62
 if(u.post&&!ranged)mult*=.65
 if(v.kind==='b'&&!i.siege)mult*=i.s==='warriors'&&i.x==='5'&&i.e>=7?2:ranged?.7:1.3
 if(u.era+2<=v.era)mult*=.85
 if(u.gem==='Power')mult*=1.35
 if(u.gem==='Fire'&&!solidStone(v))mult*=s.w.rain?1.11:1.22
 if(u.kind==='b'&&p.court.crown&&p.court.edict===2)mult*=1.3
 const ruler=alive(s,p)
 if(!p.court.crown&&ruler&&ruler!==u&&u.kind==='u'&&dist(u,ruler)<12)mult*=1.1
 if(u.guard&&p.court.purse<.01)mult*=.5
 if(u.blessed>s.time||u.valor>s.time)mult*=1.18
 if(u.kind==='u'&&!i.civ&&!i.ship&&!i.siege&&s.things.some(t=>t!==u&&t.team===u.team&&t.def===cityTroops[3].id&&t.hp>0&&dist(t,u)<=8)){
  mult*=1.08;u.bannerUntil=s.time+1.5
 }
 if(u.sick>s.time)mult*=.8
 if(v.kind==='b'&&p.nation==='Vikings')p.stock.gold+=u.atk*.05
 const armour=(protection(v,ranged)+packStats(v,s.time).armor+norseArmor(s,v)+bonus(s.players[v.team],'armor')+v.gear+(ranged?v.seaArmor||0:0))*.62
 const family=ranged&&rangedFamily(i,u),profile=family&&rangedBonuses(i,u,s.time)
 let damage=armamentDamage(attackPower(u)*mult*(profile?.damage||1),armour*(1-(profile?.pierce||0)),kit,rune,kit.crit?rnd(s):1)
 // Apply the drills after armour. An order to climb a ladder isn't a firing position.
 if(u.phase==='watch'&&u.wallAt&&!cavalry(u)&&(i.role==='archer'||i.role==='ranged-cav'))damage*=1+bonus(p,'parapet')
 if(!ranged&&v.kind==='u'&&!cavalry(v)&&!j.civ&&!j.ship&&!j.siege&&v.atk>0){
  const guard=bonus(s.players[v.team],'gateGuard')
  if(guard&&s.things.some(g=>g.team===v.team&&isGate(items[g.def])&&isReady(g)&&dist(g,v)<=6))damage*=1-guard
 }
 const aim=(v.lift||0)+(v.kind==='b'?1.9:v.riding?1.69:1)
 if(u.viking||norse(p))damage=vikingHit(s,u,v,damage,strike,launch)
 // Hacking at masonry remains a slow last resort when a force loses its ram.
 if(solidStone(v)&&!siegePayload(u))damage*=.25
 if(v.danevirke&&(!ranged&&!i.siege||u.gem==='Fire'))damage=Math.max(1,damage-5)
 const splash=i.x==='5'||i.siege&&ranged,ice=u.gem==='Ice'
 if(!ranged){
  const flank=u.kind==='u'&&v.kind==='u'&&!i.civ&&!i.siege&&!i.ship&&!j.civ&&!j.siege&&!j.ship&&v.atk>0&&rearStrike(u,v)
  if(flank)damage*=1.15
  impact(s,u,v,damage,{splash,ice,gem:u.gem,relic:attackOmen(u,s.time),...rune})
  s.fx.push({source:u.id,end:v.id,t:s.time,duration:.45,melee:true,flank,ranged:false,...rune,x:u.x,z:u.z,
   tx:v.x,tz:v.z,y:(u.riding?2.1:1.4)+(u.lift||0),ty:aim,team:u.team,hitPower:damage})
  return
 }
 const bullet=family?family==='rifle'||family==='gun':!i.siege&&u.kind==='u'&&(i.i==='musket'||i.role==='gunpowder-inf'||i.e>=7)
 const shot=launch(s,u,v,damage,{bullet,axe:u.viking==='drakkar'&&!u.spears,spear:u.viking==='maiden'||u.viking==='drakkar'&&u.spears,
  family,fire:profile?.fire,slow:profile?.slow,splash,ice,heavy:i.siege,flaming:!!profile?.fire||u.gem==='Fire'||i.siege})
 if(i.ship&&isVessel(u))volley(s,u,v,damage,aim,launch,shot)
}
// Use the entity's centre for both the on-map danger ring and hit testing.
 // No separate timer to restart on load. The simulation always runs at 10 Hz.
function volcanicActivity(s){
 const elapsed=s.tick%(PERIOD*10),count=vents(s.map).length
 if(elapsed===(PERIOD-WARNING)*10)message(s,(count>1?count+' volcanoes · Evacuate all '+s.map.volcano.r+' m rings':'Volcano · Evacuate the '+s.map.volcano.r+' m ring')+' in '+WARNING+' s')
 if(s.tick<PERIOD*10||elapsed>=DURATION*10)return
 for(const v of s.things){
  if(v.village||v.refuge||v.hp<=0||s.players[v.team].dead||!exposed(s.map,v))continue
  if(v.kind==='b'){
   // Stone resists secondary fire. Even wet or unfinished structures suffer direct heat.
   if(!v.site){
    ignite(s,v,.91,4,true)
    // Prevent this fire from transmitting the eruption beyond the marked perimeter.
    v.nextSpark=Math.max(v.nextSpark||0,s.time+9)
   }
   v.scorch=Math.min(1,(v.scorch||0)+.005)
   v.hp-=v.max*.0028
  }else if(v.kind==='u'){
   hurt(s,v,v.riding?HORSE_HP*.016:v.max*.0105)
  }else continue
  v.hurt=s.time+.35
  if(v.hp<=0)destroy(s,v)
 }
 if(!elapsed)message(s,(count>1?count+' volcanoes':'Volcano')+' erupting · Move beyond ' + s.map.volcano.r + ' m')
}
function ignite(s,v,heat,duration,quiet=false){
 if(v.hp<=0||v.kind!=='b'||v.site||v.damp>s.time||solidStone(v))return
 if(!(v.burn>0)){
  v.burnAt=s.time;v.nextSpark=s.time+(s.w.kind==='Drought'?5.4:8.6)
  if(!quiet&&v.team===0&&!isFort(items[v.def]))message(s,'Fire · '+items[v.def].title+' · Shift + F')
 }
 v.burn=Math.max(v.burn||0,heat);v.burnUntil=Math.max(v.burnUntil||0,s.time+duration)
}
function burnTick(s,v,dt){
 // Put out fires carried by saves from before stone became fireproof.
 if(solidStone(v)){v.burn=v.burnUntil=0;return}
 const i=items[v.def],stone=v.stronghold||isFort(i)||i.s==='castles'||i.s==='monuments',rain=s.w.rain+.35*s.w.snow
 const risk=(s.w.kind==='Drought'?1.32:1)*(1-.83*rain)
 const q=v.dousing>s.time
 v.burn=clamp(v.burn+dt*((s.time>v.burnUntil?-.6:q?0:.053)-rain*.32),0,1)
 if(v.burn<.004){v.burn=0;v.burnUntil=0;v.damp=s.time+3;return}
 v.scorch=Math.min(1,(v.scorch||0)+dt*v.burn*.102)
 v.hp-=v.burn*risk*v.max*dt*(stone?.0016:i===main?.009:.029)
 if(v.hp<=0){destroy(s,v);return}
 if(!q&&!stone&&!rain&&s.time>=v.nextSpark&&v.burn>.72){
  v.nextSpark=s.time+12
  const to=near(v,s.things,b=>b.kind==='b'&&b.hp>0&&v!==b&&b.team===v.team&&!b.site&&!b.burn&&!(b.damp>s.time)&&!isFort(items[b.def])&&
   dist(v,b)<v.r+b.r+1.7+(b.x>v.x?2.8*s.w.wind:.5)+(risk>1?1.6:0))
  if(to)ignite(s,to,.24,risk>1?24:14)
 }
}
function hurt(s,v,damage){
 if(absorbHit(s,v,damage)&&!v.team)message(s,(v.nickname||items[v.def].title)+' lost a horse · Fighting on foot')
}
function strike(s,u,v,n,shot){
 if(v.hp<=0||!canFight(s,u,v)||stoneStops(u,v,shot))return
 // Resolve the two reigns once per impact, including volleys, explosive ships,
 // siege splash and tower shots. Weather, illness and lava are not strikes.
 if(v.kind==='u'&&aegis(s,s.players[v.team]))return
 const wallPower=shot?.ranged?shot.wallPower:u.wallDamage
 n*=(1+royalGlory(s,s.players[u.team]))*(1+(wallPower||0)/100)
 if(v.kind==='u'){
  // Old in-flight missiles already include their release-time elevation modifier.
  if(shot?.hitPower==null||shot.siegePayload!=null)n*=deckScale(s,u,v,shot)
  v.hitFrom=Math.atan2(u.x-v.x,u.z-v.z)
  v.struck=s.time
  v.hitForce=clamp(n/v.max*4,.3,1)
 }
 const defended=tradeBonus(s.players[v.team],v,'defense')*shieldWall(s,v,n)*(v.ward>s.time?.65:1)*(1-packStats(v,s.time,s).guard)
 const damage=(shot?.element==='spirit'?defended+(n-defended)*shot.conversion:defended)*(1-royalGlory(s,s.players[v.team]))*(1-wallGuard(v,u,shot))
 const dealt=Math.min(v.riding?v.horseHp:v.hp,damage)
 if(v.stronghold&&damage>0){
  v.credited={team:u.team,x:u.x,z:u.z}
  v.creditedUntil=s.time+25
 }
 hurt(s,v,damage);v.hurt=s.time+.35
 // Siege ammunition shares the trail palette. Its burn and slow use the
 // timed effects below, without adding the full frost-rune stun.
 if(!shot?.battery)applyInfusion(s,u,v,shot,dealt)
 omenHit(s,u,v,shot)
 if(v.kind==='u'&&v.hp>0){
  if(shot?.slow)v.pinnedUntil=Math.max(v.pinnedUntil||0,s.time+shot.slow)
  if(shot?.fire){
   // Refresh the expiry, never reset an existing burn's next damage tick.
   if(!(v.aimBurnUntil>=s.time))v.aimBurnNext=s.time+1
   v.aimBurnUntil=Math.max(v.aimBurnUntil||0,s.time+shot.fire)
   v.aimBurnSource=u.id;v.aimBurnTeam=u.team
  }
 }
 if(v.kind==='b'&&!v.site&&v.hp>0){
 const src=items[u.def],fire=(shot?shot.gem:u.gem)==='Fire'||(shot?shot.relic:attackOmen(u,s.time))==='fire',shell=src.siege&&u.range>4||src.e>=7&&src.x==='5'
 if(shot?.fire)ignite(s,v,.48,shot.fire)
 if(fire||shell)ignite(s,v,fire?.82:.61,fire?17:11)
 else if(shot?.element==='fire')ignite(s,v,Math.max(.82*shot.conversion,.93-v.hp/v.max),Math.max(4.3,17*shot.conversion))
 else if(v.hp<v.max*.55)ignite(s,v,.93-v.hp/v.max,src.siege?6:4.3)
 }
 // The map remembers the place struck, even after the attacker moves away.
 if(v.team===0&&u.team!==0&&damage>0){
  const incidents=s.mapAttacks??=[]
  const event={id:u.id,team:u.team,x:v.x,z:v.z,at:s.time,target:v.id}
  const index=incidents.findIndex(a=>a.target===v.id)
  if(index<0)incidents.push(event)
  else incidents[index]=event
 }
 if(v.team===0&&(!s.alert||s.alert+13<s.time)){s.alert=s.time;s.alertPoint={x:v.x,z:v.z};message(s,'Under attack · '+(v.nickname||items[v.def].title))}
 if(v.hp<=0)destroy(s,v,u)
 else if(u.hp>0&&!v.stoodDown&&v.kind==='u'&&v.atk&&!items[v.def].civ&&!v.enemy&&v.task!=='attack'&&!v.up&&v.task!=='walk'&&v.task!=='brace')v.enemy=u.id
}
function finishWork(s,u){let src=s.index.get(u.resume);if(src&&src.amount>0)order(s,[u],src);else task(u,'idle')}
function finishConstruction(s,u,b){if(!continueWall(s,u,b))finishWork(s,u)}
function unitTick(s,u,p,i,dt){
 if(u.village)return
 if(u.refuge){
  if(!shelterOf(s,p))breakShelter(s,u,message)
  else{u.cd=Math.max(0,u.cd-dt);return}
 }
 if(u.aimBurnNext<=s.time+1e-7){
  const source=s.index.get(u.aimBurnSource)
  if(source?source.team!==u.aimBurnTeam||!canFight(s,source,u):!hostile(s,u.aimBurnTeam,u.team))u.aimBurnUntil=0
  if(u.aimBurnNext<=u.aimBurnUntil+1e-7&&!aegis(s,p)){
   hurt(s,u,2)
   if(u.hp<=0){destroy(s,u,source);return}
  }
  u.aimBurnNext+=1
  if(u.aimBurnNext>u.aimBurnUntil+1e-7){
   delete u.aimBurnTeam;delete u.aimBurnNext;delete u.aimBurnUntil;delete u.aimBurnSource
  }
 }
 if(i.ship||i.role==='trader'&&p.mods.farmathr){
  if(u.viking==='demo'&&u.fuse)return explosion(s,u,strike,destroy)
  shipTech(s,p,u)
 }
 // A marching formation already recorded its start position as one group.
 if(!u.wallMarch){u.oldX=u.x;u.oldZ=u.z}
 u.oldLift=u.lift||0
 let v=s.index.get(u.target)
 u.cd-=dt;u.action='idle'
 if(u.fall){u.lift=Math.max(0,u.fall-5*(s.time-u.fallAt)**2);if(!u.lift)u.fall=0;return}
 if(u.task==='refuge')return refugeTick(s,p,u,dt,task,message)
 if(u.lootRun&&defenderTrip(s,p,u,dt,walk))return
 if(p.stronghold){
  if(u.stronghold&&u.burn>0){burnTick(s,u,dt);if(u.hp<=0)return}
  return strongholdTick(s,p,u,dt,canFight,attack,launch,walk,teamWarcry)
 }
 if(u.volleyTargets)return fireVolley(s,u)
 if(u.post){wallTick(s,p,u,dt,walk,order,attack,canFight);return}
 if(u.raider&&u.task==='idle'&&!u.enemy){
 const manor=s.things.find(v=>v.hp>0&&v.def===main.id&&v.team===0)
 if(manor)order(s,[u],manor)
 }
 if(u.kind==='b'){
 if(u.site)return
 if(u.burn>0){burnTick(s,u,dt);if(u.hp<=0)return}
 if(u.emplacement)batteryTick(s,u,canFight,launch)
 // A wall tower's socket replaces the generic building bow. No double
 // volley when a player swaps its springald for a workshop engine.
 if(i===B[51]){
  if(!u.emplacement)springaldTick(s,u,canFight,launch)
  return
 }
 if(isGate(i))gateTick(s,u,dt)
 let q=u.queue[0]
 const district=q&&isUnit(items[q.def])&&(u.def!==B[28].id||items[q.def].horse||q.viking==='knight')?trainingRate(s,p,u):1
 // Repeated tenths can leave a tiny positive residue at the quoted deadline.
 if(q&&(q.t-=dt*district*(u.up?.5:1)*(p.court.crown&&p.court.edict===1&&isUnit(items[q.def])?1.2:1))<=1e-8){
 const def=items[q.def];u.queue.shift()
 if(isTech(def))research(s,p,def)
 else {
 let a=rnd(s)*2-1,x=clamp(u.x+Math.sin(a)*(u.r+1),1,s.map.size-1),z=clamp(u.z+Math.cos(a)*(u.r+1),1,s.map.size-1)
 if(def.ship){
  // Clear the quay without teleporting the hull to mid-channel on wide rivers.
  const channel=s.map.river(z),side=Math.sign(u.x-channel)||1
  x=channel+side*Math.max(0,s.map.half(z)-2)
 }
 else if(crater(s.map,x,z,.75)){
  // If the exit faces the crater, deploy on the opposite side.
  x=u.x*2-x;z=u.z*2-z
 }
 const soldier=q.viking?spawnViking(s,p,q.viking,x,z,spawn):spawn(s,p,def,x,z)
 if(!q.viking&&(def===rangedBow||def.s==='warriors'&&+def.x===2))soldier.era=def.e
 if(q.name)soldier.nickname=q.name
 if(!def.civ&&!def.ship&&!def.siege)supplyEquip(s,p,soldier)
 if(u.rally)order(s,[soldier],u.rally,true)
 else if(def.role==='fishing'){
  const school=near(soldier,s.wild,t=>t.species==='fish'&&t.amount>0)
  if(school)order(s,[soldier],school)
 }
 if(!p.id)message(s,(q.name||soldier.nickname||def.title)+' ready')
 }
 recount(s)
 }
 }
 if(p.town&&!u.hired&&cityGuard(s,p,u,dt,walk,attack))return
 // A formation has a fixed bearing. A rear attacker must not rotate
 // the formation by drawing an automatic counterattack.
 if(u.task==='brace'){
  if(!u.goal||!u.wallOrder){task(u,'idle');return}
  if(u.wallAtSlot&&dist(u,u.goal)>.21)u.wallAtSlot=false
  if(!u.wallAtSlot){
   u.enemy=0
   const goal=u.goal
   walk(s,p,u,goal,dt,.07)
   if(dist(u,goal)>.1)return
   u.x=goal.x;u.z=goal.z;u.wallAtSlot=true;u.action='idle'
   s.paths.delete(u.id)
  }
  u.angle=u.goal.face
  const threat=u.range>4?supportTarget(s,p,u,canFight):frontContact(s,u,canFight)
  u.enemy=threat?.id||0
  if(threat)attack(s,p,u,dt)
  else if(u.windTarget)cancelSwing(u)
  if(u.wallMarch&&!u.windTarget&&!(u.recoverUntil>s.time))u.action='walk'
  return
 }
 // Hold is distinct from Stop. Units defend in place and never pursue.
 if(u.task==='hold'&&u.atk>0&&!u.enemy&&(s.tick+u.id)%5===0){
  const threat=rangedFamily(i,u)?rangedTarget(s,p,u,canFight,true):near(u,s.things,t=>t.hp>0&&t.kind==='u'&&canFight(s,u,t)&&hit(u,t)<=reachOf(u,p,s.w,Math.sign(t.x-u.x),s.time))
  if(threat)u.enemy=threat.id
 }
 // An explicit attack-move also enlists armed villagers and the ruler.
 // Their normal working and idle states still do not seek out enemies.
 if(!u.stoodDown&&!u.clanPatrol&&u.atk>0&&(!i.civ&&!u.royal||u.team===0&&u.task==='march')&&!u.enemy&&!u.up&&(!u.task||['idle','march'].includes(u.task))&&(s.tick+u.id)%6===0){
 let target=rangedFamily(i,u)?rangedTarget(s,p,u,canFight):near(u,s.things,t=>t.hp>0&&canFight(s,u,t)&&!s.players[t.team].dead&&!stoneStops(u,t)&&(t.kind==='u'||u.kind==='u'),u.kind==='b'?u.range+1:Math.max(9,u.range+1)*(i.ship&&p.mods.sunstones?1.5:1))
 if(target)u.enemy=target.id
 }
 if(u.enemy||u.task==='attack'){attack(s,p,u,dt);return}
 // Icebound vessels can fire within reach. Keep sailing and work orders for spring.
 if(u.kind==='b'||i.ship&&s.w.winter)return
 switch(u.task){
 case 'walk':case 'march':{
 const pace=p.id&&u.pace&&u.task==='march'?Math.min(1,u.pace/u.spd):1
 if(walk(s,p,u,u.goal,dt*pace,.26)){if(Number.isFinite(u.goal?.face))u.angle=u.goal.face;task(u,'idle')}
 break
 }
 case 'visit':{
  if(!openShop(s,p,v)||!shopper(s,p,u)){if(u.tradeOrder)message(s,'Trade cancelled · Visitor or shop unavailable');task(u,'idle');break}
  const d=dist(u,v)
  if(d+.6<(u.shopDistance??Infinity)){u.shopDistance=d;u.shopSince=s.time}
  if(walk(s,p,u,v,dt,u.r+v.r+1.15)){
   u.angle=Math.atan2(v.x-u.x,v.z-u.z)
   const ticket=u.tradeOrder
   task(u,'idle')
   if(ticket)(s.counterOrders??=[]).push({buyer:u.id,ticket})
   else (s.shopArrivals??=[]).push({buyer:u.id,shop:v.id})
  }else if(s.time-u.shopSince>65*s.map.mapScale){
   task(u,'idle');message(s,'Arms Exchange unreachable · Check the route and gates')
  }
  break
 }
 case 'borough': u.action='work';break
 case 'gather':case 'drop':gather(s,p,u,dt);break
 case 'sweep':case 'treat':
  partyTick(s,p,u,v,dt,walk,recoverLoot,message)
  break
 case 'loot':case 'bury':
 if(!v||v.gone){s.paths.delete(u.id);task(u,'idle');break}
 if(walk(s,p,u,v,dt,pickupRange)){
 if(canPack(u)){
  const receipt=recoverLoot(s,p,u,v)
  u.lootUntil=s.time+.85;u.angle=Math.atan2(v.x-u.x,v.z-u.z)
  if(!p.id&&receipt)message(s,receipt)
  if(u.task==='bury'&&v.kind==='corpse'&&!v.spoils?.length){v.gone=true;p.stock.faith+=8;u.sick=0;u.exposure=null}
 }
 task(u,'idle')
 }break
 case 'build':case 'upgradeSite':case 'upgrade':
 if(!v||v.hp<=0){if(v&&continueWall(s,u,v))break;if(u.task==='upgrade'){u.up=0;delete u.modernPaid}task(u,'idle');break}
 if(walk(s,p,u,v,dt,v.r+.8)){
 u.action='work';u.angle=Math.atan2(v.x-u.x,v.z-u.z)
 if(v.kind==='b'&&v.burn>0){
 v.burn=Math.max(0,v.burn-dt*.229);v.dousing=s.time+.26
 if(!(u.bucket>s.time)){u.bucket=s.time+.78;s.fx.push({water:true,x:u.x,z:u.z,y:1.26,tx:v.x,tz:v.z,ty:1.25,t:s.time,duration:.72})}
 if(!v.burn){v.damp=s.time+12;v.burnUntil=0;if(!p.id)message(s,'Fire out · '+items[v.def].title+' · Repairs started')}
 }
 else if(u.task==='upgrade'){if((u.up-=dt)<=0){updateEra(s,u,p);task(u,'idle')}}
 else if(v.up){if((v.up-=dt)<=0){updateEra(s,v,p);finishWork(s,u)}}
 else if(wallProgress(v))joinConstruction(s,v,u)
 else if(v.hp<v.max&&p.stock.wood>0){v.burnUntil=0;v.scorch=Math.max(0,(v.scorch||0)-dt*.13);p.stock.wood-=Math.min(dt,p.stock.wood);v.hp=Math.min(v.max,v.hp+dt*36*tradeBonus(p,u,'build')*(1+packStats(u,s.time).gather))}
 else if(!continueWall(s,u,v))finishWork(s,u)
 }break
 }
}
export function equip(s,units,type){
 let p=s.players[0],num=0
 if(type==='heal'&&!p.counts.Infirmary&&!p.counts.Apothecary&&!p.counts['Field hospital'])return 'Build an infirmary to heal troops'
 if(type==='gear'&&!p.counts.Forge&&!p.counts['Imperial Forge'])return 'Build a forge to temper gear'
 if(!['gear','heal'].includes(type)&&!p.counts['Gem cutter'])return 'Build a gem cutter to set stones'
 const cost=type==='heal'?{food:20}:type==='gear'?{gold:20,iron:25}:{gold:40,iron:20}
 for(let u of units)if(u.kind==='u'&&!missing(p,cost)){
 if(type==='gear'&&u.gear>=3||type==='heal'&&u.hp>=u.max&&!u.sick||u.gem===type)continue
 spend(p,cost);num++;if(type==='gear')u.gear++;else if(type==='heal'){u.hp=u.max;u.sick=0;u.exposure=null}else u.gem=type
 }
 return num?num+' units '+(type==='heal'?'healed':'equipped'):missing(p,cost)?'Need '+missing(p,cost):'No eligible units'
}
function rival(s,p){
 const home=base(s,p),skill=s.cfg.level,c=initCommand(s,p)
 const ai=owned(s,p),troops=fighters(s,p),others=s.players.filter(q=>!q.dead&&q!==p)
 const foe=s.cfg.mode==='survive'?s.players[0]:others.find(v=>c.ids.length&&v.id===c.target)||
  others.sort((a,b)=>dist(home,base(s,a))-dist(home,base(s,b))||a.id-b.id)[0]
 if(!foe)return
 const target=s.cfg.mode==='regicide'?shelterOf(s,foe)||alive(s,foe):near(home,s.things,t=>t.team===foe.id&&items[t.def]===main&&t.hp>0)
 const buildings=ai.filter(v=>v.kind==='b')
 const built=i=>buildings.find(v=>v.def===i.id&&!v.site)
 const workers=ai.filter(v=>v.kind==='u'&&items[v.def].civ&&!items[v.def].ship)
 const spare=workers.filter(v=>!v.up&&v.task!=='build'&&v.task!=='upgradeSite')
 const blaze=buildings.find(b=>b.burn>.15&&!workers.some(v=>v.target===b.id))
 if(blaze&&spare.length){
  const responder=near(blaze,spare,()=>true)
  order(s,[responder],blaze);spare.splice(spare.indexOf(responder),1)
 }
 const site=buildings.find(v=>(v.site||v.up)&&!workers.some(u=>u.target===v.id))
 if(site&&spare.length)order(s,[spare.pop()],site)
 const count=i=>buildings.filter(v=>v.def===B[i].id).length
 const free=p.cap-p.pop-p.queued
 const next=all('monuments')[(p.era-1)*2+(c.style==='caesar'?1:0)]
 const canAdvance=next&&!p.landmarks.some(k=>items[k].e===p.era)&&!buildings.some(b=>items[b.def].s==='monuments'&&b.site)
 const planning=canAdvance&&s.time>(p.era-s.cfg.era+1)*(s.cfg.mode==='wonder'?75:147)-skill*12
 const bank=planning?fee(p,next):{}
 const demand=[10,14,18][skill]+Math.min(4,p.era-1)
 const manor=built(main)
 if(!norse(p)&&manor&&!manor.queue.length&&workers.length<demand&&(!workers.length||free>2&&p.stock.food>120)){
  produce(s,manor,worker)
 }
 function place(i,anchor=home){
  const dependency=missingBuilding(s,p,i)
  if(dependency)return !buildings.some(b=>b.def===dependency.id)&&place(dependency,home)
  if((i.req>p.era&&!(norse(p)&&i===B[52]))||missing(p,fee(p,i)))return false
  function tryLot({x,z,angle=0}){
   if(exposed(s.map,{x,z},2))return false
   if(Math.sign(s.map.river(z)-x)!==Math.sign(s.map.river(home.z)-home.x))return false
   return typeof build(s,p,i,x,z,angle)!=='string'
  }
  for(const t of rowLots(s,buildings,i,anchor).slice(0,32))if(tryLot(t))return true
  for(let k=0;k<36;k++){
   const a=rnd(s)*Math.PI*2
   const r=k>=27?27+rnd(s)*17:6+rnd(s)*(k<18&&anchor!==home?5:22)
   const center=k<18?anchor:home
   const x=center.x+Math.sin(a)*r,z=center.z+Math.cos(a)*r
   if(tryLot(snapPoint(i,{x,z})))return true
  }
  return false
 }
 const wounded=troops.some(u=>!u.post&&u.hp<u.max*.7)
 const military=troops.filter(u=>!u.post&&!u.royal)
 const needRecall=(p.heroIds||[]).findIndex(id=>!(s.index.get(id)?.hp>0))
 // Save the first workshop's timber before allocating a second building site.
 const fundGun=count(29)&&!military.some(u=>items[u.def].siege)&&!c.wave&&s.time<115&&p.stock.wood<205&&free>=2
 const core=[[10,1],[29,1],[10,2],[13,1],[14,1],[10,3],[13,2],[16,1],[18,1],[3,1],[26,1],[13,3],[14,2],[10,4]]
 if(norse(p)){
  core.splice(2,0,[27,1])
  core.splice(9,0,[52,2])
 }
 const priority=core.find(([k,n])=>count(k)<n&&(!norse(p)||k===52||B[k].req<=p.era))
 // Add civilian amenities while the long monument project is under way.
 const civic=[9,34,27,11,15,31,32,12,28,69,65,68,70,66,67,58,59,61,60,62,63,5]
 const national=p.nation==='Ukraine'&&all('ubuild').find(i=>i.k===p.nation&&i.req<=p.era&&!buildings.some(b=>b.def===i.id))
 const secondary=civic.find(k=>B[k].req<=p.era&&!count(k))
 // A declining reserve takes priority over expansions and optional recruits.
 const shortage=p.stock.food<120&&p.food.net<0
 const relief=s.w.winter?B[16]:B[7]
 if((!fundGun||shortage)&&spare.length&&workers.length-spare.length<(workers.length>=9?2:1)){
  const outdated=buildings.find(b=>!b.up&&!b.site&&b.era<p.era&&items[b.def].s!=='monuments'&&
    ([main,B[26],B[27],B[29],B[31]].includes(items[b.def])||b.era+1<p.era))
  if(shortage&&!buildings.some(b=>b.site&&items[b.def]===relief))place(relief,built(B[8]))
  else if(free<4&&p.cap<80&&military.length+workers.length<62&&!buildings.some(b=>b.site&&items[b.def]===B[1]))place(B[1])
  else if(outdated)modern(s,outdated)
  else if(priority)place(B[priority[0]],priority[0]===3?built(B[7]):home)
  else if(planning&&!missing(p,bank))place(next)
  else if(wounded&&!count(34))place(B[34])
  else if(needRecall>=0&&p.era>=2&&!count(65))place(B[65])
  else if(national&&!planning&&!missing(p,fee(p,national)))place(national)
  else if(secondary!==undefined&&(!planning||p.stock.wood>=bank.wood+B[secondary].fee.wood||
    (p.era>s.cfg.era&&[9,32,34,27,31,28].includes(secondary))))place(B[secondary])
 }
 if(needRecall>=0&&p.cap-p.pop-p.queued>=roster[needRecall].pop&&built(B[65])&&!built(B[65]).up&&p.stock.gold>=180+(bank.gold||0)&&s.time>=(p.recallAt||0)){
  p.stock.gold-=180;summon(s,p,needRecall);p.recallAt=s.time+32;recount(s)
 }
 // Split workers between separate veins. Two workers on the same deposit
 // compete for a single capped extraction rate.
 const scarce=shortage||(s.w.winter||s.w.kind==='Drought'||s.w.next.startsWith('Winter')&&s.w.until<32)&&p.stock.food<340
 const jobs=['wood','stone','food','iron','gold','wood','wood','stone',scarce?'food':'iron','wood','stone','gold','wood','stone','iron','food','stone','wood']
 const used=new Set(workers.map(v=>v.task==='drop'?v.harvest:v.target))
 for(const [k,u] of workers.entries())if(!u.task||u.task==='idle'){
  const job=jobs[k%jobs.length]
  const sources=job==='food'?[...s.nodes,...s.wild]:s.nodes
  const legal=v=>v.amount>0&&v.type===job&&v.species!=='fish'
  const v=near(u,sources,t=>legal(t)&&!used.has(t.id),52)||near(u,sources,legal)
  if(v){used.add(v.id);order(s,[u],v)}
 }
 const gate=s.index.get(p.frontGate)
 if(isReady(gate)&&military.length>11&&troops.filter(u=>u.post).length<5){
  const free=military.find(u=>foot(u)&&!u.hero&&!c.ids.includes(u.id)&&u.range>4&&!u.enemy&&dist(u,home)<22)
  if(free)manWall(s,[free],gate)
 }
 const ward=built(B[63])||built(B[34])
 marshal(s,p,{troops,foe,home,target,ward,order,cry:teamWarcry,message})
 if(!shortage||c.phase==='Defend')recruit(s,p,{troops,foeArmy:fighters(s,foe),buildings,choices,produce,fee,bank,gate:isReady(s.index.get(foe.frontGate))})
}
function upkeep(s){
 recount(s)
 for(let p of s.players){
 if(p.dead)continue
 if(norse(p))norseTick(s,p,1,spawn)
 supplyTick(s,p,1)
 economy(s,p)
 if(s.result)return
 if(p.dead)continue
 if(p.id&&s.tick%20===0){if(s.tick%40===0)advisor(s,p);rival(s,p)}
 }
 for(const clan of tribes(s))if(norse(clan)&&!clan.dead)norseTick(s,clan,1,spawn)
 townMarkets(s,spawn)
 allianceTick(s,{order,spawn,message,destroy})
 let wards=s.things.filter(v=>v.hp>0&&!v.site&&items[v.def]===B[63])
 const lights=s.things.filter(v=>v.hp>0&&!v.site&&v.kind==='b'&&v.def===B[55].id)
 const fountains=s.things.filter(v=>v.hp>0&&!v.site&&v.kind==='b'&&v.def===B[70].id)
 let hazards=s.things.filter(v=>v.kind==='corpse'&&!v.gone&&!v.sanitized&&s.time>v.diseaseAt&&s.time-v.at<92)
 let auras=s.things.filter(v=>v.hp>0&&!v.cityMedic&&(!v.site)&&(['Medic','Priest / Imam / Monk','Infirmary','Temple','Burial ground','Stepwell','Burning pit','Cathedral','Apothecary'].includes(items[v.def].title)||rank(v)>1||items[v.def].role==='musician'))
 for(let u of hazards)if(auras.some(b=>[B[36],B[37]].includes(items[b.def])&&dist(u,b)<11)){if(u.spoils?.length){u.sanitized=true;u.diseaseAt=u.at+166}else u.gone=true}
 for(let u of s.things){
 if(u.kind!=='u'||u.hp<=0)continue
 if(!u.refuge&&hazards.some(v=>!v.gone&&dist(v,u)<(s.w.kind==='Drought'?4:2.7)))u.sick=s.time+6
 for(let v of auras)if(v!==u&&v.team===u.team&&dist(v,u)<10){
 if(['Medic','Infirmary','Stepwell','Apothecary'].includes(items[v.def].title)){
  if(items[v.def].title==='Medic'&&(u.hp<u.max||u.sick>s.time||u.exposure))v.treatUntil=s.time+1.30
  u.sick=0;u.exposure=null;u.hp=Math.min(u.max,u.hp+5*tradeBonus(s.players[v.team],v,'heal')*(1+bonus(s.players[v.team],'healing')))
 }
 else if(![B[36],B[37]].includes(items[v.def]))u.blessed=s.time+1.5
 }
 // Overlapping fountain squares do not stack. Unlike a hospital, a
 // fountain needs an idle unit and never cures disease or repairs machines.
 if(fountains.length&&u.hp<u.max&&!u.enemy&&!u.up&&!u.fall&&!u.post&&(!u.task||u.task==='idle')&&
    (foot(u)||items[u.def].civ&&!items[u.def].ship)&&fountains.some(b=>b.team===u.team&&dist(b,u)<=12)){
  u.hp=Math.min(u.max,u.hp+1);u.restingUntil=s.time+1
 }
 if(lights.length&&items[u.def].ship&&u.hp<u.max&&lights.some(b=>b.team===u.team&&dist(b,u)<=18))u.hp=Math.min(u.max,u.hp+1)
 if(wards.some(v=>v.team===u.team&&dist(v,u)<=14)){
 u.hp=Math.min(u.max,u.hp+(powered(s.players[u.team])?8:4));u.sick=0;u.exposure=null
 }
 if(u.sick>s.time){u.hp-=1.4;if(u.hp<=0)destroy(s,u)}
 }
 exposureTick(s,message)
 vikingTick(s,spawn,order,message)
 for(let u of s.things)if(u.team<=VIKINGS&&s.players[u.team]?.dead&&!u.stronghold||u.dead&&(u.gone||s.time-u.at>(u.kind==='ruin'?(u.team===0?180:38):165))){
  if(awaitingPatrol(s,u))continue
  if(u.kind==='ruin'&&!u.gone&&s.time-u.at>38)uncoverSite(s,u)
  s.index.delete(u.id)
 }
 s.things=s.things.filter(v=>s.index.has(v.id)&&(!s.players[v.team].dead||v.stronghold&&v.kind==='ruin'||awaitingPatrol(s,v)))
 for(let p of s.players)if(!p.dead){
 let vacant=owned(s,p,u=>constructionWorker(s,p,u)&&!u.stoodDown&&(!u.task||u.task==='idle'))
 for(let t of owned(s,p,t=>t.kind==='b'&&!t.chosenCrew&&(wallProgress(t)||t.up))){
  if(!vacant.length)break
  const staffed=s.things.some(v=>v.target===t.id&&(v.task==='build'||v.task==='upgradeSite')&&constructionWorker(s,p,v)&&!v.stoodDown)
  if(!staffed)order(s,[vacant.pop()],t)
 }
 }
 if(s.cfg.mode==='survive'&&s.time>=720)finish(s,s.players[0],'The city survived the siege')
}
export function step(s){
 if(s.result||s.players[0].split)return
 s.tick++;s.time=s.tick/10
 if(s.mapAttacks?.length)s.mapAttacks=s.mapAttacks.filter(a=>s.time-a.at<6)
 let w=weather(s.time,s.cfg)
 const melting=s.w.winter&&!w.winter
 if(w.winter!==s.w.winter){s.nav=null;s.paths.clear()}
 if(s.w.kind!==w.kind)message(s,w.kind+' · '+w.text)
 s.w=w
 // Resolve before steering can project a land unit back onto the shore.
 if(melting){thaw(s,destroy,message);if(s.result)return}
 settleVillages(s)
 if(s.vikings)settleTreaties(s,tribes(s),message)
 advanceWild(s,.1)
 horseTick(s,.1)
 musterTick(s,.1,spawnViking,spawn)
 if(s.raid&&s.tick%10===0&&!s.raid.some(id=>s.index.get(id)?.hp>0)){s.raid=null;message(s,'Siege repelled · The battle continues')}
 if(!(s.tick%10))upkeep(s)
 if(s.result)return
 if(s.map.volcano)volcanicActivity(s)
 advanceParties(s,task,message)
 updateWalls(s,.1,canFight)
 cityWatch(s,order)
 watchStrongholds(s,canFight,message)
 patrolLoot(s)
 for(let u of s.things)if(u.hp>0&&!s.players[u.team].dead){
  unitTick(s,u,s.players[u.team],items[u.def],.1)
  if(u.kind==='u'&&u.hp>0)advanceSite(s,u,destroy,message)
  if(u.windTarget&&u.action!=='attack')cancelSwing(u)
  if(u.recoverUntil>s.time&&(u.action==='idle'||u.action==='watch'))u.action='attack'
 }
 settleConstruction(s,.1,experience,complete,finishConstruction)
 resolveShots(s)
 if(s.tick%2===0)autoCollect(s)
 if(s.counterOrders){
  for(const {buyer,ticket} of s.counterOrders){
   const report=settleOrder(s,s.index.get(buyer),s.index.get(ticket.shop),ticket)
   message(s,report)
   s.lastTrade={report,tick:s.tick}
  }
  delete s.counterOrders
 }
 settleExtraction(s)
 if(s.players.some(p=>p.food?.starving))for(const u of s.things)limitHealth(u)
 s.fx=s.fx.filter(v=>s.time-v.t<=v.duration)
}
