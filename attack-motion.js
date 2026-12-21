import {clamp} from './world.js'
// Contact is at the wrap for ordinary rigs, mid-clip for hero rigs.
// Key draw and follow-through to the same simulation clock as the hit test.
export function attackPhase(u,t,special,archer){
 const wind=u.releaseAt-u.attackAt
 if(!(wind>0))return clamp(1-u.cd/(u.delay||1),0,1)
 const pre=clamp((t-u.attackAt)/wind,0,1)
 const post=clamp((t-u.releaseAt)/Math.max(.15,(u.delay||1.05)-wind),0,1)
 if(special){
  const key=archer?.653:.484
  return pre*key+post*(1-key)
 }
 const ready=u.range>3?.385:.38
 return t<u.releaseAt?ready+(1-ready)*pre:post*ready
}
