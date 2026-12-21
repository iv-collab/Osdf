import {stonePart} from './stone-combat.js'
import {B,items,dist} from './world.js'
import {isReady,wallPlan,ends,clearance,span,obstruction} from './walls.js'

// A gatehouse or tower reuses an existing paid bay. Extending an open
// joint adds a new bay and charges for its masonry in the same order.
export const stoneKit=i=>i===B[45]||i===B[51]
export {stonePart}
export const wallProgress=b=>b?.wallWork?.progress||b?.site
export const workTime=(p,i,addition=false)=>((addition?B[44].seconds:0)+Math.max(3,i.seconds))*(p.nation==='Normans'?.7:1)
export function kitPrice(kit,base,addition){
 const cost={...kit}
 if(addition)for(const k in base)cost[k]=(cost[k]||0)+base[k]
 return cost
}
const baseIssue='Choose a finished stone wall or its open end'
export function anchorIssue(s,p,part){
 const tips=ends(part)
 for(const b of s.things){
  if(b.team!==p.id||!isReady(b)||!stonePart(items[b.def])||dist(part,b)>8)continue
  if(ends(b).some(q=>tips.some(v=>dist(q,v)<1e-5)))return ''
 }
 return baseIssue
}
export function refitIssue(s,p,i,b){
 if(!stoneKit(i)||!isReady(b)||b.team!==p.id||b.def!==B[44].id||b.bastion||s.index.get(b.id)!==b)return baseIssue
 if(b.up||b.wallWork)return 'Another upgrade is in progress'
 if(b.burn>0)return 'Extinguish this section first'
 if(span(b)<3.96||span(b)>8.4)return 'Choose a standard stone wall section'
 // A gate occupies the identical plot, including on legacy maps. Only a
 // tower needs a new, wider land reservation and a new ladder approach.
 if(i===B[51])return obstruction(s,p,{...b,def:i.id},b)||''
 return ''
}
export function kitPlan(s,p,i,b,price){
 const [a,end]=ends(b)
 const part={def:i.id,x:b.x,z:b.z,span:span(b),angle:b.angle}
 let issue=refitIssue(s,p,i,b)
 for(const k in price)if(!issue&&p.stock[k]<price[k])issue='Need '+Math.ceil(price[k]-p.stock[k])+' '+k
 return {refit:b.id,parts:[part],a,b:end,phase:0,cost:price,issue,hint:'Upgrade in place · Keep guards and weapons'}
}
export function planFort(s,p,i,start,v,angle,flip,price,stone,picked){
 if(!stoneKit(i))return wallPlan(s,p,i,start,v,angle,flip,price)
 // Prefer the visible deck under the cursor over the ground behind a wall.
 let target=(picked?.team===p.id&&picked.def===B[44].id&&picked.kind==='b'&&picked.hp>0)?picked:null
 if(!target){
  let best=Infinity
  for(const b of s.things){
   if(b.def!==B[44].id||b.team!==p.id||b.hp<=0||b.kind!=='b'||clearance(b,v)>.18)continue
   const d=dist(b,v)
   if(d<best){best=d;target=b}
  }
 }
 if(target)return kitPlan(s,p,i,target,price)
 const plan=wallPlan(s,p,i,null,v,angle,flip,kitPrice(price,stone,true))
 plan.issue=anchorIssue(s,p,plan.parts[0])||plan.issue||''
 plan.hint='Extend · Includes a new stone section'
 return plan
}
