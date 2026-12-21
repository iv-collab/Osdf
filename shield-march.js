import {marchStep} from './nav.js'
import {frontContact} from './shield-fire.js'

// Selecting a single member commands its whole wall. Unrelated units and
// disconnected armies keep their orders even when selected together.
export function selectedWalls(s,group){
 const ids=new Set()
 for(const u of group){
  if(u?.wallOrder&&u.hp>0&&u.team===0&&u.task==='brace'&&s.index.get(u.id)===u)ids.add(u.wallOrder)
 }
 return ids.size?s.shieldWalls?.filter(w=>ids.has(w.id))||[]:[]
}

function setAdvance(s,group,advance){
 if(s.result||s.players[0].dead)return {count:0,note:'The battle is over'}
 let count=0
 for(const w of selectedWalls(s,group)){
  w.advance=advance
  w.marchState=advance?'forming':'hold'
  for(const id of w.ids){
   const u=s.index.get(id)
   if(u?.wallOrder!==w.id||u.hp<=0)continue
   if(!advance)delete u.wallMarch
   count++
  }
 }
 return {count,note:!count?'Select a formed shield wall':advance?
  'Advance · 80% pace · Halt to hold position':'Shield Wall · Holding position'}
}
export const advanceWall=(s,group)=>setAdvance(s,group,true)
export const haltWall=(s,group)=>setAdvance(s,group,false)

export function marchRanks(s,w,units,dt,canFight){
 if(!dt)return
 for(const u of units)if(u.wallMarch)delete u.wallMarch
 if(!w.advance)return
 // Don't drag an assembling soldier, a new front-rank replacement or
 // a straggler across obstacles. Close the gap before advancing again.
 let formed=w.ready===units.length
 for(const u of units){
  // A small displacement can still qualify for cover. Have that unit
  // rejoin its exact file instead of waiting indefinitely at the edge.
  if(u.x!==u.goal.x||u.z!==u.goal.z)u.wallAtSlot=false
  if(!u.wallAtSlot)formed=false
 }
 if(!formed){w.marchState='forming';return}
 if(units.some(u=>frontContact(s,u,canFight))){
  w.marchState='contact'
  return
 }
 const step=marchStep(s,units,w.face,dt)
 if(!step){
  w.marchState='blocked'
  w.advance=false
  return
 }
 w.marchState='march'
 w.x+=step.dx;w.z+=step.dz
 w.travel=(w.travel||0)+step.length
 for(const u of units){
  u.oldX=u.x;u.oldZ=u.z
  u.goal.x=u.x+=step.dx;u.goal.z=u.z+=step.dz
  u.wallTravel=w.travel;u.wallMarch=true
 }
}
