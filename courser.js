import {character} from './units.js'
import {clamp} from './world.js'
import {horseScale} from './scale.js'

// Use the same articulated horse, empty saddle, reins and tack as a riding unit.
// Unclaimed mounts wear muted cloth so their previous faction never reads as ownership.
const breeds=[
 ['Bay courser','horse','#874629'],
 ['Grey courser','horse','#487070'],
 ['Dark courser','heavy-cav','#7b2f26']
]
export function looseModel(id){
 const [n,Role,color]=breeds[id%breeds.length]
 return character({n,i:'horse',m:{Role},loose:true,s:id%3===1?'unique':'mount'},2,'France',color,0,null,false,0)
}
export function graze(t){
 const u=clamp(Math.sin(t*.73)*1.9+.16,0,1)
 return u*u*(3-2*u)
}
export function remountHerd(scene,s,ground,pose){
 const animals=new Map()
 function remove(h,model){
  scene.remove(model);model.userData.dispose();animals.delete(h)
 }
 function update(t,f,range){
  for(const [h,m] of animals)m.visible=false
  for(const h of s.horses||[]){
   if(h.hp<=0||Math.abs(h.x-f.x)>range||Math.abs(h.z-f.z)>range)continue
   const {x,z}=pose(h),phase=t+h.id*1.639,walking=h.action==='walk'
   let m=animals.get(h)
   if(!m){
    m=looseModel(h.id);m.scale.multiplyScalar(horseScale);animals.set(h,m);scene.add(m)
    m.rotation.order='YXZ';m.rotation.y=h.angle||0
    m.userData.step=h.id*.279
   }
   const a=m.userData,elapsed=Math.max(0,Math.min(.2,t-(a.time??t)))
   a.time=t
   const yaw=h.angle||0,delta=yaw-m.rotation.y
   m.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-elapsed*13))
   const sn=Math.sin(m.rotation.y)*horseScale,cs=Math.cos(m.rotation.y)*horseScale
   const front=ground(x+sn*.51,z+cs*.51),back=ground(x-sn*.51,z-cs*.51)
   const right=ground(x+cs*.24,z-sn*.24),left=ground(x-cs*.24,z+sn*.24)
   m.rotation.x=clamp(Math.atan2(back-front,1.02*horseScale),-.47,.47)
   m.rotation.z=clamp(Math.atan2(right-left,.48*horseScale),-.36,.36)
   if(walking&&elapsed>0)a.step+=Math.min(.18,Math.hypot(x-m.position.x,z-m.position.z)/(4.25*horseScale))
   m.position.set(x,(front+back+left+right)*.25,z)
   m.visible=true
   const target=walking?0:graze(phase)
   a.grazing=a.grazing==null?target:a.grazing+clamp(target-a.grazing,-elapsed*3.4,elapsed*2.7)
   m.userData.tick(phase,walking?'walk':'idle',a.grazing,a.step)
  }
  for(const [h,m] of animals)if(!m.visible)remove(h,m)
 }
 return {update,dispose(){for(const [h,m] of animals)remove(h,m)}}
}
