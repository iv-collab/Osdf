import {vents} from './caldera.js'
import * as T from 'three'

const {PI,min,max,sin,cos,hypot,floor,ceil,sqrt}=Math
const TAU=2*PI,clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t),smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)))
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}

// Each stream and its branches share their source. The two renderers can use
// exactly the same stream beds. Coordinates and half widths are in metres.
export function lavaRoutes(radius){
 const routes=[],rand=rng(47315)
 // Advance in radial steps so a bend never shortens a stream's reach.
 // Leave room inside the hazard circle for the entire pool at its tip.
 function channel(source,end,bearing,w,heat,spread,pool=0){
  const start=hypot(source.x,source.z),length=end-pool-start
  const points=[{...source,w,heat}],n=max(3,ceil(length/.36))
  let x=source.x,z=source.z,heading=bearing
  const p=TAU*rand(),q=TAU*rand()
  for(let i=1;i<=n;i++){
   const t=i/n,s=length*t,r=start+s,a=Math.atan2(x,z)
   const bend=spread*(.59*sin(1.34*s+p)+.37*sin(2.07*s+q)+.7*(rand()-.5))
   heading=mix(heading,bearing+bend,.78)
   const dir=heading+.14*sin(a-heading)
   x+=sin(dir)*length/n;z+=cos(dir)*length/n
   const adjust=r/hypot(x,z)
   x*=adjust;z*=adjust
   let width=w*(.82+.19*sin(1.4*s+p)+.15*sin(3.1*s+q)+.35*rand())*mix(.89,2.05,smooth(4,18,r))
   if(pool>0)width=mix(width,pool,smooth(0,1.36,1.36-(length-s)))
   else width*=1-.9*smooth(.62,1,t)
   points.push({x,z,w:min(width,radius-r),heat})
  }
  routes.push(points)
  return points
 }
 const mains=[-.95,-.22,.48,1.19,1.9,2.62,3.59,4.53]
 mains.forEach((a,i)=>{
  const sign=i%2?1:-1,w=[.41,.56,.42,.36,.48,.56,.39,.47][i]
  const source={x:sin(a)*1.24,z:cos(a)*1.24}
  const trunk=channel(source,radius,a,w,.83+.17*rand(),.81,1.42+rand()*.83)
  for(let k=0;k<5;k++){
   const b=trunk[floor(trunk.length*([.08,.16,.26,.45,.68][k]+rand()*.055))]
   // Broaden the forks between the two more widely spaced western streams.
   const fan=k===3&&i>=6?2:1,side=k%2?-sign:sign
   const dir=Math.atan2(b.x,b.z)+side*fan*(.43+.46*rand())
   const end=k===0?6+rand()*2:k===1?radius*(.38+.17*rand()):radius*(.83+.17*rand())
   const pool=k<2?0:.56+rand()*.75
   const leg=channel(b,end,dir,w*[.27,.39,.62,.56,.39][k],k===0?.73:.45,.98,pool)
   if(k===2){
    const c=leg[floor(leg.length*.47)]
    channel(c,radius*(.73+.2*rand()),dir-side*.91,.15,0,1.24,.3+rand()*.42)
   }
  }
  const b={x:sin(a+.29)*1.39,z:cos(a+.29)*1.39}
  channel(b,3.1+rand()*4.6,a+.5,.09+rand()*.07,.3,1.28)
 })
 return routes
}

// Keep the advancing edge synchronized between the shader and the fallback.
export function lavaFront(radius,phase){
 return phase.active?mix(5.8,radius+1.7,smooth(0,.33,phase.progress)):phase.scar?radius+1.7:5.8
}

function dataMap(bytes,n,repeat){
 const tx=new T.DataTexture(bytes,n,n,T.RGBAFormat)
 if(repeat)tx.wrapS=tx.wrapT=T.RepeatWrapping
 tx.generateMipmaps=true
 tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.needsUpdate=true
 return tx
}

// The distance to the channel axis is baked just once. Taking the nearest
// bank at junctions keeps forks continuous at every stage of the eruption.
export function beds(radius,low){
 const routes=lavaRoutes(radius),span=2*(radius+1)
 const n=low?512:1024,scale=n/span,mid=n/2,bytes=new Uint8Array(n*n*4)
 for(let i=0;i<bytes.length;i+=4)bytes[i]=255
 for(const route of routes)for(let k=1;k<route.length;k++){
  const a=route[k-1],b=route[k],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
  const width=max(a.w,b.w),margin=max(width+.82,2.5*width)
  const left=max(0,floor(mid+(min(a.x,b.x)-margin)*scale)),right=min(n,ceil(mid+(max(a.x,b.x)+margin)*scale))
  const top=max(0,floor(mid+(min(a.z,b.z)-margin)*scale)),bottom=min(n,ceil(mid+(max(a.z,b.z)+margin)*scale))
  for(let j=top;j<bottom;j++){
   const z=(j+.5-mid)/scale-a.z
   for(let i=left;i<right;i++){
    const x=(i+.5-mid)/scale-a.x,t=clamp((x*dx+z*dz)/l)
    const w=mix(a.w,b.w,t),d=sqrt((x-dx*t)**2+(z-dz*t)**2)
    const v=(j*n+i)*4,u=d/(w+.012)
    if(u*100<bytes[v]){
     bytes[v]=100*u;bytes[v+1]=255*a.heat;bytes[v+2]=150*min(1.7,w)
    }
    const hot=clamp(1-d/(w+.82))
    bytes[v+3]=max(bytes[v+3],255*hot)
   }
  }
 }
 return {
  radius,span,texture:dataMap(bytes,n,false),
  distance(x,z){return bytes[(floor(z*scale+mid)*n+floor(x*scale+mid))*4]/100}
 }
}

// Periodic fBm, two components of a bump map, and cooled rafts of crust.
// Uploading a small shared texture keeps mobile fragment shaders inexpensive.
export function basalt(){
 const n=256,rand=rng(27188),f=new Float32Array(n*n)
 const data=new Uint8Array(n*n*4)
 for(let m=4;m<=n;m*=2){
  const noise=Float32Array.from({length:m*m},()=>rand()-.5),amp=.68*(4/m)**.71
  for(let j=0;j<n;j++){
   const v=j*m/n,b=floor(v),g=ease(v-b),r=b*m,r2=(b+1)%m*m
   for(let i=0;i<n;i++){
    const u=i*m/n,a=floor(u),a2=(a+1)%m,h=ease(u-a)
    f[j*n+i]+=amp*mix(mix(noise[r+a],noise[r+a2],h),mix(noise[r2+a],noise[r2+a2],h),g)
   }
  }
 }
 const m=13,sites=Float32Array.from({length:m*m*2},()=>rand()*.92+.04)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const idx=j*n+i,offset=idx*4
  const u=i*m/n,v=j*m/n
  let edge=4,near=4
  for(let y=floor(v)-1;y<=floor(v)+1;y++)for(let x=floor(u)-1;x<=floor(u)+1;x++){
   const k=((y+m)%m*m+(x+m)%m)*2,d=(x+sites[k]-u)**2+(y+sites[k+1]-v)**2
   if(d<near){edge=near;near=d}else if(d<edge)edge=d
  }
  data[offset]=255*clamp(.5+f[idx])
  data[offset+1]=255*clamp(.5+4*(f[j*n+(i+1)%n]-f[j*n+(i+n-1)%n]))
  data[offset+2]=255*clamp(.5+4*(f[((j+1)%n)*n+i]-f[((j+n-1)%n)*n+i]))
  data[offset+3]=255*clamp(1.27*(sqrt(edge)-sqrt(near)))
 }
 return dataMap(data,n,true)
}

export const summit=7.55,base=8
export function cone(field,low){
 const rand=rng(1234),N=low?100:156,rows=low?33:51
 const positions=[],indices=[],tones=[]
 function vertex(x,y,z,value,stone=0){
  positions.push(x,y,z);tones.push(value,stone)
  return positions.length/3-1
 }
 function height(r,a,d){
  const u=a+.027*sin(r*2.7+a*4)+.04*sin(8*a-r*.83)+.013*sin(a*22+r*2)
  const rim=1.87+.09*sin(5*a)+.06*cos(8*a+.1)+.035*sin(14*a)
  const flank=clamp((r-rim)/(base-rim))
  const flow=smooth(.45,1.34,d)
  const folds=.58*sin(9*u+.34*r)+.45*sin(5*u+.72*r)+.21*sin(17*u-r*.19)
  const ridges=.72*(1-Math.abs(sin(14*u+.7*sin(4*u-.5*r))))**1.5
  const lip=(.87+.28*cos(a*7)+.15*sin(20*u)+.21*sin(a*3+2))*(.2+.8*flow)*smooth(rim-.49,rim,r)*(1-smooth(rim,rim+1.25,r))
  const rise=(folds+ridges)*sin(PI*flank)**.76*(.55+.45*flow)
  return .045+(summit-.045)*(1-flank)**1.39+rise+lip
 }
 vertex(0,summit,0,.8)
 for(let row=1;row<=rows;row++){
  const t=(row-1)/(rows-1)
  for(let i=0;i<N;i++){
   const a=TAU*(i+.33*(row%2)+.55*(rand()-.5))/N
   const r=1.16+t*(base-1.16)+(row===rows?0:.58*(rand()-.5)*(base-1.16)/(rows-1))
   const x=r*sin(a),z=r*cos(a),d=field.distance(x,z)
   const mask=smooth(.5,1.24,d)*smooth(1.46,1.87,r)*(1-smooth(5.9,8,r))
   const h=height(r,a,d),y=h+(.17*mask+.027)*(rand()-.5)
   const tone=(.65+.65*rand())*mix(.71,1,smooth(.05,1.65,h))*mix(.65,1,smooth(.58,2,d))
   vertex(x,y,z,tone)
   const c=1+(row-1)*N+i,b=1+(row-1)*N+(i+1)%N
   if(row===1)indices.push(0,c,b)
   else if(rand()<.5)indices.push(c-N,c,b-N,c,b,b-N)
   else indices.push(c-N,c,b,c-N,b,b-N)
  }
 }
 // Battered columns, split caps and loose scoria are merged into the cone.
 // Their richer silhouette survives close, low-angle camera views.
 function crag(r,a,w,h,lean,small=false){
  const x=r*sin(a),z=r*cos(a),d=field.distance(x,z)
  if(d<1.46&&!small)return
  const y=r<base?height(r,a,d):.018
  const seg=small?5:6,skew=(rand()-.5)*.64,angle=rand()*TAU
  const color=.74+rand()*.63,tilt=rand()*2-1,depth=w*(.73+.83*rand())
  const first=positions.length/3
  const facing=a+.18*rand()
  for(let j=0;j<(small?2:3);j++){
   const dy=j===0?-h*.51:j===1&&!small?h*.62:h
   const width=w*(j===0?1:j===1&&!small?.92:small?.63:.6)
   for(let i=0;i<seg;i++){
    const u=TAU*i/seg+angle,rough=.75+rand()*.53
    const l=width*sin(u)*rough+dy*skew
    const v=width*cos(u)*rough*depth/w+dy*lean
    const vtx=vertex(x+l*cos(facing)+v*sin(facing),y+dy+w*(.4*tilt*cos(u)+.32*(rand()-.5)),z+v*cos(facing)-l*sin(facing),color*(.57+j*.24+rand()*.22),1)
    if(j){
     const b=vtx-i+(i+1)%seg
     indices.push(vtx-seg,b-seg,b,vtx-seg,b,vtx)
    }
   }
  }
  const cap=first+seg*(small?1:2)
  for(let i=1;i<seg-1;i++)indices.push(cap,cap+i,cap+i+1)
 }
 for(let i=0;i<(low?55:96);i++){
  const a=TAU*rand(),r=1.88+rand()*5.28,w=.19+.33*rand()
  crag(r,a,w,(1.05+rand()*1.61)*w,.12+rand()*.58)
  crag(r+w*.76,a+w/r,w*.6,w*1.41,.2+rand()*.16)
 }
 for(let i=0;i<(low?150:330);i++){
  const a=TAU*rand(),r=5.52+rand()*3.43
  const w=(.05+.47*rand()**2)*(1-.81*smooth(7.5,9,r))
  crag(r,a,w,w*(.48+rand()*.74),.3*rand(),true)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('tone',new T.Float32BufferAttribute(tones,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

const rockUniforms=`
uniform sampler2D uBed,uNoise;
uniform float uTime,uHeat,uPulse,uFront,uFlow,uScar,uRadius;
varying vec3 vLocal;
varying vec2 vTone;
`
const crust=`
 vec2 p=vLocal.xz;
 float r=length(p);
 vec4 bed=texture2D(uBed,p/(2.*(uRadius+1.))+.5);
 float ledge=vTone.y;
 // Rock striations and the dark ash that spreads with the advancing front.
 vec2 stone=(p+vec2(.31,-.27)*vLocal.y)*.29;
 vec4 grain=texture2D(uNoise,stone);
 vec4 chips=texture2D(uNoise,stone*3.71+grain.r*.1);
 float rough=.64*grain.r+.36*chips.r-.5;
 float ash=1.-smoothstep(7.5,9.8,r+rough*2.7);
 float wave=1.-smoothstep(uFront-.66,uFront+.44,r+1.6*rough);
 float limit=1.-smoothstep(uRadius-.34,uRadius,r);
 float spread=wave*uFlow*limit;
 float trail=max(spread,uScar)*(1.-smoothstep(uRadius-1.1,uRadius+.35,r+rough));
 #ifdef APRON
  float soot=mix(.24,.98,smoothstep(.035,.31,bed.a+rough*.42))*trail;
  diffuseColor.a=max(ash,soot);
  if(diffuseColor.a<.004)discard;
 #endif
 float cleft=1.-smoothstep(.0,.07,grain.a);
 float strata=.79+.84*rough+.11*chips.r+.08*grain.a-.23*cleft;
 vec3 basalt=mix(vec3(.009,.009,.014),vec3(.067,.068,.071),grain.r);
 basalt*=vTone.x*strata*mix(.81,1.,smoothstep(.0,.51,grain.a));
 // Two overlapping advection intervals let hot inclusions and plates travel
 // downhill indefinitely without stretching the summital lava lake.
 vec2 downstream=p/max(r,1.3);
 vec2 velocity=downstream*.342+grain.gb*.026;
 float t0=fract(.47*uTime),t1=fract(t0+.5);
 vec2 water=p*.31+vec2(grain.r,rough)*.07;
 vec4 molten=mix(texture2D(uNoise,water-velocity*t0),texture2D(uNoise,water-velocity*t1),abs(2.*t0-1.));
 float lake=1.-smoothstep(1.34,1.68,r+rough*.34);
 float edge=bed.r*2.55+rough*mix(.71,1.73,smoothstep(5.,15.,r))+(chips.a-.34)*.17;
 float summitFlow=clamp(bed.g*.84-.23+uHeat*.44,0.,1.)*(1.-smoothstep(5.2,7.88,r+rough*2.));
 float width=max(summitFlow,spread*(.88+.12*uHeat));
 float flow=(1.-smoothstep(width-.09,width+.076,edge))*smoothstep(.027,.14,width);
 float lava=max(lake,flow)*(1.-ledge);
 float core=max(lake,1.-smoothstep(.0,max(.08,width),edge));
 float lit=max(lake,bed.a*bed.a)*max(summitFlow,spread);
 float crusts=smoothstep(.39,.69,molten.a+rough*.63+(molten.r-.47)*.38);
 float current=.30+core*.37+.095*uHeat+(molten.r-.5)*.67+rough*.19+.15*lake;
 current+=.079*sin(3.21*r-4.45*uTime+molten.r*8.3);
 current-=crusts*.21;
 current=mix(current,.085,.72*(1.-uFlow)*uScar*smoothstep(7.8,9.,r));
 vec3 melt=mix(vec3(.31,.002,.001),vec3(.98,.023,.0004),smoothstep(-.02,.29,current));
 melt=mix(melt,vec3(1.,.34,.009),smoothstep(.31,.66,current));
 melt=mix(melt,vec3(1.,.87,.14),smoothstep(.64,.94,current));
 melt=mix(melt,vec3(1.,.995,.7),smoothstep(.92,1.21,current));
 diffuseColor.rgb=basalt*(1.-lava);
 totalEmissiveRadiance+=melt*lava*uPulse;
 float reflection=1.-smoothstep(1.5,2.77,r);
 float halo=(1.-smoothstep(width,width+.59,edge))*smoothstep(.03,.31,width);
 totalEmissiveRadiance+=vec3(.98,.038,.002)*(.31*lit+.24*reflection+.23*halo)*(.52+.79*uHeat)*uPulse*(1.-lava);
 #ifdef APRON
  diffuseColor.a=max(diffuseColor.a,lava);
 #endif
`
function strata(uniforms,apron){
 const m=new T.MeshLambertMaterial({transparent:apron,depthWrite:!apron})
 if(apron)m.defines={APRON:1}
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='attribute vec2 tone; varying vec2 vTone; varying vec3 vLocal;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vLocal=position;vTone=tone;')
  shader.fragmentShader=rockUniforms+shader.fragmentShader
   .replace('#include <map_fragment>',crust)
   .replace('#include <normal_fragment_maps>',`
    vec3 face=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
    vec2 bump=grain.gb+chips.gb*.62-.81;
    vec3 ridge=mat3(viewMatrix)*vec3(bump.x,0.,bump.y);
    normal=normalize(mix(normal,face,.63)+ridge*(.28+cleft*.17));`)
 }
 return m
}

const airborne=`
uniform float uTime,uHeat,uPulse,uWind;
attribute vec4 seed;
varying vec4 vCloud;
varying vec2 vPoint;
`
const smokeVertex=airborne+`
void main(){
 float clock=uTime*.183;
 float age=seed.x+fract(clock*seed.y)/seed.y;
 float phase=floor(clock*seed.y)-seed.x*seed.y;
 float q=fract(phase*.618034);
 float a=6.2832*q+age*2.7;
 float lift=age*(9.4+uHeat*4.4);
 float size=(1.03+3.45*age)*(.84+.28*q)*(.96+.46*uHeat);
 float drift=(.55+uWind*.43)*lift*age;
 vec3 p=vec3(drift,7.53+lift,-age*1.7);
 p.xz+=vec2(sin(a),cos(a))*(.34+.87*age);
 p.xz+=vec2(.51*sin(8.*age-1.6*uTime),.27*cos(7.*age-1.35*uTime))*age;
 float opacity=smoothstep(.03,.24,age)*(1.-smoothstep(.42,.99,age));
 vCloud=vec4(q,age,opacity*(.56+.31*uHeat),uTime*.019+phase*.234);
 vPoint=position.xy;
 vec4 v=modelViewMatrix*vec4(p,1.);
 v.xy+=position.xy*size;
 gl_Position=projectionMatrix*v;
}`
const smokeFragment=`
varying vec4 vCloud;
varying vec2 vPoint;
uniform sampler2D uNoise;
uniform float uHeat,uPulse;
void main(){
 float r=dot(vPoint,vPoint);
 if(r>1.||vCloud.z<.004)discard;
 vec2 uv=vPoint*.32+vec2(vCloud.x,vCloud.w);
 vec4 swirl=texture2D(uNoise,uv);
 vec4 eddy=texture2D(uNoise,uv*2.16+swirl.r*.31);
 float age=vCloud.y;
 float f=.62*swirl.r+.38*eddy.r;
 float edge=r+.84*(f-.5);
 float alpha=(1.-smoothstep(.19,.89,edge))*vCloud.z;
 float facing=dot(vPoint,vec2(-.37,.64))+.35+f-.5;
 float rim=clamp(smoothstep(.04,.82,edge)*facing+f*.42,0.,1.);
 vec3 ash=mix(vec3(.073,.064,.071),vec3(.445,.426,.392),rim);
 float reflected=(1.-smoothstep(.12,.48,age))*(1.-smoothstep(-.47,.72,vPoint.y));
 ash+=vec3(.89,.224,.036)*reflected*(.45+.49*uHeat)*uPulse;
 gl_FragColor=vec4(ash,alpha);
}`
const sparkVertex=airborne+`
void main(){
 float q=seed.x,a=seed.y;
 float age=fract(uTime*(.49+.32*seed.w)+seed.z);
 float velocity=.25+uHeat*.75;
 float high=(1.61+5.56*q*q+3.3*smoothstep(.91,1.,q))*velocity;
 float radius=.28+age*(2.03+7.82*seed.w*seed.w)*velocity;
 vec2 dir=vec2(sin(a),cos(a));
 vec3 p=vec3(dir.x*radius,7.55+high*4.*age*(1.-age)-7.2*age*age*seed.w,dir.y*radius);
 float width=(.029+.056*seed.w*seed.w)*(.55+.84*uHeat);
 float alpha=smoothstep(.00,.09,age)*(1.-smoothstep(.69,.995,age));
 vec4 v=modelViewMatrix*vec4(p,1.);
 vec2 axis=normalize((mat3(modelViewMatrix)*vec3(dir.x*5.,high*4.*(1.-2.*age)-14.4*age*seed.w,dir.y*5.)).xy+.0001);
 v.xy+=width*2.4*(axis*position.y*(1.27+q*.69)+vec2(axis.y,-axis.x)*position.x);
 vCloud=vec4(q,age,alpha,1.);
 if(seed.x<0.){
  v=modelViewMatrix*vec4(.0,7.85,.0,1.);
  v.xy+=position.xy*vec2(4.43,3.8)*(.74+.31*uHeat);
  vCloud=vec4(-1.,0.,(.28+.39*uHeat)*uPulse,1.);
 }
 vPoint=position.xy;
 gl_Position=projectionMatrix*v;
}`
const sparkFragment=`
varying vec4 vCloud;
varying vec2 vPoint;
void main(){
 float falloff=max(.0,1.-length(vPoint));
 float inner=smoothstep(.56,.82,falloff);
 vec3 light=mix(vec3(1.,.165,.009),vec3(1.,.935,.32),inner*(1.-.76*vCloud.y));
 float alpha=(falloff*falloff+inner)*vCloud.z;
 if(vCloud.x<0.){
  alpha=falloff*falloff*falloff*vCloud.z;
  light=vec3(1.,.24,.018);
 }
 gl_FragColor=vec4(light,alpha);
}`

function particles(uniforms,n,smoke){
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 const seed=[],rand=rng(3321)
 for(let i=0;i<n;i++){
  if(smoke)seed.push(i/n,n,rand(),rand())
  else seed.push(i===0?-1:rand(),i*2.399963,rand(),rand())
 }
 g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),4))
 g.instanceCount=n;g.boundingSphere=new T.Sphere(new T.Vector3(2,13,0),17)
 const mat=new T.ShaderMaterial({
  uniforms,vertexShader:smoke?smokeVertex:sparkVertex,
  fragmentShader:smoke?smokeFragment:sparkFragment,
  transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending
 })
 const mesh=new T.Mesh(g,mat)
 mesh.renderOrder=smoke?1:2
 return mesh
}

export function volcanoField(scene,s,low){
 const vent=s.map.volcano
 if(!vent)return {tick(){},dispose(){}}
 const field=beds(vent.r,low),noise=basalt()
 const uniforms={
  uTime:{value:0},uHeat:{value:0},uFront:{value:6},uFlow:{value:0},
  uScar:{value:0},uPulse:{value:1},uWind:{value:0},
  uRadius:{value:vent.r},uBed:{value:field.texture},uNoise:{value:noise}
 }
 const rock=new T.Mesh(cone(field,low),strata(uniforms,false))
 rock.castShadow=rock.receiveShadow=true
 const segments=low?48:80,rows=ceil((field.span/2-7.72)/4.5)
 const skirt=new T.RingGeometry(7.72,field.span/2,segments,rows)
 skirt.rotateX(-PI/2);skirt.translate(0,.035,0)
 const tones=new Float32Array(skirt.attributes.position.count*2)
 for(let i=0;i<tones.length;i+=2)tones[i]=.79
 skirt.setAttribute('tone',new T.BufferAttribute(tones,2))
 const ash=new T.Mesh(skirt,strata(uniforms,true))
 ash.receiveShadow=true;ash.renderOrder=-2
 const smoke=particles(uniforms,low?12:19,true)
 const sparks=particles(uniforms,low?82:158,false)
 // A single eruption cycle drives all peaks. Share the geometry and
 // channel textures, and cull each cone independently as the camera moves.
 const groups=vents(s.map).map((v,index)=>{
  const group=new T.Group()
  group.position.set(v.x,s.map.land(v.x,v.z),v.z)
  group.add(...[rock,ash,smoke,sparks].map(mesh=>index?mesh.clone():mesh))
  scene.add(group)
  return group
 })
 function tick(t,f,half,phase){
  const aspect=(globalThis.innerHeight||1)/(globalThis.innerWidth||1)
  const reach=half*max(1,aspect/max(.23,sin(f.tilt||.6)))
  let any=false
  for(const group of groups){
   group.visible=hypot(f.x-group.position.x,f.z-group.position.z)<reach*1.5+vent.r+28
   if(group.visible)any=true
  }
  if(!any)return
  const {active,progress,heat,scar}=phase
  uniforms.uTime.value=t
  uniforms.uHeat.value=heat
  uniforms.uPulse.value=.98+.069*sin(t*4.21)+.046*sin(t*11.91)
  uniforms.uWind.value=s.w?.wind||0
  uniforms.uScar.value=active?smooth(.82,.93,progress):scar
  uniforms.uFlow.value=active?1-.53*smooth(.87,1,progress):.47*smooth(.939,1,scar)
  uniforms.uFront.value=lavaFront(vent.r,phase)
  // Only shade the inner annulus while the outer meadow is untouched.
  skirt.setDrawRange(0,segments*6*(active||scar?rows:1))
  sparks.geometry.instanceCount=floor((low?82:158)*(.13+.87*heat))
 }
 function dispose(){
  for(const group of groups)scene.remove(group)
  for(const mesh of [rock,ash,smoke,sparks]){mesh.geometry.dispose();mesh.material.dispose()}
  field.texture.dispose();noise.dispose()
 }
 return {tick,dispose}
}
