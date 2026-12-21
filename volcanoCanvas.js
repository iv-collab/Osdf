// The software path uses the field mesh, stream beds and basalt of the 3D
// volcano. Reproject only after a turn, and animate just the hot pixels.
import * as T from 'three'
import {basalt,beds,cone,lavaFront,summit} from './volcano.js'
import {eruption} from './caldera.js'
import {rand} from './world.js'

const {min,max,cos,sin,PI,floor,round,sqrt}=Math,tau=PI*2
const sat=x=>min(1,max(0,x))
function smooth(a,b,x){
 const u=sat((x-a)/(b-a))
 return u*u*(3-2*u)
}
function canvas(n){
 const c=document.createElement('canvas')
 c.width=c.height=n
 return c.getContext('2d',{willReadFrequently:true})
}
const texel=(u,v)=>(((floor(v)&255)<<8)+(floor(u)&255))*4
const heatRamp=new Uint8ClampedArray(1024)
for(let i=0;i<256;i++){
 const h=i/225
 heatRamp[4*i]=73+183*smooth(.01,.38,h)
 heatRamp[4*i+1]=4+219*smooth(.29,.92,h)+32*smooth(.92,1.05,h)
 heatRamp[4*i+2]=2+27*smooth(.36,.86,h)+151*smooth(.86,1.12,h)
}

// Cache the material parameters at each visible point. The depth buffer
// allows an exact inverse of the orthographic projection, even on crags.
// The flat lava apron has its own layer below the depth-sorted units.
function surface(field,stone,ctx,pose,chunks=[]){
 const {width:N,data:bed}=field.texture.image,{radius:limit,span}=field
 const apron=!pose
 const rgba=apron?ctx.createImageData(ctx.canvas.width,ctx.canvas.height):pose.pic.pixels
 const {width:W,height:H,data:p}=rgba
 const ca=apron?1:cos(pose.yaw),sa=apron?0:sin(pose.yaw)
 const ct=apron?0:cos(pose.tilt),st=apron?1:sin(pose.tilt)
 const step=apron?span/W:1/pose.pic.ppm
 const X=apron?-span/2+.5*step:pose.pic.x,Z=apron?-span/2+.5*step:pose.pic.y
 // Grow only for visible, animated pixels. Reuse these blocks across
 // camera turns instead of allocating a full-size float image each time.
 let params,n=0,used=0
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const index=j*W+i,k=4*index
  if(!apron&&!p[k+3])continue
  const depth=apron?0:pose.pic.depth[index]/512
  const u=X+i*step,v=Z+j*step,forward=v*st+depth*ct
  const x=u*ca+forward*sa,z=forward*ca-u*sa,y=depth*st-v*ct
  const r=sqrt(x*x+z*z)
  if(apron&&(r<6.9||r>limit+.6))continue
  const b=4*(floor((z/span+.5)*N)*N+floor((x/span+.5)*N))
  const a=texel((x+y*.31)*74,(z-y*.27)*74),c=texel(x*269,z*269)
  const rough=(.68*stone[a]+.32*stone[c])/255-.5
  const grain=.92+1.35*rough+stone[c+3]*.00096-.27*(1-smooth(0,15,stone[a+3]))
  const gray=(apron?49:p[k])*grain
  const ledge=!apron&&p[k+2]>130
  p[k]=gray;p[k+1]=gray*.98;p[k+2]=gray*1.03+3
  const radius=r+rough*1.51*(1-smooth(limit-2,limit-.5,r))
  if(apron)p[k+3]=255*(1-smooth(7.5,9.85,radius))
  if(ledge||(!bed[b+3]&&r>2.9))continue
  if(!params||n===params.length){
   params=chunks[used]??=new Float32Array(8192*11)
   used++;n=0
  }
  params[n++]=k;params[n++]=gray;params[n++]=radius
  params[n++]=bed[b]*.01+rough*.72+(stone[c+3]/255-.32)*.21
  params[n++]=bed[b+1]/255;params[n++]=bed[b+3]/255
  params[n++]=rough
  // Stretch the floating crust in the direction of the flow.
  const radial=40+176/max(3.2,r)
  params[n++]=x*radial+24*rough;params[n++]=z*radial+17*rough
  params[n++]=x*68/max(1.35,r);params[n++]=z*68/max(1.35,r)
 }
 chunks.length=used
 let stamp
 return function paint(t,event){
  const {heat,active,scar,progress}=event
  // Ash settles more slowly than lava flows. Cold ground can stay cached.
  const key=apron&&!active&&scar<.93?round(scar*100):floor(t*14)
  if(key===stamp)return
  stamp=key
  const flow=active?1-.53*smooth(.87,1,progress):.47*smooth(.939,1,scar)
  const front=lavaFront(limit,event)
  const pulse=.98+.065*sin(t*4.21)+.046*sin(t*11.91)
  const t0=t*.47%1,t1=(t0+.5)%1,blend=Math.abs(2*t0-1)
  for(let block=0;block<used;block++){
   const pixels=chunks[block],end=block===used-1?n:pixels.length
   for(let j=0;j<end;j+=11){
    const k=pixels[j],gray=pixels[j+1],r=pixels[j+2],edge=pixels[j+3],bank=pixels[j+5]
    const spread=flow*(1-smooth(front-.66,front+.44,r))*(1-smooth(limit-.34,limit,r))
    const slope=sat(pixels[j+4]*.84-.23+heat*.44)*(1-smooth(5.2,7.88,r))
    const w=max(slope,spread*(.88+.12*heat))
    const lake=1-smooth(1.31,1.65,r)
    const lava=max(lake,(1-smooth(w-.11,w+.095,edge))*smooth(.027,.14,w))
    const reflected=(1-smooth(1.52,2.77,r))*.62+bank*bank*max(w,lake)
    const glow=reflected*(.65+.54*heat)*pulse
    if(apron){
     const trail=max(spread,scar)*(1-smooth(limit-1.1,limit+.35,r))
     const ash=1-smooth(7.5,9.85,r)
     p[k+3]=255*max(ash,lava,trail*smooth(.0,.41,bank+pixels[j+6]*.4)*.94)
    }
    const rock=1-lava
    let red=rock*(gray+151*glow),green=rock*(gray*.98+23*glow),blue=rock*(gray*1.03+3)
    if(lava>0){
     // Cross-fade two advected noise samples to make the rafts of crust
     // travel downhill without the discontinuity of a repeating animation.
     const u=pixels[j+7],v=pixels[j+8],du=pixels[j+9],dv=pixels[j+10]
     const a=texel(u-t0*du,v-t0*dv),b=texel(u-t1*du,v-t1*dv)
     const crust=(stone[a+3]*(1-blend)+stone[b+3]*blend)/255
     const melt=(stone[a]*(1-blend)+stone[b]*blend)/255
     const core=max(lake,1-smooth(0,max(.08,w),edge))
     const plates=smooth(.21,.69,crust+pixels[j+6]*.48+(melt-.5)*.54)*(.34+.66*(1-core))
     let intensity=.389+core*.37+.15*heat+(melt-.5)*.87+pixels[j+6]*.39-.79*plates
     intensity+=.103*sin(3*r-5*t+melt*5)
     const h=4*min(255,max(0,round(225*intensity*pulse)))
     red+=lava*heatRamp[h];green+=lava*heatRamp[h+1];blue+=lava*heatRamp[h+2]
    }
    p[k]=red;p[k+1]=green;p[k+2]=blue
   }
  }
  ctx.putImageData(rgba,0,0)
 }
}

function softSpot(colors){
 const ctx=canvas(96),g=ctx.createRadialGradient(48,48,0,48,48,48)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 return ctx.canvas
}

// Back-lit ash puffs. Vary their ragged edges with the same noise used for
// the rock so the column still has texture at a close, low camera angle.
function puff(noise,id){
 const n=128,ctx=canvas(n),im=ctx.createImageData(n,n),d=im.data
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=texel(i*.72+id*57,j*.72+id*85),b=texel(i*2.35,j*2.35)
  const cloud=(noise[a]+.37*noise[b])/350-.5
  const x=(i+.5)/64-1,y=(j+.5)/64-1
  const density=1-smooth(.26,.9,sqrt(x*x+y*y)-cloud*.67)
  const light=57-29*x-23*y-cloud*87
  const k=4*(j*n+i)
  d[k]=light+10;d[k+1]=light+1;d[k+2]=light;d[k+3]=density*242
 }
 ctx.putImageData(im,0,0)
 return ctx.canvas
}
function plume(g,s,phase,t,f,fx){
 const {heat}=phase,wind=s.w.wind
 const st=sin(f.tilt),ct=cos(f.tilt),sa=sin(f.angle),ca=cos(f.angle)
 const glow=fx.glow,vent=-summit*ct
 const drift=3.1+wind*4.2
 const dx=ca*drift,dz=sa*drift*st
 const height=(7.3+heat*6.2)*ct
 const count=18
 for(let n=0;n<count;n++){
  const age=(t*.21+n/count)%1
  const w=(.62+age*2.59)*(1.18+.53*heat+.32*sin(13*n))
  const x=dx*age*age+(.28+age)*sin(n*2.36+age*9)
  const y=vent-.34+dz*age*age-height*age+(.36+age*.58)*cos(n*1.817+age*6)
  g.globalAlpha=(.56+.34*heat)*(1-smooth(.5,1,age))*smooth(0,.15,age)
  g.drawImage(fx.ash[n%4],x-w,y-w,2*w,2*w)
 }
 g.globalCompositeOperation='lighter'
 g.globalAlpha=(.53+.47*heat)*(.91+.09*sin(t*9.5))
 const bloom=3.4+heat*1.18
 g.drawImage(glow,-bloom,vent-bloom*.74,bloom*2,bloom*1.48)
 if(heat>.04){
  g.globalAlpha=heat*.69
  g.drawImage(glow,-2.62,vent-6,5.24,7.5)
 }
 for(const v of fx.sparks){
  if(v.threshold>heat)continue
  const age=(t/v.life+v.start)%1
  const u=v.rad*(.21+age*(.57+3.45*heat))
  const a=v.a+f.angle
  const h=age*(1-age)*(4.7+heat*19)*v.height
  const x=u*sin(a)+dx*age*age*.19
  const y=vent+u*cos(a)*st-h*ct
  const size=v.size*(.75+heat)
  g.globalAlpha=sat(8*age)*(1-smooth(.63,.97,age))
  g.drawImage(glow,x-size*4,y-size*4,8*size,8*size)
  g.fillStyle=v.bright?'#ffcd55':'#f94905'
  g.beginPath();g.ellipse(x,y,size*.45,size*(.58+.88*Math.abs(1-age*2)),x*.27,0,tau);g.fill()
 }
}

export function volcanoCanvas(vent,raster){
 const low=min(innerWidth,innerHeight)<600
 const field=beds(vent.r,low),grain=basalt().image.data
 const geometry=cone(field,low),tone=geometry.attributes.tone
 // The red channel carries sunlit relief, blue tags outcrops to keep them
 // above the melt. Reuse the renderer's depth and per-pixel sprite buffers.
 const colors=new Float32Array(tone.count*3)
 for(let i=0;i<tone.count;i++){
  colors[3*i]=.066*tone.getX(i)**2
  colors[3*i+2]=tone.getY(i)*3
 }
 geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial())
 const apron=canvas(low?384:512),paintGround=surface(field,grain,apron)
 const rng=rand(7261)
 const fx={
  glow:softSpot(['#ff8c25de','#ff461677','#fb270b21','#ff160000']),
  ash:Array.from({length:4},(_,j)=>puff(grain,j)),
  shade:softSpot(['#100906f2','#110c0a99','#21130200']),
  sparks:Array.from({length:low?77:141},()=>({
   a:rng()*tau,rad:.45+rng()*.91,start:rng(),height:.38+.91*rng(),
   life:1.04+rng()*1.23,size:.028+.076*rng()**2,bright:rng()>.51,threshold:rng()*1.08-.14
  }))
 }
 const blocks=[]
 let pose,paint
 function ground(g,s,q,scale,f,t){
  const phase=eruption(s,t)
  paintGround(t,phase)
  const c=cos(f.angle),a=sin(f.angle),k=scale*sin(f.tilt)
  g.save()
  g.transform(c*scale,a*k,-a*scale,c*k,q.x,q.y)
  const r=vent.core*1.23
  g.drawImage(fx.shade,2.83-r,-2.03-r,2*r,2*r)
  if(phase.active||phase.scar){
   const reach=lavaFront(vent.r,phase)
   g.globalAlpha=phase.active?.81:.81*phase.scar
   g.drawImage(fx.shade,-reach,-reach,2*reach,2*reach)
   g.globalAlpha=1
  }
  g.drawImage(apron.canvas,-field.span/2,-field.span/2,field.span,field.span)
  g.restore()
 }
 function draw(g,s,q,scale,f,t){
  const phase=eruption(s,t)
  const yaw=round(f.angle*72/tau)*tau/72,tilt=round(f.tilt*26)/26
  const ppm=scale>38?42:low?21:30
  if(!pose||pose.yaw!==yaw||pose.tilt!==tilt||pose.pic.ppm!==ppm){
   const pic=raster(mesh,yaw,tilt,ppm,0,false,true)
   pose={pic,yaw,tilt}
   paint=surface(field,grain,pic.img.getContext('2d'),pose,blocks)
   pic.depth=null
  }
  paint(t,phase)
  const pic=pose.pic
  g.save();g.translate(q.x,q.y);g.scale(scale,scale)
  g.drawImage(pic.img,pic.x,pic.y,pic.w,pic.h)
  plume(g,s,phase,t,f,fx)
  g.restore()
 }
 return {ground,draw}
}
