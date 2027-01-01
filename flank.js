// A rear cone of 120 degrees. Skip missing headings in legacy saves.
export function rearStrike(u,v){
 if(!Number.isFinite(v.angle)||u.team===v.team||u.post||v.post||u.wallPose||v.wallPose)return false
 const x=u.x-v.x,z=u.z-v.z
 return x*Math.sin(v.angle)+z*Math.cos(v.angle)<-.5*Math.hypot(x,z)
}
