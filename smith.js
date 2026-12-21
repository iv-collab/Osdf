import {dist,items} from './world.js'
import {shopper,openShop,deployEngine,order} from './sim.js'
import {wares,packLevel,bagSize,locate,mint,sale,transact,stockList,purchase,autoFit} from './treasure.js'
import {catalogue,traits,rollRange,pools,sample,materials,salvageMats,supply} from './stock.js'
import {elements} from './elements.js'

export const inReach=(s,p,u,b)=>!!(u&&p&&s.players[p.id]===p&&!p.split&&!p.dead&&!s.result&&!u.post&&shopper(s,p,u)&&openShop(s,p,b)&&dist(u,b)<=b.r+u.r+2.25)
export const discount=u=>u.hero||u.royal?15:items[u.def].civ?0:5
export function askPrice(u,key,p){
 const d=catalogue[key]
 if(!d)return purchase(p,key)
 return d.permanent?d.price:Math.ceil(d.price*(100-discount(u))/100)
}
export function purchaseCost(u,key,p){
 const cost={gold:askPrice(u,key,p)}
 if(catalogue[key]?.food)cost.food=catalogue[key].food
 return cost
}
// A queued order spends nothing until the counter validates both balances.
function shortage(p,cost){
 const missing=Object.keys(cost).filter(k=>!(p.stock[k]>=cost[k]))
 return missing.length?'Not enough '+missing.join(' and ')+'.':''
}
const permanentNotice='Keep the stone in the bag or transfer it through the vault.'
export const offer=(key,s)=>catalogue[key]?sample(key,s):{key,level:1,quality:0,plus:0}
export const sellPrice=(u,t)=>wares[t.key]?.permanent?0:Math.floor(sale(t)*(1.08+discount(u)/100))
export const methods={convert:'Infuse',reforge:'Reforge',replace:'Replace',add:'Add affix',raise:'Level up',salvage:'Salvage'}
export const poolFor=k=>pools.find(a=>a.includes(k))
export const options=(t,method,index=0)=>{
 const a=traits(t),key=a[index]?.key
 if(method==='replace')return poolFor(key)?.filter(k=>!a.some(v=>v.key===k))||[]
 if(method==='add')return pools.flat().filter(k=>!a.some(v=>v.key===k))
 if(method==='convert')return Object.keys(elements)
 return [key]
}
export const nextStrength=(t,k)=>t.element===k?t.conversion+.25:.25

// A plan is a dry run. The same checks run again before each commit, including
// for a unit dispatched or killed while the customer window is open.
export function plan(s,p,u,b,op){
 const {mode,id,method,index=0,pick}=op
 if(!inReach(s,p,u,b))return {error:'Visit a completed Arms Exchange with a living unit.'}
 if(mode==='buy'){
  if(typeof id!=='string'||!Object.hasOwn(catalogue,id)&&!stockList.includes(id))return {error:'Unknown item.'}
  const item=offer(id,s),cost=purchaseCost(u,id,p),siege=wares[id].slot==='siege'
  const error=siege?deployEngine(s,p,b,id,true):(u.bag||[]).length>=bagSize(u)?'Bag full. Store or sell an item.':''
  return {item,cost,siege,error:error||shortage(p,cost)}
 }
 const found=locate(p,u,id)
 if(!found)return {error:'This item has changed hands.'}
 const {item:t,where}=found,d=wares[t.key],on=where==='worn'
 if(d.permanent)return {error:permanentNotice}
 if(mode==='sell')return {found,item:t,gain:{gold:sellPrice(u,t)},error:on?'Unequip before selling.':''}
 if(mode==='equip')return {item:t,error:!d.slot||on?'Select unworn gear.':t.level>packLevel(u)?'Requires level '+t.level+'.':''}
 if(mode!=='craft'||typeof method!=='string'||!Object.hasOwn(methods,method)||!d.slot||d.slot==='siege')return {error:'Select equipment to modify.'}
 if(method==='salvage')return {item:t,found,gain:salvageMats(t),error:on?'Unequip before salvaging.':''}
 const n=t.attempts?.[method]||0,extra=n>1?{shard:n-1}:{}
 const a=traits(t),v=a[index],cost={},info={item:t,cost,n},fail=error=>({...info,error})
 if(method==='convert'){
  if(d.slot!=='weapon'||typeof pick!=='string'||!Object.hasOwn(elements,pick))return fail('Choose a weapon and an element.')
  const charge=nextStrength(t,pick)
  if(charge>1)return fail('Already at full strength.')
  Object.assign(cost,{gold:22+n*10,dust:3+n,shard:Math.ceil(charge*4)},charge>=.75?{energy:1}:{},charge===1?{essence:1}:{})
 }else if(method==='raise'){
  if(t.raised||t.level>=12)return fail('Level limit reached.')
  if(t.level>=packLevel(u))return fail('This unit must reach level '+(t.level+1)+' first.')
  Object.assign(cost,{gold:65+t.level*5,dust:5,shard:2,energy:1},t.quality===3?{spark:1}:{})
 }else if(method==='add'){
  if(a.length>=2)return fail('Both affix slots are filled.')
  if(!options(t,method).includes(pick))return fail('Choose a new affix.')
  Object.assign(cost,{gold:70,dust:6,energy:1,flame:1})
 }else{
  if(!v||!Number.isInteger(index)||index<0||index>=a.length)return fail('Choose an affix.')
  if(t.lock?.[method]!=null&&t.lock[method]!==index)return fail('Only the first selected slot can be changed again.')
  if(method==='replace'&&!options(t,method,index).includes(pick))return fail('Choose an available replacement.')
  Object.assign(cost,{gold:(method==='reforge'?8:18)*(n+1)**2,dust:1+n*2},extra,method==='replace'?{shard:1+n}:{},n>=3?{energy:n-2}:{},n>=5?{essence:n-4}:{})
 }
 const missing=Object.entries(cost).filter(([k,a])=>(k==='gold'?p.stock.gold:p.forge[k]||0)<a)
 return missing.length?fail('Need more '+missing.map(([k])=>materials[k]||'gold').join(', ')+'.'):info
}
export function commit(s,p,u,b,op){
 const result=plan(s,p,u,b,op)
 if(result.error)return result
 const {mode,id,method,pick,index=0}=op,{item:t,cost,gain,siege,found}=result
 if(mode==='equip')return {...result,error:transact(s,p,u,'equip',id)}
 if(mode==='buy'){
  if(siege){
   const reason=deployEngine(s,p,b,id)
   if(reason)return {error:reason}
  }else{
   const fresh=Object.assign(mint(s,id),t)
   ;(u.bag??=[]).push(fresh)
   result.item=fresh
   if(u.autoEquip)autoFit(u)
  }
 }else if(mode==='sell'||method==='salvage'){
  found.list.splice(found.list.indexOf(t),1)
  if(gain.gold)p.stock.gold+=gain.gold
  else supply(p,gain)
 }else{
  const a=traits(t).map(x=>({...x}))
  if(method==='convert'){
   t.conversion=nextStrength(t,pick);t.element=pick
  }else if(method==='raise'){
   t.raised=true;t.level++
   for(const v of a){
    const [min,max]=rollRange(v.key,t)
    v.value=Math.min(max,Math.max(min,v.value+1))
   }
  }else{
   const key=method==='reforge'?a[index].key:pick
   const [min,max]=rollRange(key,t)
   const change={key,value:min+Math.floor(Math.random()*(max-min+1))}
   if(method==='add')a.push(change)
   else {a[index]=change;(t.lock??={})[method]=index}
   result.change=change
  }
  t.traits=a
  ;(t.attempts??={})[method]=result.n+1
 }
 for(const [k,n] of Object.entries(cost||{})){
  if(k==='gold'||k==='food')p.stock[k]-=n
  else p.forge[k]-=n
 }
 return result
}

// A bag order is an instruction to walk, never a reservation or payment.
// The ordinary counter runs the final checks after arrival and combat.
export function tradeShop(s,p,u){
 let chosen,best=Infinity
 for(const b of s.things)if(openShop(s,p,b)){
  const d=dist(u,b)
  if(d<best){best=d;chosen=b}
 }
 return chosen
}
function destination(s,p,u,shop){
 if(p?.id!==0||s.players[0]!==p||s.result||p.dead||p.split||!shopper(s,p,u))return {error:'Choose an available visitor.'}
 // A second tap must keep an outstanding purchase attached to its original counter.
 if(u.tradeOrder){
  if(shop&&shop.id!==u.tradeOrder.shop)return {error:'Cancel the current trip before changing shops.'}
  shop=s.index.get(u.tradeOrder.shop)
 }else if(!shop)shop=tradeShop(s,p,u)
 if(!openShop(s,p,shop))return {error:'Build or finish an Arms Exchange first.'}
 return {shop}
}
const travelling=(u,shop)=>u.task==='visit'&&u.target===shop.id||u.post&&u.after?.id===shop.id
export function visitShop(s,p,u,building){
 const {shop,error}=destination(s,p,u,building)
 if(error)return {error}
 if(u.tradeOrder)return {pending:true,shop}
 if(inReach(s,p,u,shop)){
  order(s,[u],null)
  return {here:true,shop}
 }
 if(!travelling(u,shop))order(s,[u],shop,false,true)
 if(!travelling(u,shop))return {error:'Unit is busy.'}
 if(u.post)u.after.shopVisit=true
 return {pending:true,shop}
}
export function orderTrade(s,p,u,{mode,id}){
 const {shop,error}=destination(s,p,u)
 if(error)return {error}
 if(u.tradeOrder)return u.tradeOrder.mode===mode&&u.tradeOrder.id===id?{pending:true,shop}:{error:'Cancel the current trip before ordering another item.'}
 const op={mode,id}
 if(mode==='buy'){
  if(typeof id!=='string'||!stockList.includes(id)&&!Object.hasOwn(catalogue,id))return {error:'Unknown item.'}
  if(wares[id].slot==='siege')return {error:'Deploy siege engines in person.'}
  if((u.bag||[]).length>=bagSize(u))return {error:'Bag full. Store an item first.'}
  const error=shortage(p,purchaseCost(u,id,p))
  if(error)return {error}
 }else if(mode==='sell'){
  const held=locate(p,u,id)
  if(!held||held.where==='worn')return {error:'Choose an unworn item to sell.'}
  if(wares[held.item.key].permanent)return {error:permanentNotice}
  op.where=held.where
  op.sellId=id
 }else return {error:'Choose a purchase or sale.'}
 if(inReach(s,p,u,shop)){
  if(u.task==='visit')order(s,[u],null)
  return commit(s,p,u,shop,op)
 }
 const trip=visitShop(s,p,u,shop)
 if(!trip.pending)return trip
 u.tradeOrder={...op,shop:shop.id}
 if(u.post)u.after.tradeOrder=u.tradeOrder
 return trip
}
export function settleOrder(s,u,b,op){
 const p=s.players[0]
 if(!inReach(s,p,u,b)||b.id!==op.shop)return 'Trade cancelled · Visitor or shop unavailable'
 if(op.mode==='sell'&&locate(p,u,op.id)?.where!==op.where)return 'Sale cancelled · Item moved'
 const r=commit(s,p,u,b,op)
 if(r.error)return 'Trade cancelled · '+r.error
 const item=wares[r.item.key].name
 if(r.gain)return 'Sold '+item+' · +'+r.gain.gold+' gold'
 return (u.worn?.[wares[r.item.key].slot]===r.item?'Equipped ':'Bought ')+item+' · −'+r.cost.gold+' gold'+(r.cost.food?' · −'+r.cost.food+' food':'')
}
