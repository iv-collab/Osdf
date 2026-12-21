import {royalGlory} from './glory.js'
import {items,rank} from './world.js'
import {attackPower,cavalry} from './mounts.js'
import {packStats} from './gear-bonus.js'
import {tradeBonus} from './trades.js'
import {folkRole} from './folk-profile.js'

// Roster values are "melee / ranged". Keep all permanent and temporary
// armour adjustments relative to the stored value, including pre-2.8 saves.
const armourDiff=new Map()
export function protection(v,ranged){
 if(!ranged)return v.armor||0
 if(!armourDiff.has(v.def)){
  const [a,b]=String(items[v.def]?.m?.['Armour (melee / ranged)']||'').split('/').map(parseFloat)
  armourDiff.set(v.def,Number.isFinite(a+b)?b-a:0)
 }
 return Math.max(0,(v.armor||0)+armourDiff.get(v.def))
}
export function attackTiming(u,t){
 const i=items[u.def],ranged=u.range>4
 return {wind:u.kind==='b'?.2:i.siege?.8:ranged?.5:u.riding?.4:.3,
  cycle:(i.siege?2.45:ranged?1.45:i.x==='5'?1.65:1.05)*(1-packStats(u,t).haste)}
}
export function reachOf(u,p,w,dir){
 const ranged=u.range>4
 const base=u.post?(ranged?u.range+3:3):u.range
 if(!ranged)return base
 return base*(w.rain?.8:w.kind==='Fog'?.7:w.kind==='Blizzard'?.5:1)*(items[u.def].role==='archer'&&p.nation==='England'?1.15:1)*(1+dir*.09*w.wind)
}
export function counter(u){
 const i=items[u.def]
 if(folkRole(u))return u.atk?['Work tools',1.45] : ['Support',1]
 if(!u.viking&&i.role==='spear')return ['Anti-cavalry',1.65]
 if(/crossbow/i.test(i.title))return ['Heavy troops',1.55]
 if(cavalry(u))return ['Archers',1.65]
 if(i.role==='archer')return ['Light infantry',1.65]
 if(i.siege)return ['Structures',2.25]
 return ['Standard',1]
}
export function matchup(u,v){
 const i=items[u.def],j=items[v.def]
 if(v.kind==='b')return i.siege?2.25:folkRole(u)&&u.atk?1.45:1
 let mod=1
 if(!u.viking&&i.role==='spear'&&cavalry(v)||cavalry(u)&&j.role==='archer'||i.role==='archer'&&j.role==='light-inf')mod=1.65
 else if(/crossbow/i.test(i.title)&&j.role.startsWith('heavy'))mod=1.55
 else if(cavalry(u)&&!i.siege&&j.siege)mod=1.32
 return mod*(i.siege?.72:1)
}
export function describeFighter(s,u){
 const p=s.players[u.team],t=attackTiming(u,s.time),k=packStats(u,s.time,s)
 const range=d=>reachOf(u,p,s.w,d).toFixed(1),[a,b]=[range(-1),range(1)].map(Number).sort((a,b)=>a-b)
 const [tag,n]=counter(u)
 const i=items[u.def],extra=(p.mods?.power||0)+rank(u)*.05+(u.gear||0)*.18+(u.range>4?p.mods?.arrows||0:0)+(cavalry(u)?p.mods?.cav||0:0)+(i.ship?p.mods?.naval||0:0)+(i.siege?p.mods?.siege||0:0)
 const power=attackPower(u)*(1+(u.wallDamage||0)/100)*(1+royalGlory(s,p))*(1+extra)*tradeBonus(p,u,'attack')*(1+k.attack)
 const own=u.atk>0
 const special=tag==='Work tools'?'Structures':tag
 return {power,armour:[false,true].map(r=>+(protection(u,r)+k.armor+(u.gear||0)+(p.mods?.armor||0)+(r?u.seaArmor||0:0)).toFixed(1)).join(' / '),
  kind:own?items[u.def].siege?'Siege':u.range>4?'Ranged':'Melee':'Support',reach:(a===b?a:a+'–'+b)+' m',
  timing:t.wind.toFixed(1)+' s draw · '+t.cycle.toFixed(2)+' s cycle',
  edge:n===1?'':special+' ×'+n}
}
