import {items,dist} from './world.js'
import {canFight} from './alliance.js'
import {clanContract} from './vikingMuster.js'
import {CLAN_CAP} from './clan-growth.js'

// The independent village runs all recurring recruitment clocks at 70%.
// Progress stays in ordinary training seconds for existing saves. Keep
// fractional overrun on success, but never bank more than one blocked recruit.
export const CLAN_RECRUIT_RATE=.7
export function clanClock(progress,interval,dt){
 if(progress>=interval)return interval
 // Snap decimal tick sums to keep the seventh recruit on the tenth cycle.
 return Math.round(((progress||0)+dt*CLAN_RECRUIT_RATE)*1e9)/1e9
}

// The core levy is always available to a Longhouse. Guild specialists
// need the correct workshop, and shipwrights need an open launch slip.
const levy=['bondi','bow','shield','axe','berserk','hird','skane','carl','bow','maiden','knight','bondi']
const trades=['volur','scout','trader','horseman','monk','ram','knarr','gunner','mangonel','tradeShip','springald',
 'drakkar','trebuchet','demo','bombard','warship','ship']
const canPay=(p,cost)=>Object.keys(cost).every(k=>p.stock[k]>=cost[k])
const pay=(p,cost)=>{for(const k in cost)p.stock[k]-=cost[k]}

function launch(s,b,r){
 const m=s.map
 for(let j=0;j<21;j++){
  const z=(b.berth?.z??b.z)+(j%2?1:-1)*Math.ceil(j/2)*3.2
  if(z<r+1||z>m.size-r-1||m.bridges.some(v=>Math.abs(v-z)<r+2.6))continue
  const side=Math.sign(b.x-m.river(b.z))||1
  const x=m.river(z)+side*Math.min(2,Math.max(0,m.half(z)-r-1))
  const q={x,z}
  if(!m.wet(x,z)||s.things.some(v=>v.hp>0&&dist(v,q)<v.r+r+.2))continue
  return q
 }
}

// Late workshops can open after a village reaches 100. Put one surplus
// volunteer into a new specialty. No wounded fighters, crews or active
// raiders leave their posts and a blocked launch keeps the old garrison.
function volunteer(g){
 const count=new Map()
 let best,score=1
 for(const u of g.own){
  if(!u.resident||!levy.includes(u.viking)||u.riding||items[u.def].horse||u.hp<u.max||
   u.kills||u.enemy||u.wave||u.clanPatrol||u.post||u.windTarget||u.up||u.fall||u.task!=='hold')continue
  const size=1+(count.get(u.viking)||0)
  count.set(u.viking,size)
  if(size>score){best=u;score=size}
 }
 return best
}

export function recruitClan(s,p,g,dt,recruit){
 const n=p.norse
 // A landmark's grant is one-time, delivered gradually, and uses the
 // same live cap as residents even when a wave is at sea.
 for(const [field,key] of [['callPending','maiden'],['riketsGuard','skane']]){
  if(n[field]>0&&p.pop<CLAN_CAP&&recruit(key))n[field]--
 }
 const interval=n.baugr?12:15
 const work=clanClock(n.drill,interval,dt)
 n.drill=Math.min(interval,work)
 if(!g.workers.length||n.drill<interval||p.pop>CLAN_CAP)return
 if(p.pop===CLAN_CAP&&n.specialistAt>s.time)return
 // Only throttle failed searches at the cap. A completed drill already
 // controls the next appointment, including shipyard bonuses.
 n.specialistAt=s.time+interval/CLAN_RECRUIT_RATE
 const count=n.trained||0
 const done=()=>{n.trained=count+1;n.drill=work-interval;n.specialistAt=0}
 if(count>=3){
  const roles=new Set(g.own.filter(u=>u.kind==='u'&&u.hp>0&&!u.wave).map(u=>u.clanRole||u.viking))
  // On rapid expansion the temple or a royal retinue can claim the last
  // free bed before the Longhouse has finished its first levy rotation.
  for(const key of (p.pop===CLAN_CAP?[...trades,...levy]:trades)){
   if(roles.has(key))continue
   const c=clanContract(p,key)
   if(c.era>p.era||c.unit.ship&&s.w.winter)continue
   const at=key==='scout'||levy.includes(key)?g.capital:g.own.find(b=>b.kind==='b'&&c.station(b))
   if(!at||!canPay(p,c.cost))continue
   const berth=c.unit.ship?launch(s,at,c.unit.radius):null
   if(c.unit.ship&&!berth)continue
   let retire
   if(p.pop===CLAN_CAP){
    retire=volunteer(g)
    if(!retire)return
    p.pop--
   }
   const next=recruit(key,at,berth,c)
   if(!next){if(retire)p.pop++;continue}
   if(retire){
    retire.hp=0;retire.dead=true;retire.gone=true
    s.index.delete(retire.id);s.paths?.delete(retire.id)
    g.own=g.own.filter(u=>u!==retire)
   }
   pay(p,c.cost);done()
   if(c.unit.ship&&p.mods.leding){
    const influence=Math.min(4,g.halls.filter(h=>dist(h,at)<=20).length)
    n.drill+=interval-interval/(1+.05*influence)
   }
   return
  }
 }
 if(p.pop>=CLAN_CAP)return
 const turn=n.levy||0,key=levy[turn%levy.length],c=clanContract(p,key)
 if(canPay(p,c.cost)&&recruit(key)){
  pay(p,c.cost);n.levy=turn+1;done()
 }
}

// The same physical unit keeps its advancement at sea or on campaign.
// Research one arm at a time after the first generation of recruits.
const bands={bondi:1,berserk:1,bow:2,horseman:2,hird:3,knight:3,skane:3}
function trainCompanies(s,p,g){
 const n=p.norse
 if(n.tierAt>s.time||!(n.trained>=8))return
 n.tierAt=s.time+21
 n.tiers??={}
 const active=new Set(g.own.filter(u=>u.kind==='u').map(u=>u.clanRole||u.viking))
 for(let stage=2;stage<=p.era;stage++)for(const key of Object.keys(bands)){
  const tier=stage-bands[key]
  if(tier<1||(n.tiers[key]||0)!==tier-1||!active.has(key))continue
  const factor=n.rikets ? .5 : 1
  const cost={gold:stage*15*factor,food:stage*30*factor}
  if(p.stock.gold<cost.gold+140||p.stock.food<cost.food+160)return
  pay(p,cost);n.tiers[key]=tier;return
 }
}
function promotion(u,role,to){
 const from=u.clanTier||0
 if(!to||to<=from)return
 // Add rather than compound health for the same final strength, whether
 // this is an established company or a recruit joining an advanced clan.
 u.clanTier=to
 const gain=to-from
 u.max+=12*gain;u.hp+=12*gain;u.atk+=gain
 const name=(u.nickname||items[u.def].title).replace(/^(Hardened |Veteran |Elite )/,'')
 u.nickname=({2:'Hardened ',3:'Veteran ',4:'Elite '})[bands[role]+to]+name
}
function bless(u,flag,percent){
 if(u[flag])return
 const extra=Math.round(u.max*percent)
 u[flag]=true;u.max+=extra;u.hp+=extra
}
function work(u,v){
 Object.assign(u,{task:'gather',target:v.id,harvest:v.id,job:'food',progress:0})
}
export function clanDuties(s,p,g,dt){
 const n=p.norse
 trainCompanies(s,p,g)
 if(n.cathedral)n.procession=true
 let hunter=false,tax=0
 for(const u of g.own){
  if(u.kind!=='u')continue
  const role=u.clanRole||u.viking
  promotion(u,role,n.tiers?.[role])
  if(n.baugr&&!u.hardened&&(role==='bondi'||role==='berserk')){
   bless(u,'hardened',.2);u.atk+=2
  }
  if(n.stave&&!items[u.def].ship&&!items[u.def].civ)bless(u,'staveBlessing',.25)
  if(role==='trader'||role==='tradeShip')tax+=1
  if(role==='monk'){
   const v=g.own.find(t=>t.kind==='u'&&!items[t.def].ship&&t.hp<t.max&&dist(u,t)<10)
   if(v){v.hp=Math.min(v.max,v.hp+dt*2);v.sick=0}
  }
  if(role==='demo'&&!s.w.winter&&!u.fuse&&s.things.some(v=>v.kind==='u'&&v.hp>0&&items[v.def].ship&&canFight(s,u,v)&&dist(u,v)<4))u.fuse=true
  if(role==='knarr'&&n.docks&&!s.w.winter&&(!u.task||u.task==='idle')&&!(n.fishAt>s.time)){
   n.fishAt=s.time+10
   const shoal=s.wild.find(v=>v.species==='fish'&&v.amount>0&&dist(u,v)<50)
   if(shoal)work(u,shoal)
  }
  if(role==='villager'&&(u.task==='gather'||u.task==='drop'))hunter=true
 }
 p.stock.gold+=tax*dt
 // A hunter with a nearby farmstead can actually deliver wild food to
 // advance the hunting Saga, without claiming a player worker's prey.
 if(!hunter&&!n.done.hunt&&!(n.huntAt>s.time)&&g.halls.some(h=>h.attachment==='farm')){
  n.huntAt=s.time+20
  const prey=s.wild.find(v=>v.amount>0&&['deer','boar'].includes(v.species)&&dist(v,p)<26&&
   !s.things.some(u=>u.hp>0&&u.harvest===v.id))
  const u=g.workers.find(v=>v.task==='borough'||v.task==='idle')
  if(prey&&u)work(u,prey)
 }
}
