import {activeStone} from './stones.js'
import {dorian} from './world.js'
import {talentBonus} from './talents.js'
import {effects,wares} from './treasure.js'
import {gearWeight} from './stock.js'

// Only worn gear affects movement. Previewing a swap excludes the old piece.
// Balanced loads stay useful at high levels. A heavy weapon also takes longer
// to recover between swings than an equal mass worn close to the body.
export function loadImpact(u,t){
 const slot=t&&wares[t.key]?.slot
 let kg=0,weapon=0
 for(const k in u.worn){
  if(k===slot)continue
  const n=gearWeight(u.worn[k])
  kg+=n
  if(k==='weapon')weapon=n
 }
 if(slot&&slot!=='siege'){
  kg+=gearWeight(t)
  if(slot==='weapon')weapon=gearWeight(t)
 }
 kg=Math.round(kg*10)/10
 return {kg,move:1/(1+.018*kg),cycle:1+.006*kg+.026*weapon}
}

// Evaluate on strike or inspection, never during ordinary pathfinding.
// Auras follow the bearer, disappear on death or unequip, and cannot pile up.
export const auraRadius=5
export function legendAura(s,u){
 let attack=0,guard=0
 if(u?.kind==='u'&&u.hp>0&&!u.embarked&&!u.hidden){
  for(const v of s.things){
   const a=v.worn?.weapon?.aura
   if(!a||v.team!==u.team||v.kind!=='u'||v.hp<=0||v.dead||v.hidden||v.embarked)continue
   if((v.x-u.x)**2+(v.z-u.z)**2>auraRadius**2)continue
   if(a.kind==='attack')attack=Math.max(attack,a.power/100)
   if(a.kind==='guard')guard=Math.max(guard,a.power/100)
  }
 }
 return {attack,guard}
}

export function underBanner(s,u){
 const hero=s.index?.get(s.heroIds?.[3])
 return !!(hero?.hp>0&&hero.def===dorian.id&&!hero.hidden&&!hero.embarked&&
  u.team===hero.team&&u.kind==='u'&&u.hp>0&&!u.hidden&&!u.embarked&&
  (hero.x-u.x)**2+(hero.z-u.z)**2<=dorian.radiusM**2)
}
const empty=Object.freeze({attack:0,armor:0,speed:0,gather:0,guard:0,haste:0,crit:0,pierce:0})
export function packStats(u,now,s){
 if(!u||u.kind!=='u'||!s&&!u.talents&&!u.worn&&!u.omen&&!u.draught&&!u.stoneCast&&!(u.lionUntil>now))return empty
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
 out.guard=Math.min(.8,out.guard)
 out.haste=Math.min(.42,out.haste)
 out.crit=Math.min(1,out.crit)
 out.pierce=Math.min(1,out.pierce)
 if(u.worn){
  const load=loadImpact(u)
  out.speed=(1+out.speed)*load.move-1
  out.haste=1-(1-out.haste)*load.cycle
 }
 if(u.draught?.until>now){
  const kind=u.draught.kind
  if(kind==='speed')out.speed=(1+out.speed)*1.25-1
  if(kind==='attack')out.attack=(1+out.attack)*1.25-1
  if(kind==='guard')out.guard=1-(1-out.guard)*.8
 }
 const stone=activeStone(u,now)
 if(stone==='immortal')out.attack=(1+out.attack)*1.35-1
 if(stone==='immortalFrost')out.guard=1-(1-out.guard)*.65
 if(u.lionUntil>now)out.speed=(1+out.speed)*1.35-1
 if(u.dawnUntil>now)out.attack=(1+out.attack)*1.3-1
 if(s){
  if(underBanner(s,u))out.guard=1-(1-out.guard)*.85
  const aura=legendAura(s,u)
  if(aura.attack)out.attack=(1+out.attack)*(1+aura.attack)-1
  if(aura.guard)out.guard=1-(1-out.guard)*(1-aura.guard)
 }
 return out
}
