import {clamp,items} from './world.js'
import {rangedFamily} from './ranged.js'

// Slightly different draw times keep a formation from moving in lockstep.
// Both the weapon rig and its missile use this same sub-tick offset. It
// never affects combat, travels with a save and is zero for other weapons.
export function releaseLag(id,family){
 if(!id||family!=='bow'&&family!=='crossbow')return 0
 return ((id*17)%29)*.0018
}

// Contact is at the wrap for ordinary rigs, mid-clip for hero rigs.
export function attackPhase(u,t,special,archer){
 const wind=u.releaseAt-u.attackAt
 if(!(wind>0))return clamp(1-u.cd/(u.delay||1),0,1)
 const lag=releaseLag(u.id,rangedFamily(items[u.def],u))
 const release=u.releaseAt+lag
 const pre=clamp((t-u.attackAt)/(wind+lag),0,1)
 const post=clamp((t-release)/Math.max(.15,(u.delay||1.05)-wind-lag),0,1)
 if(special){
  const key=archer?.653:.484
  return pre*key+post*(1-key)
 }
 const ready=u.range>3?.385:.38
 return t<release?ready+(1-ready)*pre:post*ready
}
