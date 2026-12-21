import * as T from 'three'

// Orthographic light resolve. Depth is linear in metres, so the crevice
// shading keeps the same width when the camera moves in to inspect a unit.
const vertexShader=`
varying vec2 v;
void main(){
 v=position.xy*.5+.5;
 gl_Position=vec4(position.xy,0.,1.);
}`
const bright=`
varying vec2 v;
uniform sampler2D hdr;
uniform vec2 pixel;
vec3 highlight(vec2 q){
 vec3 a=min(texture2D(hdr,q).rgb,vec3(9.));
 float b=max(a.r,max(a.g,a.b));
 return a*smoothstep(.85,2.1,b);
}
void main(){
 vec2 d=pixel*1.05;
 vec3 a=highlight(v+d)+highlight(v-d)+highlight(v+vec2(d.x,-d.y))+highlight(v+vec2(-d.x,d.y));
 gl_FragColor=vec4(a*.25,1.);
}`
const diffusion=`
varying vec2 v;
uniform sampler2D src;
uniform vec2 axis;
void main(){
 vec3 a=.19648*texture2D(src,v).rgb;
 a+=.296906*(texture2D(src,v-axis*1.411765).rgb+texture2D(src,v+axis*1.411765).rgb);
 a+=.09447*(texture2D(src,v-axis*3.294118).rgb+texture2D(src,v+axis*3.294118).rgb);
 a+=.01038*(texture2D(src,v-axis*5.17647).rgb+texture2D(src,v+axis*5.17647).rgb);
 gl_FragColor=vec4(a,1.);
}`
// The shafts are integrated in the sun's depth texture. The light entering
// a clearing moves with branches, masonry and the apparent solar altitude.
// Quarter-resolution rendering keeps the integration separate from 4K detail.
const shared=`
uniform sampler2D depthMap;
uniform vec2 frustum;
uniform vec3 right,up,forward,eye,lightVector;
uniform float span,sky,elapsed,breeze,nearZ,pano,warm;
float distanceAt(float d){
 if(pano>.5)return nearZ*(span+nearZ)/(nearZ+span*(1.-d));
 return nearZ+d*span;
}
vec3 worldAt(vec2 uv,float z){
 vec2 a=(uv-.5)*frustum*mix(1.,z,pano);
 return eye+right*a.x+up*a.y-forward*z;
}
`
const shafts=shared+`
#include <packing>
uniform mat4 sunMatrix;
uniform sampler2D sunMap;
varying vec2 v;
void main(){
 float z=distanceAt(texture2D(depthMap,v).r);
 vec3 ground=worldAt(v,z);
 vec3 ray=pano>.5?normalize(eye-ground):forward;
 float ceiling=max(.0,12.-ground.y);
 float lengthM=min(22.,min(max(z-.22,0.),ceiling/max(.24,ray.y)));
 if(lengthM<.05||z>300.||sky<.22){gl_FragColor=vec4(0.);return;}
 vec3 from=(sunMatrix*vec4(ground,1.)).xyz;
 vec3 through=(sunMatrix*vec4(ray*lengthM,0.)).xyz;
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float lit=0.,weight=0.;
 for(int i=0;i<STEPS;i++){
    float q=(float(i)+jitter)/float(STEPS);
    vec3 uv=from+through*q;
    float rim=max(abs(uv.x-.5),abs(uv.y-.5));
    float strength=1.-smoothstep(.42,.5,rim);
    float h=ground.y+lengthM*ray.y*q;
    float density=(1.-smoothstep(3.,11.,h))*(1.-q*.48)*strength;
    float visible=step(uv.z-.00017,unpackRGBAToDepth(texture2D(sunMap,uv.xy)));
    lit+=density*visible;
    weight+=density;
 }
 float air=lengthM/float(STEPS);
 gl_FragColor=vec4(lit*air,weight*air,0.,1.);
}`
const finish=shared+`
uniform sampler2D hdr,glare,scattering;
uniform vec2 pixel;
varying vec2 v;
float depthAt(vec2 uv){
 return distanceAt(texture2D(depthMap,uv).r);
}
// At silhouettes prefer the neighbour on the same face. A derivative
// across a roof edge would bend the apparent normal into the street.
float gradient(vec2 stepv,float z){
 float left=z-depthAt(v-stepv),rightZ=depthAt(v+stepv)-z;
 return abs(left)<abs(rightZ)?left:rightZ;
}
vec3 surfaceNormal(float z,float scale){
 vec2 slope=vec2(gradient(vec2(pixel.x,0.),z),gradient(vec2(0.,pixel.y),z))/scale;
 return normalize(vec3(slope,1.+dot(slope,(v-.5)*frustum)*pano));
}
float shadowAt(vec2 offset,vec3 normal,float centre,float scale){
 vec2 uv=v+offset*pixel;
 if(any(lessThan(uv,pixel*.5))||any(greaterThan(uv,1.-pixel*.5)))return 0.;
 float z=depthAt(uv);
 float diff=centre-z;
 vec2 planar=offset*scale-(uv-.5)*frustum*diff*pano;
 vec3 d=vec3(planar,diff);
 float r=max(length(d),.0001);
 // Reject very shallow angles and unrelated surfaces behind a subject.
 float horizon=max(0.,(dot(d,normal)-.0012)/r-.065);
 return horizon*(1.-smoothstep(.12,.79,r));
}
float occlusion(vec3 normal,float centre,float pp){
 float r=clamp(.4/pp,1.65,62.);
 float occ=0.;
 vec2 direction=vec2(.96029,.279);
 for(int j=0;j<TAPS;++j){
  float n=(float(j)+.65)/float(TAPS);
  vec2 stepv=round(direction*(1.+r*n*n));
  occ+=shadowAt(stepv,normal,centre,pp)+shadowAt(-stepv,normal,centre,pp);
  direction=mat2(-.73737,.67549,-.67549,-.73737)*direction;
 }
 return min(.51,occ*(.87/float(TAPS)));
}
#ifdef RAY_SHADOW
// March two short, diverging rays toward the actual sun through the
// depth buffer. Ignore silhouettes outside of the frustum
// and hits which are too deep to be the local surface. The shadow map
// still carries occlusion from outside the screen.
float traceLight(float centre, vec3 cone, float jitter) {
 float pp=frustum.y*pixel.y*mix(1.,centre,pano);
 vec3 stepRay=vec3(dot(cone,right)/frustum.x,dot(cone,up)/frustum.y,-dot(cone,forward));
 float result=0.;
 for(int i=0;i<12;++i){
  float n=(float(i)+.48+jitter)/12.;
  float t=pp*1.15+.095*n+.95*n*n;
  float rayDepth=centre+t*stepRay.z;
  if(rayDepth<=nearZ)break;
  vec2 q=v+t*(stepRay.xy-(v-.5)*pano*stepRay.z)/mix(1.,rayDepth,pano);
  if(any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))break;
  float separation=rayDepth-depthAt(q);
  float lower=.006+pp*1.4+t*.024;
  float hit=smoothstep(lower,lower+.025,separation)*(1.-smoothstep(.15+t*.12,.3+t*.22,separation));
  result=max(result,hit*(1.-n*n*.82));
 }
 return result;
}
#endif
void main(){
 vec3 col=max(texture2D(hdr,v).rgb,vec3(.0));
 float d=depthAt(v);
 float cover=1.-smoothstep(50.,143.,d)*pano;
 float pp=frustum.y*pixel.y*mix(1.,d,pano);
 vec3 faceNormal=vec3(0.,0.,1.);
 float ao=0.;
 if(d<300.&&cover>.01){
   faceNormal=surfaceNormal(d,pp);
   ao=occlusion(faceNormal,d,pp)*cover;
 }
 vec3 world=worldAt(v,d);
 vec2 p=world.xz*.066-vec2(elapsed*(.035+.06*breeze),elapsed*.016);
 float shadow=smoothstep(.44,1.35,sin(p.x+.7*sin(p.y))*.81+sin(p.y*1.7+.43*cos(p.x*1.5))*.6+.22*sin(3.*p.x+2.1*p.y));
 col*=1.-shadow*vec3(.224,.175,.094)*sky*cover;
 col*=1.-vec3(1.,.96,.89)*ao;
 #ifdef RAY_SHADOW
 float front=dot(faceNormal,vec3(dot(lightVector,right),dot(lightVector,up),dot(lightVector,forward)));
 if(d<250.&&front>.01&&cover>.01){
  vec3 penumbra=right*.024+up*.012;
  float hit=.5*(traceLight(d,lightVector-penumbra,.07)+traceLight(d,lightVector+penumbra,.54));
  col*=1.-vec3(.34,.306,.25)*hit*sky*(1.-ao)*cover*smoothstep(.01,.25,front);
 }
 #endif
 vec3 glow=texture2D(glare,v).rgb;
 col+=glow*.19;
 vec2 volume=texture2D(scattering,v).rg;
 vec3 viewRay=pano>.5?normalize(world-eye):-forward;
 float align=pow(max(0.,dot(viewRay,lightVector)),3.);
 float shaft=(.0021+.0046*warm+.008*align)*sky*sky*cover;
 // Transmission in deep shade stays cool, while low sun warms the air
 // that can see the sky. Highlights fade under rain or heavy clouds.
 float scatter=(max(0.,volume.r-volume.g*.31)+.032*volume.g)*shaft;
 col+=mix(vec3(1.,.927,.762),vec3(1.,.632,.32),warm)*scatter;
 col*=mix(vec3(1.),vec3(.977,1.,1.035),1.-smoothstep(.08,.31,col.g));
 #ifndef RAY_SHADOW
 // Gentle shoulder retains the hot core of flame and polished metal.
 vec3 high=max(col-.73,vec3(0.));
 col=min(col,vec3(.73))+.29*(1.-exp(-high*3.45));
 #endif
 vec3 mid=vec3(dot(col,vec3(.2126,.7152,.0722)));
 col=mix(mid,col,1.024);
 col=col*(.955+.119*smoothstep(.025,.36,mid.r))+vec3(.0009,.0019,.0038);
 vec2 edge=v*2.-1.;
 col*=1.-.064*smoothstep(.56,1.92,dot(edge,edge));
 #ifdef RAY_SHADOW
 // Map linear HDR to display white by scaling all channels together.
 // Copper, banners and sunset reflections keep their hue until the glare peak.
 float peak=max(col.r,max(col.g,col.b));
 const float knee=.645;
 if(peak>knee){
  float mapped=1.-(1.-knee)*exp((knee-peak)/(1.-knee));
  col*=mapped/peak;
  col=mix(col,vec3(mapped),.38*smoothstep(1.05,4.,peak));
 }
 #endif
 gl_FragColor=vec4(max(col,vec3(0.)),1.);
 #include <colorspace_fragment>
 #ifdef RAY_SHADOW
 // Stable sub-code-value dither prevents banding in soft skies and water.
 float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 gl_FragColor.rgb+=(grain-.5)/255.;
 #endif
}`
export function lightPass(renderer,ultra,trace=false){
 const gl=renderer.getContext()
 if(!gl.getExtension('EXT_color_buffer_float')||!gl.getExtension('OES_texture_float_linear'))return null
 const tri=new T.BufferGeometry()
 tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const cam=new T.Camera(),quad=new T.Mesh(tri,null)
 quad.frustumCulled=false
 const res=new T.Vector2(),pixel=new T.Vector2(),frustum=new T.Vector2()
 const opts={type:T.HalfFloatType,depthBuffer:false}
 const small=new T.WebGLRenderTarget(1,1,opts),blur=small.clone(),air=small.clone()
 const world=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
 const uniforms={}
 for(let [k,value] of Object.entries({hdr:world.texture,sunMatrix:new T.Matrix4(),sunMap:null,nearZ:.1,pano:0,warm:0,scattering:air.texture,glare:small.texture,depthMap:world.depthTexture,src:null,axis:new T.Vector2(),pixel,frustum,
    lightVector:new T.Vector3(),right:new T.Vector3(),up:new T.Vector3(),forward:new T.Vector3(),eye:new T.Vector3(),span:410,sky:1,elapsed:0,breeze:0}))uniforms[k]={value}
 const mats=[bright,diffusion,finish,shafts].map(fragmentShader=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader,fragmentShader,defines:trace?{TAPS:8,RAY_SHADOW:1,STEPS:28}:{TAPS:ultra?8:5,STEPS:ultra?22:14}}))
 function pass(i,target){
   renderer.setRenderTarget(target);quad.material=mats[i];renderer.render(quad,cam)
 }
 const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 let enabled=true
 return {
  render(scene,camera,t,wind,haze,sun,warm=0){
   if(!enabled)return renderer.render(scene,camera)
   renderer.getDrawingBufferSize(res)
   const {x:w,y:h}=res
   const x=Math.ceil(w/4),y=Math.ceil(h/4)
   const resize=world.width!==w||world.height!==h
   if(resize){
    world.setSize(w,h)
    world.samples=w*h<2650000&&supported?.length?Math.min(4,supported[0]):0
    air.setSize(x,y);small.setSize(x,y);blur.setSize(x,y);pixel.set(1/w,1/h)
   }
   renderer.setRenderTarget(world)
   if(resize&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
    enabled=false;renderer.setRenderTarget(null);return renderer.render(scene,camera)
   }
   renderer.render(scene,camera)
   const lens=camera.isPerspectiveCamera
   frustum.set(2/camera.projectionMatrix.elements[0],2/camera.projectionMatrix.elements[5])
   const a=uniforms
   if(sun)a.lightVector.value.subVectors(sun.position,sun.target.position).normalize()
   a.eye.value.copy(camera.position)
   for(let [i,u] of [a.right,a.up,a.forward].entries())u.value.setFromMatrixColumn(camera.matrixWorld,i)
   a.span.value=camera.far-camera.near;a.elapsed.value=t;a.sky.value=Math.max(0,1-haze);a.breeze.value=wind
   a.nearZ.value=camera.near;a.pano.value=lens?1:0;a.warm.value=warm
   a.sunMap.value=sun.shadow.map?.texture||null
   a.sunMatrix.value.copy(sun.shadow.matrix)
   pass(3,air)
   pass(0,small)
   a.src.value=small.texture;a.axis.value.set(1.25/x,0);pass(1,blur)
   a.src.value=blur.texture;a.axis.value.set(0,1.25/y);pass(1,small)
   pass(2,null)
  },
  dispose(){
   tri.dispose();mats.forEach(m=>m.dispose());small.dispose();blur.dispose();air.dispose();world.dispose()
  }
 }
}
