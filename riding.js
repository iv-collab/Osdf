import * as T from 'three'

// The rider is attached to the moving saddle. Bend the thighs around the
// barrel, then solve the greave transform in saddle space to keep toes level.
const pose=new T.Quaternion(),rotation=new T.Euler()
export function sit(legs){
 for(const leg of legs){
  const k=leg.k,upper=leg.upper||leg.thigh,lower=leg.lower||leg.shin
  upper.position.x=k*.164
  upper.rotation.set(-.86,0,k*.73)
  pose.setFromEuler(rotation.set(.147,k*.077,.070*k,'XYZ'))
  lower.quaternion.copy(upper.quaternion).invert().multiply(pose)
  if(leg.foot)leg.foot.rotation.x=-.147
 }
}

// Two-bone reach for short reins, outboard shields and sweeping weapons.
// Targets are measured from the belt in the horse's axes, even when the
// rider turns. Keep both bone lengths fixed and reuse scratch vectors.
const axis=new T.Vector3(),elbow=new T.Vector3(),rest=new T.Vector3()
const back=new T.Quaternion(),forearm=new T.Quaternion()
export function reach({upper,fore,grip,hand=grip},x,y,z,rx,ry,rz){
 back.copy(upper.parent.quaternion).invert()
 axis.set(x,y,z).applyQuaternion(back).sub(upper.position)
 const a=fore.position.length(),b=hand.position.length()
 const distance=T.MathUtils.clamp(axis.length(),Math.abs(a-b)+.0001,a+b-.0001)
 const along=(a*a-b*b+distance*distance)/(2*distance)
 axis.normalize()
 elbow.set(Math.sign(upper.position.x),-1,-.65)
 elbow.addScaledVector(axis,-elbow.dot(axis)).normalize()
 elbow.multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along)
 axis.multiplyScalar(distance).sub(elbow)
 upper.quaternion.setFromUnitVectors(rest.copy(fore.position).normalize(),elbow.normalize())
 forearm.setFromUnitVectors(rest.copy(hand.position).normalize(),axis.normalize())
 fore.quaternion.copy(upper.quaternion).invert().multiply(forearm)
 pose.setFromEuler(rotation.set(rx,ry,rz,'YXZ'))
 hand.quaternion.copy(forearm).invert().multiply(back).multiply(pose)
}
