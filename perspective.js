import * as T from 'three'
import {clamp} from './world.js'

// In inspection mode, zoom still means the span in metres at the subject.
// The strategy camera remains orthographic and is restored intact on exit.
export function perspective(map){
 const camera=new T.PerspectiveCamera(42,1,.1,1200)
 const target=new T.Vector3(),projected=new T.Vector3()
 const clip=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere()
 function frame(f,width,height,scale,elevation){
   camera.aspect=width/height
   const dist=height/(2*scale*Math.tan(21*Math.PI/180))
   const aim=Math.max(.02,map.land(f.x,f.z))+elevation
   const st=Math.sin(f.tilt),ct=Math.cos(f.tilt),sn=Math.sin(f.angle),cs=Math.cos(f.angle)
   target.set(f.x,aim,f.z)
   const dx=sn*ct*dist,dz=cs*ct*dist
   let rise=st*dist
   // Do not go under a hill or the water when orbiting beside a slope.
   for(let j=1;j<=9;j++){
      const k=j/9
      rise=Math.max(rise,(map.land(f.x+dx*k,f.z+dz*k)+k*k*.65-aim)/k)
   }
   camera.position.set(f.x+dx,aim+rise,f.z+dz)
   camera.near=clamp(dist*.074,.24,2.1)
   camera.userData.subject=target
   camera.lookAt(target)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   clip.setFromProjectionMatrix(vp)
   return camera.position.distanceTo(target)
 }
 function visible(x,y,z,r){
   bounds.center.set(x,y+r*.48,z);bounds.radius=r
   if(camera.position.distanceToSquared(bounds.center)>(camera.userData.range+r)**2)return false
   return clip.intersectsSphere(bounds)
 }
 function project(x,y,z,w,h){
   projected.set(x,y,z).applyMatrix4(vp)
   if(projected.z>1||projected.z< -1)return {x:-1e4,y:-1e4}
   return {x:w*(.5+.5*projected.x),y:h*(.5-.5*projected.y)}
 }
 return {camera,frame,visible,project}
}
