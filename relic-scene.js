import * as T from 'three'
import {shrineModel} from './shrine-model.js'
import {remainsModel} from './remains-model.js'
import {verge} from './relic-dressing.js'
import {relicFX} from './relic-fx.js'
import {cofferState,attachCoffer} from './relic-coffer.js'

const shrineForms=new Set(['wing','urn','war','harvest'])
export function antiquities(scene,s,low){
 const cache=new Map(),shared=new Set()
 const lights=relicFX(scene,low)
 let previous=-Infinity
 function create(site,lod){
   const {x,z,form,angle=0}=site
   const shrine=shrineForms.has(form)
   const model=shrine?shrineModel(site,lod):remainsModel(site,lod)
   const chest=attachCoffer(model,site,s.map,lod)
   const ground=s.map.land(x,z)
   const group=new T.Group()
   group.name='Old sanctuary • '+site.id
   group.position.set(x,ground,z);group.rotation.y=angle
   const fringe=verge(site,s.map,ground,shrine,lod,model.material.map)
   group.add(model,fringe)
   group.updateMatrixWorld(true)
   scene.add(group)
   const focus=new T.Vector3(...(model.userData.altar||[0,1.3,1.02]))
   group.localToWorld(focus)
   if(chest)group.localToWorld(chest)
   const entry={site,shrine,group,model,fringe,lod,ground,focus,chest,state:cofferState(site)}
   cache.set(site.id,entry)
   return entry
 }
 function release(entry){
   scene.remove(entry.group)
   entry.fringe.geometry.dispose();entry.fringe.material.dispose()
   const model=entry.model
   if(model.userData.dispose)model.userData.dispose()
   else model.traverse(o=>{
     if(!o.isMesh)return
     o.geometry.dispose()
     for(const m of [].concat(o.material)){
       if(m.userData.shared)shared.add(m)
       else {m.map?.dispose();m.dispose()}
     }
   })
   cache.delete(entry.site.id)
 }
 function update(t,f,w,h,scale,sz,project,inspector,objects,fx){
   // The map can contain hundreds of relics. Only build objects inside
   // the actual camera bounds, with hysteresis for LOD and edge scrolling.
   lights.begin()
   for(const e of cache.values()){e.group.visible=false;e.present=false}
   for(const v of s.sites||[]){
     let e=cache.get(v.id)
     if(e&&e.site!==v){release(e);e=null}
     if(e)e.present=true
     const d=(v.x-f.x)**2+(v.z-f.z)**2
     let size=scale
     if(inspector){
       if(!inspector.visible(v.x,s.map.land(v.x,v.z),v.z,8))continue
       const eye=inspector.camera.position
       size=h*1.3/Math.max(1,Math.hypot(v.x-eye.x,v.z-eye.z,eye.y-s.map.land(v.x,v.z)))
     }else{
       if(d>(sz+19)**2)continue
       const q=project(v.x,v.z)
       if(q.x< -scale*11||q.x>w+scale*11||q.y< -scale*11||q.y>h+scale*15)continue
     }
     const lod=size<(low?22:14)*(e?.lod===0?.8:1)?1:0
     if(e&&(e.lod!==lod||e.state!==cofferState(v))){release(e);e=null}
     e??=create(v,lod)
     e.present=e.group.visible=true;e.last=t
     lights.altar(t,e,fx)
   }
   for(const e of cache.values()){
    if(!e.present||!e.group.visible&&(t-e.last>5||cache.size>(low?14:23)||t<previous))release(e)
   }
   if(fx)for(const u of s.things){
     if(u.kind!=='u'||u.hp<=0||!u.vigil&&!(u.omen?.until>t))continue
     const o=objects.get(u.id)?.o
     if(o?.visible)lights.unit(t,u,o.position,cache.get(u.vigil?.id)?.site)
   }
   lights.finish()
   previous=t
 }
 function dispose(){
   for(const e of cache.values())release(e)
   for(const m of shared){m.map?.dispose();m.dispose()}
   lights.dispose()
 }
 return {update,dispose}
}
