import * as T from 'three'

// The map is orthographic. For each receiver the separation from a
// blocker in the light's depth buffer gives a penumbra width in metres.
// uSunAtlas = metres per texel (xy), depth interval (z), angular radius.
const softSun=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform vec4 uSunAtlas;

float sunVisibility(sampler2D tex,vec2 size,float strength,float bias,float radius,vec4 coord){
 vec3 p=coord.xyz/coord.w;
 vec2 rim=min(p.xy,1.-p.xy);
 float fade=smoothstep(.0,.047,min(rim.x,rim.y));
 if(fade==0.||p.z>1.||p.z<0.)return 1.;
 vec2 texel=1./size;
 p.z+=bias;
 // Reject slope changes when looking for blockers, e.g. a sloping roof
 // must not cast a long shadow on itself at grazing incidence.
 float stepM=max(uSunAtlas.x,uSunAtlas.y);
 vec2 probe=texel*clamp(.055/stepM,1.35,4.);
 float sum=0.,count=0.;
 for(int i=0;i<5;i++){
  vec2 dir=i==0?vec2(0.):vec2(i==1||i==2?1.:-1.,i==1||i==3?1.:-1.);
  float z=unpackRGBAToDepth(texture2D(tex,p.xy+probe*dir));
  float delta=(p.z-z)*uSunAtlas.z;
  if(delta>stepM*4.+.035){sum+=delta;count+=1.;}
 }
 float spread=clamp(sum/max(count,1.)*uSunAtlas.w,0.,.26);
 // Three's continuous PCF kernel handles contact and the inner edge
 // without temporal noise. Only separated blockers need the wider disc.
 if(spread<1.4*stepM)return getShadow(tex,size,strength*fade,bias,radius,coord);

 vec2 width=texel*min(vec2(12.),vec2(spread)/uSunAtlas.xy);
 float occluded=0.;
 vec2 dir=vec2(.8843,.4669);
 for(int i=0;i<SUN_SAMPLES;i++){
  float r=sqrt((float(i)+.35)/float(SUN_SAMPLES));
  float z=unpackRGBAToDepth(texture2D(tex,p.xy+dir*width*r));
  // Limit the depth of a self-shadow to the receiver plane bias.
  float biasM=.44*spread*r;
  occluded+=step(biasM,(p.z-z)*uSunAtlas.z);
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 float wide=1.-occluded*(fade*strength/float(SUN_SAMPLES));
 if(spread>=2.*stepM)return wide;
 return mix(getShadow(tex,size,strength*fade,bias,radius,coord),wide,smoothstep(1.4*stepM,2.*stepM,spread));
}
#endif
`

// A cheap analytic sky reflection for Standard materials. The same
// hemisphere that lights the diffuse surface supplies the ground and
// sky lobes. Forged trim catches the horizon, rough masonry stays matte.
const skySpecular=`
#if NUM_HEMI_LIGHTS > 0 && !defined(USE_ENVMAP)
 vec3 skyAxis=hemisphereLights[0].direction;
 vec3 glossRay=reflect(-geometryViewDir,geometryNormal);
 float rough=material.roughness;
 float horizon=dot(glossRay,skyAxis);
 float ndv=clamp(dot(geometryViewDir,geometryNormal),0.,1.);
 vec3 skyLight=hemisphereLights[0].skyColor*.32;
 vec3 soilLight=hemisphereLights[0].groundColor*.18;
 float blur=.065+.68*rough*rough;
 vec3 envRadiance=mix(soilLight,skyLight,smoothstep(-blur,blur,horizon));
 envRadiance+=skyLight*.74*(1.-rough)*(1.-smoothstep(.0,blur,abs(horizon-.14)));
 vec3 rimSpec=F_Schlick(material.specularColor,.67,ndv);
 reflectedLight.indirectSpecular+=envRadiance*rimSpec*(1.-.94*rough*rough);
#endif
`

const lightLoop=T.ShaderChunk.lights_fragment_begin.replace(
 'getShadow( directionalShadowMap[ i ]','sunVisibility( directionalShadowMap[ i ]'
)
const passes=new WeakMap(),decorated=new WeakSet()
function prepare(material){
 const original=material.onBeforeCompile
 if(decorated.has(original))return
 const compile=function(shader,renderer){
  original.call(this,shader,renderer)
  const pass=passes.get(renderer)
  if(!pass)return
  if(pass.samples){
   shader.uniforms.uSunAtlas=pass.atlas
   shader.fragmentShader=shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#define SUN_SAMPLES '+pass.samples+'\n'+softSun)
    .replace('#include <lights_fragment_begin>',lightLoop)
  }
  if(this.isMeshStandardMaterial)shader.fragmentShader=shader.fragmentShader
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+skySpecular)
 }
 // Preserve each material's own default cache identity, including those
 // with custom shader hooks for water, cloth, procedural scans and armour.
 compile.toString=()=>original.toString()
 decorated.add(compile)
 material.onBeforeCompile=compile
}

// Scope shader changes to the match renderer. Shared gallery models and
// lower presets keep their original code, even when reused after Ultra.
export function sunShadows(scene,ultra,cinema){
 const atlas={value:new T.Vector4()}
 const pass={atlas,samples:cinema?24:ultra?16:0}
 const previous=scene.onBeforeRender
 const visit=o=>{
  if(!o.isMesh||!o.receiveShadow)return
  const m=o.material
  if(m.isMeshStandardMaterial||ultra&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial))prepare(m)
 }
 scene.onBeforeRender=function(renderer,...args){
  previous.call(this,renderer,...args)
  if(!renderer.shadowMap.enabled)return
  passes.set(renderer,pass)
  scene.traverseVisible(visit)
 }
 return atlas.value
}
