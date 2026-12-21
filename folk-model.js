import {profileFor} from './folk-profile.js'
import {folkHead} from './folk-head.js'
import {folkBody} from './folk-body.js'
import {installMotion} from './folk-motion.js'
export function folkModel(u,p,lod=0,poseJob){
 const profile=profileFor(u,u.livery||p.color,p.era)
 profile.rank=Math.min(3,p.tradeLevel||profile.rank)
 if(poseJob)profile.job=poseJob
 const {group,rig}=folkBody(profile,lod),head=folkHead(profile,lod)
 rig.head.add(head)
 group.userData.rig=rig
 group.userData.profile=profile
 group.scale.setScalar(profile.height/1.69)
 const free=group.userData.dispose
 group.userData.dispose=()=>{head.userData.dispose?.();free?.()}
 installMotion(group,rig,profile)
 return group
}
