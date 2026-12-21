// Both renderers observe the same gather state. A worker walking out to
// a deposit or hauling a load home does not run the mine cart.
export const isMine=n=>n?.kind==='node'&&(n.type==='gold'||n.type==='iron')
export const oreShare=n=>n.max>0?Math.max(0,Math.min(1,n.amount/n.max)):0
export function digging(s,active=new Set()){
 active.clear()
 for(const u of s.things){
  if(u.task==='gather'&&u.action==='work'&&u.hp>0&&!u.hidden&&
    (u.job==='gold'||u.job==='iron'))active.add(u.target)
 }
 return active
}
export function atSite(u,n){
 return (u.task==='gather'&&u.target===n.id)||(u.task==='drop'&&u.harvest===n.id)
}
// Keep jobs in progress when another worker is idle. Skip a hand already
// assigned here, including when returning from a delivery.
export function nextHand(people,n){
 let best,score=Infinity
 for(const u of people){
  if(!(u.hp>0)||u.hidden||u.embarked||u.fall||u.up||u.task==='upgradeSite'||atSite(u,n))continue
  const tier=!u.task||u.task==='idle'?0:u.task==='build'?2:1
  const cost=tier*1e8+(u.x-n.x)**2+(u.z-n.z)**2
  if(cost<score){score=cost;best=u}
 }
 return best
}
export function nextSite(s,node){
 // Map order wraps exactly once and skips depleted sites. Following the
 // nearest neighbour on every tap would bounce between the same two sites.
 const start=s.nodes.indexOf(node)
 if(start<0)return
 for(let j=1;j<s.nodes.length;j++){
  const n=s.nodes[(start+j)%s.nodes.length]
  if(n.type===node.type&&n.amount>0)return n
 }
}

// Observe extraction after the global cap has been applied. This is a
// display sample, not income credited to a player or written into saves.
const yields=new WeakMap()
export function recordYield(node,time,amount,dt){
 let sample=yields.get(node)
 if(!sample){sample={};yields.set(node,sample)}
 sample.time=time
 sample.rate=dt>0?amount/dt:0
}
export function siteRate(node,time){
 const sample=yields.get(node)
 return sample&&time>=sample.time&&time-sample.time<.19?sample.rate:0
}
