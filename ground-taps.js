// Use screen pixels for finger drift and real time for gestures, even when
// the battle is paused. Only the destination is stored in world coordinates.
const gap=340, radius=26

export function groundTaps({selection,resolve,mark}){
 let pending=null,timer
 const nearby=(x,y)=>Math.hypot(x-pending.x,y-pending.y)<=radius
 const sameGroup=group=>group.length===pending.group.length&&group.every((u,i)=>u===pending.group[i])
 // A unit walking across the spot must not intercept the third tap.
 const completesStop=(x,y)=>pending?.count===2&&nearby(x,y)
 function reset(){
  if(!pending)return
  clearTimeout(timer)
  pending=null
  mark(null)
 }
 function finish(){
  if(!pending)return
  const tap=pending
  const live=selection(),valid=sameGroup(live)
  reset()
  if(valid)resolve(tap.count,tap.point,live)
 }
 function press(x,y,time){
  if(!pending)return
  // Starting a third tap in time reserves the stop gesture. The move
  // must not run while that finger is still down or starting a drag.
  if(time-pending.time>gap||!nearby(x,y))finish()
  else clearTimeout(timer)
 }
 function release(x,y,time,point){
  const group=selection()
  if(!group.length)return reset()
  if(pending&&(!nearby(x,y)||!sameGroup(group)))reset()
  const count=(pending?.count||0)+1
  pending={x,y,time,point,group,count}
  if(count===3)return finish()
  mark(pending)
  timer=setTimeout(finish,gap)
 }
 return {press,release,completesStop,reset}
}
