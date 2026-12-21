import {items,rank} from './world.js'
import {packLevel} from './treasure.js'
import {expireUnits} from './lifespan.js'

// Court policy sets portion size for everyone eating from this treasury.
export const rations=[['Sparse',.6,-15],['Standard',1,0],['Generous',1.5,10]]
const base={Civilian:.09,Infantry:.12,'Siege crew':.16,'Ship crew':.18,Hero:.19,Ruler:.19}
const mounted=u=>u.riding??items[u.def]?.horse
const living=u=>u?.kind==='u'&&u.hp>0&&!u.dead&&!u.gone
export function foodClass(u){
 const i=items[u?.def]
 if(u?.royal)return 'Ruler'
 if(u?.hero)return 'Hero'
 if(i?.ship)return 'Ship crew'
 if(i?.siege)return 'Siege crew'
 return i?.civ?'Civilian':'Infantry'
}
export const protectedLeader=(s,u)=>s.cfg.starveLeaders!==true&&!!(u?.royal||u?.hero)
export function unitFood(u,p){
 if(!living(u))return 0
 const rate=base[foodClass(u)]+(mounted(u)?.07:0)
 const level=u.packXP||u.kills?packLevel(u):1
 return rate*(1+.05*(level-1)+.10*rank(u))*rations[p?.court?.ration??1][1]
}
// Embarking removes the passenger from s.things, not from the food bill.
export function groupFood(u,p){
 let amount=unitFood(u,p)
 if(u.onboard)for(const v of u.cargo)if(v.team===p.id)amount+=unitFood(v,p)
 return amount
}

// Preserve the maximum remaining fraction across saves, promotion, healing
// auras and ship crew changes. Paying a full ration releases the cap without
// refunding HP. Combat and illness can still kill a protected leader.
export function limitHealth(u){
 if(u.foodLimit!=null&&u.kind==='u')u.hp=Math.min(u.hp,u.max*u.foodLimit)
}
function hungry(s,u){
 const floor=protectedLeader(s,u)?Math.min(1,u.hp)/u.max:0
 const remaining=Math.max(floor,Math.min(u.foodLimit??1,u.hp/u.max)-.005)
 if(!floor&&remaining<1e-10)return true
 u.foodLimit=remaining
 limitHealth(u)
 return false
}
function applyRations(s,p,short,destroy){
 const dead=[]
 for(const u of s.things){
  if(u.team!==p.id||!living(u))continue
  if(!short)delete u.foodLimit
  else if(hungry(s,u)){
   // A sinking ship resolves all passengers through its normal loss path.
   dead.push([u,null])
   continue
  }
  if(u.onboard)for(const v of u.cargo){
   if(v.team!==p.id||!living(v))continue
   if(!short)delete v.foodLimit
   else if(hungry(s,v))dead.push([v,u])
  }
 }
 const before=p.lost
 if(dead.length)expireUnits(s,p,dead,destroy)
 return p.lost-before
}

// Food from catches, workshops, deliveries and village tribute is deposited
// on separate clocks. Only actual stock can settle this second's ration bill.
export function foodBudget(s,p,net,stats,credit,destroy,message){
 const {demand,unitDemand,bedDemand}=stats
 const old=p.food,was=old?.starving??false
 const starving=credit?p.stock.food < -1e-8:was
 const budget=p.food={gross:net+demand,demand,unitDemand,bedDemand,net,starving,
  seconds:old?.seconds||0,lost:old?.lost||0}
 if(!credit)return
 p.stock.food=Math.max(0,p.stock.food)
 budget.seconds=starving?budget.seconds+1:0
 if(starving||was){
  // Losing a ruler refreshes the forecast, replacing the budget object.
  const lost=applyRations(s,p,starving,destroy)
  p.food.lost+=lost
 }
 if(!p.id&&starving!==was)message(s,starving?'Food exhausted · Assign gatherers':'Food restored · Rations paid')
}
