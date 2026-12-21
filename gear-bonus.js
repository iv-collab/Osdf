import {talentBonus} from './talents.js'
import {effects} from './treasure.js'

const empty=Object.freeze({attack:0,armor:0,speed:0,gather:0,guard:0,haste:0,crit:0,pierce:0})
export function packStats(u,now){
 if(!u||u.kind!=='u'||!u.talents&&!u.worn&&!u.omen)return empty
 const out=talentBonus(u,now)
 out.crit=out.pierce=0
 for(const t of Object.values(u.worn||{})){
  for(const [k,n] of Object.entries(effects(t)))out[k]+=n
 }
 const o=u.omen
 if(o&&o.until>now){
  if(o.positive){
   if(o.element==='fire')out.attack=(1+out.attack)*1.24-1
   if(o.element==='frost')out.guard=1-(1-out.guard)*.82
  }else if(o.element==='poison'){
   out.haste=1-(1-out.haste)/.82;out.gather=(1+out.gather)*.82-1
  }else if(o.element==='frost'){
   out.haste=1-(1-out.haste)*1.2;out.speed=(1+out.speed)*.68-1
  }
 }
 // Leave room for counterplay even with several fully tempered relics.
 out.guard=Math.min(.8,out.guard)
 out.haste=Math.min(.42,out.haste)
 out.crit=Math.min(1,out.crit)
 out.pierce=Math.min(1,out.pierce)
 return out
}
