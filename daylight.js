import * as T from 'three'
import {clamp} from './world.js'

// Keep the illuminated patch in world space. A larger map must not dilute the
// resolution of a shadow at a soldier's feet. Snap in the light's X/Y basis.
export function daylight(sun,amb,scene,low){
 const source=new T.Vector3(),axis=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3(0,1,0)
 const base=new T.Vector3(),color=new T.Color()
 const daylight=new T.Color(0xfff6df),gold=new T.Color(0xffb373),cold=new T.Color(0xbdd5f3)
 const clearSky=new T.Color(0xc9dfff),hazySky=new T.Color(0xd0dded)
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
   const cell=size*2/sun.shadow.mapSize.x
   for(const vec of [axis,across]){
     const at=base.dot(vec)
     base.addScaledVector(vec,Math.round(at/cell)*cell-at)
   }
   sun.target.position.copy(base)
   sun.position.copy(base).addScaledVector(source,size+43)
   const sc=sun.shadow.camera
   sc.left=sc.bottom=-size;sc.top=sc.right=size;sc.near=.5;sc.far=2*size+86
   sc.updateProjectionMatrix()
   sun.shadow.normalBias=clamp(cell*.99,.014,.078)
   sun.shadow.bias=-Math.max(.000042,cell*.24/sc.far)
   sun.shadow.intensity=.98-haze*.54
   sun.intensity=(3.07+.45*(1-day))*(1-haze*.92)+flash*1.9
   sun.color.copy(daylight).lerp(gold,warmth*(winter?.55:.91)).lerp(cold,Math.min(1,haze*1.58))
   amb.color.copy(clearSky).lerp(hazySky,haze)
   amb.groundColor.set(winter?0x9caec0:0xa08c75)
   amb.intensity=1.30+haze*.99+flash*.68+(winter?.1:0)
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
