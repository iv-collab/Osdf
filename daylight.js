import * as T from 'three'
import {clamp} from './world.js'
import {sunShadows} from './sun-shadows.js'

// Keep the illuminated patch in world space. A larger map must not dilute the
// resolution of a shadow at a soldier's feet. Snap in the light's X/Y basis.
export function daylight(sun,amb,scene,low,ultra=false,cinema=false){
 const source=new T.Vector3(),axis=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3(0,1,0)
 const right=new T.Vector3(),along=new T.Vector3(),aim=new T.Vector3()
 const base=new T.Vector3(),color=new T.Color()
 const daylight=new T.Color(0xfff6df),gold=new T.Color(0xffb373),cold=new T.Color(0xbdd5f3)
 const clearSky=new T.Color(0xc9dfff),hazySky=new T.Color(0xd0dded)
 const atlas=low?null:sunShadows(scene,ultra,cinema)
 // Reflected skylight on faces turned away from the sun. Keep it
 // unshadowed and subdued so it reads as fill, not a second sun.
 const fill=low?null:new T.DirectionalLight(0xbfdfff,.32)
 if(fill){
   fill.name='Sky bounce'
   fill.target=sun.target
   scene.add(fill)
 }
 return function update(t,f,w,flash,span,active,depth){
   const {rain,snow,kind,season}=w,winter=season==='Winter'
   const haze=kind==='Fog'?.7:kind==='Blizzard'?.83:rain*.44+snow*.29
   const hour=(low?Math.floor(t*4)*.25:t)*Math.PI*2/135
   const day=.5+.5*Math.sin(hour-.48),warmth=(1-day)**1.4
   // Follow a 135 second solar arc with a lower winter sun. Coordinate all
   // highlights, shadows, aerial scattering and reflections with this vector.
   const elevation=(winter?.39:.49)+(winter?.53:.76)*day
   const azimuth=-1.42-.77*Math.sin(hour+.82)
   const horizontal=Math.cos(elevation)
   source.set(horizontal*Math.sin(azimuth),Math.sin(elevation),horizontal*Math.cos(azimuth))
   const pano=active.isPerspectiveCamera
   const size=pano?clamp(span*.66+16,31,96):Math.max(14,span)
   base.set(f.x,2,f.z)
   if(pano){
     const reach=Math.max(0,Math.min(16,26-depth*.42))
     base.x-=Math.sin(f.angle)*reach;base.z-=Math.cos(f.angle)*reach
   }
   axis.crossVectors(up,source).normalize();across.crossVectors(source,axis)
   let width=size,height=size
   if(!low&&!pano){
     // Project the visible ground rectangle onto the two light axes
     // separately. A circular footprint wastes most texels at low sun.
     right.set(1,0,0).applyQuaternion(active.quaternion)
     aim.set(0,0,1).applyQuaternion(active.quaternion)
     along.crossVectors(right,up)
     const x=(active.right-active.left)*.5/active.zoom
     const z=(active.top-active.bottom)*.5/(active.zoom*Math.max(.32,Math.abs(aim.y)))
     const radius=v=>Math.abs(v.dot(right))*x+Math.abs(v.dot(along))*z
     const margin=clamp(.06*size+1.65,2.4,8)
     width=Math.max(6,radius(axis)+margin)
     height=Math.max(6,radius(across)+margin+3*Math.abs(across.y))
   }
   const dx=width*2/sun.shadow.mapSize.x,dy=height*2/sun.shadow.mapSize.y
   const cell=Math.max(dx,dy),a=base.dot(axis),b=base.dot(across)
   base.addScaledVector(axis,Math.round(a/dx)*dx-a)
   base.addScaledVector(across,Math.round(b/dy)*dy-b)
   sun.target.position.copy(base)
   sun.position.copy(base).addScaledVector(source,size+43)
   const sc=sun.shadow.camera
   sc.left=-width;sc.right=width;sc.bottom=-height;sc.top=height;sc.near=.5;sc.far=2*size+86
   sc.updateProjectionMatrix()
   sun.shadow.normalBias=low?clamp(cell*.99,.014,.078):clamp(cell*.88,.004,.092)
   sun.shadow.bias=low?-Math.max(.000042,cell*.24/sc.far):-Math.max(.0014,cell*.27)/(sc.far-sc.near)
   atlas?.set(dx,dy,sc.far-sc.near,.011+.006*warmth+.016*haze)
   sun.shadow.intensity=.98-haze*.54
   sun.intensity=(3.07+.45*(1-day))*(1-haze*.92)+flash*1.9
   sun.color.copy(daylight).lerp(gold,warmth*(winter?.55:.91)).lerp(cold,Math.min(1,haze*1.58))
   amb.color.copy(clearSky).lerp(hazySky,haze)
   amb.groundColor.set(winter?0x9caec0:0xa08c75)
   amb.intensity=1.30+haze*.99+flash*.68+(winter?.1:0)
   if(fill){
    fill.position.copy(base).addScaledVector(source,-22).addScaledVector(axis,7)
    fill.position.y=base.y+8
    fill.color.copy(clearSky).lerp(hazySky,haze)
    fill.intensity=.34*(1.-haze*.7)+.09*warmth
    amb.intensity-=.25-.15*haze
    sun.intensity*=1.044
   }
   const fog=scene.fog
   fog.color.set(pano?(winter?0x9caebe:0x546a7b):(winter?0xd4e1ea:0xb9cddd))
    .lerp(color.set(pano?0x776a60:0xefcec0),warmth*(1-haze)).lerp(color.set(0xc8d3dd),haze)
   scene.background.copy(fog.color)
   if(pano){
    fog.near=clamp(depth*.95,15,85)*(1-.69*haze)
    fog.far=Math.min(180,123+depth*.75)*(1-.42*haze)
   }else{
    // Do not fade the entire far half of a wide battlefield.
    fog.near=depth+Math.max(9,span*.38)-haze*(21+span*.43)
    fog.far=depth+Math.max(64,span*1.65)-haze*(30+span*.42)
   }
   return {haze,source,warmth}
 }
}
