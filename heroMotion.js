import * as T from 'three'
const {cos,sin,PI,sqrt,acos,atan2,min,max}=Math
const TAU=2*PI
export const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
// A short, accelerating cut, contact and longer settling motion.
export const impact=(phase,windup=.18)=>ease((phase-windup)/(.484-windup))*ease((1-phase)/.482)
export const gait=(seconds,mounted)=>seconds*TAU*(mounted?4.25/2.95:2.85/1.76)
export const hipDrop=g=>-.058+.049*cos(2*g)
const angle=new T.Euler(),sole=new T.Quaternion()

// During support the planted foot tracks the distance covered by the body.
// The free foot lifts, flexes and passes the planted leg. Two-link IK keeps
// the upper and lower leg lengths constant without dragging the toe.
export function stepLeg(k,upper,lower,ankle,g,soleHeight){
 const t=(g/TAU+(k>0?.25:.75))%1
 const u=max(0,(t-.414)/.586),s=sin(PI*u)
 const z=t<.414?.36432-1.76*t:-.36432+.72864*ease(u)-.035*sin(TAU*u)
 const pitch=.35*s*s*sin(TAU*u),h=.164*s*s*(1+.19*sin(2*PI*u))
 const a=-lower.position.y,b=-ankle.position.y
 const y=min(upper.position.y-soleHeight-h,sqrt((a+b-.0005)**2-z*z))
 const phi=acos(max(-1,min(1,(y*y+z*z-a*a-b*b)/(2*a*b))))
 upper.rotation.set(-atan2(z,y)-atan2(b*sin(phi),a+b*cos(phi)),0,k*.041)
 lower.rotation.set(phi,0,0)
 sole.setFromEuler(angle.set(pitch,k*.067,0))
 ankle.quaternion.copy(upper.quaternion).multiply(lower.quaternion).invert().multiply(sole)
}

// Flex a set of weighted ribs down the cloth. Tension passes the motion of the
// shoulders to the hem with a small delay. The pinned collar stays rigid.
export function cloakMotion(joint,mounted){
 const geom=joint.children.find(o=>o.isMesh).geometry
 const attr=geom.attributes.position,rest=attr.array.slice(),out=attr.array
 const rows=12,ties=new Uint8Array(attr.count),cross=new Float32Array(attr.count)
 let length=0
 for(let j=1;j<rest.length;j+=3)length=max(length,-rest[j])
 for(let i=0;i<ties.length;i++){
  const u=max(0,-rest[3*i+1]/length)
  ties[i]=Math.round((rows-1)*u)
  cross[i]=sin(13*rest[3*i]+3*u)*u
 }
 attr.setUsage(T.DynamicDrawUsage)
 const x=new Float32Array(rows),z=x.slice(),vx=x.slice(),vz=x.slice(),wave=x.slice()
 let last=-1
 return (time,walk,g,hit)=>{
  if(last===time)return
  let dt=last<0?0:time-last
  if(dt<0||dt>.3){dt=0;x.fill(0);z.fill(0);vx.fill(0);vz.fill(0)}
  last=time
  const steps=Math.ceil(dt*90)
  for(let n=0;n<steps;n++){
   const h=dt/steps,t=time-dt+n*h
   for(let j=1;j<rows;j++){
    const u=j/(rows-1),next=min(rows-1,j+1)
    const wind=sin(3.9*t-u*3.1)+.57*sin(5.3*t-4*u)
    const tx=u*(.024*wind+(walk?.051*sin(g-u*2.7):0)+.079*hit)
    const tz=u*((mounted?.012:.023)*wind-(walk?.063+.032*sin(2*g-3*u):.008)-.07*hit)
    vx[j]+=h*(145*(tx-x[j])+340*(x[j-1]+x[next]-2*x[j])-17*vx[j])
    vz[j]+=h*(152*(tz-z[j])+345*(z[j-1]+z[next]-2*z[j])-17*vz[j])
    x[j]+=vx[j]*h;z[j]+=vz[j]*h
    wave[j]=.014*sin(t*5.2-j*.46)
   }
  }
  for(let j=0,i=0;j<ties.length;j++,i+=3){
    const row=ties[j],flutter=wave[row]*cross[j]
    out[i]=rest[i]+x[row];out[i+1]=rest[i+1]-.31*z[row]+flutter;out[i+2]=rest[i+2]+z[row]+flutter
  }
  attr.needsUpdate=true
 }
}

// Only the eye islands in the head geometry move. Closing them toward a
// sloped lash line keeps the brow and war paint fixed to the cheekbones.
export function eyelids(head,ranges,seed){
 const p=head.children.find(o=>o.isMesh).geometry.attributes.position
 const base=ranges.map(([a,b])=>p.array.slice(a,b))
 let last=0
 return time=>{
   const t=(time+seed)%4.63
   const blink=ease(t/.068)*ease((.166-t)/.098)
   if(last===blink)return
   last=blink
   for(let j=0;j<ranges.length;j++){
    const [a,b,y,k]=ranges[j],open=base[j]
    for(let i=a;i<b;i+=3){
      const stripe=y+.12*(k*open[i-a]-.035)
      p.array[i+1]=open[i-a+1]*(1-blink)+stripe*blink
    }
   }
   p.needsUpdate=true
 }
}

// A trot alternates the diagonal pairs. Bend knees forward and hocks back,
// accounting for the rear leg's natural rake and the sole of the hoof.
export const saddleDrop=g=>-.059+.051*cos(2*g)
export function trotLeg({thigh,shin,m,k},g,dip){
 const t=(g/TAU+(m*k>0?.17:.67))%1
 const u=max(0,(t-.34)/.66),wave=sin(PI*u)
 const z=t<.34?.5015-2.95*t:-.5015+1.003*ease(u)-.092*sin(TAU*u)
 const lift=wave*wave*(m>0?.242:.173)
 const a=m>0?.59187:.61569,b=.63532
 const reach=sqrt((a+b-.001)**2-z*z)
 let y,knee,upper,heel=0
 // Resolve contact at the lowest edge of the hoof rather than its centre.
 // As it rolls onto the toe, flex the knee and keep the hip under the cloth.
 for(let j=0;j<4;j++){
   y=min(1.222+dip-lift-heel,reach)
   knee=m*acos(max(-1,min(1,(y*y+z*z-a*a-b*b)/(2*a*b))))
   upper=-atan2(z,y)-atan2(b*sin(knee),a+b*cos(knee))
   heel=.107*Math.abs(sin(upper+knee+.11675))
 }
 thigh.rotation.x=upper+atan2(shin.position.z,.59)
 shin.rotation.x=upper+knee+.11675-thigh.rotation.x
 thigh.position.y=y+lift-dip+heel
}
