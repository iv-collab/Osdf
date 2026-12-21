import * as T from 'three'
import {rand} from './world.js'
import {siteCache} from './sanctums.js'
const {cos,sin,PI}=Math,tau=PI*2
const palette={
 gold:[[2.81,1.08,.12],[3.77,2.52,.88]],
 immortal:[[2.83,.012,.015],[3.25,.25,.043]],
 immortalFrost:[[.016,.428,2.69],[.85,2.24,3.67]],
 immortalRose:[[2.61,.03,1.58],[3.12,.88,2.87]],
 fire:[[2.85,.319,.026],[3.58,1.71,.26]],
 frost:[[.066,.735,1.99],[1.17,2.7,3.8]],
 poison:[[.34,1.66,.076],[1.76,2.78,.41]]
}
// A single set of instanced camera-facing cards handles every altar and unit.
// Shafts and flames use the projected world-up axis, so they shorten when
// viewed from above; motes and glints remain readable during a camera orbit.
const vertexShader=`
 attribute vec3 center;
 attribute vec4 bounds;
 attribute vec4 pigment;
 varying vec2 v;
 varying vec4 colorV;
 varying float kind;
 uniform vec2 fogRange;
 void main(){
  vec4 p=modelViewMatrix*vec4(center,1.);
  vec2 q=position.xy*bounds.xy;
  float c=cos(bounds.z),s=sin(bounds.z);
  kind=bounds.w;
  vec3 offset=vec3(q.x*c-q.y*s,q.x*s+q.y*c,0.);
  if(kind==1.||kind==2.)offset=vec3(offset.x,0.,0.)+mat3(viewMatrix)*vec3(0.,offset.y,0.);
  p.xyz+=offset;
  gl_Position=projectionMatrix*p;
  v=position.xy;
  colorV=pigment;colorV.a*=1.-smoothstep(fogRange.x,fogRange.y,-p.z);
 }`
const fragmentShader=`
 varying vec2 v;
 varying vec4 colorV;
 varying float kind;
 void main(){
  vec2 q=abs(v); float rr=dot(q,q),h=v.y*.5+.5;
  float a=pow(max(0.,1.-rr),3.);
  if(kind==1.){
    float w=abs(v.x)/(.38+.62*h);
    a=pow(max(0.,1.-w*w),2.)*pow(1.-h,1.85)*smoothstep(0.,.065,h);
  }else if(kind==2.){
    float x=abs(v.x+.18*sin(9.*h)*h);
    a=pow(max(0.,1.-x*x/max(.01,1.-h)),2.)*pow(1.-h,.75)*smoothstep(.0,.11,h);
  }else if(kind==3.){
    float edge=max(q.y+.05*q.x,q.x+.5*q.y);
    float faces=max(.2,smoothstep(.0,.04,v.x)*.36+smoothstep(.0,.04,-v.y)*.65);
    a=(1.-smoothstep(.71,.95,edge))*(faces+.23);
  }else if(kind==4.){
    float edge=1.-smoothstep(.01,.21,abs(rr-.6));
    float spec=1.-smoothstep(.0,.25,length(v-vec2(-.3,.42)));
    a=.24*a+edge*(.23+.36*h)+spec;
  }else if(kind==5.){
    a+=max(0.,.9-length(vec2(q.x*10.,q.y)))*.95+max(0.,.9-length(vec2(q.x,10.*q.y)))*.95;
  }
  gl_FragColor=vec4(colorV.rgb,min(1.,a*colorV.a));
  #include <colorspace_fragment>
 }`
export function relicFX(scene,low){
 const geometry=new T.InstancedBufferGeometry()
 const limit=low?1600:4800
 function attr(name,n){
   const b=new T.InstancedBufferAttribute(new Float32Array(limit*n),n).setUsage(T.DynamicDrawUsage)
   geometry.setAttribute(name,b)
   return b
 }
 const center=attr('center',3),bounds=attr('bounds',4),pigment=attr('pigment',4)
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geometry.setIndex([0,1,2,2,3,0])
 const fogRange=new T.Vector2()
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{fogRange:{value:fogRange}},
  side:T.DoubleSide,forceSinglePass:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const mesh=new T.Mesh(geometry,material)
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=5;mesh.name='Relic lights'
 scene.add(mesh)
 let n=0
 function light(x,y,z,w,h,color,alpha,kind=0,rotation=0){
  if(n>=limit||alpha<=.001)return
  center.setXYZ(n,x,y,z)
  bounds.setXYZW(n,w,h,rotation,kind)
  pigment.setXYZW(n,color[0],color[1],color[2],alpha)
  n++
 }
 function altar(t,entry,fx){
  const {site,focus,lod}=entry,{element,seed}=site
  const [ink,hot]=palette[element]||palette.fire
  const x=focus.x,y=focus.y,z=focus.z
  const spent=site.claimed,slow=t*1.36+(seed&511)
  const pulse=.83+.11*sin(slow)+.08*sin(slow*2.7)
  const amp=spent?.75:1
  light(x,y+.28,z,1.39,1.29,ink,.29*pulse*amp)
  light(x,y+.12,z,.47,.42,hot,.41*amp)
  if(entry.chest){
   const {x,y,z}=entry.chest
   const cache=siteCache(site),rise=cache.taken?Math.max(0,t-cache.opened):0
   const glow=pulse*(1-rise/1.6),[amber,gold]=site.stone?palette[cache.key]:palette.gold
   if(glow>0){
    light(x,y+.36+rise,z,.98,1.13,amber,.53*glow)
    if(site.stone)for(const d of [-1,1]){
     const a=site.angle+(site.seed&1?-.29:.29)
     light(x+.52*d*sin(a),y+rise,z+.52*d*cos(a),.52,.62,amber,.5*glow)
    }
    if(fx){
     light(x,y+1.23+rise,z,.54,1.65,gold,.34*glow,1)
     for(let i=0;i<(lod?6:18);i++){
      const age=(t*.57+i*.618)%1,angle=slow+i*2.39,r=.48+rise*.51
      light(x+cos(angle)*r,y+age*1.83+rise,z+sin(angle)*r,.104,.168,gold,glow*sin(age*PI),5)
     }
    }
   }
  }
  if(!fx)return
  const fire=element==='fire',ice=element==='frost',venom=element==='poison'
  const R=rand(seed|1)
  const count=lod?9:low?18:36
  const reach=entry.shrine||site.form==='gate'?2.9:2.08
  light(x,y+reach*.54,z,.74,reach*.57,ink,.22*pulse,1)
  for(let i=0;i<3;i++){
    const a=slow*.34+i*tau/3,h=reach*(.45+.23*sin(a))+.62
    light(x+.15*sin(a),y+h,z+.15*cos(a),.105,h,ink,.25,1)
  }
  if(fire)for(let i=0;i<(lod?4:9);i++){
    const q=(t*(1.12+.32*R())+R())%1,a=R()*tau
    const rise=.29+.35*q+.13*sin(t*9+i*.79),fade=sin(q*PI)
    light(x+.205*cos(a),y+rise,z+.205*sin(a),.16,rise,i%3?ink:hot,.86*fade,2,.19*sin(i+q*7))
  }
  for(let i=0;i<count;i++){
    const a=R()*tau,b=R(),k=R(),drift=R(),scale=R()
    const q=(t*(fire?.43+.39*b:.16+.4*b)+k)%1
    const r=(.13+drift*(venom?.68:.47))*(.8+.77*q)
    const phase=a+q*(venom?3.:6.21)
    const py=y+reach*q*(.51+.7*b),dx=r*cos(phase)+sin(q*11+a)*.11,dz=r*sin(phase)
    const alpha=sin(PI*q)**.67,rad=fire?.015+.023*scale:ice?.034+.033*scale:.05+.085*scale
    if(venom&&i%3===0){
     light(x+dx,py,z+dz,.59,.53,ink,alpha*.091)
    }else{
     light(x+dx,py,z+dz,rad,rad*(ice?2.45:venom?1:2.5),i%3?hot:ink,alpha*.95,venom?4:ice?3:0,ice?a+.92*t:q*.65-.23)
     if(!lod)light(x+dx,py,z+dz,rad*3.4,rad*3.4,ink,alpha*.14)
    }
  }
  if(!lod)for(let k=0;k<8;k++){
   const a=slow*.31+k*2.4,r=1.5+1.4*R(),height=.18+R()*.38
   const dx=entry.site.x+r*sin(a),dz=entry.site.z+r*cos(a)
   const u=entry.ground+height+.2*sin(t*1.36+k)
   light(dx,u,dz,.064,.083,hot,.62*(.5+.5*sin(t+k)),5)
  }
  if(ice)light(x+.23,y+.31,z,.44,.49,hot,.4+.39*sin(slow*1.81),5,t*.31)
 }
 function unit(t,u,pos,site){
  const active=u.omen?.until>t
  const element=active?u.omen.element:site?.element
  if(!palette[element])return
  const [ink,hot]=palette[element],bad=active&&!u.omen.positive
  const charge=active?1:Math.min(1,(u.vigil?.elapsed||0)/site.duration)
  const k=.48+charge*.52,phi=(u.id%113)*.77
  const x=pos.x,y=pos.y,z=pos.z
  const w=Math.min(.83,(u.r||.44)+.12)
  const intensity=Math.min(1,k*(active?(u.omen.until-t)*1.5:1))
  light(x,y+.2,z,w*1.65,w,ink,intensity*.205)
  for(let i=0;i<(active?8:4);i++){
   const q=(t*.42+phi+i*.381966)%1,a=phi+i*2.4+t
   const rad=w*(.94+.16*sin(a*3)),dx=cos(a)*rad,dz=sin(a)*rad
   const dy=.06+(bad?1-q:q)*(active?1.57:.84),fade=sin(q*PI)*intensity
   light(x+dx,y+dy,z+dz,.105,.15,ink,.31*fade)
   light(x+dx,y+dy,z+dz,.029,.064,hot,fade,element==='frost'?3:element==='poison'?4:0,a*.6)
  }
 }
 return {
  begin(){n=0},altar,unit,
  finish(){
   geometry.instanceCount=n;mesh.visible=n>0
   fogRange.set(scene.fog?.near||199,scene.fog?.far||238)
   if(n)for(const a of [center,bounds,pigment]){
    a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
   }
  },
  dispose(){scene.remove(mesh);geometry.dispose();material.dispose()}
 }
}
