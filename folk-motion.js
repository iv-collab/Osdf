import * as T from 'three'
import {cargoModel} from './folk-haul.js'

const {sin,cos,PI,max,min,abs,sqrt}=Math,tau=PI*2
const sides=[-1,1]
const clamp=x=>max(0,min(1,x))
const fract=x=>x-Math.floor(x)
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>(t=clamp(t),t*t*(3-2*t))
const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
const stepRate=11.85

// The simulation records short treatment and pickup windows, including when
// the object that caused them has already left the map. Movement takes priority.
function jobPose(job){
 if(job==='stone'||job==='iron'||job==='gold')return 'mine'
 if(job==='food')return 'harvest'
 if(job==='build'||job==='wood'||job==='loot'||job==='heal')return job
 return 'work'
}
export function folkAction(u,t){
 const action=u?.action||'idle'
 if(action==='attack'||action==='climb'||action==='watch')return action
 if(action==='walk')return u.pack>0?'carry':'walk'
 if(u.lootUntil>t)return 'loot'
 if(u.treatUntil>t||action==='work'&&u.task==='treat')return 'heal'
 if(action==='work'){
  if(u.task==='build'||u.task==='upgrade'||u.task==='upgradeSite')return 'build'
  if(u.task==='loot'||u.task==='sweep'||u.task==='bury')return 'loot'
  return jobPose(u.occupation||u.job)
 }
 return action
}

// Reusable scratch space for analytic two-link IK. The pole chooses the
// direction a knee or elbow points. The end joint cancels both rotations,
// retaining the orientation of a planted sole or the handle in a worker's grip.
const vec=()=>new T.Vector3(),quat=()=>new T.Quaternion()
const axis=vec(),joint=vec(),direction=vec(),unit=vec(),target=vec(),handle=vec()
const inv=quat(),goal=quat(),bodyInv=quat(),hipInv=quat(),angles=new T.Euler()
const grip=vec().set(0,-.074,.022)
const orient=(x=0,y=0,z=0)=>goal.setFromEuler(angles.set(x,y,z,'YXZ'))
function hinge(a,b,c,px,py,pz){
 const A=b.position.length(),B=c.position.length()
 axis.subVectors(target,a.position)
 const d=max(abs(A-B)+.0001,min(axis.length(),A+B-.0001))
 axis.normalize()
 const along=(A*A-B*B+d*d)/(2*d)
 joint.set(px,py,pz).addScaledVector(axis,-joint.dot(axis))
 joint.setLength(sqrt(max(0,A*A-along*along))).addScaledVector(axis,along)
 a.quaternion.setFromUnitVectors(unit.copy(b.position).normalize(),direction.copy(joint).normalize())
 inv.copy(a.quaternion).invert()
 axis.multiplyScalar(d).sub(joint).applyQuaternion(inv).normalize()
 b.quaternion.setFromUnitVectors(unit.copy(c.position).normalize(),axis)
 c.quaternion.copy(b.quaternion).invert().multiply(inv).multiply(goal)
}

// Foot trajectories use one stride per 1.51 m of *actual* travel. During
// stance the support foot slides back at world speed, while the other limb
// swings on a smooth arc with matching velocity at the two contacts.
function feet(p,r,cycle,move,brace,ladder,stature){
 const s=p.s
 const f=fract(cycle+(s<0?.5:0))
 let x=s*(abs(r['leg'+s].position.x)+.019+.044*brace)
 let y=.105,z=s*(.023+.119*brace),pitch=0
 if(move){
  const recovery=max(0,(f-.45)/.55)
  const lift=sin(PI*recovery)
  z=(.225-f+ease(recovery))*2.85*tau/stepRate
  // Roll off the toe. In the first half of a swing the sole clears the
  // tip of the toe before the knee extends forward and the heel lands.
  pitch=.56*lift*sin(tau*recovery+.24)
  y+=lift*(.129+.036*cos(PI*recovery))
 }else if(ladder){
  const lift=max(0,-sin(f*tau))
  z=(.295-.123*lift)/stature
  y=(.382+.612*(ease(2*f-1)-f))/stature
  pitch=.26*lift
 }
 p.x=x;p.y=y;p.z=z;p.pitch=pitch
}
export function installMotion(group,r,k){
 const seed=((k.seed>>>0)%1583)/113
 const look=(k.style||0)*.62+seed
 // The viewer divides travel by the common unit scale. Accounting for
 // individual height here keeps each planted step anchored in world space.
 const stature=group.scale.y||1
 const feetPose=[{s:-1},{s:1}]
 const body=group.userData.folkBody||{}
 const tool=body.tool||''
 const staff=tool==='staff',wide=body.shoulder||.2
 const face=r.head.getObjectByName('folkFace')||r.head.children.find(o=>o.userData.blink)
 const palm=vec(),right=quat()
 let load=null,loadType=null
 // Work in the figure's unscaled root coordinates. Both shoulders follow
 // the chest, but the points on the tool and both feet stay in this space.
 function hand(s,x,y,z,pitch=0,yaw=0,roll=0){
  orient(pitch,yaw,roll)
  if(s<0){palm.set(x,y,z);right.copy(goal)}
  target.copy(grip).applyQuaternion(goal).multiplyScalar(-1)
  target.x+=x;target.y+=y;target.z+=z
  target.sub(r.waist.position).applyQuaternion(hipInv).sub(r.body.position).applyQuaternion(bodyInv)
  goal.premultiply(hipInv).premultiply(bodyInv)
  hinge(r['arm'+s],r['elbow'+s],r['hand'+s],.69*s,-.85,-.54)
 }
 function tick(time=0,state='idle',phase,locomotionSeconds,u){
  const unit=u&&typeof u==='object'?u:null,job=unit?.occupation||unit?.job||(!unit&&u)||k.job
  if(unit&&(!state||unit.action===state))state=folkAction(unit,time)
  if(state==='work'){
   state=jobPose(job)
   if(state==='work')state=staff?'heal':tool==='hammer'?'build':tool==='pick'?'mine':tool==='axe'?'wood':'harvest'
  }
  const clock=time+seed
  const carrying=state==='carry',move=state==='walk'||carrying
  const ladder=state==='climb',watch=state==='watch'
  const heal=state==='heal',loot=state==='loot',gather=state==='harvest'
  const mine=state==='mine',chop=state==='wood',build=state==='build',strike=state==='attack'
  const swing=build||mine||chop||strike
  const brace=swing||heal||loot||gather||watch?1:0
  const cycle=ladder?(phase??time*1.65/.612):(locomotionSeconds??time)*stepRate/(tau*stature)+seed
  const step=cycle*tau,pace=move?cos(step+.028*tau):0
  const lean=move?sin(step+.15):0
  const breathe=sin(clock*2.35+.3*sin(clock*.51)),sigh=sin(clock*1.12)
  // Work phase is offset between workers sharing a site. In contrast
  // attack phase stays locked to game time, with impact exactly at zero.
  const part=fract((phase??time*(heal?.72:loot?.84:1.15))+(strike?.605:loot||heal?0:seed*.127))
  const lift=pulse(part,.03,.35,.37,.605)
  const hit=pulse(part,.365,.605,.655,1)
  const follow=pulse(part,.58,.735,.74,.98)
  const bend=loot?pulse(unit?.lootUntil>time?1-(unit.lootUntil-time)/.85:part,0,.39,.61,1):0
  const reap=gather?.5-.5*cos(part*tau):0
  const aid=heal?.5-.5*cos(part*tau):0
  const shift=carrying?.018:.029
  let hips=.794+.004*breathe
  let forward=0,pitch=.014+.013*breathe,yaw=0,roll=0,nod=.013*sigh
  let gaze=.104*sin(clock*.87)+.162*sin(look+time*.49)**9
  if(move){
   hips=.747-.047*cos(2*step+.18)
   pitch=(carrying?-.052:.111)+.014*cos(2*step)
   yaw=(carrying?.043:.168)*pace
   roll=-.043*lean
   gaze*=.34
   forward=carrying?-.048:0
  }else if(ladder){
   hips=.646-.024*cos(2*step)
   pitch=.126+.016*sin(2*step)
   roll=.029*sin(step)
   yaw=.04*sin(step)
   nod=-.35
   gaze=.065*sin(step)
  }else if(swing){
   const depth=mine?.71:build?.35:chop?.39:.18
   hips=.768-(mine?.177:.089)*hit-.024*follow
   forward=.046*hit-.039*lift
   pitch=.045+depth*hit-.092*lift+.031*follow
   yaw=(chop?.46:.304)*hit-.39*lift+.062*follow
   if(strike&&staff)yaw=-.33*hit-.17*lift-.076*follow
   roll=.036*hit-.058*lift
   gaze=0
   nod=(strike?.015:mine?.37:.25)+.032*hit
  }else if(loot||gather){
   const drop=loot?bend:.47+.43*reap
   hips=.762-.357*drop
   pitch=.078+.851*drop
   forward=-.139*drop
   yaw=(loot?-.19:-.25*sin(part*tau))*drop
   roll=-.054*drop
   gaze=.059*sin(part*tau)
   nod=.53*drop
  }else if(heal){
   hips=.755-.048*aid
   pitch=.11+.25*aid
   yaw=-.167+.133*aid
   roll=-.055*aid
   nod=.207+.156*aid
   gaze=-.07+.047*sin(part*tau)
  }else if(watch){
   hips=.769
   pitch=.028+.027*breathe
   gaze=.51*sin(clock*1.17+.28*sin(clock*2))
   yaw=.24*gaze
   nod=-.074+.033*sigh
  }else yaw=.044*sin(clock*.71)
  r.waist.rotation.set(0,move?-.101*pace:0,0)
  r.waist.position.x=ladder?.031*sin(step):move?shift*lean:.014*sin(clock*.87)
  r.waist.position.z=forward
  hipInv.copy(r.waist.quaternion).invert()
  for(const p of feetPose){
   feet(p,r,cycle,move,brace,ladder,stature)
   const s=p.s
   // The hips settle as the legs reach out. Clamp analytically to keep
   // even the longest extension from pulling the sole off the ground.
   const upper=r['leg'+s],length=r['shin'+s].position.length()+r['foot'+s].position.length()-.001
   target.copy(upper.position).applyQuaternion(r.waist.quaternion)
   const dx=p.x-r.waist.position.x-target.x,dz=p.z-forward-target.z
   hips=min(hips,p.y+sqrt(max(.001,length*length-dx*dx-dz*dz))-target.y)
  }
  r.waist.position.y=hips
  for(const p of feetPose){
   const s=p.s
   target.set(p.x,p.y,p.z).sub(r.waist.position).applyQuaternion(hipInv)
   orient(p.pitch,s*(ladder?.018:move?.048:.138))
   goal.premultiply(hipInv)
   hinge(r['leg'+s],r['shin'+s],r['foot'+s],s*(loot||gather?.52:.16),0,1)
  }
  r.body.rotation.set(pitch,yaw-r.waist.rotation.y,roll,'YXZ')
  bodyInv.copy(r.body.quaternion).invert()
  r.head.rotation.set(nod-pitch*.75,gaze-.76*yaw,-roll*.71+.013*sigh,'YXZ')
  const blinkCycle=fract(clock/(3.2+.65*sin(look)))
  face?.userData.blink?.(pulse(blinkCycle,.018,.036,.041,.067))
  if(r.satchel)r.satchel.rotation.set(-.044+.053*breathe+.122*lean,.057*pace,.051+.057*pace)
  if(r.drape)r.drape.rotation.set(-.72*pitch+(move?.176:.033)+.024*sigh,.096*lean,-.045*pace)
  if(r.tool)r.tool.scale.setScalar(carrying||loot||ladder?.0001:1)
  if(load)load.visible=carrying
  if(carrying){
   const type=job||'food'
   if(!load||type!==loadType){
    load?.removeFromParent()
    load=cargoModel(type);loadType=type;group.add(load)
   }
   load.position.set(.018*lean,hips+(type==='wood'?.282:.258)+.017*cos(2*step-.51),(type==='wood'?.362:.402)+.009*cos(2*step))
   load.rotation.set(.034+.017*cos(2*step-.37),.048*pace,-.053*lean)
   for(const s of sides){
    handle.set((type==='wood'?.26:.28)*s,type==='wood'?-.102:-.022,0).applyQuaternion(load.quaternion).add(load.position)
    hand(s,handle.x,handle.y,handle.z,-1.092,-s*.4,-.14*s)
   }
  }else if(ladder){
   for(const s of sides){
    const f=fract(cycle+(s>0?.5:0)),reach=max(0,-sin(tau*f))
    hand(s,.191*s,(1.354+.612*(ease(2*f-1)-f))/stature,(.399-.113*reach)/stature,-1.61,-s*.31,0)
   }
  }else if(loot){
   const grasp=pulse(part,.31,.52,.62,.86)
   hand(-1,-.289+.161*bend,.731-.562*bend,.058+.422*bend+.029*grasp,-.5*bend,.18,.027)
   hand(1,.288-.136*bend,.733-.367*bend,.097+.24*bend,-.68*bend,-.29,.061)
  }else if(heal){
   hand(-1,-.318-.037*aid,.906+.114*aid,.25+.027*aid,-1.34,.04,.055)
   hand(1,.149-.176*aid,1.176-.183*aid,.34+.246*aid,-1.14+.278*aid,-.382,.29*sin(part*tau))
  }else if(gather){
   // Gather a sheaf with the left hand and sweep under it with a sickle.
   hand(-1,-.181+.228*sin(tau*part-.58),.648-.237*reap,.382+.178*reap,.14+.442*reap,.39-.51*sin(part*tau),-.073)
   hand(1,.126+.047*sin(part*tau),.732-.268*reap,.408+.205*reap,-.193-.312*reap,-.197,.084)
  }else if(strike&&staff){
   // A staff thrust slides the rear hand forward. The butt travels past
   // the outside hip instead of swinging through the chest like an axe.
   const tilt=-.77+.684*hit-.21*lift
   const aim=.81+.32*lift-.31*hit
   hand(-1,-.192+.013*lift+.062*hit,1.05+.037*lift+.069*hit,.225-.09*lift+.181*hit,tilt,aim,.06)
   handle.set(0,.179*.22,.179).applyQuaternion(right).add(palm)
   hand(1,handle.x,handle.y,handle.z,tilt,aim,.06)
  }else if(swing){
   const long=tool==='axe'||tool==='pick'
   const drawX=long?-.164:-.34,drawY=long?1.493:1.558
   const x=mix(mix(long?-.146:-.235,drawX,lift),long?-.05:-.125,hit)+.056*follow
   const y=mix(mix(1.026,drawY,lift),strike?1.22:mine?.606:build?.891:.884,hit)-.034*follow
   const z=mix(mix(.303,long?.306:.118,lift),strike?.522:mine?.585:.532,hit)+.015*follow
   const bendX=mix(mix(-.715,long?-1.507:-1.782,lift),strike?-.048:mine?.918:build?.177:.091,hit)+.079*follow
   hand(-1,x,y,z,bendX,.251*hit-.234*lift,.288+.079*lift)
   if(long){
    // Accurately constrain the second fist to the haft through the swing.
    handle.set(0,-.163*.22,-.163).applyQuaternion(right).add(palm)
    hand(1,handle.x,handle.y,handle.z,bendX,.251*hit-.234*lift,.288+.079*lift)
   }else hand(1,.22+.091*lift,1.052+.051*lift,.232+.085*lift-.166*hit,-.812,-.4,.09)
  }else{
   const span=wide+.129
   const arc=move?.186*pace:0
   const bob=sin(clock*2.5)*.021
   const h=hips-.053
   if(staff)hand(-1,-span,.901+.044*abs(pace),.197+.28*arc,-1.344+.09*pace,.017,.024)
   else hand(-1,-span,h+.108*abs(arc)+.03,.128+.77*arc+bob,-.284-.879*arc,-.14,-.024)
   hand(1,span,h+.031*abs(pace),.064-arc-.73*bob,-.123+1.24*arc,.05,.024)
  }
 }
 group.userData.tick=tick
 group.userData.react=(t,tired,hit,side,rally,cold,resting,guarded)=>{
  const tremor=cold&&resting?.018*sin(t*19)*max(0,cos(t*2.7)):0
  r.body.rotation.x+=(resting?.081:.034)*tired+.046*tired*sin(t*4.3)-.11*rally-.088*hit+(guarded?.059:0)
  r.body.rotation.y+=.154*hit*side+tremor
  r.head.rotation.z+=.128*hit*side+tremor
  r.head.rotation.x+=.145*tired+.122*hit-.133*rally
 }
 tick(0)
 return group
}
