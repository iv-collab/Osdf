import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {B,items,main} from './world.js'
import {isFort,deckHeight,isGate} from './walls.js'
import {buildingScale} from './scale.js'

const {sin,cos,min,max,PI}=Math, TAU=2*PI
const sat=x=>min(1,max(0,x))
const furnaces=new Set([B[9],B[15],B[24],B[29],B[31]])
// Tileable turbulent density, shared by rising smoke, fire edges and sparks.
function turbulence(){
 const N=256,values=new Float32Array(N*N)
 let seed=3491
 for(let n=4;n<=N;n*=2){
  const grid=Float32Array.from({length:n*n},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5)
  const point=(x,y)=>grid[(x%n)+(y%n)*n]
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x*n/N,v=y*n/N,a=Math.floor(u),b=Math.floor(v)
   const f=(u-a)**2*(3-2*(u-a)),g=(v-b)**2*(3-2*(v-b))
   values[y*N+x]+=((point(a,b)*(1-f)+point(a+1,b)*f)*(1-g)+(point(a,b+1)*(1-f)+point(a+1,b+1)*f)*g)*Math.pow(4/n,.77)
  }
 }
 const tex=new T.DataTexture(Uint8Array.from(values,v=>255*sat(.5+.73*v)),N,N,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

function ironwork(){
 const parts=[]
 function piece(g,x,y,z,color,angle=0){
  if(g.index){const base=g;g=g.toNonIndexed();base.dispose()}
  g.rotateZ(angle);g.translate(x,y,z)
  const c=new T.Color(color),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)c.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  parts.push(g)
 }
 const bronze=0xbd7935,iron=0x3c3030
 const ring=(y,h,a,b,c)=>piece(new T.CylinderGeometry(a,b,h,10),0,y,0,c)
 piece(new T.BoxGeometry(.16,.44,.085),0,-.479,-.377,iron)
 piece(new T.BoxGeometry(.096,.092,.424),0,-.298,-.173,iron)
 const brace=new T.BoxGeometry(.069,.474,.074);brace.rotateX(.784)
 piece(brace,0,-.486,-.164,bronze)
 ring(-.227,.25,.082,.054,iron);ring(-.31,.048,.095,.095,bronze)
 ring(-.116,.196,.183,.09,iron);ring(-.033,.044,.204,.204,bronze)
 ring(-.002,.028,.169,.175,0xff6023)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  piece(new T.CylinderGeometry(.017,.013,.222,4),sin(a)*.188,-.037,cos(a)*.188,iron)
 }
 const full=mergeGeometries(parts)
 for(const g of parts)g.dispose()
 return full
}

// Each source shares one origin and fuel record across three instanced batches.
// The luminous surface is a bouquet of twisting, tapered 3D lobes. Only airborne
// ash, smoke and the optical glow face the camera, including the mirrored camera.
function batchGeometry(stream,kind,low){
 const g=new T.InstancedBufferGeometry(),pos=[],param=[],idx=[]
 if(kind==='flame'){
  const N=low?5:8,H=low?6:10
  for(let k=0;k<(low?5:8);k++){
   const offset=pos.length/3,phase=k*2.39996
   for(let j=0;j<=H;j++)for(let n=0;n<N;n++){
    const a=TAU*n/N
    pos.push(sin(a),j/H,cos(a))
    param.push(k,phase,k===0?1:.45+.37*(.5+.5*cos(k*8.13)))
    if(j<H){
     const x=offset+j*N+n,y=offset+j*N+(n+1)%N
     idx.push(x,y,y+N,x,y+N,x+N)
    }
   }
  }
 }else{
  const count=kind==='smoke'?(low?7:13):(low?9:19)
  for(let i=0;i<count;i++){
   const n=pos.length/3
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.push(x,y,0);param.push(i,i/count,(i*.618034)%1)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3)
  }
 }
 g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('info',new T.Float32BufferAttribute(param,3))
 for(const [k,a] of Object.entries(stream))g.setAttribute(k,a)
 g.instanceCount=0
 return g
}
const shared=`
 attribute vec4 origin,fuel;
 attribute vec3 info;
 uniform vec3 weather;
 varying vec4 tone;
 varying vec3 local;
 varying float phase,blaze;
 void main(){
  float time=weather.x,wind=weather.y,rain=weather.z,seed=fuel.x;
  float t=time*(1.+.21*wind),power=fuel.y;
  float beat=.95+.077*sin(t*9.1+seed)+.057*sin(t*17.27-2.2*seed)+.049*sin(t*7.3+seed*3.);
  float size=origin.w*(.76+.24*power);
  vec3 center=origin.xyz;
  vec3 drift=vec3(.18+.64*wind,0.,.08+.07*cos(.87*t+seed));
  phase=seed;
  blaze=step(20.5,fuel.w);
`
const flameVertex=shared+`
  float k=info.x,level=position.y,angle=info.y+seed+.24*sin(t*2.1+k);
  vec2 root=vec2(sin(angle),cos(angle));
  float mainLobe=1.-step(.5,k);
  float life=fract(t*(1.02+.18*cos(k))+k*.256+seed);
  float flare=.71+.29*sin(life*3.14159);
  float height=level*info.z*mix(flare,1.,mainLobe)*beat*(1.14-.24*rain);
  height*=1.+blaze*(.11+.19*sin(7.*level-5.3*t+k)+.14*sin(7.5*t+angle)*level);
  float r=mix(.162,.272,mainLobe)*pow(max(.00001,1.-level),.74);
  r*=.72+.43*sin(level*4.2)+.113*sin(12.*level-t*13.+k);
  vec2 corner=root*(1.-mainLobe)*(.168+.11*level);
  corner+=position.xz*r*(1.+.17*sin(angle+4.3*position.x+level*5.));
  corner*=.57+.43*smoothstep(.0,.32,level);
  corner+=vec2(.107*sin(level*8.-t*9.+angle),.085*cos(level*7.6-t*11.4+angle))*level;
  corner+=blaze*vec2(.11*sin(13.*level-7.5*t+k),.08*cos(9.*level-7.*t-angle))*level;
  center+=size*(vec3(corner.x,height-.04,corner.y)+drift*height*height*.61);
  vec3 v=normalize(mat3(viewMatrix)*vec3(position.x,.24+.4*level,position.z));
  local=vec3(corner.x+.65*corner.y,level,k);
  tone=vec4(clamp(v.z,.0,1.),power,mainLobe,rain);
  gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
  if(fuel.w>22.5)gl_Position=vec4(3.,3.,3.,1.);
 }`
const flameFragment=`
 uniform sampler2D rough;
 uniform vec3 weather;
 varying vec4 tone;
 varying vec3 local;
 varying float phase,blaze;
 void main(){
  vec2 p=local.xy*vec2(.48,.38)+vec2(phase+local.z*.17,-weather.x*.54);
  float curl=texture2D(rough,p).r-.5;
  float eddy=0.;
  if(blaze>.5){
   vec2 wave=p*vec2(2.1,1.66)+vec2(curl*.39,-.06*weather.x);
   eddy=texture2D(rough,wave).r-.5;
   curl+=.59*eddy+.28*(texture2D(rough,wave*2.7+eddy*.13).r-.5);
  }
  float y=clamp(local.y+(.28+.62*blaze)*curl,0.,1.);
  float heat=clamp(1.12-y+.16*tone.x-.12*(1.-tone.z)-.11*tone.w,0.,1.);
  vec3 light=mix(vec3(.81,.021,.001),vec3(1.,.165,.002),smoothstep(.04,.44,heat));
  light=mix(light,vec3(1.,.73,.049),smoothstep(.48,.91,heat));
  light=mix(light,vec3(1.,.98,.59),smoothstep(.89,1.,heat));
  float alpha=(1.-smoothstep(.53,1.04,y))*(.64+.35*tone.x)*tone.y;
  if(blaze>.5){
   alpha*=1.-smoothstep(.53,.96,y+eddy*.49);
   light=mix(light,vec3(1.,.32,.006),smoothstep(.24,.76,y)*.42);
  }
  gl_FragColor=vec4(light,alpha);
  #include <colorspace_fragment>
 }`
const smokeVertex='varying float steam;\n'+shared+`
  float k=info.x,q=info.z;
  steam=step(23.5,fuel.w);
  float life=fract(time*(.304+.068*q-.092*blaze+.29*steam)+info.y+.43*seed);
  float climb=life*(2.18+1.02*q+1.2*blaze),swell=(.37+life*.84)*(1.+.11*sin(seed+k+time));
  swell*=1.+.34*blaze+.16*steam;
  climb*=1.-.44*steam;
  vec3 d=vec3(.28*sin(17.*q+t*1.35),0.,.24*cos(t*.87+seed+k));
  center+=size*(vec3(0.,.49+climb,0.)+drift*(.29+climb)*(.36+.77*life)+d*(.44+life));
  center+=blaze*size*life*vec3(.23*sin(k+time*.84),.23*cos(k+seed),.13*cos(k-time*.43));
  vec4 v=viewMatrix*vec4(center,1.);
  v.xy+=position.xy*size*swell;
  float spin=q*19.+.5*time*(q-.5);
  local=vec3(mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*position.xy,life);
  float alpha=power*fuel.z*smoothstep(0.,.16,life)*pow(1.-life,1.45);
  if(blaze>.5)alpha=power*fuel.z*smoothstep(0.,.19,life)*(1.-smoothstep(.39,1.,life))*.96;
  tone=vec4(q,alpha,rain,time*.027+k*.266);
  gl_Position=projectionMatrix*v;
 }`
const smokeFragment=`
 uniform sampler2D rough;
 varying float steam;
 varying vec3 local;
 varying vec4 tone;
 varying float phase,blaze;
 void main(){
  float r=dot(local.xy,local.xy);
  if(r>1.||tone.y<.002) discard;
  float cloud=texture2D(rough,local.xy*.32+vec2(phase,tone.w)).r;
  if(blaze>.5){
   vec2 sw=local.xy*.69+vec2(phase,tone.w*2.)+.26*cloud;
   cloud=.63*cloud+.37*texture2D(rough,sw).r;
  }
  float billow=1.-smoothstep(.03,.81,r+.41*(cloud-.5));
  if(blaze>.5)billow=1.-smoothstep(.06,.68,r+.74*(cloud-.5));
  vec3 ash=mix(vec3(.013,.012,.014),vec3(.23,.222,.21),clamp(.17*tone.x+.49*cloud+.35*local.z,0.,1.));
  if(blaze>.5)ash*=.28+.57*local.z+.53*max(.0,cloud-.37);
  ash=mix(ash,vec3(.61,.579,.531),tone.z*.36);
  ash+=vec3(.42,.091,.012)*(1.-smoothstep(.05,.35,local.z));
  ash=mix(ash,vec3(.72,.79,.83)*(.83+.24*cloud),steam);
  billow*=1.-steam*.54;
  gl_FragColor=vec4(ash,billow*tone.y*(.61+.56*cloud));
  #include <colorspace_fragment>
 }`
const glowVertex=shared+`
  float id=info.x,q=info.z;
  local=vec3(position.xy,id);
  float brightness=beat*power*(1.-.33*rain);
  vec4 v;
  if(id<.5){
   center+=size*(vec3(0.,.27,0.)+drift*.096);
   v=viewMatrix*vec4(center,1.);
   v.xy+=position.xy*size*1.24;
   tone=vec4(1.,.156,.009,(.52+.19*blaze)*brightness);
  }else if(id<1.5){
   vec3 facing=vec3(sin(fuel.w),0.,cos(fuel.w));
   vec3 right=vec3(facing.z,0.,-facing.x);
   if(fuel.w<15.) center+=size*(position.x*right*.93+vec3(0.,position.y*.91-.09,0.)-facing*.329);
   else center+=size*vec3(position.x*(1.32+.81*blaze),.031,position.y*(1.32+.81*blaze));
   v=viewMatrix*vec4(center,1.);
   tone=vec4(1.,.235,.015,brightness*(.49+.36*blaze));
  }else if(blaze>.5&&id<2.5){
   center+=size*vec3(.03,.51,0.);
   v=viewMatrix*vec4(center,1.);
   v.xy+=position.xy*size*vec2(.6,.65);
   local.z=-1.;
   vec3 axis=mat3(viewMatrix)*drift;
   tone=vec4(axis.xy,.0,brightness);
  }else{
   float life=fract(time*(.68+.54*q-.27*blaze)+seed*.165+id*.718);
   float lift=life*(1.18+1.08*q);
   vec3 d=vec3(sin(q*41.+t*2.6),0.,cos(15.*q+t*3.));
   center+=size*(vec3(0.,lift+.18,0.)+drift*lift*(.41+.34*life)+d*(.13+.34*life));
   center+=blaze*size*(d*(.08+.31*life)+vec3(0.,lift*.72-2.1*pow(life,3.),0.)+drift*life*(1.+.52*life));
   v=viewMatrix*vec4(center,1.);
   float scale=(.68+.54*q)*max(.48,size);
   vec3 tangent=drift*(1.+blaze*life*1.65)+vec3(0.,1.+blaze*(1.-5.35*life*life),0.);
   vec2 axis=normalize((viewMatrix*vec4(tangent,0.)).xy+vec2(.0001));
   v.xy+=scale*(axis*position.y*(.059+.08*blaze*(1.-life))+vec2(-axis.y,axis.x)*position.x*.022)*(1.-.33*blaze);
   tone=vec4(1.,.68-.61*life,.028,brightness*(1.-life*life)*smoothstep(.0,.13,life)*1.62*(1.-.6*rain));
   if(blaze>.5)tone.a*=max(.05,1.-.72*life+.24*position.y);
  }
  gl_Position=projectionMatrix*v;
  if(fuel.w>22.5)gl_Position=vec4(3.,3.,3.,1.);
 }`
const glowFragment=`
 uniform sampler2D rough;
 uniform vec3 weather;
 varying vec4 tone;
 varying vec3 local;
 varying float phase;
 void main(){
  if(local.z<-.5){
   float h=local.y*.5+.5;
   vec2 band=local.xy-h*h*tone.xy;
   vec2 uv=band*vec2(.34,.18)+vec2(phase,-.39*weather.x);
   float twist=texture2D(rough,uv).r-.5;
   float tongues=texture2D(rough,uv*vec2(2.7,1.6)+vec2(.14*twist,-.04*weather.x)).r;
   float flame=max(0.,1.-abs(band.x)*1.13-h*1.12+.6*twist+.88*(tongues-.5));
   flame*=smoothstep(.0,.2,h)*(1.-smoothstep(.81,1.,h))*(1.-smoothstep(.73,1.,abs(local.x)));
   gl_FragColor=vec4(mix(vec3(.96,.038,.001),vec3(1.,.76,.045),smoothstep(.25,.87,flame)),flame*tone.a*.85);
  }else{
  float r=max(0.,1.-length(local.xy));
  float weight=local.z<1.5?r*r*r:sqrt(r);
  gl_FragColor=vec4(tone.rgb,weight*tone.a);
  }
  #include <colorspace_fragment>
 }`

export function bridgeLights(map){
 const a=[]
 for(const z of map?.bridges||[]){
  let lo=Infinity,hi=-Infinity
  for(let n=-12;n<=12;n++){
   const k=z+n*.25
   lo=min(lo,map.river(k)-map.half(k));hi=max(hi,map.river(k)+map.half(k))
  }
  const length=hi-lo+2.8,bays=max(3,Math.round(length/4.7)),span=length/bays
  for(const sign of [-1,1])a.push([(lo+hi)*.5+sign*span*(bays%2?.5:1),z+3.33])
 }
 return a
}

export function fireField(scene,s,low=false){
 const limit=low?160:384,slots=low?96:192
 const source=new T.Group();source.name='Fire and smoke';scene.add(source)
 const scratch=new T.Object3D(),cache=new WeakMap(),torches=bridgeLights(s.map)
 const stream={}
 for(const key of ['origin','fuel'])stream[key]=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 const uniforms={weather:{value:new T.Vector3()},rough:{value:turbulence()}}
 // Keep a fixed light count so ignition never triggers a shader recompile.
 // Distant fires use the additive spill on the ground and facades instead.
 const lights=low?[]:Array.from({length:2},()=>new T.PointLight(0xff731e,0,13,2))
 for(const light of lights){light.name='Firelight';source.add(light)}
 const nearest=[]
 const batches=[]
 function group(kind,vertexShader,fragmentShader,order){
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,
   blending:kind==='glow'?T.AdditiveBlending:T.NormalBlending})
  const m=new T.Mesh(batchGeometry(stream,kind,low),material)
  m.renderOrder=order;m.name=kind;m.frustumCulled=false;source.add(m);batches.push(m)
 }
 group('smoke',smokeVertex,smokeFragment,3)
 group('flame',flameVertex,flameFragment,4)
 group('glow',glowVertex,glowFragment,5)
 const cups=new T.InstancedMesh(ironwork(),new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.18}),slots)
 cups.name='Iron fire baskets';cups.frustumCulled=false;cups.count=0
 cups.instanceMatrix.setUsage(T.DynamicDrawUsage);source.add(cups)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
 const src=new T.Vector3(),hits=[]
 let count=0
 function emit(x,y,z,size,seed,power,ash,axis=20){
  if(count>=limit||power<.005)return
  stream.origin.setXYZW(count,x,y,z,size)
  stream.fuel.setXYZW(count++,seed%91,power,ash,axis)
 }
 function basket(x,y,z,angle,size,seed,h){
  if(cups.count>=slots||count>=limit)return
  scratch.position.set(x,y,z);scratch.rotation.y=angle;scratch.scale.setScalar(size)
  scratch.updateMatrix();cups.setMatrixAt(cups.count++,scratch.matrix)
  emit(x,y,z,h*size,seed,1,.137,angle%TAU)
 }
 let budget
 // Probe the visible mesh once, including local variations such as market
 // canopies, downsized town blocks and clan attachments. Never reconstruct
 // a building to light it. Budget probes across frames during a large fire.
 function anchors(u,i,burning,live,y,C,S){
  const g=live?.m,model=g?.getObjectByName('masonry')
  let data=cache.get(u)
  if(data&&data.model===g?.id&&(!burning||data.ready))return data
  const radius=u.keep?6.55:s.cfg?.layout===2?i.radius*buildingScale(i)*(u.townScale||1):(u.r||i.radius)
  data={model:g?.id,k:g?.scale.x||radius/5.6}
  if(burning){
   const points=[]
   if(model&&budget>0){
    budget--;model.updateWorldMatrix(true,false)
    const first=u.id*2.39
    for(let k=0;k<(low?4:8);k++){
     const a=first+k*2.39996,r=radius*[.18,.44,.55,.31,.61,.41,.69,.27][k]
     const x=sin(a)*r,z=cos(a)*r
     hits.length=0;ray.ray.origin.set(u.x+C*x+S*z,y+40,u.z+C*z-S*x)
     ray.intersectObject(model,false,hits)
     const h=hits[0]?.point.y-y
     if(h>.02)points.push([x,h-.087,z])
    }
    data.ready=true
    hits.length=0
   }
   if(!points.length)points.push([0,max(.21,(live?.height||radius)*.67),0])
   data.points=points
  }
  cache.set(u,data);return data
 }
 function draw(t,focus,half,ground,objects){
  const wind=sat(s.w?.wind??.36),rain=sat((s.w?.rain||0)+.35*(s.w?.snow||0)),time=s.time??t
  budget=low?1:3
  uniforms.weather.value.set(t,wind,rain)
  count=cups.count=0
  const far=(half*2.17+17)**2
  for(const [x,z] of torches){
   if((x-focus.x)**2+(z-focus.z)**2<=far)basket(x,1.84,z,0,1.09,x+z,1.045)
  }
  for(const u of s.things){
   const ruin=u.kind==='ruin'
   if((!ruin&&u.kind!=='b')||u.site||u.gone||s.players?.[u.team]?.dead)continue
   if((u.x-focus.x)**2+(u.z-focus.z)**2>far)continue
   const age=ruin?max(0,time-u.at):0
   const i=u.keep?B[47]:items[u.def],wall=isFort(i),gate=isGate(i),foundry=i.n==='Royal Foundry',oven=furnaces.has(i)||i.n==='Imperial Forge'||foundry
   if(age>=18)continue
   const damage=u.hp<.55*u.max?sat(1-u.hp/(.55*u.max)):0
   const hit=sat((u.burnUntil-time)||0)
   const timber=u.timber||u.viking==='hall'||i===B[43]||i===B[50]||i===B[56]
   const stone=!timber&&(wall||u.keep||u.townKeep||i.s==='castles'||i.s==='monuments')
   const charred=sat(max(u.scorch||0,u.burn||0))
   const fuel=stone?.2+.8*charred:timber?.79+.21*charred:.53+.47*charred
   const quench=ruin?0:sat(((u.dousing||-10)-time+2.35)/2.35)
   const ignition=u.burnAt!=null?.35+.65*sat((t-u.burnAt)/.49):1
   const heat=ruin?fuel*sat(((timber?13:stone?7:11)-age)/(timber?9:7)):
    (u.burn!=null?sat(u.burn):max(hit*.9,damage>0?.36+.64*damage:0))*ignition*(1-.46*quench)
   if(quench>0||rain&&heat>.18){
    const steam=max(quench,.47*rain*heat)
    emit(u.x,ground(u.x,u.z)+(ruin?.1:wall?deckHeight(i)*.78:u.r*.65),u.z,min(2.34,u.r*.66),u.id*.46,steam,.85,24)
   }
   if(ruin&&age>6){
    // Smoulder for several seconds after the last open flame has died.
    const tail=fuel*sat((18-age)/8)*sat((age-6)/2)
    emit(u.x,ground(u.x,u.z)+.1,u.z,wall?1.64:2.28,u.id*1.6,tail,.7,23)
   }
   if(!heat&&!gate&&i!==main&&!oven&&i!==B[37])continue
   const y=ground(u.x,u.z)-(wall?0:.02),a=u.angle||0,C=cos(a),S=sin(a),seed=u.id*1.317
   const place=(x,h,z)=>src.set(u.x+C*x+S*z,y+h,u.z+C*z-S*x)
   const data=!wall&&!ruin&&(heat||i===main||oven)?anchors(u,i,!!heat,objects?.get(u.id),y,C,S):null
   if(!ruin){
    if(gate){
     for(const j of [-1,1]){
      if(i===B[45])place(j*1.60,3.72,-1.65)
      else place(j*1.83,deckHeight(i)+.45,-1.42)
      basket(src.x,src.y,src.z,a+PI,1,seed+j*4,.86)
     }
    }else if(i===main){
     const k=data.k
     for(const j of [-1,1]){
      place(j*1.23*k,1.69*k,5.13*k)
      basket(src.x,src.y,src.z,a,k,seed+j*4,.72)
     }
    }else if(foundry){
     const k=data.k
     for(const x of [.57,2.183]){
      place(x*k,.275*k,2.397*k)
      emit(src.x,src.y,src.z,1.36*k,seed+x,1,.151,a%TAU)
     }
    }else if(oven){
     const k=data.k
     place(1.89*k,.456*k,2.284*k)
     emit(src.x,src.y,src.z,.986*k,seed,1,0,a%TAU)
    }else if(i===B[37])emit(u.x,y+.35,u.z,3.54,seed,1,.63)
   }
   if(!heat)continue
   const r=wall?(u.span||5.6)*.5:(u.r||3)
   const scale=(ruin?wall?1.96:min(3.65,1.57+r*.39):wall?2.16:min(3.8,1.53+r*.395))*(.52+.59*heat)*(1-.19*rain)*min(1,r*.48)
   const n=min(low?4:7,Math.ceil(1+heat*(wall?3:6)),data?.points?.length||8)
   if(lights.length){
    const distance=((u.x-focus.x)**2+(u.z-focus.z)**2+15)/(heat+.2)
    if(nearest.length<lights.length||nearest[lights.length-1].distance>distance){
     const py=wall&&!ruin?deckHeight(i)+.4:ruin?scale*.45:scale*.72
     nearest.push({distance,x:u.x,y:y+py,z:u.z,r,heat,seed})
     nearest.sort((a,b)=>a.distance-b.distance);if(nearest.length>lights.length)nearest.pop()
    }
   }
   for(let j=0;j<n;j++){
    const f=j*2.39996+seed
    if(ruin){
     const d=.16+.082*j
     place(r*d*sin(f),wall?.225:.255,d*cos(f)*(wall?.98:r*.87))
    }else if(wall){
     place(r*sin(f)*.72,deckHeight(i)-.083,(j%2?1:-1)*.52)
    }else place(...data.points[j])
    emit(src.x,src.y,src.z,scale*(.86+.15*cos(f)),seed+j*4.16,heat,j<2?.65:.12,21)
   }
   // Ignite smaller pools outside the footprint and under the eaves. The
   // ash column comes from the main body, avoiding excessive transparent layers.
   const front=sat((heat-.2)*1.42)
   if(front>.02){
    const fields=i===B[7]||i===B[18]
    const bank=wall?1.06:(ruin?.5:fields?.9:.7)*r
    const m=Math.ceil((low?4:7)*front)
    for(let j=0;j<m;j++){
     const f=j*2.39996+seed
     const dx=(j===0?0:sin(f)*.72)*r,dz=(j<2?1:cos(f)>0?1:-1)*bank*(1+.07*sin(f*3.1))
     place(dx,0,dz)
     const gy=ground(src.x,src.z)
     if(gy<.09)continue
     const h=scale*(.38+.22*sat(cos(f*8.15))+.11*sin(4.4*t+f))
     emit(src.x,gy+.071,src.z,h,seed+21+j*2.798,front,.024,22)
    }
   }
  }
  for(let n=0;n<lights.length;n++){
   const light=lights[n],p=nearest[n]
   if(!p){light.intensity=0;continue}
   light.position.set(p.x,p.y,p.z)
   const pulse=1+.14*sin(6.7*t+p.seed)+.074*sin(21.3*t+p.seed*3.)
   light.distance=7+p.r*1.9
   light.intensity=pulse*p.heat*(1-.38*rain)*(33+p.r*11)
  }
  nearest.length=0
  if(count){
   for(const a of Object.values(stream)){
    a.clearUpdateRanges();a.addUpdateRange(0,count*4);a.needsUpdate=true
   }
  }
  for(const m of batches){m.visible=count>0;m.geometry.instanceCount=count}
  cups.visible=cups.count>0
  if(cups.count){
   const a=cups.instanceMatrix
   a.clearUpdateRanges();a.addUpdateRange(0,cups.count*16);a.needsUpdate=true
  }
 }
 return {draw,dispose(){
  scene.remove(source)
  for(const m of source.children)if(m.isMesh){m.geometry.dispose();m.material.dispose()}
  cups.dispose();uniforms.rough.value.dispose();source.clear()
 }}
}
