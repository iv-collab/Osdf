import {items} from './world.js'
import {YEAR} from './caldera.js'

// Use the same footprint for the winter warning and the first tick of spring.
// map.wet excludes bridge decks. Passengers have no independent position.
export function onIce(s,v){
 return v?.kind==='u'&&v.hp>0&&!v.dead&&!v.embarked&&!v.hidden&&!items[v.def].ship&&s.map.wet(v.x,v.z)
}

export function thawIn(s){
 return s.w.winter?YEAR-(s.time+Number(s.cfg.front||0))%YEAR:0
}

export function thaw(s,destroy,message){
 let count=0
 for(const u of s.things.filter(v=>onIce(s,v))){
  // The mount is also on the ice. Do not release it onto a nearby bank.
  if(u.horseHp){u.horseHp=0;u.riding=false;delete u.horseId}
  destroy(s,u)
  if(u.team===0)count++
 }
 for(const h of s.horses||[])if(s.map.wet(h.x,h.z))h.hp=0
 if(count){
  s.iceLoss={at:s.time,count}
  message(s,count+(count===1?' unit drowned':' units drowned')+' in the spring thaw')
 }
}
