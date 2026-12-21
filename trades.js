import {folkRole} from './folk-profile.js'
// These are contracts for the player's civilian roster. Existing economy
// technologies continue to multiply the base yield separately.
export const contracts=[
 ['haul','Cartwrights','wagon','+25% capacity and +5% movement',{wood:55,gold:25}],
 ['cloth','Quilted linen','shield','−10% damage taken from attacks',{food:65,gold:30}],
 ['forestry','Felling axes','log','+15% timber gathering',{food:40,iron:20}],
 ['quarry','Steel picks','pick','+15% stone, iron and gold gathering',{wood:45,iron:25}],
 ['farm','Sickle blades','grain','+10% food gathering',{wood:50,iron:15}],
 ['mason','Masons’ squares','hammer','+15% construction and repair rate',{stone:35,wood:50}],
 ['salve','Field dressings','medicross','+20% medic healing',{food:55,gold:45}],
 ['watch','Village watch','battle','+15% attack for armed villagers',{food:65,iron:40}]
].map(([key,title,icon,effect,base])=>({key,title,icon,effect,base}))
export function quote(p,c){
 const rank=p.trades?.[c.key]||0,era=[1,2,4][rank]
 const cost=Object.fromEntries(Object.entries(c.base).map(([k,n])=>[k,n*(rank+1)]))
 const missing=Object.keys(cost).filter(k=>!(p.stock[k]>=cost[k]))
 const reason=rank>=3?'Mastered':p.era<era?'Needs Era '+(era===2?'II':'IV'):missing.length?'Need '+missing.join(' and '):''
 return {cost,rank,reason,era}
}
export function commission(s,p,key){
 const c=contracts.find(t=>t.key===key)
 if(!c||s.result||p.dead||p!==s.players[0])return 'Unavailable'
 const {cost,rank,reason}=quote(p,c)
 if(reason)return reason
 for(const [k,n] of Object.entries(cost))p.stock[k]-=n
 ;(p.trades??={})[key]=rank+1
 p.tradeLevel=Math.max(p.tradeLevel||0,rank+1)
}
export function tradeBonus(p,u,stat){
 const t=p?.trades
 if(!t||!folkRole(u))return 1
 switch(stat){
 case 'carry':return 1+.25*(t.haul||0)
 case 'speed':return 1+.05*(t.haul||0)
 case 'defense':return 1-.10*(t.cloth||0)
 case 'wood':return 1+.15*(t.forestry||0)
 case 'stone':case 'iron':case 'gold':return 1+.15*(t.quarry||0)
 case 'food':return 1+.10*(t.farm||0)
 case 'build':return 1+.15*(t.mason||0)
 case 'heal':return 1+.20*(t.salve||0)
 case 'attack':return 1+.15*(t.watch||0)
 default:return 1
 }
}
