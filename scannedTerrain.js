import * as T from 'three'

// Poly Haven, CC0. Keep scans in the offline package. Only the two common
// surfaces, one regional layer and (in winter) snow need decoded images.
// Nominal RGB values are the scan means in the source JPEG colour space.
const variants={
  forest_leaves_02:[.556,.44,.229,0],
  rocks_ground_06:[.569,.514,.448,1],
  sand_03:[.423,.377,.309,2],
  withered_grass:[.676,.578,.476,3]
}
const biomeLayer={
  alpine:'rocks_ground_06',crag:'rocks_ground_06',highlands:'rocks_ground_06',
  steppe:'withered_grass',oasis:'sand_03'
}

export function scannedTerrain(U,biome,fine=false){
 const region=biomeLayer[biome]||'forest_leaves_02'
 const active=new T.Vector4(0,0,0,0)
 U.uScanReady={value:active}
 U.uScanKind={value:new T.Vector4(...variants[region])}
 const layers=['grass_ground','gravel_road',region,'snow_02'].map((id,i)=>{
   const tint='uAlbedo'+i,relief='uNormal'+i
   U[tint]={value:null};U[relief]={value:null}
   const channel=id==='forest_leaves_02'?'diffuse':'diff'
   const base=[id+'_'+channel,id+'_nor_gl']
   const standard=base.map(k=>k+'_2k.jpg'),large=base.map(k=>k+'_4k.webp')
   const useLarge=fine&&large.every(file=>file in (globalThis.hdScans||{}))
   return {id,i,keys:[tint,relief],standard,files:useLarge?large:standard}
 })
 let closed=false,pending,timeout
 function cancel(){
   if(!pending)return
   clearTimeout(timeout)
   for(const image of pending.images){
     image.onload=image.onerror=null
     image.removeAttribute('src')
   }
   pending=null
 }
 function recover(layer){
   if(layer.files===layer.standard)layer.failed=true
   else layer.files=layer.standard
 }
 function request(layer){
   const src=layer.files.map(file=>globalThis.hdScans?.[file])
   if(!src.every(value=>typeof value==='string'&&(value.startsWith('data:image/')||/^hdtextures\/[a-z0-9_]+_2k\.jpg$/.test(value))))return recover(layer)
   const entry={layer,images:[new Image(),new Image()],loaded:0}
   pending=entry
   entry.images.forEach((image,i)=>{
     image.decoding='async'
     image.onload=()=>{
       if(closed||entry!==pending)return
       image.onload=image.onerror=null
       entry.loaded++
       // No GPU texture is created until a real frame uses the image.
       // Release late decodes if that frame never arrives (paused game).
       clearTimeout(timeout)
       timeout=setTimeout(()=>{if(pending===entry)cancel()},15000)
     }
     image.onerror=()=>{
       if(entry!==pending)return
       recover(layer);cancel()
     }
     image.src=src[i]
   })
 }
 function commit(){
   const {layer,images}=pending
   clearTimeout(timeout);pending=null
   layer.keys.forEach((key,i)=>{
     const image=images[i],tex=new T.Texture(image)
     tex.name=layer.files[i]
     // NoColorSpace keeps the measured colour means and encoded normals
     // intact. The shader works with relative reflectance, in linear light.
     tex.colorSpace=T.NoColorSpace
     tex.wrapS=tex.wrapT=T.RepeatWrapping
     tex.anisotropy=layer.files===layer.standard?2:8;tex.needsUpdate=true
     U[key].value=tex
   })
   layer.loaded=true;layer.at=performance.now()
 }
 function drop(layer){
   if(pending?.layer===layer)cancel()
   for(const key of layer.keys){
     const tex=U[key].value
     if(!tex)continue
     tex.dispose();tex.image.removeAttribute('src');U[key].value=null
   }
   layer.loaded=false;active.setComponent(layer.i,0)
 }
 const hidden=()=>{if(document.hidden)cancel()}
 document.addEventListener('visibilitychange',hidden)
 return {
   tick(winter){
     if(closed||document.hidden||!globalThis.hdScans)return
     if(!winter&&(layers[3].loaded||pending?.layer===layers[3]))drop(layers[3])
     if(pending?.loaded===2)commit()
     const now=performance.now()
     for(const layer of layers){
       if(layer.loaded)active.setComponent(layer.i,Math.min(1,.08+(now-layer.at)/370))
       else if(!pending&&!layer.failed&&(layer.i!==3||winter))request(layer)
     }
   },
   dispose(){
     closed=true;cancel();document.removeEventListener('visibilitychange',hidden)
     layers.forEach(drop)
   }
 }
}

export const scanUniforms=/* glsl */`
 uniform vec4 uScanReady,uScanKind;
 uniform sampler2D uAlbedo0,uAlbedo1,uAlbedo2,uAlbedo3;
 uniform sampler2D uNormal0,uNormal1,uNormal2,uNormal3;
`

// A colour scan modifies the local pigment, preserving the climate and
// seasonal palette. Tangent X/Y run along world X/Z on the height field.
export const sampleGround=/* glsl */`
 vec2 scanXY=vec2(0.);
 // Break up tiling with a continuous world-space warp shared by pigment
 // and normals. At grazing angles anisotropic filtering preserves the grain.
 vec2 meander=(broad.rb-.5)*.24+vec2(sin(p.y*.51+p.x*.15),sin(p.x*.62-p.y*.09))*.049;
 float uncovered=1.-clamp(snow,0.,1.);
 if(uScanReady.x>0.){
   vec2 atlasUV=p*.162+(small.gb-.5)*.047+meander;
   vec3 tint=texture2D(uAlbedo0,atlasUV).rgb/vec3(.431,.378,.243);
   vec2 tilt=texture2D(uNormal0,atlasUV).rg*2.-1.;
   float meadow=uScanReady.x*(1.-path)*(1.-coast)*(1.-high*.94)*(1.-uSand*.87)*uncovered;
   ground*=mix(vec3(1.),clamp(.96+1.6*(tint-1.),.38,1.76),meadow*.86);
   scanXY+=tilt*meadow*.7;
 }
 if(uScanReady.y>0.){
   vec2 roadUV=p*.245+(small.ar-.5)*.06+meander*.58;
   vec3 tint=texture2D(uAlbedo1,roadUV).rgb/vec3(.475,.346,.249);
   vec2 tilt=texture2D(uNormal1,roadUV).rg*2.-1.;
   float worn=max(path,coast*.77)*uScanReady.y*uncovered;
   float cobble=smoothstep(.09,.15,lane);
   ground*=mix(vec3(1.),clamp(.98+2.55*(tint-1.),.38,1.64),worn*(1.-.56*cobble));
   scanXY+=tilt*worn*(.85-.52*cobble);
 }
 if(uScanReady.z>0.){
   float regional,scale;
   if(uScanKind.w<.5){
     // Fallen leaves collect below the crown and along autumn verges.
     regional=smoothstep(.0,.61,tracks.g+max(.0,small.b-.51)*.36+uFall*.19);
     scale=.157;
   }else if(uScanKind.w<1.5){
     regional=max(smoothstep(1.9,4.1,vTerrain.y+detail*.97),coast*.68);
     regional=max(regional,.69*smoothstep(.24,.79,tracks.g));
     scale=.092;
   }else if(uScanKind.w<2.5){
     regional=smoothstep(.44,7.8,vCoast.x)+coast*.68;
     scale=.142;
   }else{
     regional=.3+.68*smoothstep(.24,.74,dry+small.g*.1);
     scale=.127;
   }
   vec2 areaUV=p*scale+meander;
   vec3 tint=texture2D(uAlbedo2,areaUV).rgb/uScanKind.rgb;
   vec2 tilt=texture2D(uNormal2,areaUV).rg*2.-1.;
   float weight=clamp(regional,0.,1.)*(1.-path*.91)*uScanReady.z*uncovered;
   float strength=uScanKind.w==2.?2.28:1.04;
   ground*=mix(vec3(1.),clamp(.98+strength*(tint-1.),.32,1.78),weight*.94);
   scanXY=mix(scanXY,tilt*.73,weight);
 }
 if(uScanReady.w>0.){
   vec2 driftUV=p*.149+meander;
   vec3 tint=texture2D(uAlbedo3,driftUV).rgb/vec3(.648,.647,.655);
   vec2 tilt=texture2D(uNormal3,driftUV).rg*2.-1.;
   float frostWeight=uScanReady.w*(1.-uncovered);
   ground*=mix(vec3(1.),clamp(.95+1.94*(tint-1.),.56,1.39),frostWeight);
   scanXY+=tilt*frostWeight*.79;
 }
`
