import {elements} from './elements.js'
import {edgeAura,impactAura} from './element-fx.js'
import {contact,flight,deflect,edge,flightFraction,arrowWake,wakeSteps} from './weaponFx.js'
import * as T from 'three'
import {items,clamp} from './world.js'
import {cavalry} from './mounts.js'
import {horseScale,unitScale} from './scale.js'
import {vents,eruption,PERIOD} from './caldera.js'
const sin=Math.sin,cos=Math.cos,fract=v=>v-Math.floor(v),rand=i=>fract(sin(i*11.291+47.31)*3859.57)
const white=[2.5,2.1,1.3],gold=[2.8,1.14,.2],fire=[4,.49,.032],smoke=[.113,.088,.071],dust=[.56,.375,.205],mist=[.58,.72,.78]
// Batches only change instance attributes. The particles are drawn in world
// space with scene depth, so arrows and sparks pass behind walls and trees.
function batch(scene,limit,bright){
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geo.setIndex([0,1,2,0,2,3])
 const attr=(name,n)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(limit*n),n)
  a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
 }
 const xyz=attr('centre',3),shape=attr('shape',4),rgba=attr('pigment',4)
 const material=new T.ShaderMaterial({
  transparent:true,blending:bright?T.AdditiveBlending:T.NormalBlending,depthWrite:false,
  vertexShader:`
  attribute vec3 centre;
  attribute vec4 pigment,shape;
  varying vec2 uv0;
  varying vec4 paint;
  varying float seed;
  void main(){
   vec4 p=modelViewMatrix*vec4(centre,1.);
   vec2 axis=vec2(cos(shape.z),sin(shape.z));
   p.xy+=mat2(axis,vec2(-axis.y,axis.x))*(shape.xy*position.xy);
   gl_Position=projectionMatrix*p;
   uv0=position.xy;paint=pigment;seed=shape.w;
  }`,
  fragmentShader:`
   varying vec2 uv0;
   varying vec4 paint;
   varying float seed;
   float random(vec2 p){vec3 q=fract(p.xyx*vec3(.1231,.1953,.1147));q+=dot(q,q.yzx+16.29);return fract((q.x+q.y)*q.z);}
   float fog(vec2 p){
    vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
    return mix(mix(random(i),random(i+vec2(1.,0.)),a.x),mix(random(i+vec2(0.,1.)),random(i+vec2(1.)),a.x),a.y);
   }
   void main(){
    float r=dot(uv0,uv0);
    if(r>1.) discard;
    vec3 col=paint.rgb;
    float a=1.-r;
    if(seed>=0.){
     vec2 q=uv0*2.7+seed;
     float f=fog(q)*.59+fog(q*2.18)*.29+fog(q*5.2)*.12;
     a*=smoothstep(.0,.63,f*1.14-r*.53);
     col*=.55+.79*f+uv0.y*.19;
    }else{
     a*=a*(.11+.89*a*a);
    }
    gl_FragColor=vec4(col,paint.w*a);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(geo,material)
 mesh.renderOrder=bright?12:11;mesh.frustumCulled=false;scene.add(mesh)
 let n=0
 function emit(x,y,z,w,h,ang,col,a=1,seed=-1){
  if(n>=limit||a<.002)return
  xyz.setXYZ(n,x,y,z);shape.setXYZW(n,w,h,ang,seed);rgba.setXYZW(n,col[0],col[1],col[2],a);n++
 }
 emit.finish=()=>{
  geo.instanceCount=n;mesh.visible=n>0
  for(const a of [xyz,shape,rgba])if(n){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
  n=0
 }
 emit.dispose=()=>{scene.remove(mesh);geo.dispose();material.dispose()}
 return emit
}
// Each sample has two screen-facing edges. Extruding in view space keeps
// the ribbon continuous around the apex, with depth testing against walls,
// terrain and units. One dynamic mesh serves the entire volley.
function wakes(scene,limit){
 const steps=wakeSteps,vertices=(steps+1)*2*limit
 const geo=new T.BufferGeometry()
 const attr=(name,n)=>{
  const a=new T.BufferAttribute(new Float32Array(vertices*n),n)
  a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
 }
 const pos=attr('position',3),tangent=attr('travel',3),paint=attr('stroke',4)
 const index=[]
 for(let i=0;i<vertices;i+=2)
  if(i%(2*(steps+1))!==steps*2)index.push(i,i+1,i+2,i+1,i+3,i+2)
 geo.setIndex(index)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   attribute vec3 travel;
   attribute vec4 stroke;
   varying vec3 ink;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 v=mat3(modelViewMatrix)*travel;
    vec2 d=v.xy;
    if(!isOrthographic) d-=p.xy*v.z/min(-.01,p.z);
    vec2 normal=vec2(-d.y,d.x)/max(.0001,length(d));
    p.xy+=normal*stroke.x*stroke.y;
    ink=stroke.xzw;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 ink;
   void main(){
    float r=abs(ink.x);
    float core=1.-smoothstep(.0,.32,r);
    float mist=1.-smoothstep(.0,1.,r);
    vec3 color=mix(vec3(1.,.928,.74),vec3(.85,.935,1.),ink.z);
    gl_FragColor=vec4(color,ink.y*(.56*core+.38*mist));
    #include <colorspace_fragment>
   }`
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Arrow wakes';mesh.renderOrder=10;mesh.frustumCulled=false;scene.add(mesh)
 let n=0
 function emit(a,h,k,y,dx,dy,dz){
  if(n>=vertices)return
  const bolt=a.family==='crossbow'?1:0
  arrowWake(a,h,k,(j,p,width,strength)=>{
   const x=h.sx+dx*p.t,z=h.sz+dz*p.t,Y=y+dy*p.t+p.rise
   for(let sign=-1;sign<=1;sign+=2){
    pos.setXYZ(n,x,Y,z);tangent.setXYZ(n,dx,dy+p.pitch,dz)
    paint.setXYZW(n++,sign,width,strength,bolt)
   }
  })
 }
 emit.finish=()=>{
  mesh.visible=!!n
  geo.setDrawRange(0,n/(2*(steps+1))*6*steps)
  if(n)for(const a of [pos,tangent,paint]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
  }
  n=0
 }
 emit.dispose=()=>{scene.remove(mesh);geo.dispose();mat.dispose()}
 return emit
}

function prop(scene,geo,mat,capacity){
 const mesh=new T.InstancedMesh(geo,mat,capacity)
 mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)
 const m=new T.Object3D(),axis=new T.Vector3(0,1,0)
 let n=0
 function draw(x,y,z,sx,sy,dir,rotation=0){
  if(n===capacity)return
  m.position.set(x,y,z);m.scale.set(sx,sy,sx)
  if(dir?.isQuaternion)m.quaternion.copy(dir)
  else if(dir)m.quaternion.setFromUnitVectors(axis,dir)
  else m.rotation.set(rotation,rotation*1.31,rotation*.47)
  m.updateMatrix();mesh.setMatrixAt(n++,m.matrix)
 }
 draw.finish=()=>{mesh.count=n;mesh.visible=n>0;if(n)mesh.instanceMatrix.needsUpdate=true;n=0}
 draw.dispose=()=>{mesh.dispose();geo.dispose();mat.dispose();scene.remove(mesh)}
 return draw
}
export function fieldFx(scene,s,ground,pose){
 const shine=batch(scene,2400,true),haze=batch(scene,1450,false)
 const rock=prop(scene,new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x4b372a,roughness:.93,flatShading:true}),230)
 const shaft=prop(scene,new T.CylinderGeometry(.017,.017,1,6),new T.MeshStandardMaterial({color:0xe9bb79}),340)
 const point=prop(scene,new T.ConeGeometry(.055,.175,6),new T.MeshStandardMaterial({color:0x8eabb7,metalness:.27,roughness:.33}),340)
 const fletch=prop(scene,new T.CylinderGeometry(.027,.066,.19,4),new T.MeshStandardMaterial({color:0xffe6c2}),340)
 // The axe's centre of mass is close to the eye. Both the blade and
 // shaft rotate around that point, in the vertical plane of its flight.
 const blade=new T.Shape()
 blade.moveTo(-.108,.031);blade.lineTo(.104,.031)
 blade.quadraticCurveTo(.12,.144,.247,.204)
 blade.quadraticCurveTo(.01,.351,-.305,.24)
 blade.quadraticCurveTo(-.132,.172,-.108,.031)
 blade.closePath()
 const steel=prop(scene,new T.ExtrudeGeometry(blade,{depth:.062,bevelSegments:1,bevelSize:.014,bevelThickness:.018,curveSegments:6}).translate(0,0,-.031),
  new T.MeshStandardMaterial({color:0xbfcfdd,metalness:.38,roughness:.28}),96)
 const angle=new T.Euler(),spin=new T.Quaternion(),offset=new T.Vector3()
 const wake=wakes(scene,340)
 const layers=[rock,shaft,point,fletch,steel,haze,shine,wake]
 const seen=new WeakSet(),feet=new WeakMap(),shots=[],traces=[]
 const dir=new T.Vector3()
 function shot(a,t,wind){
  const dt=t-a.t
  if(dt<0)return
  const hit=contact(s,a,t),{x,z,seed,material,sx,sz}=hit,k=flightFraction(a,hit,t)
  if(k<0)return
  const dx=x-sx,dz=z-sz,y=ground(sx,sz)+hit.origin,end=ground(x,z)+hit.ty,dy=end-y
  const d=Math.hypot(dx,dz)
  if(hit.arrow)wake(a,hit,k,y,dx,dy,dz)
  if(k<1&&a.ranged){
   const path=flight(a,hit,k),X=sx+dx*path.t,Z=sz+dz*path.t,Y=y+dy*path.t+path.rise
   if(path.glint>.1&&(hit.arrow||a.spear)){
    shine(X,Y,Z,.123,.123,0,white,.82*path.glint)
    shine(X,Y,Z,.297,.035,.23,white,.73*path.glint)
   }
   if(a.bullet){
    for(let i=0;i<8;i++){
     let u=k-.009*i
     if(u>0)shine(sx+dx*u,y+dy*u,sz+dz*u,.081,.081,0,i===0?white:gold,1-i*.11)
    }
   }else if(a.heavy){
    rock(X,Y,Z,.198,.23,null,k*5)
   }else if(a.axe){
    const slope=Math.atan2(dy+path.pitch,d)
    spin.setFromEuler(angle.set(.29*sin(5*k),Math.atan2(-dz,dx),slope-4*Math.PI*k,'YZX'))
    steel(X,Y,Z,1,1,spin)
    offset.set(0,-.283,0).applyQuaternion(spin)
    shaft(X+offset.x,Y+offset.y,Z+offset.z,2.4,.94,spin)
    offset.set(0,.29,0).applyQuaternion(spin)
    shine(X+offset.x,Y+offset.y,Z+offset.z,.123,.123,0,white,.74)
   }else if(a.spear){
    dir.set(dx,dy+path.pitch,dz).normalize()
    shaft(X-.937*dir.x,Y-.937*dir.y,Z-.937*dir.z,1.77,1.591,dir)
    point(X,Y,Z,2.1,2.13,dir)
    fletch(X-.265*dir.x,Y-.265*dir.y,Z-.265*dir.z,.91,.78,dir)
   }else if(a.family==='sling'){
    rock(X,Y,Z,.078,.09,null,k*11)
   }else{
    dir.set(dx,dy+path.pitch,dz).normalize()
    const bolt=a.family==='crossbow',L=horseScale*(bolt?.76:1)
    shaft(X-.43*L*dir.x,Y-.43*L*dir.y,Z-.43*L*dir.z,bolt?1.38:.97,.76*L,dir)
    point(X,Y,Z,bolt?1.23:.92,horseScale,dir)
    fletch(X-.78*L*dir.x,Y-.78*L*dir.y,Z-.78*L*dir.z,bolt?1.13:.93,L,dir)
   }
   if(a.element){
    const c=a.conversion,light=elements[a.element].light
    const bolt=a.element==='storm',misty=a.element==='frost',hot=a.element==='fire'
    const span=Math.min(.29,(.85+1.6*c)/Math.max(1,d))
    for(let j=0;j<22;j++){
     const u=k-span*j/22
     if(u<0)break
     const f=1-j/22,p=flight(a,hit,u),r=(.113+.216*c)*(.53+.47*f)
     const x1=sx+dx*p.t,y1=y+dy*p.t+p.rise,z1=sz+dz*p.t
     shine(x1,y1,z1,r,r,0,j?light:white,f)
     if(bolt){
      const offset=(1-f)*.176*sin(t*96+Math.floor(j/3)*8+seed)
      shine(x1+offset,y1+offset,z1,.12,.049,j*.2,light,f)
      if(j%3===0)shine(x1,y1,z1,.082,.054,0,[.61,.91,1.22],f)
     }else if(j%2===0&&(hot||misty)){
      const radius=hot?r*1.11:r*(1.3+(1-f)*1.44)
      const sway=sin(j*3.71+t*35+seed)*(1-f)*.2
      haze(x1+sway,y1+(1-f)*(hot?.31:-.05)+sway,z1,radius,radius*1.15,j+t,
       hot?fire:mist,Math.sqrt(f)*.72,j+seed)
      if(hot)shine(x1+sway,y1+(1-f)*.38,z1,.08,.19,sway,gold,.82*f)
     }
    }
   }
   if(a.flaming)for(let i=0;i<15;i++){
    const u=k-i*.008
    if(u<0)break
    const l=1-i/15,r=l*(a.heavy?.51:.26)
    const q=flight(a,hit,u)
    shine(sx+dx*q.t,y+dy*q.t+q.rise+.06*sin(i*7+dt*46),sz+dz*q.t,r,r*1.17,0,i?fire:white,l)
   }
  }
  if(a.bullet&&dt<.66){
   shine(a.x,y,a.z,1.05,.51,0,fire,1-dt*9)
   for(let j=0;j<4;j++){
    const r=.21+dt*.88,m=(j*.22+dt)/Math.max(d,1)
    haze(sx+dx*m+wind*dt,y+dt*.71,sz+dz*m,r,r,dt+j,mist,(1-dt/.66)*.54,j+seed)
   }
  }
  const impact=dt-(a.ranged?a.duration:0)
  if(impact<0)return
  if(a.element&&impact<.54)impactAura(a,hit,end,impact,shine,haze)
  if(hit.spent&&impact<3.45){
   const q=deflect(hit,impact)
   if(!s.map.wet(q.x,q.z)){
    const Y=ground(q.x,q.z)+q.y
    dir.set(q.dx,-q.slope,q.dz).normalize()
    const l=q.length*horseScale
    shaft(q.x-.41*l*dir.x,Y-.41*l*dir.y,q.z-.41*l*dir.z,.91*l,.83*l,dir)
    fletch(q.x-.75*l*dir.x,Y-.75*l*dir.y,q.z-.75*l*dir.z,.87*l,.86*l,dir)
   }
  }
  if(impact>1.72)return
  if(!a.ranged&&!a.heavy&&impact<.19){
   // A narrow glint follows the steel edge, tapering behind the cut.
   let start=edge(hit,impact*3.1)
   for(let j=1;j<=11;j++){
    const finish=edge(hit,impact*3.1-j*.076)
    const X=(start.x+finish.x)*.5,Y=end+(start.y+finish.y)*.5-hit.ty,Z=(start.z+finish.z)*.5
    dir.set(finish.x-start.x,finish.y-start.y,finish.z-start.z)
    const fade=(1-impact/.19)*(1-j*.075)
    shine(X,Y,Z,.055+.09*fade,.063+.033*fade,0,a.element?elements[a.element].light:mist,.72*fade)
    if(j<5)shine(X,Y,Z,.052,.054,0,white,.52*fade)
    start=finish
   }
  }
  const metal=material==='iron'||a.heavy||a.flaming
  const force=a.heavy?1:a.flaming?.54:clamp((a.hitPower||18)*.009,.12,.33)
  if(!metal){
   if(impact<.47)for(let j=0;j<(material==='cloth'?2:6);j++){
    const h=j+seed,r=.03+impact*(1.9+1.22*rand(h)),th=rand(h+4)*Math.PI*2
    const X=x+r*sin(th),Z=z+r*cos(th),Y=end+impact*(rand(h+3)*1.84-5.7*impact)
    const fade=1-impact/.47
    if(material==='stone'&&j%2)rock(X,Y,Z,.039*fade,.058*fade,null,t*15)
    else if(material==='wood'&&j%2)shaft(X,Y,Z,1.4*fade,.21*fade,null,t*9+h)
    else haze(X,Y,Z,.135+impact*.61,.18+impact*.49,th,material==='stone'?mist:dust,.64*fade,h)
   }
   return
  }
  const fade=1-impact/(.095+force*.23)
  if(fade>0){
   const r=.27+force*1.37
   shine(x,end,z,r*1.28,r*1.12,0,a.flaming?fire:gold,fade*.77)
   shine(x,end,z,r,.07+.16*force,.187,white,fade)
  }
  if(impact<.93)for(let j=0;j<(a.heavy?39:9);j++){
   const h=seed+j,th=rand(h)*6.283,l=.1+rand(h+12.3)*(.24+.54*force)
   const life=1-impact/l
   if(life<=0)continue
   const sp=(.78+rand(h+8.9)*5.87)*(.6+force*.55),v=impact*sp
   const X=x+v*sin(th),Z=z+v*cos(th),Y=end+(rand(h+.2)*sp+.26)*impact-6.57*impact*impact
   if(Y<end-1.6)continue
   if(a.heavy&&j%3===0)rock(X,Y,Z,.064*life,.108*life,null,th+t*13)
   else shine(X,Y,Z,.044+.023*force,.133*life+.038,th+impact*4.5,j%2?white:gold,life)
  }
  if(a.heavy||a.flaming){
   for(let j=0;j<(a.heavy?14:5);j++){
    const h=seed+j,life=1-impact/(.67+rand(h)*1.02),r=(.36+1.12*(1-life))*force,v=(.13+impact)*force
    const X=x+sin(j*3.93)*v+wind*impact,Y=end+v*rand(h+2.35)*1.55,Z=z+cos(j*3.93)*v
    haze(X,Y,Z,r,r*1.1,j+impact*.61,j%3?smoke:dust,.73*life,h)
    shine(X,Y,Z,r*1.55,r*1.68,j,j%3?fire:gold,(life-.48)*1.41)
   }
  }
 }
 function cascade(v,t){
  const age=t%PERIOD
  if(!eruption(s,t).active||age>17.9)return
  const foot=s.map.land(v.x,v.z),Y=foot+7.61
  const fade=clamp(18-age,0,1)
  for(let i=0;i<31;i++){
   // Ballistic ejecta land within the simulated burn radius.
   const span=1.69+rand(i+27)*1.42,phase=age/span+rand(i+229),k=fract(phase)
   if(age<k*span)continue
   const g=i+Math.floor(phase)*117+Math.floor(v.x+v.z),a=g*2.3999,rx=sin(a),rz=cos(a),length=12+rand(g+51)*16.4
   const r=length*k,fall=ground(v.x+rx*length,v.z+rz*length)-Y
   const X=v.x+rx*r,Z=v.z+rz*r,A=4.905*span*span,H=Y+fall*k+A*k*(1-k)
   const size=(.083+.19*rand(g+2.3))*fade
   rock(X,H,Z,size,size*.8,null,i+t*4.9)
   for(let j=0;j<7;j++){
    const u=k-j*.01,rad=size*(3.74-j*.4)
    if(u<0)break
    shine(v.x+u*rx*length,Y+fall*u+A*u*(1-u),v.z+u*rz*length,rad,rad,0,j?fire:gold,fade*(.96-j*.115))
   }
   if(k>.935)shine(X,H+.12,Z,1.51,1.24,0,fire,fade*(k-.935)*13)
  }
 }
 function draw(t,focus,extent,enabled,objects){
  if(enabled){
   const inView=(x,z,m=0)=>Math.abs(x-focus.x)<extent+m&&Math.abs(z-focus.z)<extent+m
   const {wind,rain,snow}=s.w
   for(let a of s.fx)if(!a.water&&!seen.has(a)){
    seen.add(a)
    if(inView(a.x,a.z,28)||inView(a.tx,a.tz,28))shots.push(a)
   }
   if(shots.length>420)shots.splice(0,shots.length-420)
   for(let i=shots.length-1;i>=0;i--){
    const a=shots[i]
    if(t-a.t>a.duration+(contact(s,a,t).spent?3.45:a.flaming||a.heavy?1.72:.69)){shots.splice(i,1);continue}
    if(inView(a.tx,a.tz,30))shot(a,t,wind)
   }
   for(const vent of vents(s.map))if(inView(vent.x,vent.z,36))cascade(vent,t)
   for(const u of s.things){
    if(u.kind!=='u'||!inView(u.x,u.z,5))continue
    const m=items[u.def]
    if(m.ship)continue
    const q=pose(u),x=q.x,z=q.z,Y=ground(x,z)+q.lift,gait=unitScale(m,u)
    const weapon=u.worn?.weapon
    if(weapon?.conversion>0&&elements[weapon.element]){
     const obj=objects?.get(u.id)
     if(obj?.o.visible)edgeAura(obj.m,u,t,weapon,shine,haze)
    }
    const prev=feet.get(u)
    if(u.action==='walk'&&!q.lift){
     const riding=cavalry(u)||m.siege
     if(!prev||Math.hypot(prev.x-x,prev.z-z)>(riding?.62:.77)*gait){
      const flip=-(prev?.flip||1),offset=flip*(riding?.29:.135)*gait,water=!s.w.winter&&(s.map.wet(x,z)||rain>.28)
      traces.push({x:x+cos(u.angle)*offset,z:z-sin(u.angle)*offset,y:Y,t,r:(riding?.52:.29)*gait,water,flip})
      feet.set(u,{x,z,flip})
     }
    }
    const drop=t-u.unhorsedAt-.29
    if(drop>=0&&drop<.51){
     const r=drop*1.83
     for(let i=0;i<7;i++)haze(x+r*sin(i),Y+.21+r*.31,z+r*cos(i),.48,.38,i,dust,.59-drop,i)
    }
    const age=t-(u.callAt-m.cooldown)
    if(age>=0&&age<1.6&&m.radiusM){
     const r=m.radiusM*Math.sqrt(age/1.6)
     for(let i=0;i<86;i++){
      const an=i*2.4+age*.41,X=x+r*cos(an),Z=z+r*sin(an),k=1-age/1.6
      shine(X,ground(X,Z)+.22+.48*rand(i),Z,.28,.59*rand(i)+.51,.1*sin(an),gold,k*.52)
      if(i<24)shine(x+cos(an)*.75,Y+fract(age*.72+rand(i))*2.8,z+sin(an)*.75,.082,.24,0,white,k)
     }
    }
   }
   if(traces.length>550)traces.splice(0,traces.length-550)
   for(let j=traces.length-1;j>=0;j--){
    let {x,y,z,t:at,r,water,flip}=traces[j],d=t-at
    if(d>.74){traces.splice(j,1);continue}
    const rad=r*(.48+1.83*d)
    if(water){
     for(let i=0;i<6;i++)shine(x+d*sin(i*7.16),y+.061+d*(.85+1.62*rand(i))-4.9*d*d,z+d*cos(i*7.16),.036,.068,i,mist,.72-d*1.4)
    }else haze(x+wind*d*.97,y+.085+d*.61,z+d*flip*.17,rad,.72*rad,d*flip,snow?mist:dust,(.74-d)*.75,fract(at)*39)
   }
  }
  for(const layer of layers)layer.finish()
 }
 return {draw,dispose(){layers.forEach(m=>m.dispose())}}
}
