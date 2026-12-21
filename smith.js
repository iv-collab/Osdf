import {dist,items} from './world.js'
import {shopper,openShop,deployEngine} from './sim.js'
import {wares,packLevel,bagSize,locate,mint,sale,transact} from './treasure.js'
import {catalogue,traits,rollRange,pools,sample,materials,salvageMats,supply} from './stock.js'
import {elements} from './elements.js'

export const inReach=(s,p,u,b)=>!!(u&&p&&s.players[p.id]===p&&!p.split&&!p.dead&&!s.result&&!u.post&&shopper(s,p,u)&&openShop(s,p,b)&&dist(u,b)<=b.r+u.r+2.25)
export const discount=u=>u.hero||u.royal?15:items[u.def].civ?0:5
export const askPrice=(u,key)=>Math.ceil(catalogue[key].price*(100-discount(u))/100)
export const sellPrice=(u,t)=>Math.floor(sale(t)*(1.08+discount(u)/100))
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
  if(typeof id!=='string'||!Object.hasOwn(catalogue,id))return {error:'Unknown item.'}
  const item=sample(id),cost={gold:askPrice(u,id)},siege=catalogue[id].slot==='siege'
  const error=siege?deployEngine(s,p,b,id,true):(u.bag||[]).length>=bagSize(u)?'Bag full. Store or sell an item.':''
  return {item,cost,siege,error:error||(p.stock.gold<cost.gold?'Not enough treasury gold.':'')}
 }
 const found=locate(p,u,id)
 if(!found)return {error:'This item has changed hands.'}
 const {item:t,where}=found,d=wares[t.key],on=where==='worn'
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
  if(k==='gold')p.stock.gold-=n
  else p.forge[k]-=n
 }
 return result
}
