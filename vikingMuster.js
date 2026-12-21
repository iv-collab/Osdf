import {incomeFactor} from './succession.js'
import {crater} from './caldera.js'
import {B,by,items,dist} from './world.js'
import {VIKING_ROLES} from './vikings.js'
import {norseCost} from './vikingCiv.js'

// Keep the world IDs and the standard construction, advancement and production
// queues. A Norse landmark is a local variant, never a global change to an item.
const active=p=>!!(p?.norse&&p.nation==='Vikings'&&p.id>=0&&!p.dead)
export const sites=[
 ['hall','Longhouse',B[52],'Adds 10 villager spaces and 25 population. Trains Bondi at 75% speed. Choose one economic attachment.'],
 ['baugr','Baugr Fort',by('monuments','Forum Maximus'),'A Barracks that hardens Bondi and Berserkers. All Barracks work 25% faster and their technologies cost 15% less.'],
 ['konungr','Konungr Hall',by('monuments','Grand Aqueduct'),'Feasts every minute for 10 food plus 5 per Longhouse. Recruits Shield Maidens and offers a one-time rally.'],
 ['valdemar','Valdemar Castle',by('monuments','Great Basilica'),'A defensive keep. Reinforces palisades as Danevirke walls and increases the gold returned by fallen Jylland Knights.'],
 ['gullinn','Gullinn Temple',by('monuments','Imperial Barracks'),'A Sacred Grove that completes the Dreki Saga and speeds Berserker recruitment.'],
 ['rikets','Rikets Nyckel Castle',by('monuments','Stone Keep'),'Defensive keep with 10 Skåne Crossbowmen. Grants 10 population and halves unit tier technology costs.'],
 ['cathedral','Kongens Dør Cathedral',by('monuments','Plague Hospice'),'A monastery with 10 population. Collects Longhouse tithes every 30 seconds. Unlocks Folkekirken.'],
 ['stave','Dreki Stave Church',by('monuments','World Assembly'),'Complete this Wonder to win the Era race. In other modes it grants 25% more troop health.']
].map(([key,name,item,description])=>({key,name,item,description,req:key==='hall'?1:item.req,cost:key==='hall'?{wood:120}:item.fee}))
const byDef=new Map(sites.map(a=>[a.item.id,a]))
export function norseBuildings(p){return active(p)?sites:[]}
export function applyNorseBuilding(u,p,i){
 if(!active(p))return
 const a=byDef.get(i.id)
 if(!a)return
 u.norse=a.key
 u.nickname=a.name
 if(a.key==='hall')u.viking='hall'
 if(a.key==='valdemar'||a.key==='rikets'){
  u.atk=a.key==='rikets'?31:24
  u.range=18
 }
}

// Each row specifies a role, age, station choices and the training contract.
// Unmarked roles share the original actor, combat and economic behaviour.
const infantry=[26,'baugr'],monastery=[35,'cathedral']
const roster=[
 ['bondi',1,[...infantry,'hall'],{food:60,wood:20},7],
 ['berserk',1,infantry,{food:80,gold:45},10],
 ['hird',2,infantry,{food:85,iron:35,gold:25},9],
 ['bow',1,[27],{food:40,wood:35},6],
 ['skane',3,[27],{food:55,wood:35,gold:25},8],
 ['maiden',2,['konungr'],{food:75,iron:30,gold:40},12],
 ['volur',2,['hall',...monastery],{food:40,gold:90},14],
 ['knight',3,[28],{food:110,iron:30,gold:70},12],
 ['ship',1,[30],{wood:170,gold:55},15],
 ['knarr',1,[30],{wood:75},8],
 ['drakkar',2,[30],{wood:175,gold:70},14],
 ['demo',2,[30],{wood:100,gold:55},9],
 ['shield',2,infantry,{food:75,iron:30,gold:20},10],
 ['axe',2,infantry,{food:90,iron:20,gold:35},10],
 ['carl',3,infantry,{food:105,iron:45,gold:45},12],
 ['scout',1,[0,28],null,null,by('newunits','Explorator rider'),'Scout'],
 ['horseman',2,[28],null,null,by('newunits','Equites light horse'),'Horseman'],
 ['monk',3,monastery,null,null,by('civilians','Priest / Imam / Monk'),'Monk'],
 ['gunner',4,[27],null,null,by('newunits','Hand-gonner'),'Handcannoneer'],
 ['ram',1,[29],null,null,by('machines','Ram'),'Battering Ram'],
 ['mangonel',3,[29],null,null,by('machines','Mangonel')],
 ['springald',3,[29],null,null,by('machines','Springald')],
 ['trebuchet',3,[29],null,null,by('machines','Trebuchet'),'Counterweight Trebuchet'],
 ['bombard',4,[29],null,null,by('machines','Bombard')],
 ['warship',4,[30],null,null,by('ships','Carrack'),'Warship'],
 ['tradeShip',2,[30],null,null,by('newunits','Trade cog'),'Trade Ship'],
 ['trader',2,[4,5],null,null,by('newunits','Mule caravan'),'Trader'],
 ['villager',1,[0],{},0]
]
const stationName=k=>typeof k==='number'?B[k].title:sites.find(a=>a.key===k).name
const accepts=(b,k)=>typeof k==='number'?b.def===B[k].id:b.norse===k||(k==='hall'&&b.viking==='hall')
const done=b=>b.kind==='b'&&b.hp>0&&!b.site
const own=(s,p)=>s.things.filter(v=>v.team===p.id&&v.hp>0)
const trainedDuration=b=>b.queue.reduce((sum,q)=>sum+q.t,0)
const asBuilding=(s,b)=>typeof b==='number'?s.index.get(b):b
const specialized=new Set(roster.map(([key,,,,,unit])=>unit||VIKING_ROLES[key].unit))
export function replacedByMuster(i){return specialized.has(i)}
function costOf(p,unit,fee){
 if(unit.siege&&p.mods.artillery){
  fee=Object.fromEntries(Object.entries(fee).map(([k,v])=>[k,Math.ceil(v*(1-p.mods.artillery))]))
 }
 return norseCost(p,unit,{...fee})
}
// Independent settlements share the muster roles, prices and eras without
// pretending the negative team ID belongs to an ordinary playable realm.
export function clanContract(p,key){
 const row=roster.find(a=>a[0]===key)
 if(!row)return
 const [,era,stations,fee,,regular,name]=row
 const role=regular?null:VIKING_ROLES[key]
 const unit=regular||role.unit
 return {key,era,unit,name:name||role?.name||unit.title,cost:costOf(p,unit,fee||unit.fee),
  station:b=>stations.some(k=>accepts(b,k))}
}
function durationFor(p,b,unit,base){
 const steam=p.counts?.['Coal yard']&&p.counts.Steamworks
 let t=base*(1-(p.mods.drill||0))*(steam ? .85 : 1)
 if(b&&accepts(b,'hall')&&unit===VIKING_ROLES.bondi?.unit)t/=.75
 if(b&&p.norse.baugr&&infantry.some(k=>accepts(b,k)))t/=1.25
 if(unit.ship&&p.mods.leding)t/=1+(p.norse.docks||0)*.05
 return Math.max(2,Math.round(t*10)/10)
}
function need(p,cost){
 const due=Object.entries(cost).filter(([k,n])=>n>p.stock[k]).map(([k,n])=>Math.ceil(n-p.stock[k])+' '+k)
 return due.length?'Need '+due.join(', '):''
}
const hallCount=buildings=>buildings.filter(v=>done(v)&&accepts(v,'hall')).length
// Include deck passengers and reserved places, so loading a Maiden onto a
// Longship or filling several queues cannot bypass Konungr's limit.
function maidenCount(units){
 let count=0
 for(const u of units){
  if(u.viking==='maiden')count++
  if(Array.isArray(u.cargo))for(const rider of u.cargo)if(rider.viking==='maiden')count++
  if(done(u))for(const q of u.queue)if(q.viking==='maiden')count++
 }
 return count
}
const limit=(p,buildings)=>1+Math.max(p.norse.hallsBuilt||0,hallCount(buildings))

export function musterOptions(s,p,b){
 if(!active(p))return []
 const units=own(s,p),buildings=units.filter(done)
 const selected=asBuilding(s,b)
 if(b!=null&&!buildings.includes(selected))return []
 const pool=selected?[selected]:buildings
 const options=[]
 for(const [key,req,stations,fee,time,regular,alias] of roster){
  const role=regular?null:VIKING_ROLES[key],unit=regular||role?.unit
  if(!unit)continue
  const matching=pool.filter(x=>stations.some(k=>accepts(x,k)))
  if(selected&&!matching.length)continue
  const station=stations.map(stationName).join(' / ')
  const name=alias||role?.name||unit.title
  const cost=costOf(p,unit,fee||unit.fee)
  const ready=matching.filter(x=>!x.up&&x.queue.length<6)
  const rate=x=>durationFor(p,x,unit,time??unit.seconds)
  const finish=x=>trainedDuration(x)+rate(x)
  const at=ready.sort((a,b)=>finish(a)-finish(b)||a.id-b.id)[0]||matching[0]
  const automatic=key==='villager'
  const duration=automatic?0:rate(at)
  const roleLimit=key==='maiden'?limit(p,buildings):0
  let reason=''
  if(automatic)reason='Villagers arrive automatically at the manor'
  else if(req>p.era)reason='Requires Era '+req
  else if(!matching.length)reason='Build '+station
  else if(!ready.length)reason=matching.every(v=>v.up)?'Finish modernization first':'Training queue is full'
  else if(roleLimit&&maidenCount(units)>=roleLimit)reason='Shield Maiden limit '+roleLimit+' · Build another Longhouse'
  else if(p.pop+p.queued+unit.pop>p.cap)reason='Population limit · Build a Longhouse'
  else reason=need(p,cost)
  options.push({key,name,unit,req,station,cost,duration,reason,at,description:role?.description||unit.t||unit.m.Function||unit.role})
 }
 return options
}
export function musterViking(s,p,key,b){
 const choice=musterOptions(s,p,b).find(a=>a.key===key)
 if(!choice)return 'Choose a compatible Norse production building'
 if(choice.reason)return choice.reason
 const {unit,name,duration,cost,at}=choice
 for(const [k,n] of Object.entries(cost))p.stock[k]-=n
 at.queue.push({def:unit.id,norse:key,viking:VIKING_ROLES[key]?key:undefined,name,t:duration,duration,cost})
 p.queued+=unit.pop
}

export function royalOptions(s,p){
 if(!active(p))return []
 const buildings=own(s,p).filter(done)
 const options=[]
 if(buildings.some(b=>b.norse==='konungr')){
  options.push({key:'call',name:'Call Shield Maidens',description:'Rally '+limit(p,buildings)+' Shield Maidens at Konungr Hall once, ignoring recruitment limits.',reason:p.norse.called?'The rally has already been used':''})
 }
 if(buildings.some(b=>b.norse==='cathedral')){
  options.push({key:'procession',name:'Royal Procession',description:'Extend the cathedral tithe by 15 m. Collect 12.5 gold per nearby Longhouse every 30 seconds, up to 20 houses.',reason:p.norse.procession?'The procession has already expanded the parish':''})
 }
 return options
}
export function royalOrder(s,p,key){
 const action=royalOptions(s,p).find(a=>a.key===key)
 if(!action)return 'Complete the required landmark'
 if(action.reason)return action.reason
 if(key==='call'){
  p.norse.called=true
  p.norse.callPending=limit(p,own(s,p))
 }else p.norse.procession=true
}

// A landmark's first contingent deploys on a dry, unoccupied ring around it.
// If the keep is completely enclosed, keep the remainder for the next second.
function dispatch(s,p,keep,key,n,spawnViking,spawn){
 const m=s.map,r=VIKING_ROLES[key].unit.radius
 const obstacles=s.things.filter(v=>v.hp>0&&dist(v,keep)<keep.r+17)
 for(let j=0;j<144&&n>0;j++){
  const angle=(j%36)*Math.PI/18+.2*Math.floor(j/36)
  const d=keep.r+1.25+1.65*Math.floor(j/36)
  const q={x:keep.x+Math.sin(angle)*d,z:keep.z+Math.cos(angle)*d}
  if(Math.min(q.x,q.z,m.size-q.x,m.size-q.z)<1)continue
  if(Math.abs(m.river(q.z)-q.x)<m.half(q.z)+1||crater(m,q.x,q.z,1))continue
  if(obstacles.some(v=>dist(q,v)<(v.r||.5)+r+.15))continue
  const u=spawnViking(s,p,key,q.x,q.z,spawn)
  obstacles.push(u)
  p.pop+=VIKING_ROLES[key].unit.pop
  n--
 }
 return n
}
function landmark(s,p,u,halls,spawnViking,spawn){
 const a=p.norse
 // Completion flags and payouts survive save, load and later modernization.
 if(!u.dedicated){
  u.dedicated=true
  if(u.norse==='hall')a.hallsBuilt=(a.hallsBuilt||0)+1
  else a[u.norse]=true
  if(u.norse==='rikets')u.retinue=10
  if(u.norse==='konungr')u.feastAt=s.time+60
  if(u.norse==='cathedral'){u.titheAt=s.time+30;u.parish=22}
 }
 if(u.retinue)u.retinue=dispatch(s,p,u,'skane',u.retinue,spawnViking,spawn)
 if(u.norse==='konungr'){
  if(a.callPending)a.callPending=dispatch(s,p,u,'maiden',a.callPending,spawnViking,spawn)
  if(s.time>=u.feastAt){
   p.stock.food+=(10+5*halls.length)*incomeFactor(p)
   u.feastAt+=60
  }
 }
 if(u.norse==='cathedral'&&s.time>=u.titheAt){
  const n=halls.filter(h=>dist(h,u)<=u.parish+(a.procession?15:0)).length
  p.stock.gold+=Math.min(n,20)*12.5*incomeFactor(p)
  u.titheAt+=30
  u.parish=Math.min(s.map.size*1.5,u.parish+3)
 }
}

function musterRival(s,p,units){
 const n=p.norse
 if(s.time<(n.musterAt||0))return
 n.musterAt=s.time+4
 const army=units.filter(u=>u.kind==='u'&&!u.hero&&!u.royal&&!items[u.def].civ)
 if(army.length>=[13,23,33][s.cfg.level]||p.pop+p.queued>=p.cap-2)return
 const foes=s.things.filter(v=>v.hp>0&&v.team>=0&&v.team!==p.id&&v.kind==='u')
 const horse=foes.filter(v=>v.riding).length
 const plan=['bondi','berserk','bow','hird','knight','shield','skane','axe','maiden','carl']
 const first=(n.musterTurn||0)%plan.length
 let picks=plan.slice(first).concat(plan.slice(0,first))
 if(army.filter(v=>v.viking==='bondi').length<Math.ceil(horse/3))picks.unshift('bondi')
 if(p.norse.konungr&&!p.norse.called&&p.command?.phase==='Defend')royalOrder(s,p,'call')
 const options=musterOptions(s,p)
 const available=options.filter(a=>!a.reason&&!a.at.queue.length&&p.stock.food>=(a.cost.food||0)+50)
 const choice=picks.map(key=>available.find(a=>a.key===key)).find(Boolean)
 if(choice&&!musterViking(s,p,choice.key,choice.at)){
  n.musterTurn=plan.indexOf(choice.key)+1
  n.musterAt=s.time+[31,22,17][s.cfg.level]
 }
}
export function musterTick(s,dt,spawnViking,spawn){
 for(const p of s.players){
  if(!active(p))continue
  const a=p.norse
  if(s.time<(a.musterCheck||0)&&!a.callPending)continue
  a.musterCheck=Math.floor(s.time)+1
  const units=own(s,p),built=units.filter(done)
  const halls=built.filter(b=>accepts(b,'hall')),docks=built.filter(b=>b.def===B[30].id)
  a.docks=Math.min(4,halls.filter(h=>docks.some(d=>dist(d,h)<=20)).length)
  for(const u of built)if(u.norse)landmark(s,p,u,halls,spawnViking,spawn)
  if(a.baugr)for(const u of units){
   if(u.hardened||!['bondi','berserk'].includes(u.viking))continue
   const boost=Math.round(VIKING_ROLES[u.viking].hp*.2)
   u.max+=boost;u.hp+=boost;u.atk+=2;u.hardened=true
  }
  if(p.id>0)musterRival(s,p,units)
 }
}
