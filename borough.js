// Independent households. Every consignment travels from an actual workplace
// to a store. Cargo, work clocks and the treasury survive save/load by value.
// Leave older settlements alone, including any trade agreement in progress.
import {B,items,worker,by,cityTroops,dist,clamp} from './world.js'
import {isWall,clearance} from './walls.js'
import {hostile} from './alliance.js'
import {seasonalWatch,watchReport} from './city-season.js'
import {cityCatapult,garrisonVacancy,quiet} from './city-rebuild.js'

const keys=['food','wood','stone','iron','gold']
const work={
 food:{name:'Provisions',title:'Farmhand',source:[7,18,8,9,16,3],depot:[3,8,4,47],time:7},
 wood:{name:'Timber',title:'Woodcutter',source:[10,12,11,67],depot:[2,31,26,4,47],time:9},
 stone:{name:'Masonry',title:'Stonemason',source:[13,67,2],depot:[26,31,4,47],time:10},
 iron:{name:'Metalwork',title:'Ironworker',source:[14,31,15,32,67],depot:[32,26,4,47],time:10},
 gold:{name:'Merchants',title:'Merchant',source:[66,25,24,68,6,5,1],depot:[4],time:5}
}
const civilian=key=>key==='gold'?by('civilians','Market vendor'):key==='stone'?by('civilians','Builder'):
 key==='iron'?by('civilians','Engineer'):key==='food'?by('newunits','Herder')||worker:worker
const zero=()=>({food:0,wood:0,stone:0,iron:0,gold:0})
const slots=u=>u?.hp>0&&!u.site
const serves=(u,id)=>u.def===B[id]?.id||id===1&&!!u.cityMedic
const number=(group,id)=>group.buildings.reduce((n,u)=>n+serves(u,id),0)
const first=(group,ids,except)=>{
 for(const id of ids){
  const b=group.buildings.find(u=>serves(u,id)&&u!==except)
  if(b)return b
 }
}
function census(s,t){
 const buildings=[],guards=[],citizens=[],jobs=zero()
 let threat=false
 for(const u of s.things){
  if(!slots(u)||u.hired)continue
  if(u.team===t.id){
   if(u.kind==='b')buildings.push(u)
   if(u.kind==='u'){
    if(u.occupation){citizens.push(u);jobs[u.occupation]++}
    else if(!items[u.def].civ)guards.push(u)
   }
  }else if(!threat&&u.team>=0&&u.kind==='u'&&u.atk>0&&hostile(s,t.id,u.team)&&
   Math.abs(u.x-t.x)<t.width/2+6&&Math.abs(u.z-t.z)<t.depth/2+6)threat=true
 }
 const g={citizens,jobs,buildings,guards,threat}
 const b=t.borough
 const homes=number(g,1)
 const capacity=Math.min(b.big?22:14,6+homes*4+number(g,25)*2+number(g,66)*2)
 // Reserve homes and moving space for the civilian workforce. A large
 // borough can accommodate one hundred residents including its watch.
 const room=Math.min(100,Math.floor((b.pool?.length||0)*.8))
 const limit=Math.max(b.initialGuard,room-(b.big?22:14))
 const demand=citizens.length*.062+guards.length*.028
 const tax=citizens.length*(t.wood?.064:.078)*(.7+b.loyalty*.003)
 return {...g,capacity,limit,demand,tax}
}
const clearanceAt=(u,q)=>isWall(u)?clearance(u,q):dist(u,q)-u.r
// Re-use the city's street graph. A few reserve positions in the courtyard
// keep even a compact citadel from stacking every villager on one flagstone.
function squares(s,t,g){
 const pool=[],m=s.map,w=t.width/2-2.1,d=t.depth/2-2.1
 const add=q=>{
  if(Math.abs(q.x-t.x)>w||Math.abs(q.z-t.z)>d||m.wet(q.x,q.z))return
  if(g.buildings.some(b=>clearanceAt(b,q)<.58))return
  if(pool.some(v=>dist(v,q)<1.17))return
  pool.push({x:q.x,z:q.z})
 }
 for(const v of t.streets||[])add(v)
 const primary=pool.length
 for(let r=1;r<=Math.max(w,d)+1;r+=1.38){
  for(let i=0;i<4;i++)for(let j=-r;j<r;j+=1.38){
   add({x:t.x+(i%2?j:i===0?-r:r),z:t.z+(i%2?i===1?-r:r:j)})
  }
  if(pool.length>=Math.max(primary+12,68))break
 }
 return {pool,primary}
}
function square(t,g,near,unit,arriving=0){
 const b=t.borough
 let chosen,score=Infinity
 for(let n=0;n<b.pool.length;n++){
  const q=b.pool[n]
  let d=dist(q,near)+(n>=b.primary?1.2:0)
  if(d>=score)continue
  if(arriving>.58&&g.buildings.some(v=>clearanceAt(v,q)<arriving))continue
  // Prefer an open doorway. Distinct offset positions keep coworkers out
  // of one another's way while goods move between the same two districts.
  for(const other of g.citizens){
   if(other===unit)continue
   if(dist(other,q)<Math.max(1.1,arriving+other.r)){d+=arriving?Infinity:4;break}
   if(other.tripTo===n)d+=3
  }
  if(g.guards.some(v=>dist(v,q)<Math.max(1.16,arriving+v.r)))d+=arriving?Infinity:3
  if(unit&&dist(q,unit)<1.5)d+=5
  if(d<score){chosen=n;score=d}
 }
 return chosen
}
function assign(u,key,t){
 Object.assign(u,{occupation:key,nickname:work[key].title,job:key,town:true,timber:t.wood,merchant:key==='gold',
  phaseJob:'idle',pack:0,tripTo:-1,workLeft:0,jobDelay:0})
}
function arrive(s,t,g,spawn,key,vacancy){
 const source=first(g,key?work[key].source:[26,27,69])||first(g,[47])
 if(!source)return false
 const guardCycle=number(g,69)?[0,1,2,1,0,3]:[0,1,0]
 const i=key?civilian(key):vacancy?.unit||cityTroops[guardCycle[g.guards.length%guardCycle.length]]
 const n=square(t,g,source,null,i.radius)
 const q=t.borough.pool[n]
 if(!q||s.things.some(u=>u.team!==t.id&&u.hp>0&&dist(u,q)<u.r+i.radius))return false
 const u=spawn(s,t,i,q.x,q.z)
 u.angle=t.axis*Math.PI/2
 if(key){
  assign(u,key,t)
  u.jobDelay=s.time+1+u.id%4
  g.citizens.push(u);g.jobs[key]++
 }else{
  Object.assign(u,{town:true,timber:t.wood,patrol:true,station:{x:q.x,z:q.z}})
  if(vacancy?.home){u.sentry=true;u.sentryHome=vacancy.home}
  if(!i.siege&&number(g,31)){u.gear=1;u.armor+=1}
  g.guards.push(u)
 }
 return true
}
function chooseWork(t,g){
 const target={food:4,wood:t.wood?3:2,stone:t.wood?2:3,iron:2,gold:3}
 if(t.stock.food<g.demand*120)target.food+=5
 let key,weight=-1
 for(const k of keys){
  const w=g.jobs[k]?target[k]/(g.jobs[k]+1):10+target[k]
  if(k==='gold'&&!number(g,4))continue
  if(w>weight){weight=w;key=k}
 }
 return key
}
export function initBorough(s,t,spawn){
 if(!t||t.dead||t.borough)return
 const b=t.borough={loyalty:72,growth:0,trade:0,recruit:0,big:s.map.mapScale>=2,
  history:[],last:null,initialGuard:0,posts:0,net:zero(),production:zero(),goods:0}
 for(const u of s.things)if(u.team===t.id&&u.merchant&&slots(u))assign(u,'gold',t)
 const g=census(s,t)
 b.posts=number(g,26)+number(g,27)+number(g,69)
 Object.assign(b,squares(s,t,g))
 arrive(s,t,g,spawn,null,{unit:cityCatapult(t)})
 b.initialGuard=g.guards.length
 g.limit=census(s,t).limit
 for(let i=g.citizens.length;i<Math.min(g.capacity-2,b.big?10:7);i++){
  if(!arrive(s,t,g,spawn,chooseWork(t,g)))break
 }
 b.last={...t.stock}
 t.pop=g.guards.length+g.citizens.length
 t.cap=g.capacity+g.limit
}

function travel(s,t,g,u,building,phase){
 if(!building)return false
 const n=square(t,g,building,u)
 if(n==null)return false
 u.tripTo=n
 u.destination=building.id
 u.phaseJob=phase
 u.task='walk';u.target=u.enemy=0;u.goal={...t.borough.pool[n]}
 u.deadline=s.time+Math.max(14,dist(u,u.goal)*1.5)
 s.paths.delete(u.id)
 return true
}
function idle(s,u){
 u.phaseJob='idle';u.tripTo=-1;u.task='idle';u.goal=null
 u.target=u.enemy=0;u.jobDelay=s.time+1
 s.paths.delete(u.id)
}
function route(s,t,g,u){
 const job=work[u.occupation]
 if(u.pack>0){
  const to=first(g,job.depot,s.index.get(u.source))||first(g,job.depot)
  return travel(s,t,g,u,to,'haul')
 }
 let site=first(g,job.source)
 if(site){
  // Share shifts between the different orchards and workshops, rather
  // than routing every cart to the first plot in construction order.
  const places=g.buildings.filter(v=>v.def===site.def)
  site=places[(u.id+(u.trips||0))%places.length]
 }
 // Small towns without mines place paid orders at their trading post.
 const supplier=site||first(g,[5,4])
 if(!supplier)return false
 u.imported=!site&&u.occupation!=='gold'
 u.source=supplier.id
 return travel(s,t,g,u,supplier,'fetch')
}
function doWork(s,t,g,u,budgets){
 const role=u.occupation,src=s.index.get(u.source)
 if(!slots(src))return idle(s,u)
 u.angle=Math.atan2(src.x-u.x,src.z-u.z)
 u.task='borough'
 if(role==='gold'){
  if(--u.workLeft<=0){
   // Domestic retail draws from real food and craft inventories. There is
   // no sale or treasury credit if a stall ran out of goods before pickup.
   const mat=t.wood?'wood':'stone'
   if(t.stock.food<g.demand*30+2||t.stock[mat]<1)return idle(s,u)
   t.stock.food-=2;t.stock[mat]--
   u.pack=5+number(g,66)+number(g,24)+number(g,68)
  }
 }else{
  const artisan=role==='food'?1+Math.min(.4,.2*(number(g,8)+number(g,3))):1
  const weather=s.w.winter?.4:s.w.rain?1.2:s.w.kind==='Drought'?.6:1
  const premium=t.wood?role==='wood':role==='stone'||role==='iron'
  let n=role==='food'?artisan*weather*2.7:premium?.5:.42
  if(u.imported)n*=.82
  // Per-workshop cap applies to all miners sharing the same shaft.
  if(role!=='food')n=Math.min(n,.5-(budgets.get(src.id)||0))
  if(u.imported){
   const price=role==='food'?1.2:role==='iron'?2.4:role==='stone'?2:1.55
   n=Math.min(n,t.stock.gold/price)
   t.stock.gold=Math.max(0,t.stock.gold-n*price)
  }
  if(role!=='food')budgets.set(src.id,(budgets.get(src.id)||0)+n)
  u.pack+=n
  u.workLeft--
 }
 if(u.workLeft<=0)idle(s,u)
}
function shift(s,t,g,u,budgets,production){
 const at=s.index.get(u.destination)
 if(g.threat&&u.phaseJob!=='retreat'&&u.phaseJob!=='shelter'){
  if(!travel(s,t,g,u,first(g,[47]),'retreat'))idle(s,u)
  return
 }
 if(!g.threat&&(u.phaseJob==='retreat'||u.phaseJob==='shelter'))return idle(s,u)
 if(u.phaseJob==='shelter')return
 if(u.phaseJob==='idle'){
  if(s.time>=u.jobDelay)route(s,t,g,u)
  return
 }
 if(u.phaseJob==='work')return doWork(s,t,g,u,budgets)
 if(!slots(at)||u.deadline<s.time)return idle(s,u)
 const q=t.borough.pool[u.tripTo]
 if(!q||dist(q,u)>1.05){
  if(u.task!=='walk')idle(s,u)
  return
 }
 if(u.phaseJob==='retreat'){
  u.phaseJob='shelter';u.task='idle';u.goal=null
 }else if(u.phaseJob==='fetch'){
  u.phaseJob='work';u.workLeft=work[u.occupation].time+(u.id%2)
  u.task='borough';u.goal=null
  u.angle=Math.atan2(at.x-u.x,at.z-u.z)
 }else if(u.phaseJob==='haul'){
  t.stock[u.occupation]+=u.pack
  production[u.occupation]+=u.pack
  u.pack=0;u.trips=(u.trips||0)+1;idle(s,u)
 }
}

function households(s,t,g,spawn,production){
 const b=t.borough,v=t.stock,people=g.citizens.length
 const cold=s.w.winter,meal=g.demand*(cold?1.2:1)
 v.food=Math.max(0,v.food-meal)
 const morale=(number(g,35)?4:0)+(number(g,25)?3:0)+(number(g,70)?4:0)
 const target=clamp(67+morale+(v.food>=100?7:v.food>=25?-12:-42)-(v.gold<100?12:0)-
  (g.threat?32:0)-Math.max(0,people-g.capacity)*8,0,100)
 b.loyalty+=clamp(target-b.loyalty,-.6,.38)
 t.court.approval=b.loyalty
 const gold=g.tax*(g.threat?.25:1)
 v.gold+=gold
 production.gold+=gold
 if(!g.threat&&people<g.capacity&&b.loyalty>50&&v.food>=24){
  b.growth=Math.min(100,b.growth+.021*(b.loyalty-25)*(number(g,70)?1.2:1))
  if(b.growth>=100&&arrive(s,t,g,spawn,chooseWork(t,g))){v.food-=24;b.growth=0}
 }else if(people>=g.capacity)b.growth=0
 else b.growth=Math.max(0,b.growth-.25)
 const peaceful=!g.threat&&quiet(s,t)
 if(peaceful)seasonalWatch(s,t,g,spawn,arrive)
 if(b.vacancies>0&&g.guards.length<g.limit&&peaceful){
  const bonus=number(g,26)?1.5:1
  const vacancy=garrisonVacancy(t,g.guards)
  const cost=vacancy?.unit.fee||{gold:62,iron:18,food:34}
  b.recruit=Math.min(1,b.recruit+bonus/12)
  if(b.recruit>=1&&Object.keys(cost).every(k=>v[k]>=cost[k])&&arrive(s,t,g,spawn,null,vacancy)){
   for(const k in cost)v[k]-=cost[k]
   b.recruit=0;b.vacancies--
  }
 }else if(g.guards.length>=g.limit)b.recruit=0
 t.pop=g.guards.length+g.citizens.length
 t.cap=g.limit+g.capacity
 return gold
}

// Report real one-minute receipts and stock changes. External trades affect
// net balance, without counting imported resources as local production.
function record(t,production,tax){
 const b=t.borough,row=keys.map(k=>production[k]).concat(keys.map(k=>t.stock[k]-b.last[k]),production.gold-tax)
 b.last={...t.stock}
 b.history.push(row)
 if(b.history.length>60)b.history.shift()
 const samples=b.history.length
 const sum=row.map((_,j)=>b.history.reduce((a,r)=>a+r[j],0))
 b.goods=Math.round(sum[10])
 for(let i=0;i<keys.length;i++){
  b.production[keys[i]]=sum[i]/samples
  b.net[keys[i]]=sum[5+i]/samples
 }
}
export function boroughTick(s,t,spawn){
 if(t.dead||!t.borough||!slots(s.index.get(t.keepId)))return
 const g=census(s,t),budgets=new Map(),production=zero()
 for(const u of g.citizens)shift(s,t,g,u,budgets,production)
 const tax=households(s,t,g,spawn,production)
 record(t,production,tax)
}
export function boroughPanel(s,t){
 const b=t?.borough
 if(!b||t.dead)return null
 const g=census(s,t),population=g.citizens.length,merchants=g.jobs.gold
 return {...watchReport(s,t),population,capacity:g.capacity,workers:population-merchants,merchants,guards:g.guards.length,limit:g.limit,
  loyalty:Math.round(b.loyalty),tax:g.tax*(g.threat?.25:1),growth:Math.floor(b.growth),demand:g.demand*(s.w.winter?1.2:1),
  production:{...b.production},net:{...b.net},goods:b.goods,trade:b.trade,
  jobs:keys.map(k=>({name:work[k].name,workers:g.jobs[k],yield:k,goods:b.production[k]}))}
}
