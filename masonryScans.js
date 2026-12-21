import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three'

// Poly Haven, Rob Tuytel (CC0). The game carries the original source JPEGs.
// Bake three channels of relief and lightness into one sampled map per
// surface so nine individual maps cost only three texture units in play.
const sets=[
 ['hdStone','white_sandstone_bricks_03'],
 ['hdTimber','medieval_wood'],
 ['hdLime','white_plaster_rough_02']
]
const maps={hdStone:{value:null},hdTimber:{value:null},hdLime:{value:null},hdReady:{value:0}}
let loading,resolution=0,serial=0
const idle=()=>new Promise(resolve=>globalThis.requestIdleCallback?requestIdleCallback(()=>resolve(),{timeout:100}):setTimeout(resolve,0))

async function pack(key,src,canvas){
 const size=canvas.width,tier=size===4096?'4k':'2k',rgba=new Uint8Array(size*size*4)
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 for(const layer of ['diff','nor_gl','rough']){
  const img=new Image()
  img.src=src[key+'_'+layer+'_'+tier+'.jpg']
  await img.decode()
  await idle()
  ctx.drawImage(img,0,0,size,size)
  const d=ctx.getImageData(0,0,size,size).data
  if(layer==='diff'){
   for(let p=0;p<d.length;p+=4)rgba[p]=(54*d[p]+183*d[p+1]+19*d[p+2])>>8
  }else if(layer==='nor_gl'){
   for(let p=0;p<d.length;p+=4){rgba[p+1]=d[p];rgba[p+2]=d[p+1]}
  }else for(let p=0;p<d.length;p+=4)rgba[p+3]=d[p]
  img.removeAttribute('src')
 }
 const tex=new DataTexture(rgba,size,size)
 tex.name=key
 tex.flipY=true;tex.generateMipmaps=true
 tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter
 tex.wrapS=tex.wrapT=RepeatWrapping;tex.anisotropy=size===4096?8:4;tex.needsUpdate=true
 return tex
}

function clearScans(){
 maps.hdReady.value=0
 for(const [name] of sets){
  maps[name].value?.dispose()
  maps[name].value=null
 }
}

export function prepareMasonryScans(){
 const src=globalThis.hdScans
 // Property access would allocate the inline JPEG strings on every building.
 const available=n=>sets.every(([,id])=>['diff','nor_gl','rough'].every(layer=>(id+'_'+layer+'_'+n+'k.jpg') in src))
 const enabled=globalThis.hdArchitecture&&src&&typeof document!=='undefined'
 const size=!enabled?0:globalThis.fineScans&&available(4)?4096:available(2)?2048:0
 if(resolution===size)return loading
 const token=++serial
 resolution=size
 clearScans()
 loading=undefined
 if(!size)return
 // A settings change may occur mid-decode. Never attach a stale texture
 // to the next renderer, and change all three materials in the same frame.
 loading=(async()=>{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  try{
   for(const [uniform,key] of sets){
    const tex=await pack(key,src,canvas)
    if(token!==serial){tex.dispose();return false}
    maps[uniform].value=tex
   }
   maps.hdReady.value=1
   return true
  }catch{
   if(token===serial)clearScans()
   return false
  }finally{canvas.width=canvas.height=1}
 })()
 return loading
}

export function masonryFinish(shader,fort=false){
 // The rampart atlas uses the upper two quadrants for limestone and oak.
 // Remap their material IDs but retain the iron and paving below them.
 const uv=fort?`
   vec2 atlasUV=vMapUv*2.;
   vec2 matID=floor(atlasUV);
   matID=matID.y==1.?vec2(1.+2.*matID.x,2.):vec2(3.,0.);
   masonryUV=(fract(atlasUV)-.028)/.944;`:`
   vec2 atlasUV=vMapUv*vec2(4.,3.);
   vec2 matID=floor(atlasUV);
   masonryUV=(fract(atlasUV)-.027)/.946;`
 Object.assign(shader.uniforms,maps)
 shader.fragmentShader=`
 uniform sampler2D hdStone,hdTimber,hdLime;
 uniform float hdReady;
 `+shader.fragmentShader
 .replace('#include <map_fragment>',`
  #include <map_fragment>
  vec4 reliefSample=vec4(1.,.5,.5,.75);
  float relief=0.;
  vec2 masonryUV=vec2(0.);
  #ifdef USE_MAP
   ${uv}
   if(hdReady>.5){
    float gain=1.;
    if(matID==vec2(1.,2.) || matID==vec2(2.,0.)){
     reliefSample=texture2D(hdStone,masonryUV);
     relief=.91;
     gain=1.145;
    }else if(matID==vec2(3.,2.) || matID==vec2(0.,0.)){
     reliefSample=texture2D(hdTimber,masonryUV);
     relief=.81;
     gain=1.67;
    }else if(matID==vec2(0.,2.)){
     reliefSample=texture2D(hdLime,masonryUV);
     relief=.47;
     gain=1.925;
    }
    float patinated=clamp(reliefSample.r*gain,.185,1.08);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(patinated*patinated),relief);
   }
  #endif
 `)
 .replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  roughnessFactor=mix(roughnessFactor,clamp(reliefSample.a,.44,.96),.67*relief);
 `)
 .replace('#include <normal_fragment_maps>',`
  vec3 wallNormal=normal;
  #include <normal_fragment_maps>
  if(relief>0.){
   // Tangent frame from the face UV. This also follows the horizontal grain
   // of beams and rotates with the building, including the gallery stands.
   vec3 west=cross(dFdy(-vViewPosition),wallNormal);
   vec3 north=cross(wallNormal,dFdx(-vViewPosition));
   vec2 deltaU=dFdx(masonryUV),deltaV=dFdy(masonryUV);
   vec3 axisX=west*deltaU.x+north*deltaV.x;
   vec3 axisY=west*deltaU.y+north*deltaV.y;
   float inv=inversesqrt(max(1.e-18,max(dot(axisX,axisX),dot(axisY,axisY))));
   vec2 tilt=reliefSample.gb*2.-1.;
   vec3 enriched=normalize(wallNormal+inv*(axisX*tilt.x+axisY*tilt.y)*1.084);
   normal=normalize(mix(normal,enriched,relief));
  }
 `)
}
