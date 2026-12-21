import * as T from 'three'
import {items,rand} from './world.js'
import {castPose,schoolPose} from './riverMotion.js'
import {attackPhase} from './attack-motion.js'

const {cos:C,sin:S,PI,max,min,abs,sqrt}=Math,turn=2*PI
const clip=a=>min(1,max(0,a))
const ease=t=>(t=clip(t),t*t*(3-2*t))
const mix=(a,b,t)=>a+(b-a)*t
const xyz=(x,y,z)=>new T.Vector3(x,y,z)
const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const white=0xe6fcff, peach=0xf08f43
// Metre-long trout in local +Z, profile stations are (length, centre height,
// half breadth, half depth). All fins, gills, eyes and markings share a mesh.
function trout(show,id=0,detail=false){
 const rng=rand((id|0)^4281)
 const stations=[
  [-.322,0,.009,.038],[-.275,.002,.025,.048],[-.215,.005,.041,.067],
  [-.12,.005,.067,.098],[0,0,.085,.118],[.093,-.002,.087,.123],
  [.181,.004,.079,.114],[.252,.003,.069,.095],[.315,.008,.055,.072],
  [.372,.004,.041,.051],[.427,.007,.022,.021],[.443,.011,.003,.003]]
 const P=[],K=[],I=[]
 const v=(p,c)=>{P.push(...p);K.push(c.r,c.g,c.b);return K.length/3-1}
 const pigment=c=>new T.Color(c)
 const ivory=pigment(0xffefd7),silver=pigment(0xb7d2c8),back=pigment(0x1d4c50)
 const coral=pigment(0xeb8473),gold=pigment(0xf1ba5c),ink=pigment(0x172b32)
 const ix=(a,b,c,d)=>I.push(a,b,c,c,d,a)
 const grid=(w,h,pt,closed=false)=>{
  const origin=P.length/3,N=w+(closed?0:1)
  for(let j=0;j<=h;j++)for(let i=0;i<N;i++){
   const k=pt(i/w,j/h)
   if(j&&(closed||i)){const prev=i?k-1:k+N-1;ix(prev-N,k-N,k,prev)}
  }
 }
 function profile(z){
  let j=0
  while(j<stations.length-2&&z>stations[j+1][0])j++
  const a=stations[j],b=stations[j+1],u=clip((z-a[0])/(b[0]-a[0]))
  return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)]
 }
 function flank(z,h,side,offset=0){
  const [mid,w,d]=profile(z)
  return [side*(w*sqrt(max(0,1-h*h))+offset),mid+h*d,z]
 }
 function tint(z,y){
  let c=silver.clone().lerp(ivory,ease((-y-.22)*2)).lerp(back,ease((y-.18)*1.25))
  c.lerp(coral,clip(1-abs(y-.07)*3.65)*.78*ease((.32-z)*10))
  c.lerp(gold,.28*ease((z-.24)*9))
  if(y>.67)c.lerp(ink,.52*ease((y-.64)*3))
  return c.multiplyScalar(.94+.12*rng())
 }
 grid(show?40:detail?20:12,show?65:detail?26:12,(u,t)=>{
  const z=mix(-.322,.443,t),a=u*turn,[mid,w,d]=profile(z)
  return v([S(a)*w,mid+C(a)*d,z],tint(z,C(a)))
 },true)
 const egg=(x,y,z,w,h,d,c,ns=show?15:6)=>grid(ns,Math.ceil(ns*.6),(u,t)=>{
   const a=turn*u,b=PI*t
   return v([x+w*S(b)*S(a),y+h*C(b),z+d*S(b)*C(a)],pigment(c))
 },true)
 function fin(base,end,count,shade,edge){
  grid(count,show?5:1,(u,t)=>{
   const p=between(base(u),end(u),t)
   const ridge=show?(.89+.11*C(u*PI*count)):.93
   p[0]+=.004*S(t*PI)*S(u*PI*count*.25)
   return v(p,pigment(shade).lerp(pigment(edge),t**1.5).multiplyScalar(ridge))
  })
 }
 // Forked tail, ray fan, small adipose and ventral fins.
 fin(u=>[-.001,mix(-.041,.041,u),-.275],u=>[0,.229*(u-.5),-.449-.103*abs(2*u-1)**1.5],show?44:6,0x446361,0xc9905e)
 fin(u=>[0,mix(.086,.112,u),mix(-.127,.075,u)],u=>[0,.128+.073*S(PI*u)**.65,mix(-.176,-.04,u)],show?24:5,0x355d5e,0xd78f52)
 fin(u=>[0,.06,mix(-.225,-.16,u)],u=>[0,.062+.049*S(PI*u),mix(-.255,-.188,u)],show?10:4,0x4e6755,0xab8856)
 fin(u=>[0,-.045-.043*u,mix(-.254,-.125,u)],u=>[0,-.074-.049*S(PI*u),mix(-.28,-.189,u)],show?12:4,0x716942,0xfcb65f)
 for(const side of [-1,1]){
  fin(u=>[side*.069,-.041-.014*u,.168+.048*u],u=>[side*(.107+.059*u),-.101+.045*u,.006+.073*u*u],show?25:5,0x5e4d3e,0xf0af6c)
  fin(u=>[side*.036,-.097,-.039+.05*u],u=>[side*(.047+.036*u),-.138+.011*u,-.132+.059*u],show?15:3,0x9c6f49,0xfabf74)
  egg(side*.054,.034,.307,.009,.024,.024,0xf9cf74)
  egg(side*.061,.035,.311,.006,.016,.016,0x101822)
  if(!show){
   // Broad enough to remain visible at fishing distance.
   egg(side*.066,.041,.319,.003,.006,.006,0xffffff,4)
   grid(1,7,(a,t)=>v(flank(.251+a*.015-.046*S(t*PI),.64-1.42*t,side,.002),pigment(0x88503a)))
   for(let j=0;j<(detail?24:13);j++){
    const z=-.21+.412*rng(),y=.18+.67*rng()
    grid(4,1,(u,t)=>v(flank(z+.011*t*C(turn*u),y+.067*t*S(turn*u),side,.002),ink),true)
   }
   continue
  }
  egg(side*.066,.041,.319,.002,.0045,.0045,0xffffff)
  // Bronzed cheek, dark edging of the operculum and lower jaw.
  for(const [delta,c] of [[-.004,0x20343b],[.002,0xb68756],[.009,0xffdb94],[.019,0x996c49]]){
   grid(1,16,(a,t)=>v(flank(.25+delta+a*.005-.044*S(t*PI),.64-1.42*t,side,.0017),pigment(c)))
  }
  grid(1,17,(a,t)=>v(flank(.298+.141*t,-.26+.32*t-.15*S(t*PI)-a*.087,side,.001),pigment(0x562e29)))
  for(let i=0;i<122;i++){
   const z=-.255+.54*rng(),y=rng()*.91,r=.0015+rng()*.0049
   const c=rng()<.13?pigment(0x973b27):ink
   grid(5,1,(u,t)=>v(flank(z+r*t*C(turn*u),y+.041*t*S(turn*u),side,.0017),c),true)
  }
  // Individually staggered crescent scales catch light on the silver flank.
  for(let i=0;i<36;i++)for(let j=0;j<14;j++){
   const z=-.244+i*.0124+(j%2)*.0062,h=-.738+.112*j
   const c=tint(z,h).multiplyScalar(1.09+.18*rng())
   grid(1,3,(u,t)=>v(flank(z+.003*S(t*PI)+u*.00145,h+.089*t,side,.0009),c))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(K,3))
 geo.setIndex(I);geo.computeVertexNormals()
 return geo
}
function scales(clock){
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x9daaad,shininess:27})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.troutTime=clock
  shader.vertexShader=`uniform float troutTime;
  #ifdef USE_INSTANCING
    attribute vec3 stroke;
    varying float submerged, glint;
  #endif
  `+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float t=troutTime*9.2;
   #ifdef USE_INSTANCING
     // Keep each tail in phase as other schools enter and leave view.
     t=t*stroke.y+stroke.x;
     submerged=stroke.z;
     glint=.5+.5*sin(t*.71+position.z*13.+position.y*8.);
   #endif
   float flex=1.-smoothstep(-.74,.22,position.z);
   transformed.x+=.145*flex*sin(t+position.z*5.2);
   transformed.y+=.018*flex*cos(t*.62+position.z*4.8);
   // Pulse the operculum and sweep the paired pectoral fins independently.
   float gill=1.-smoothstep(.0,.062,abs(position.z-.216));
   transformed.x+=.0031*gill*sin(1.9*t)*sign(position.x);
   float fin=smoothstep(.087,.157,abs(position.x));
   transformed.y+=.046*fin*cos(1.46*t);
   transformed.z+=.021*fin*sin(1.46*t);
   transformed.y-=.014*smoothstep(.337,.445,position.z)*(1.-step(.004,position.y))*(.5+.5*sin(t));
  `)
  if(mat.transparent){
   shader.fragmentShader='varying float submerged, glint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(.69,.86,.92)+vec3(.012,.065,.088),submerged);
    outgoingLight+=vec3(.16,.27,.25)*pow(glint,5.)*submerged;
    diffuseColor.a*=1.-submerged*.39;
    #include <opaque_fragment>
   `)
  }
 }
 return mat
}
export function fish(id=0){
 const clock={value:0},g=trout(true,id),m=scales(clock),body=new T.Mesh(g,m)
 const group=new T.Group();group.add(body);group.name='Rainbow trout'
 body.castShadow=body.receiveShadow=true
 group.userData.tick=t=>{
  clock.value=t
  body.rotation.y=.048*S(t*9.2);body.rotation.z=.057*S(t*4.6);body.position.y=.019*S(t*2.7)
 }
 group.userData.dispose=()=>{g.dispose();m.dispose()}
 return group
}

// Pool the little effects, splashes and active anglers' gear in one draw.
// Offscreen shoals perform no animation work.
function batch(scene,low){
 const geom=new T.BufferGeometry(),cap=low?30000:54000
 const xyz=new T.BufferAttribute(new Float32Array(3*cap),3).setUsage(T.DynamicDrawUsage)
 const rgba=new T.BufferAttribute(new Float32Array(4*cap),4).setUsage(T.DynamicDrawUsage)
 geom.setAttribute('position',xyz);geom.setAttribute('color',rgba)
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false,forceSinglePass:true})
 const o=new T.Mesh(geom,m);o.frustumCulled=false;o.name='Fishing tackle & wakes';scene.add(o)
 let count=0
 const swatches=new Map()
 function point(p,c,a){
  if(!swatches.has(c))swatches.set(c,new T.Color(c))
  const k=swatches.get(c)
  xyz.setXYZ(count,...p);rgba.setXYZW(count++,k.r,k.g,k.b,a)
 }
 function tri(a,b,c,k,alpha){
  if(count+3>cap)return
  point(a,k,alpha);point(b,k,alpha);point(c,k,alpha)
 }
 function quad(a,b,c,d,k,alpha){tri(a,b,c,k,alpha);tri(a,c,d,k,alpha)}
 // Draw a narrow translucent crest above two feathered skirts. Centre
 // vertices carry the energy of the wave, the edges blend into the river.
 function ridge(a,b,w,k,alpha,broken=false){
  if(count+12>cap||alpha<.012)return
  const x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z)
  if(d<.003)return
  if(broken){
   // Feather the ends of isolated foam flecks as well as their sides.
   const mid=between(a,b,.5),dx=w*z/d,dz=-w*x/d
   const u=[mid[0]+dx,.008,mid[2]+dz],v=[mid[0]-dx,.008,mid[2]-dz]
   for(const [p,q] of [[a,u],[u,b],[b,v],[v,a]]){
    point(mid,k,alpha);point(p,k,0);point(q,k,0)
   }
   return
  }
  for(const sign of [-1,1]){
   const dx=sign*w*z/d,dz=-sign*w*x/d
   const side=p=>[p[0]+dx,.008,p[2]+dz]
   const u=side(a),v=side(b)
   point(a,k,alpha);point(b,k,alpha);point(v,k,0)
   point(a,k,alpha);point(v,k,0);point(u,k,0)
  }
 }
 function bar(a,b,r,k,alpha=1,w=r){
  const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)||.001
  const side=(p,s)=>[p[0]+s*dz/d,p[1],p[2]-s*dx/d]
  quad(side(a,r),side(b,w),side(b,-w),side(a,-r),k,alpha)
  const high=(p,s)=>[p[0]+s,p[1]+s,p[2]+s*.43]
  quad(high(a,r),high(b,w),high(b,-w),high(a,-r),k,alpha)
 }
 function ring(x,z,y,rx,rz,r,k,a,begin=0,arc=turn){
  const n=low?16:24
  let p,q
  for(let i=0;i<=n;i++){
   const h=i*arc/n+begin
   const c=C(h),s=S(h),w=r*(.87+.13*S(5*h))
   const u=[x+c*rx,y,z+s*rz],v=r>=max(rx,rz)?[x,y,z]:[x+c*(rx-w),y,z+s*(rz-w)]
   if(i)quad(p,q,v,u,k,a)
   p=u;q=v
  }
 }
 function bobber(x,y,z,lean){
  const n=low?6:10
  // The float tips under the line tension and straightens as it settles.
  const at=(a,h,r)=>[x+r*C(a)+lean*h,y+h,z+r*S(a)]
  for(let i=0;i<n;i++){
   const a=turn*i/n,b=turn*(i+1)/n
   tri(at(a,-.08,.002),at(a,-.028,.051),at(b,-.028,.051),0xf0ebe2,1)
   quad(at(a,-.028,.051),at(a,.029,.064),at(b,.029,.064),at(b,-.028,.051),0xfff5dc,1)
   quad(at(a,.029,.064),at(a,.078,.049),at(b,.078,.049),at(b,.029,.064),0xe33818,1)
   quad(at(a,.078,.049),at(a,.096,.018),at(b,.096,.018),at(b,.078,.049),0xff6031,1)
  }
  bar(at(0,.085,0),at(0,.15,0),.014,0xffd468,1)
 }
 function splash(x,z,f,r=1){
  if(f<0||f>1)return
  ring(x,z,.026,(.156+f*.79)*r,(.14+f*.79)*r,.042*r,white,(1-f)*.86)
  if(f>.65)return
  for(let i=0;i<(low?7:14);i++){
   const tx=x+S(i*2.39)*r*(.13+f),tz=z+C(i*2.39)*r*(.13+f)
   const h=r*f*(4-6.15*f)*(.47+S(5*i)*.31),w=.028*r*(1-f)
   bar([tx-w,h,tz],[tx+w,h+2*w,tz+w],w,white,.78)
  }
 }
 return {
  bar,ring,splash,bobber,ridge,
  start(){count=0},
  send(){
   o.visible=count>0;geom.setDrawRange(0,count)
   if(count)for(const attr of [xyz,rgba]){attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true}
  },
  dispose(){scene.remove(o);geom.dispose();m.dispose()}
 }
}

// Keep a short visual history of each hull. A change of course bends the
// trail instead of rotating the entire wake with the new compass bearing.
// Render samples live outside the simulation and disappear with the ship.
function sailing(map,paint,low){
 const log=new WeakMap(),mint=0xd9f4f3
 const wet=(x,z)=>z>=0&&z<=map.size&&(!map.wet||map.wet(x,z))
 return (u,obj,t,w,near)=>{
  const {m,o}=obj
  if(w.winter){
   log.delete(u)
   // Feed the rig a still clock to lock both ordinary boats and Viking
   // sweeps to the ice. Keep a ranged attack's own release phase intact.
   const firing=u.action==='attack'
   m.userData.tick?.(0,firing?'attack':'idle',firing?attackPhase(u,t,false,false):0,0,u)
   o.rotation.set(0,u.angle||0,0,'YXZ')
   return
  }
  const {x,z}=o.position,yaw=o.rotation.y
  const sx=S(yaw),sz=C(yaw),id=u.id*2.399963
  let a=log.get(u)
  if(!a||t<a.t||t-a.t>.48||Math.hypot(x-a.x,z-a.z)>1.4+(t-a.t)*14){
   const initial=u.action==='walk'?Math.hypot(u.x-(u.oldX??u.x),u.z-(u.oldZ??u.z))*10:0
   a={x,z,t,yaw,speed:initial,samples:[],bank:0}
   log.set(u,a)
  }
  const dt=t-a.t
  if(dt>0){
   const d=Math.hypot(x-a.x,z-a.z),turn=Math.atan2(S(yaw-a.yaw),C(yaw-a.yaw))
   const response=1-Math.exp(-dt*7)
   a.speed+=(min(11,d/dt)-a.speed)*response
   a.bank+=(max(-.084,min(.084,-turn/dt*.031))-a.bank)*response
   Object.assign(a,{x,z,t,yaw})
  }
  const power=ease((a.speed-.07)/3.2)
  const phase=x*.37+z*.91-t*1.63+id,sea=.34+(w.wind||0)*.62+(w.rain||0)*.4
  o.rotation.x=.021*sea*C(phase)-.024*power
  o.rotation.z=.034*sea*S(phase*.83)+a.bank*power
  const history=a.samples
  while(history.length&&t-history[history.length-1].t>2.65)history.pop()
  if(power<.01&&!history.length)return
  const type=items[u.def],light=type.role==='fishing'||type.n==='Fire raft'||u.viking==='knarr'
  const heavy=/Galleon|Carrack|Frigate|Galleass/.test(type.n)
  const length=light?1.8:heavy?3.48:2.86,beam=light?.62:heavy?1.08:.81
  const previous=history[0]
  if(power>.01&&(!previous||t-previous.t>=(low?.18:.12))){
   history.unshift({x,z,sx,sz,t,power})
  }
  for(const sign of [-1,1]){
   let last=null
   // Bow wave rises toward the shoulder. Tiny droplets arc outward on
   // fast vessels and the stern wash divides into two divergent ridges.
   if(power>.01)for(let k=0;k<=7;k++){
    const f=k/7,along=length*(1.025-f)
    const cross=sign*beam*(.09+1.12*f**.71+.035*S(phase*3+k*.8))
    const h=.025+power*(.043+.093*S(PI*f))
    const q=[x+sx*along+sz*cross,h,z+sz*along-sx*cross]
    if(last&&wet(q[0],q[2]))paint.ridge(last,q,.124,mint,power*.81)
    last=q
    if(near&&power>.34&&k<6){
     const v=(t*2.58+k*.618+u.id*.36)%1,spread=sign*v*(.16+.38*power)
     const px=q[0]+spread*sz-sx*v*.61,pz=q[2]-spread*sx-sz*v*.61
     const y=h+power*v*(.91-1.09*v)
     if(y>.01&&wet(px,pz))paint.bar([px,y,pz],[px+.031*sx,y+.027,pz+.031*sz],.022,white,.78*power*(1-v))
    }
   }
   const n=low?12:19
   for(let j=1;j<=n;j++){
    const q=history[j-1]
    if(!q)break
    const age=t-q.t,trail=min(9,Math.hypot(x-q.x,z-q.z))
    const wash=phase*.67+age*6.43+sign*1.49
    const cross=sign*(beam*1.17+.235*trail+.16*age+.074*C(wash))
    const px=q.x+q.sz*cross,pz=q.z-q.sx*cross+age*.21
    const energy=q.power*(1-ease(age/2.5))*(1-ease((trail-6)/3))
    if(!wet(px,pz)||energy<.015){last=null;continue}
    const edge=[px,.016+.061*energy*(.78+.22*S(wash)),pz]
    if(last)paint.ridge(last,edge,.099+.083*age,mint,energy*(.48+.21*S(wash)))
    last=edge
    if(!near)continue
    const stern=length*(.93+.18*S(wash*.51))
    const swirl=wash+q.t*9.71,span=sign*(.062+(.17+.14*age)*(.98+C(swirl)))
    const ax=q.x+q.sz*span-q.sx*stern,az=q.z-q.sx*span-q.sz*stern+age*.21
    if(wet(ax,az)){
     const len=.48+.22*C(swirl*1.73),scatter=.091*S(swirl)
     paint.ridge([ax,.034,az],[ax-q.sx*len+q.sz*scatter,.019,az-q.sz*len-q.sx*scatter],.132+.055*S(swirl*2),mint,.67*energy,true)
     paint.ridge([ax+.11*q.sz,.029,az-.11*q.sx],[ax-.18*q.sx,.024,az-.18*q.sz],.049,white,.6*energy,true)
    }
   }
  }
 }
}

export function shoals(scene,s,low=false){
 const budget=low?5:9,maxShoals=max(30,s.wild?.length||0)
 const clock={value:0},g=trout(false,0,!low),m=scales(clock)
 const stroke=new T.InstancedBufferAttribute(new Float32Array((maxShoals*budget+32)*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('stroke',stroke)
 m.transparent=true;m.forceSinglePass=true
 const fishes=new T.InstancedMesh(g,m,maxShoals*budget+32)
 fishes.name='River trout';fishes.count=0;fishes.receiveShadow=true;fishes.frustumCulled=false
 fishes.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const paint=batch(scene,low),body=new T.Object3D(),color=new T.Color()
 const sail=sailing(s.map,paint,low)
 const point=xyz(0,0,0),hiddenTools=new Set(),rodHands=new WeakMap()
 const firstCast=new Map(),feeding=new Map()
 scene.add(fishes)
 function place(x,y,z,heading,pitch,roll,sz,ky,c,light=1,beat=0,depth=0){
  if(fishes.count>=fishes.instanceMatrix.count)return
  body.position.set(x,y,z);body.rotation.set(-pitch,heading,roll,'YXZ')
  body.scale.set(sz,sz*ky,sz);body.updateMatrix()
  fishes.setMatrixAt(fishes.count,body.matrix)
  stroke.setXYZ(fishes.count,beat,1.26-.48*sz,depth)
  fishes.setColorAt(fishes.count++,color.set(c).multiplyScalar(light))
 }
 const {bar,ring,splash}=paint
 function getGrip(u,model,thrust,haul,t){
  if(model){
   let rig=rodHands.get(model)
   if(!rig){
    rig={}
    for(const n of ['hand-1','arm-1','arm1','body','head','tool'])rig[n]=model.getObjectByName(n)
    rodHands.set(model,rig)
   }
   if(rig['hand-1']&&rig['arm-1']&&rig.body){
    if(rig.tool){rig.tool.scale.setScalar(.0001);hiddenTools.add(rig.tool)}
    rig.body.rotation.set(.122*thrust-.125*haul,-.085-.095*thrust,0)
    rig['arm-1'].rotation.set(-.32-.433*haul+.153*thrust+.026*S(t*4.28),-.147,-.092)
    if(rig.arm1)rig.arm1.rotation.set(-.29-.38*haul,-.24*haul,.021)
    if(rig.head)rig.head.rotation.set(.216+.121*thrust,-.074,.042)
    rig['hand-1'].getWorldPosition(point)
    return point.toArray()
   }
  }
  return [u.x-.33*C(u.angle)+.42*S(u.angle),max(.02,s.map.height(u.x,u.z))+1.16,u.z+.33*S(u.angle)+.42*C(u.angle)]
 }
 function casting(t,u,n,boat,model,ice){
  // Conserve phase when a unit leaves the viewport, reset for each new job.
  let start=firstCast.get(u)
  if(!start||start.id!==n.id){start={id:n.id,t};firstCast.set(u,start)}
  const cycle=boat?3.3:2.27,f=((t-start.t)%cycle)/cycle
  const dx=n.x-u.x,dz=n.z-u.z,a=Math.atan2(dx,dz),sx=S(a),sz=C(a),d=Math.hypot(dx,dz)
  const {throwLine,thrust,haul,pull,hook,bite,tension}=castPose(f)
  if(boat){
   // A hooped dip net is braced over the nearer gunwale.
   const angle=u.angle||0
   let side=u.id%2?1:-1
   if(s.map.river&&s.map.half){
    const depth=dir=>{
     const z=n.z-dir*1.14*S(angle)-.35*sz
     return s.map.half(z)-abs(n.x+dir*1.14*C(angle)-.35*sx-s.map.river(z))
    }
    if(depth(-side)>depth(side)+.13)side=-side
   }
   const ax=C(angle)*side,az=-S(angle)*side
   const base=[u.x+ax*.64+.54*sx,.62+.04*S(3*t),u.z+az*.64+.54*sz]
   const near=[base[0]+.55*ax,.54,base[2]+.55*az]
   const far=[n.x+ax*1.14-.35*sx,.04,n.z+az*1.14-.35*sz]
   const net=between(near,far,throwLine*(1-pull))
   net[1]+=.31*thrust+.32*haul
   const [x,y,z]=net,w=.438
   bar(base,net,.035,0x965422)
   ring(x,z,y,w,w,.044,0xe3b462,1)
   for(let j=0;j<12;j++){
    const th=j*turn/12
    for(const dir of [-1,1]){
     const p=[x+w*C(th),y,z+w*S(th)],q=[x+.312*C(th+dir*.52),y-.169,z+.312*S(th+dir*.52)]
     bar(p,q,.009,0xf5dfb8,.79)
     bar(q,[x+.146*C(th+dir*1.04),y-.35,z+.146*S(th+dir*1.04)],.009,0xf5dfb8,.72)
    }
    if(j%2===0)ring(x+.42*C(th),z+.42*S(th),y+.007,.047,.047,.047,j%4?peach:white,.97)
   }
   ring(x,z,y-.169,.31,.31,.018,0xf6ddaf,.94)
   bar(base,[u.x,1.58,u.z],.013,0xf7dfae)
   if(f>.69&&f<.96)place(x,y-.07,z,a,.23,.95,.6,.87,0xffffff)
   splash(far[0],far[2],(f-.2)*4,.82);splash(far[0],far[2],(f-.7)*3.5,.87)
   return
  }
  const grip=getGrip(u,model,thrust,haul+.67*hook,t)
  const length=min(2.26,max(1.48,d*.67))
  const elevation=.53+1.23*(1-throwLine)+.76*haul+.41*hook-.069*bite+.036*S(t*6.2)
  function shaft(h){
   const fwd=length*h*C(elevation),flex=h*h*(.174+.18*thrust+.21*haul+.39*hook+.097*bite)
   return [grip[0]+fwd*sx,grip[1]+length*h*S(elevation)-flex,grip[2]+fwd*sz]
  }
  bar(shaft(-.18),shaft(.15),.041,0x5b3117)
  for(let j=0;j<7;j++){
   const q=j/7
   bar(shaft(q),shaft(q+1/7),.032-.018*q,j%2?0xa3692b:0xce914b,1,.029-.018*q)
   bar(shaft(q),shaft(q+.022),.035-.018*q,0x402817)
  }
  const tip=shaft(1),az=u.id*2.399
  const hit=[n.x+.308*C(az),.083+.045*S(t*14.1+az),n.z+.243*S(az)]
  hit[1]-=.087*bite
  if(bite>0)feeding.set(n,{bite,x:hit[0],z:hit[2]})
  const lift=throwLine*(1-pull)
  const float=between([grip[0]+.36*sx,grip[1]-.17,grip[2]+.36*sz],hit,lift)
  float[1]+=thrust*1.72+.35*S(PI*pull)
  const lean=.16*S(t*4.6)-.47*bite
  const eye=[float[0]+lean*.147,float[1]+.147,float[2]]
  let prev=tip
  const segments=low?7:14
  for(let j=1;j<=segments;j++){
   const k=j/segments,arc=S(PI*k),cur=between(tip,eye,k)
   const billow=.19*arc*(.43+.9*thrust)*(1-.9*tension)
   cur[1]-=billow
   cur[0]+=(.54*sz+.34*(s.w.wind||0))*billow
   cur[2]-=.54*sx*billow
   bar(prev,cur,.0096,0xffebbe,.96)
   prev=cur
  }
  const [x,y,z]=float
  paint.bobber(x,y,z,lean)
  if(f>.19&&f<.67&&!ice){
   const q=(f-.19)/.48
   ring(x,z,.022,.17+.28*q,.18+.27*q,.022,white,.69*(1-q))
   if(bite>.01)ring(x,z,.027,.12+.17*bite,.11+.16*bite,.018,white,.86)
  }
  if(f>.689&&f<.938)place(x,y-.23,z,a+S(t*21)*.33,1.23,1.12,.54,1,0xffffff)
  splash(hit[0],hit[2],(f-.19)*4,ice?.31:.65);splash(hit[0],hit[2],(f-.665)*3.65,ice?.45:.87)
  if(f>.684&&f<.86)for(let j=0;j<5;j++){
   const k=(f-.684)/.176-j*.087
   if(k<0)continue
   const h=y-.13-k*k*.72
   if(h>0)bar([x+.081*j*k,h,z-.17*k],[x+.08*j*k,h+.043,z-.17*k],.016,white,.76*(1-k))
  }
 }
 function swim(n,t,ice,close){
  const phase=n.id*2.399963,drift=.043*C(phase+t*2.4)
  const x=n.x,z=n.z
  if(ice){
   // A hand-cut fishing hole with pale chipped edges and darker water within.
   ring(x,z,.012,.82,.72,.82,0x1e546a,.93)
   ring(x,z,.017,.83,.73,.079,0x92bece,.95)
   ring(x,z,.022,.9,.796,.073,white,.92)
   if(close)for(let k=0;k<8;k++){
    const a=phase+turn*k/8
    bar([x+.862*C(a),.019,z+.76*S(a)],[x+1.079*C(a+.063),.019,z+.934*S(a+.063)],.018,0xa3c3cf,.68,.005)
   }
  }
  const pulse=ease((n.amount/(n.max||250))*.82)
  const count=ice?2:close?min(budget,4+Math.round((n.lake?6:5)*pulse)):3
  for(let j=0;j<count;j++){
   const {px,pz,az,height,roll,pitch,feed,flick,level,size,breaching:jump,h}=schoolPose(n,j,t,ice,feeding.get(n),s.map)
   const depth=(1-ease(height*11))*(.88+.12*S(phase+j*3+t*1.94))
   const tint=jump?0xffffff:j%3===0?0xc1ebee:j%3===1?0x84b9b2:0xbadbb0
   place(px,.035+height,pz,az,pitch,roll,size,.63+.37*flick,tint,level,phase%turn+j*4.17,depth)
   if(feed>.07&&!ice){
    const u=px+S(az)*.34*size,v=pz+C(az)*.34*size
    ring(u,v,.038,.14+.14*feed,.132+.134*feed,.017,white,.85*feed)
    if(close)ring(u,v,.032,.24+.19*feed,.235+.17*feed,.013,white,.62*feed,phase,4.52)
   }
   if(close){
    // Offset contact shadow and a narrow wake follow the fish under the surface.
    const a=S(az),b=C(az),e=.15*size
    const l=[px-a*.43*size+.064,.01,pz-b*.43*size+.04],w=[px+a*.32*size+.064,.01,pz+b*.32*size+.04]
    bar(l,w,.094*size,0x12313e,.39,.118*size)
    if(!ice&&!jump&&j<4){
     for(const side of [-1,1]){
      const lead=[px+.256*size*a+side*e*b*.38,.026,pz+.256*size*b-side*e*a*.38]
      const trail=[px-.487*size*a+side*e*b*1.46,.026,pz-.487*size*b-side*e*a*1.46]
      const mid=between(lead,trail,.42)
      mid[0]+=.046*b*side;mid[2]-=.046*a*side
      bar(lead,mid,.012,white,.32+drift)
      bar(mid,trail,.012,white,.19+drift,.003)
     }
    }
   }
   if(!ice&&j===0&&h<1.91){
    const splashAt=(start,amp,age)=>{
     if(age<0||age>1)return
     const q=schoolPose(n,0,t-h+start,false,null,s.map)
     splash(q.px,q.pz,age,amp)
    }
    splashAt(0,.63,h/.88)
    splashAt(.72,1.1,(h-.72)/1.18)
   }
  }
  if(!ice){
   const f=(t+.112*n.id)%2.41/2.41
   ring(x,z,.021,.41+f,.38+f,.033,white,.51*(1-f),phase+t*.23,4.72)
   if(close)ring(x,z,.022,.56+f,.49+f,.023,white,.37*(1-f),phase-t*.41,3.98)
  }
 }
 return {
  tick(t,focus,half,blend,objects){
   clock.value=t;fishes.count=0;paint.start();feeding.clear()
   for(const tool of hiddenTools)tool.scale.setScalar(1)
   hiddenTools.clear()
   for(const [u] of firstCast)if(u.kind!=='u'||u.task!=='gather'||u.action!=='work'||u.hp<=0||s.index.get(u.id)!==u)firstCast.delete(u)
   const angle=focus.angle||0,cs=C(angle),sn=S(angle),st=max(.117,S(focus.tilt??.72))
   const depth=half*(typeof innerWidth==='undefined'?1:innerHeight/innerWidth)
   const inView=n=>{
    const dx=n.x-focus.x,dz=n.z-focus.z
    return abs(dx*cs-dz*sn)<half+5&&abs(dx*sn+dz*cs)*st<depth+6
   }
   for(const u of s.things){
    if(u.kind!=='u'||u.task!=='gather'||u.action!=='work'||!u.target||u.hp<=0)continue
    const n=s.index.get(u.target)
    if(n?.species!=='fish'||n.amount<=0||!inView(n)&&!inView(u))continue
    if(!s.w.winter||!items[u.def].ship)casting(t,u,n,items[u.def].ship,objects?.get(u.id)?.m,s.w.winter)
   }
   for(const n of s.wild||[]){
    if(n.species!=='fish'||n.amount<=0||!inView(n))continue
    swim(n,t,s.w.winter,half<(low?38:61))
   }
   if(objects)for(const u of s.things){
    if(u.kind!=='u'||u.hp<=0||!items[u.def]?.ship)continue
    const obj=objects.get(u.id)
    if(obj?.o.visible)sail(u,obj,t,s.w,half<(low?35:65))
   }
   fishes.visible=fishes.count>0
   if(fishes.count){
    for(const attr of [fishes.instanceMatrix,fishes.instanceColor,stroke]){
     attr.clearUpdateRanges();attr.addUpdateRange(0,fishes.count*attr.itemSize);attr.needsUpdate=true
    }
   }
   paint.send()
  },
  dispose(){
   for(const tool of hiddenTools)tool.scale.setScalar(1)
   hiddenTools.clear();firstCast.clear();feeding.clear()
   scene.remove(fishes);paint.dispose();g.dispose();m.dispose();fishes.dispose()
  }
 }
}
