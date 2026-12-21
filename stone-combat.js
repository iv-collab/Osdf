import {B,items} from './world.js'

// Foundations are still vulnerable. Towers include the upgraded round bastion.
export const stonePart=i=>i===B[44]||i===B[45]||i===B[51]
export const hasSpringald=b=>b?.kind==='b'&&b.def===B[51].id&&!b.emplacement
export const springald={power:60,navalBonus:50,range:16,cycle:3.9,wind:.3}
export const solidStone=v=>v?.kind==='b'&&v.hp>0&&!v.site&&stonePart(items[v.def])

// Keep the payload class on a launched shot, even if its shooter upgrades or
// dismounts a ballista before the projectile lands.
export function siegePayload(u,shot){
 if(shot?.siegePayload!=null)return shot.siegePayload
 const i=items[u.def]
 return !!(i.siege||shot?.heavy||shot?.ballista||u.viking==='demo'||
  i.role==='shock-inf'&&i.e>=6||i.ship&&(i.e>=5||i.role==='ship-anti'||i.role==='ship-fire'))
}
export const stoneStops=(u,v,shot)=>solidStone(v)&&(shot?.ranged??u.range>4)&&!siegePayload(u,shot)

// post reserves a destination. wallAt follows the soldier along a chain.
// A ladder, a reservation or a fall provides no cover.
export const onDeck=u=>!!(u.post&&u.wallAt&&!u.fall&&
 (u.phase==='watch'||u.phase==='cross'||u.phase==='mount'||u.phase==='exit'))
export function deckScale(s,u,v,shot){
 if(!onDeck(v))return 1
 const wall=s.index.get(v.wallAt)
 if(!(wall?.hp>0)||wall.site||wall.team!==v.team)return 1
 const stone=solidStone(wall)
 if(siegePayload(u,shot))return stone?.5:1
 return shot?.ranged?(stone?.75:.85):1
}
